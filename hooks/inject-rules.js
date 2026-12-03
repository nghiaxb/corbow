// Injects the core rules into the main session and subagents according to Corbow's mode.
// Usage: node inject-rules.js <SessionStart|SubagentStart>. The event comes as an argument
// because reading stdin can hang on Windows.
const rules = require("./rules");
const { resolveMode } = require("./state");

const event = process.argv[2] || "SessionStart";
const info = resolveMode();

function sessionBanner(info) {
  const suffix = info.source === "default" ? "" : ` (${info.source})`;
  const warn = info.warnings.length ? ` [warning: ${info.warnings.join("; ")}]` : "";
  if (info.mode === "on") return `Corbow rules: ON${suffix}${warn}`;
  if (info.mode === "main") return `Corbow rules: MAIN only${suffix} — subagents skipped${warn}`;
  return `Corbow rules: OFF${suffix} — run /corbow:mode on to re-enable${warn}`;
}

if (event === "SubagentStart") {
  if (info.mode !== "on") process.exit(0);
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: event, additionalContext: rules() },
    })
  );
  process.exit(0);
}

const payload = { systemMessage: sessionBanner(info) };
if (info.mode === "on" || info.mode === "main") {
  payload.hookSpecificOutput = { hookEventName: event, additionalContext: rules() };
}
process.stdout.write(JSON.stringify(payload));
