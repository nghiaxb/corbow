// CLI to inspect or toggle Corbow's Claude Code always-on rules mode.
// Usage:
//   node hooks/mode.js [status]
//   node hooks/mode.js <on|main|off|reset> [--project]
const { resolveMode, setMode } = require("./state");

const DESCRIPTIONS = {
  on: "ON (main session + subagents)",
  main: "MAIN only (main session; subagents skipped)",
  off: "OFF (always-on rules disabled; skills still work)",
};

function formatStatus(info) {
  const lines = [
    `Corbow always-on rules: ${DESCRIPTIONS[info.mode]}`,
    `Active source: ${info.source} (global: ${info.globalMode}, project: ${info.projectMode || "inherit"})`,
    `Project: ${info.cwd}`,
    `State file: ${info.stateFile}${info.stateExists ? "" : " (default, not created)"}`,
  ];
  for (const w of info.warnings) lines.push(`Warning: ${w}`);
  return lines.join("\n");
}

function main(argv = process.argv.slice(2)) {
  const args = [];
  let project = false;
  for (const arg of argv) {
    if (arg === "--project" || arg === "--here" || arg === "-p") {
      project = true;
    } else if (arg === "-h" || arg === "--help") {
      console.log("Usage: node hooks/mode.js [status | on | main | off | reset] [--project]");
      process.exit(0);
    } else {
      args.push(arg);
    }
  }

  const cmd = (args[0] || "status").toLowerCase();
  if (args.length > 1) {
    console.error("Too many arguments. Usage: node hooks/mode.js [status | on | main | off | reset] [--project]");
    process.exit(1);
  }

  if (cmd !== "status") {
    try {
      setMode(cmd, { project });
    } catch (err) {
      console.error(err.message);
      process.exit(1);
    }
  }

  const info = resolveMode();
  console.log(formatStatus(info));
  if (cmd !== "status") {
    console.log("Note: applies to new subagents immediately, and to the main session after /clear, /compact, or restart.");
  }
}

if (require.main === module) main();

module.exports = { formatStatus };
