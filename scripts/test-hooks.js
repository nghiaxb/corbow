const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const modeScript = path.join(root, "hooks", "mode.js");
const injectScript = path.join(root, "hooks", "inject-rules.js");

function makeSandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "crowbar-hooks-"));
  const home = path.join(dir, "home");
  const repoA = path.join(dir, "repo-a");
  const repoB = path.join(dir, "repo-b");
  fs.mkdirSync(home, { recursive: true });
  fs.mkdirSync(repoA, { recursive: true });
  fs.mkdirSync(repoB, { recursive: true });
  return {
    dir,
    home,
    repoA,
    repoB,
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true }),
  };
}

function runScript(script, args, { cwd, home, extraEnv = {} }) {
  const env = { ...process.env, HOME: home, USERPROFILE: home, ...extraEnv };
  if (!("CROWBAR_RULES" in extraEnv)) delete env.CROWBAR_RULES;
  return execFileSync(process.execPath, [script, ...args], {
    cwd,
    env,
    encoding: "utf8",
  });
}

test("default mode is ON for SessionStart and SubagentStart with status banner", () => {
  const sb = makeSandbox();
  try {
    const status = runScript(modeScript, ["status"], { cwd: sb.repoA, home: sb.home });
    assert.match(status, /Crowbar always-on rules: ON/);
    assert.match(status, /Active source: default/);

    const session = JSON.parse(runScript(injectScript, ["SessionStart"], { cwd: sb.repoA, home: sb.home }));
    assert.equal(session.systemMessage, undefined);
    assert.equal(session.hookSpecificOutput.hookEventName, "SessionStart");
    assert.match(session.hookSpecificOutput.additionalContext, /# Crowbar/);

    const sub = JSON.parse(runScript(injectScript, ["SubagentStart"], { cwd: sb.repoA, home: sb.home }));
    assert.equal(sub.systemMessage, undefined);
    assert.equal(sub.hookSpecificOutput.hookEventName, "SubagentStart");
    assert.match(sub.hookSpecificOutput.additionalContext, /# Crowbar/);
  } finally {
    sb.cleanup();
  }
});

test("global off suppresses rules everywhere and shows OFF banner on SessionStart", () => {
  const sb = makeSandbox();
  try {
    const out = runScript(modeScript, ["off"], { cwd: sb.repoA, home: sb.home });
    assert.match(out, /Crowbar always-on rules: OFF/);
    assert.match(out, /Active source: global/);

    const session = JSON.parse(runScript(injectScript, ["SessionStart"], { cwd: sb.repoA, home: sb.home }));
    assert.match(session.systemMessage, /Crowbar rules: OFF \(global\) — run \/crowbar:mode on to re-enable/);
    assert.equal(session.hookSpecificOutput, undefined);

    const sub = runScript(injectScript, ["SubagentStart"], { cwd: sb.repoA, home: sb.home });
    assert.equal(sub, "");

    runScript(modeScript, ["on"], { cwd: sb.repoA, home: sb.home });
    assert.equal(fs.existsSync(path.join(sb.home, ".crowbar", "state.json")), false);
  } finally {
    sb.cleanup();
  }
});

test("main mode injects on SessionStart only and skips SubagentStart", () => {
  const sb = makeSandbox();
  try {
    runScript(modeScript, ["main"], { cwd: sb.repoA, home: sb.home });

    const session = JSON.parse(runScript(injectScript, ["SessionStart"], { cwd: sb.repoA, home: sb.home }));
    assert.match(session.systemMessage, /Crowbar rules: MAIN only \(global\)/);
    assert.match(session.hookSpecificOutput.additionalContext, /# Crowbar/);

    const sub = runScript(injectScript, ["SubagentStart"], { cwd: sb.repoA, home: sb.home });
    assert.equal(sub, "");
  } finally {
    sb.cleanup();
  }
});

test("per-project override isolates one repo and reset restores inheritance", () => {
  const sb = makeSandbox();
  try {
    runScript(modeScript, ["off", "--project"], { cwd: sb.repoA, home: sb.home });

    const sessionA = JSON.parse(runScript(injectScript, ["SessionStart"], { cwd: sb.repoA, home: sb.home }));
    assert.match(sessionA.systemMessage, /Crowbar rules: OFF \(project\) — run \/crowbar:mode reset --project to re-enable/);
    assert.equal(sessionA.hookSpecificOutput, undefined);

    const sessionB = JSON.parse(runScript(injectScript, ["SessionStart"], { cwd: sb.repoB, home: sb.home }));
    assert.equal(sessionB.systemMessage, undefined);
    assert.match(sessionB.hookSpecificOutput.additionalContext, /# Crowbar/);

    // Resetting project A clears state cleanly and leaves no dotfiles in repoA.
    runScript(modeScript, ["reset", "--project"], { cwd: sb.repoA, home: sb.home });
    assert.deepEqual(fs.readdirSync(sb.repoA), []);
    assert.equal(fs.existsSync(path.join(sb.home, ".crowbar", "state.json")), false);
  } finally {
    sb.cleanup();
  }
});

test("project override set at the repo root applies in its subfolders", () => {
  const sb = makeSandbox();
  try {
    fs.mkdirSync(path.join(sb.repoA, ".git"));
    const sub = path.join(sb.repoA, "src", "lib");
    fs.mkdirSync(sub, { recursive: true });
    runScript(modeScript, ["off", "--project"], { cwd: sb.repoA, home: sb.home });

    const session = JSON.parse(runScript(injectScript, ["SessionStart"], { cwd: sub, home: sb.home }));
    assert.match(session.systemMessage, /Crowbar rules: OFF \(project\)/);
    assert.equal(session.hookSpecificOutput, undefined);
  } finally {
    sb.cleanup();
  }
});

test("CROWBAR_RULES env overrides persisted state and malformed state.json fails open safely", () => {
  const sb = makeSandbox();
  try {
    const stateFile = path.join(sb.home, ".crowbar", "state.json");
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    fs.writeFileSync(stateFile, "{bad json", "utf8");

    const degraded = JSON.parse(runScript(injectScript, ["SessionStart"], { cwd: sb.repoA, home: sb.home }));
    assert.match(degraded.systemMessage, /Crowbar rules: ON \[warning: invalid JSON/);
    assert.match(degraded.hookSpecificOutput.additionalContext, /# Crowbar/);

    const envOff = JSON.parse(
      runScript(injectScript, ["SessionStart"], {
        cwd: sb.repoA,
        home: sb.home,
        extraEnv: { CROWBAR_RULES: "off" },
      })
    );
    assert.match(envOff.systemMessage, /Crowbar rules: OFF \(env\) — unset CROWBAR_RULES to re-enable/);
    assert.equal(envOff.hookSpecificOutput, undefined);
  } finally {
    sb.cleanup();
  }
});

test("invalid mode exits non-zero", () => {
  const sb = makeSandbox();
  try {
    assert.throws(
      () => runScript(modeScript, ["bogus"], { cwd: sb.repoA, home: sb.home }),
      /Invalid mode "bogus"/
    );
  } finally {
    sb.cleanup();
  }
});
