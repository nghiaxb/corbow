// The core rules as plain text: skills/corbow/SKILL.md, the single source, without its frontmatter.
const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "..", "skills", "corbow", "SKILL.md");

module.exports = () =>
  fs.readFileSync(file, "utf8").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").trim();
