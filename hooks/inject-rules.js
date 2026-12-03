// Injects the core rules into the main session and every subagent, like a global CLAUDE.md.
// Usage: node inject-rules.js <SessionStart|SubagentStart>. The event comes as an argument
// because reading stdin can hang on Windows.
const rules = require("./rules");

const event = process.argv[2] || "SessionStart";

process.stdout.write(JSON.stringify({
  hookSpecificOutput: { hookEventName: event, additionalContext: rules() },
}));
