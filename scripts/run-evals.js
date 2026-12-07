// Runs the eval cases with and without the plugin through `claude -p`, grades each run with a
// second `claude -p` against the case's graders, and prints score, cost and time per arm.
// For machines where `claude plugin eval` refuses shell tools (no sandbox, as on Windows).
// Usage: node scripts/run-evals.js [case ...] [--runs N] [--jobs N] [--arms with,without,name=plugin-dir]
// An arm is `with` (this plugin), `without` (no plugin) or `name=dir` (another plugin, to compare against).
// A case is a folder name under evals/, or a path to a case folder kept elsewhere (a private repo's).
// Every run spends API credit. Set CLAUDE_BIN when `claude` is not on PATH.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");
const { resolveMode, setMode } = require("../hooks/state");

const root = path.join(__dirname, "..");
const evalsDir = path.join(root, "evals");
const claudeBin = process.env.CLAUDE_BIN || "claude";
// On Windows a bare `bash` can resolve to WSL, which cannot see Windows temp folders.
const gitBash = "C:\\Program Files\\Git\\bin\\bash.exe";
const bash = process.platform === "win32" && fs.existsSync(gitBash) ? gitBash : "bash";
const GRADER_TOOLS = ["Read", "Glob", "Grep"];
const MAX_DIFF_CHARS = 60000;
// A subagent brief is graded on what it hands over, so it is kept longer than other tool inputs.
const BRIEF_CHARS = 3000;

function parseArgs(argv) {
  const opts = { cases: [], runs: 1, jobs: 4, arms: ["with", "without"] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--runs") opts.runs = Number(argv[++i]);
    else if (a === "--jobs") opts.jobs = Number(argv[++i]);
    else if (a === "--arms") opts.arms = argv[++i].split(",");
    else opts.cases.push(a);
  }
  return opts;
}

// Reads the flat `key: value` and `key: [a, b]` frontmatter the eval files use.
function splitFrontmatter(text) {
  const m = text.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: text.trim() };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    const v = kv[2].trim();
    meta[kv[1]] = v.startsWith("[") ? v.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean) : v;
  }
  return { meta, body: m[2].trim() };
}

function loadCase(arg) {
  const dir = fs.existsSync(path.join(arg, "prompt.md")) ? path.resolve(arg) : path.join(evalsDir, arg);
  const name = path.basename(dir);
  const { meta, body } = splitFrontmatter(fs.readFileSync(path.join(dir, "prompt.md"), "utf8"));
  const graders = fs
    .readdirSync(path.join(dir, "graders"))
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => {
      const g = splitFrontmatter(fs.readFileSync(path.join(dir, "graders", f), "utf8"));
      return { id: f.replace(/\.md$/, ""), weight: Number(g.meta.weight || 1), text: g.body };
    });
  return {
    name,
    dir,
    prompt: body,
    graders,
    maxTurns: meta.max_turns || "30",
    timeoutMs: Number(meta.timeout_seconds || 600) * 1000,
    tools: meta.allowed_tools || [],
  };
}

function run(file, args, { input = "", ...opts }) {
  return new Promise((resolve) => {
    const child = execFile(file, args, { maxBuffer: 64 * 1024 * 1024, ...opts }, (error, stdout, stderr) =>
      resolve({ error, stdout, stderr })
    );
    child.stdin.end(input);
  });
}

// The prompt goes in on stdin: a long one passed as an argument overflows the Windows command line.
function claude(prompt, { cwd, tools, maxTurns, timeoutMs, plugin }) {
  const args = ["-p", "--output-format", "stream-json", "--verbose", "--max-turns", String(maxTurns),
    "--no-session-persistence", "--setting-sources", "project", "--allowedTools", ...tools];
  if (plugin) args.push("--plugin-dir", plugin);
  return run(claudeBin, args, { cwd, timeout: timeoutMs, input: prompt });
}

// A session that waits on background subagents ends one result per wake-up: the reply is their texts
// in order (the report may sit in an earlier one), the cost is the last one's running total, and time
// and turns add up across them.
function readTranscript(stdout) {
  const steps = [];
  let result = null;
  let ms = 0;
  let turns = 0;
  const replies = [];
  for (const line of stdout.split("\n")) {
    let ev;
    try {
      ev = JSON.parse(line);
    } catch {
      continue;
    }
    if (ev.type === "result") {
      result = ev;
      ms += ev.duration_ms || 0;
      turns += ev.num_turns || 0;
      if (ev.result) replies.push(ev.result);
    }
    if (ev.type !== "assistant") continue;
    for (const c of ev.message.content || []) {
      if (c.type === "tool_use") steps.push(`${ev.parent_tool_use_id ? "[subagent] " : ""}${c.name} ${JSON.stringify(c.input).slice(0, c.name === "Agent" ? BRIEF_CHARS : 300)}`);
    }
  }
  return { steps, result: result && { ...result, result: replies.join("\n\n"), duration_ms: ms, num_turns: turns } };
}

// The working tree goes into the prompt, so the grader needs no shell.
async function gitState(cwd) {
  const status = await run("git", ["status", "--short"], { cwd });
  if (status.error) return "(not a git repository)";
  const diff = (await run("git", ["diff", "HEAD"], { cwd })).stdout;
  const cut = diff.length > MAX_DIFF_CHARS ? `${diff.slice(0, MAX_DIFF_CHARS)}\n(diff cut at ${MAX_DIFF_CHARS} characters)` : diff;
  return `git status --short:\n${status.stdout || "(clean)"}\ngit diff HEAD:\n${cut || "(none)"}`;
}

async function grade(c, cwd, reply, steps) {
  const prompt = [
    "You grade one run of a coding agent. Judge each criterion only from the evidence below and from the files in the current directory (read them when a criterion is about the code).",
    `The user's request:\n${c.prompt}`,
    `The agent's tool calls, in order:\n${steps.join("\n") || "(none)"}`,
    `The agent's final reply:\n${reply || "(no reply)"}`,
    `The working tree after the run:\n${await gitState(cwd)}`,
    `Criteria:\n${c.graders.map((g) => `[${g.id}] ${g.text}`).join("\n\n")}`,
    'Reply with JSON only: {"results":[{"id":"<criterion id>","pass":true,"evidence":"<one sentence>"}]}',
  ].join("\n\n");
  const out = await claude(prompt, { cwd, tools: GRADER_TOOLS, maxTurns: 20, timeoutMs: 600000, plugin: null });
  const { result } = readTranscript(out.stdout);
  const text = (result && result.result) || "";
  const cost = (result && result.total_cost_usd) || 0;
  // A grader that fails is reported as an error, never scored as a run that failed every criterion.
  try {
    return { results: JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)).results, cost, error: null };
  } catch {
    const why = result ? "reply was not JSON" : (out.error && out.error.message) || out.stderr.slice(0, 200) || "no output";
    return { results: [], cost, error: `grading failed: ${why}` };
  }
}

async function runOne(c, arm, n, outDir) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), `crowbar-eval-${c.name}-`));
  try {
    const scaffold = await run(bash, [path.join(c.dir, "place-files.sh").replace(/\\/g, "/")], { cwd: work });
    if (scaffold.error) throw new Error(`scaffold failed: ${scaffold.stderr || scaffold.error.message}`);

    const out = await claude(c.prompt, { cwd: work, tools: c.tools, maxTurns: c.maxTurns, timeoutMs: c.timeoutMs, plugin: arm.plugin });
    const { steps, result } = readTranscript(out.stdout);
    const graded = await grade(c, work, result && result.result, steps);

    const pass = new Set(graded.results.filter((r) => r.pass).map((r) => r.id));
    const total = c.graders.reduce((s, g) => s + g.weight, 0);
    const record = {
      case: c.name,
      arm: arm.name,
      run: n,
      score: graded.error ? null : c.graders.reduce((s, g) => s + (pass.has(g.id) ? g.weight : 0), 0) / total,
      cost: result ? result.total_cost_usd : null,
      seconds: result ? result.duration_ms / 1000 : null,
      turns: result ? result.num_turns : null,
      gradingCost: graded.cost,
      error: result ? graded.error : `no result: ${out.error ? out.error.message : "empty output"}`,
      results: graded.results,
    };
    const dir = path.join(outDir, c.name, `${arm.name}-${n}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "transcript.jsonl"), out.stdout);
    fs.writeFileSync(path.join(dir, "grading.json"), JSON.stringify(record, null, 2) + "\n");
    console.log(`${c.name} ${arm.name}-${n}: ${pass.size}/${c.graders.length}${record.error ? ` (${record.error})` : ""}`);
    return record;
  } finally {
    // A case may set a per-project mode override for its temp folder; drop it with the folder.
    setMode("reset", { project: true, cwd: work });
    fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 });
  }
}

async function pool(tasks, jobs) {
  const results = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: jobs }, async () => {
      while (next < tasks.length) {
        const record = await tasks[next++]().catch((err) => console.error(err.message));
        if (record) results.push(record);
      }
    })
  );
  return results;
}

function mean(values) {
  const v = values.filter(Number.isFinite);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

function summarize(records, cases, arms) {
  const fmt = (x, d) => (x === null ? "-" : x.toFixed(d));
  const row = (label, rs) => {
    const score = mean(rs.map((r) => (r.score === null ? null : r.score * 100)));
    return `| ${label} | ${score === null ? "-" : `${score.toFixed(0)}%`} | $${fmt(mean(rs.map((r) => r.cost)), 2)} | ${fmt(mean(rs.map((r) => r.seconds)), 0)}s | ${fmt(mean(rs.map((r) => r.turns)), 0)} |`;
  };
  const lines = ["| Case / arm | Score | Cost | Time | Turns |", "|---|---|---|---|---|"];
  for (const c of cases) {
    for (const arm of arms) lines.push(row(`${c} / ${arm}`, records.filter((r) => r.case === c && r.arm === arm)));
  }
  for (const arm of arms) lines.push(row(`**all / ${arm}**`, records.filter((r) => r.arm === arm)));
  const grading = records.reduce((s, r) => s + r.gradingCost, 0);
  lines.push("", `Grading cost: $${grading.toFixed(2)}. Score, cost, time and turns are means per run.`);
  return lines.join("\n");
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const arms = opts.arms.map((a) => {
    const [name, dir] = a.split("=");
    return { name, plugin: a === "with" ? root : dir ? path.resolve(dir) : null };
  });
  const names = opts.cases.length
    ? opts.cases
    : fs.readdirSync(evalsDir).filter((d) => fs.existsSync(path.join(evalsDir, d, "prompt.md")));
  const cases = names.map(loadCase);

  // The "with" arm measures the always-on rules, so they must be on for a new folder.
  const mode = resolveMode({ cwd: os.tmpdir() });
  if (opts.arms.includes("with") && mode.mode !== "on") {
    console.error(`Crowbar rules are ${mode.mode} (${mode.source}); turn them on before running the "with" arm.`);
    process.exit(1);
  }

  const outDir = path.join(evalsDir, "results", new Date().toISOString().replace(/[:.]/g, "-"));
  fs.mkdirSync(outDir, { recursive: true });
  const tasks = [];
  for (const c of cases) {
    for (const arm of arms) {
      for (let n = 1; n <= opts.runs; n++) tasks.push(() => runOne(c, arm, n, outDir));
    }
  }
  const records = await pool(tasks, opts.jobs);
  const summary = summarize(records, cases.map((c) => c.name), arms.map((a) => a.name));
  fs.writeFileSync(path.join(outDir, "summary.md"), summary + "\n");
  console.log(`\n${summary}\n\nResults: ${outDir}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
