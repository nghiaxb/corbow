// Writes the always-on rule files that other agents read, from skills/corbow/SKILL.md,
// and checks that every plugin manifest has the same version.
//   node scripts/sync-rules.js          write them
//   node scripts/sync-rules.js --check  exit 1 if any is out of date (CI)
const fs = require("fs");
const path = require("path");
const rules = require("../hooks/rules");

const root = path.join(__dirname, "..");
const note =
  "<!-- Generated from skills/corbow/SKILL.md by scripts/sync-rules.js. Edit that file, then run the script. -->";
const body = `${note}\n\n${rules()}\n`;

const targets = {
  "AGENTS.md": body,
  "rules/corbow.md": "---\ntrigger: always_on\n---\n\n" + body,
  ".cursor/rules/corbow.mdc":
    "---\ndescription: Corbow engineering rules: trace the data, change in one sweep, verify against an independent source.\nalwaysApply: true\n---\n\n" +
    body,
};

const check = process.argv.includes("--check");
let stale = 0;
for (const [rel, text] of Object.entries(targets)) {
  const file = path.join(root, rel);
  const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (current === text) continue;
  if (check) {
    console.error(`${rel} is out of date: run node scripts/sync-rules.js`);
    stale++;
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    console.log(`wrote ${rel}`);
  }
}
// Every agent's manifest carries its own version; they must move together.
const manifests = [
  ".claude-plugin/plugin.json",
  ".codex-plugin/plugin.json",
  ".antigravity-plugin/plugin.json",
  "gemini-extension.json",
];
const versions = manifests.map((rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8")).version);
if (new Set(versions).size > 1) {
  manifests.forEach((rel, i) => console.error(`${rel}: ${versions[i]}`));
  console.error("versions differ: set the same version in every manifest above");
  stale++;
}

process.exit(stale ? 1 : 0);
