// Injects the core rules every session, like a global CLAUDE.md.
// skills/corbow/SKILL.md is the single source: strip its frontmatter and print the body.
const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "..", "skills", "corbow", "SKILL.md");
const body = fs.readFileSync(file, "utf8").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");

process.stdout.write(JSON.stringify({
  hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: body.trim() },
}));
