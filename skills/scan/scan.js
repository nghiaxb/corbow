// Zero-dependency, language-agnostic static probe for Corbow scan.
// Detects signals linters usually miss (git hotspots, duplicate blocks, leftover markers,
// debug leftovers, unused dependencies, orphaned assets) without fragile syntax parsers.
// Read-only: changes no files.
// Usage: node skills/scan/scan.js [dir] [--diff [ref]] [--json] [--dup-lines N] [--limit N]
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const SOURCE_EXTS = new Set([
  ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx",
  ".py", ".go", ".rs", ".java", ".kt", ".cs", ".rb", ".php", ".swift", ".c", ".cc", ".cpp", ".h",
]);
const ASSET_EXTS = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".ico",
  ".woff", ".woff2", ".ttf", ".otf",
  ".mp3", ".wav", ".mp4", ".webm", ".pdf",
]);
const REPO_SKIP_DIRS = new Set([
  ".git", "node_modules", ".venv", "venv", "__pycache__",
  "dist", "build", "target", "coverage", ".next", ".nuxt", ".cache", "vendor",
]);
const SOURCE_SKIP_DIRS = new Set([
  ...REPO_SKIP_DIRS,
  "generated", "__generated__", "migrations",
]);
const LOCKFILES = new Set([
  "package-lock.json", "yarn.lock", "pnpm-lock.yaml", "bun.lock", "bun.lockb",
  "uv.lock", "poetry.lock", "pipfile.lock", "cargo.lock", "composer.lock",
  "gemfile.lock", "go.sum", "flake.lock",
]);
const PY_IMPORT_ALIASES = {
  "pyyaml": ["yaml"],
  "pillow": ["pil"],
  "beautifulsoup4": ["bs4"],
  "scikit-learn": ["sklearn"],
  "opencv-python": ["cv2"],
  "opencv-python-headless": ["cv2"],
  "opencv-contrib-python": ["cv2"],
  "pywebview": ["webview"],
  "pymupdf": ["fitz"],
  "pycryptodome": ["crypto"],
  "pycryptodomex": ["cryptodome"],
  "pyjwt": ["jwt"],
  "psycopg2-binary": ["psycopg2"],
  "mysqlclient": ["mysqldb"],
  "attrs": ["attr"],
  "protobuf": ["google.protobuf"],
  "google-genai": ["google.genai", "genai"],
  "google-generativeai": ["google.generativeai"],
  "websocket-client": ["websocket"],
};
const MAX_FILE_BYTES = 512 * 1024;
const GIT_MAX_BUFFER = 64 * 1024 * 1024;
const MAX_BOILERPLATE_OCCS = 30;

function parseArgs(argv) {
  const opts = { dir: ".", json: false, diff: null, dupLines: 6, limit: 15 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opts.json = true;
    else if (a === "--diff") opts.diff = argv[i + 1] && !argv[i + 1].startsWith("-") ? argv[++i] : "HEAD";
    else if (a === "--dup-lines") opts.dupLines = Math.max(4, Number(argv[++i]) || 6);
    else if (a === "--limit") opts.limit = Math.max(1, Number(argv[++i]) || 15);
    else if (a === "-h" || a === "--help") {
      console.log("Usage: node scan.js [dir] [--diff [ref]] [--json] [--dup-lines N] [--limit N]");
      process.exit(0);
    } else if (!a.startsWith("-")) {
      opts.dir = a;
    }
  }
  return opts;
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isTestFile(rel) {
  const norm = rel.replace(/\\/g, "/");
  return (
    /(^|\/)(tests?|__tests__|spec|specs|evals|fixtures)\//i.test(norm) ||
    /\.(test|spec)\.[^./]+$/i.test(norm) ||
    /(^|\/)test[-_][^/]+\.[^./]+$/i.test(norm)
  );
}

function inSkipDir(rel, skipSet) {
  return rel.replace(/\\/g, "/").split("/").some((p) => skipSet.has(p));
}

function isEligibleSource(rel, size) {
  const norm = rel.replace(/\\/g, "/");
  const ext = path.extname(norm).toLowerCase();
  if (!SOURCE_EXTS.has(ext)) return false;
  if (/\.(min|generated|pb|g)\.[^./]+$/i.test(norm) || /\.d\.ts$/i.test(norm)) return false;
  if (inSkipDir(norm, SOURCE_SKIP_DIRS)) return false;
  return size > 0 && size <= MAX_FILE_BYTES;
}

function gitExec(root, args) {
  return execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: GIT_MAX_BUFFER,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function isGitWorkTree(root) {
  try {
    return gitExec(root, ["rev-parse", "--is-inside-work-tree"]).trim() === "true";
  } catch {
    return false;
  }
}

function listAllRepoFiles(root) {
  let raw;
  if (isGitWorkTree(root)) {
    const splitZ = (s) => s.split("\0").filter(Boolean);
    raw = [
      ...new Set([
        ...splitZ(gitExec(root, ["ls-files", "-z"])),
        ...splitZ(gitExec(root, ["ls-files", "--others", "--exclude-standard", "-z"])),
      ]),
    ];
  } else {
    raw = [];
    function walk(dir) {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        if (ent.isDirectory()) {
          if (!REPO_SKIP_DIRS.has(ent.name)) walk(path.join(dir, ent.name));
        } else if (ent.isFile()) {
          raw.push(path.relative(root, path.join(dir, ent.name)).replace(/\\/g, "/"));
        }
      }
    }
    walk(root);
  }

  const out = [];
  for (const rel of raw.sort()) {
    const norm = rel.replace(/\\/g, "/");
    if (inSkipDir(norm, REPO_SKIP_DIRS)) continue;
    try {
      const st = fs.statSync(path.join(root, norm));
      if (st.isFile()) out.push({ rel: norm, size: st.size, ext: path.extname(norm).toLowerCase() });
    } catch {
      // Skip broken symlinks or removed files
    }
  }
  return out;
}

function readTextIfEligible(root, file) {
  if (file.size === 0 || file.size > MAX_FILE_BYTES) return null;
  if (ASSET_EXTS.has(file.ext) && file.ext !== ".svg") return null;
  if (LOCKFILES.has(path.basename(file.rel).toLowerCase())) return null;
  try {
    const buf = fs.readFileSync(path.join(root, file.rel));
    const sampleLen = Math.min(buf.length, 4096);
    for (let i = 0; i < sampleLen; i++) {
      if (buf[i] === 0) return null;
    }
    return buf.toString("utf8");
  } catch {
    return null;
  }
}

function changedFiles(root, ref) {
  try {
    const splitZ = (s) => s.split("\0").filter(Boolean).map((p) => p.replace(/\\/g, "/"));
    return new Set([
      ...splitZ(gitExec(root, ["diff", "--relative", "--name-only", "-z", ref])),
      ...splitZ(gitExec(root, ["ls-files", "--others", "--exclude-standard", "-z"])),
    ]);
  } catch (err) {
    const detail = (err.stderr ? err.stderr.toString("utf8").trim().split(/\r?\n/)[0] : "") || err.message;
    throw new Error(`--diff failed for ref "${ref}" in ${root}: ${detail}`);
  }
}

function scanHotspots(root, eligibleProdSet) {
  try {
    const prefix = gitExec(root, ["rev-parse", "--show-prefix"]).trim().replace(/\\/g, "/");
    const out = gitExec(root, ["-c", "core.quotepath=false", "log", "-n", "100", "--name-only", "--pretty=format:", "--", "."]);
    const counts = new Map();
    for (const raw of out.split(/\r?\n/)) {
      let f = raw.trim().replace(/\\/g, "/");
      if (!f) continue;
      if (prefix) {
        if (!f.startsWith(prefix)) continue;
        f = f.slice(prefix.length);
      }
      if (!f || !eligibleProdSet.has(f)) continue;
      counts.set(f, (counts.get(f) || 0) + 1);
    }
    return [...counts.entries()]
      .filter(([, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([file, commits]) => ({ file, commits }));
  } catch {
    return [];
  }
}

function isCommentLine(trimmed, ext) {
  if (!trimmed) return true;
  if (ext === ".py" || ext === ".rb") return trimmed.startsWith("#");
  return trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*");
}

function isImportLine(trimmed, ext) {
  if (ext === ".py") return /^(from\s+\S+\s+import|import\s+\S+)/.test(trimmed);
  if (ext === ".go") return /^import\b/.test(trimmed);
  if (ext === ".rs") return /^use\s+/.test(trimmed);
  return /^(import\s|export\s+\{.*\}\s+from\s|const\s+.*=\s*require\(|using\s+|#include\s)/.test(trimmed);
}

function findLineCommentStart(trimmed) {
  let pos = 0;
  while (true) {
    const idx = trimmed.indexOf("//", pos);
    if (idx < 0) return -1;
    if (idx === 0 || trimmed[idx - 1] !== ":") return idx;
    pos = idx + 2;
  }
}

function scanLeftoverMarkers(rel, lines, ext) {
  const hits = [];
  const markerRe = /\b(deprecated|do not use|backward[- ]?compat|compat(?:ibility)?\s+(?:shim|alias|wrapper)|legacy\s+(?:shim|alias|wrapper|fallback|compat)|temporary\s+(?:fix|patch|workaround|hack)|(?:TODO|FIXME)\b.*\bremove\b)/i;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    let commentPart = "";
    if (ext === ".py" || ext === ".rb") {
      const idx = trimmed.indexOf("#");
      if (idx >= 0) commentPart = trimmed.slice(idx);
    } else if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
      commentPart = trimmed;
    } else {
      const idx = findLineCommentStart(trimmed);
      if (idx >= 0) commentPart = trimmed.slice(idx);
    }
    if (commentPart && markerRe.test(commentPart)) {
      hits.push({ file: rel, line: i + 1, snippet: commentPart.slice(0, 120) });
    }
  }
  return hits;
}

function scanDebugLeftovers(rel, lines) {
  const hits = [];
  const re = /(\[DBG-[0-9a-fA-F]{3,}\]|(?:^\s*|[;{}]\s*)debugger\s*(?:;|}|\/\/|\/\*|$)|\bpdb\.set_trace\s*\(|\bbreakpoint\s*\()/;
  for (let i = 0; i < lines.length; i++) {
    if (re.test(lines[i])) {
      hits.push({ file: rel, line: i + 1, snippet: lines[i].trim().slice(0, 120) });
    }
  }
  return hits;
}

function hashWindow(text) {
  return crypto.createHash("sha1").update(text).digest("base64url").slice(0, 16);
}

function scanDuplicates(fileEntries, dupLines) {
  const windowMap = new Map();
  for (const { rel, lines, ext } of fileEntries) {
    const norm = [];
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].trim().replace(/\s+/g, " ");
      if (!t || t.length < 12) continue;
      if (isCommentLine(t, ext) || isImportLine(t, ext)) continue;
      norm.push({ line: i + 1, text: t });
    }
    for (let i = 0; i <= norm.length - dupLines; i++) {
      const key = hashWindow(norm.slice(i, i + dupLines).map((x) => x.text).join("\n"));
      let list = windowMap.get(key);
      if (!list) {
        list = [];
        windowMap.set(key, list);
      }
      if (list.length <= MAX_BOILERPLATE_OCCS) {
        list.push({ file: rel, idx: i, startLine: norm[i].line, endLine: norm[i + dupLines - 1].line });
      }
    }
  }

  const pairGroups = new Map();
  for (const occs of windowMap.values()) {
    if (occs.length < 2 || occs.length > MAX_BOILERPLATE_OCCS) continue;
    const first = occs[0];
    for (let k = 1; k < occs.length; k++) {
      const other = occs[k];
      if (first.file === other.file && Math.abs(first.idx - other.idx) < dupLines) continue;
      const pairKey = `${first.file}::${other.file}`;
      let list = pairGroups.get(pairKey);
      if (!list) {
        list = [];
        pairGroups.set(pairKey, list);
      }
      list.push({ a: first, b: other });
    }
  }

  const merged = [];
  for (const pairs of pairGroups.values()) {
    pairs.sort((x, y) => x.a.idx - y.a.idx || x.b.idx - y.b.idx);
    const groupMerged = [];
    for (const p of pairs) {
      const prev = groupMerged.find(
        (m) =>
          p.a.idx - p.b.idx === m.idxAStart - m.idxBStart &&
          p.a.idx >= m.idxAStart &&
          p.a.idx <= m.idxAEnd + 1
      );
      if (prev) {
        prev.idxAEnd = Math.max(prev.idxAEnd, p.a.idx + dupLines - 1);
        prev.idxBEnd = Math.max(prev.idxBEnd, p.b.idx + dupLines - 1);
        prev.lineAEnd = Math.max(prev.lineAEnd, p.a.endLine);
        prev.lineBEnd = Math.max(prev.lineBEnd, p.b.endLine);
        prev.normLines = prev.idxAEnd - prev.idxAStart + 1;
      } else {
        groupMerged.push({
          fileA: p.a.file,
          lineAStart: p.a.startLine,
          lineAEnd: p.a.endLine,
          idxAStart: p.a.idx,
          idxAEnd: p.a.idx + dupLines - 1,
          fileB: p.b.file,
          lineBStart: p.b.startLine,
          lineBEnd: p.b.endLine,
          idxBStart: p.b.idx,
          idxBEnd: p.b.idx + dupLines - 1,
          normLines: dupLines,
        });
      }
    }
    merged.push(...groupMerged);
  }

  merged.sort((x, y) => y.normLines - x.normLines);
  return merged.map(({ fileA, lineAStart, lineAEnd, fileB, lineBStart, lineBEnd, normLines }) => ({
    a: `${fileA}:${lineAStart}-${lineAEnd}`,
    b: `${fileB}:${lineBStart}-${lineBEnd}`,
    lines: normLines,
  }));
}

function isDepManifest(rel) {
  const base = path.basename(rel).toLowerCase();
  return base === "package.json" || base === "pyproject.toml" || /^requirements(?:[-_.a-z0-9]*)?\.txt$/.test(base);
}

function parsePyProjectDeps(text) {
  const deps = [];
  const start = text.match(/^\s*\[project\]\s*(?:#.*)?$/m);
  if (!start) return deps;
  let section = text.slice(start.index + start[0].length);
  const nextHeader = section.match(/^\s*\[[^\]]+\]\s*(?:#.*)?$/m);
  if (nextHeader) section = section.slice(0, nextHeader.index);
  const depStart = section.match(/^\s*dependencies\s*=\s*\[/m);
  if (!depStart) return deps;

  let i = depStart.index + depStart[0].length;
  let depth = 1;
  while (i < section.length && depth > 0) {
    const ch = section[i];
    if (ch === "#") {
      while (i < section.length && section[i] !== "\n") i++;
    } else if (ch === '"' || ch === "'") {
      const quote = ch;
      let val = "";
      i++;
      while (i < section.length && section[i] !== quote) {
        if (quote === '"' && section[i] === "\\" && i + 1 < section.length) {
          val += section[i + 1];
          i += 2;
        } else {
          val += section[i++];
        }
      }
      if (depth === 1) {
        const name = val.trim().split(/[\s[<>=!~;@]/)[0];
        if (name) deps.push(name);
      }
      i++;
    } else if (ch === "[") {
      depth++;
      i++;
    } else if (ch === "]") {
      depth--;
      i++;
    } else {
      i++;
    }
  }
  return deps;
}

function parseRequirementsDeps(text) {
  const deps = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line || line.startsWith("-")) continue;
    const name = line.split(/[\s[<>=!~;@]/)[0];
    if (name && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(name)) deps.push(name);
  }
  return deps;
}

function depSearchTerms(name, ecosystem) {
  const low = name.toLowerCase();
  const terms = new Set([low]);
  if (ecosystem === "py") {
    terms.add(low.replace(/-/g, "_"));
    if (PY_IMPORT_ALIASES[low]) {
      for (const alias of PY_IMPORT_ALIASES[low]) terms.add(alias.toLowerCase());
    }
    if (low.startsWith("python-") && low.length > 7) {
      const bare = low.slice(7);
      terms.add(bare);
      terms.add(bare.replace(/-/g, "_"));
    }
  }
  return [...terms];
}

function scanUnusedDependencies(textFiles, scopeSet) {
  const hits = [];
  const searchPool = textFiles.filter((tf) => !isDepManifest(tf.rel));

  for (const tf of textFiles) {
    if (isTestFile(tf.rel) || !isDepManifest(tf.rel)) continue;
    if (scopeSet && !scopeSet.has(tf.rel)) continue;
    const base = path.basename(tf.rel).toLowerCase();
    let deps = [];
    let ecosystem = "py";
    let extraHaystack = "";

    if (base === "package.json") {
      ecosystem = "npm";
      try {
        const pkg = JSON.parse(tf.text);
        deps = Object.keys(pkg.dependencies || {});
        if (pkg.scripts && typeof pkg.scripts === "object") {
          extraHaystack = Object.values(pkg.scripts).join("\n").toLowerCase();
        }
      } catch {
        continue;
      }
    } else if (base === "pyproject.toml") {
      deps = parsePyProjectDeps(tf.text);
    } else {
      deps = parseRequirementsDeps(tf.text);
    }

    for (const dep of deps) {
      const terms = depSearchTerms(dep, ecosystem);
      const re = new RegExp(`(?<![a-z0-9_-])(?:${terms.map(escapeRe).join("|")})(?![a-z0-9_-])`, "i");
      let used = Boolean(extraHaystack && terms.some((t) => extraHaystack.includes(t)) && re.test(extraHaystack));
      if (!used) {
        for (const other of searchPool) {
          if (terms.some((t) => other.lower.includes(t)) && re.test(other.lower)) {
            used = true;
            break;
          }
        }
      }
      if (!used) hits.push({ manifest: tf.rel, name: dep });
    }
  }

  return hits;
}

function scanOrphanedAssets(allRepoFiles, textFiles, scopeSet) {
  const hits = [];
  for (const f of allRepoFiles) {
    if (!ASSET_EXTS.has(f.ext) || isTestFile(f.rel)) continue;
    if (scopeSet && !scopeSet.has(f.rel)) continue;
    const base = path.basename(f.rel).toLowerCase();
    const encoded = base.includes(" ") ? encodeURIComponent(base).toLowerCase() : null;
    const needles = encoded ? [base, encoded] : [base];
    const re = new RegExp(`(?<![a-z0-9._-])(?:${needles.map(escapeRe).join("|")})(?![a-z0-9_-])`, "i");

    let used = false;
    for (const tf of textFiles) {
      if (tf.rel === f.rel) continue;
      if (needles.some((n) => tf.lower.includes(n)) && re.test(tf.lower)) {
        used = true;
        break;
      }
    }
    if (!used) hits.push({ file: f.rel, bytes: f.size });
  }
  return hits.sort((a, b) => b.bytes - a.bytes || a.file.localeCompare(b.file));
}

function formatBytes(n) {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${n} B`;
}

function scanRepo(opts) {
  const root = path.resolve(opts.dir);
  const allRepoFiles = listAllRepoFiles(root);
  const scopeSet = opts.diff ? changedFiles(root, opts.diff) : null;
  const textFiles = [];
  const prodEntries = [];
  let totalSourceFiles = 0;

  for (const f of allRepoFiles) {
    const text = readTextIfEligible(root, f);
    if (text !== null) {
      textFiles.push({ rel: f.rel, text: isDepManifest(f.rel) ? text : null, lower: text.toLowerCase() });
    }
    if (isEligibleSource(f.rel, f.size)) {
      totalSourceFiles++;
      if (!isTestFile(f.rel) && text !== null) {
        prodEntries.push({ rel: f.rel, lines: text.split(/\r?\n/), ext: f.ext });
      }
    }
  }

  const targetEntries = scopeSet ? prodEntries.filter((e) => scopeSet.has(e.rel)) : prodEntries;
  const targetSet = new Set(targetEntries.map((e) => e.rel));
  const leftoverMarkers = [];
  const debugLeftovers = [];
  for (const { rel, lines, ext } of targetEntries) {
    leftoverMarkers.push(...scanLeftoverMarkers(rel, lines, ext));
    debugLeftovers.push(...scanDebugLeftovers(rel, lines));
  }

  const hotspots = scanHotspots(root, targetSet);
  let duplicateBlocks = scanDuplicates(prodEntries, opts.dupLines);
  if (scopeSet) {
    duplicateBlocks = duplicateBlocks.filter((d) => scopeSet.has(d.a.split(":")[0]) || scopeSet.has(d.b.split(":")[0]));
  }
  const unusedDependencies = scanUnusedDependencies(textFiles, scopeSet);
  const orphanedAssets = scanOrphanedAssets(allRepoFiles, textFiles, scopeSet);

  return {
    root,
    filesScanned: targetEntries.length,
    totalSourceFiles,
    hotspots,
    debugLeftovers,
    leftoverMarkers,
    duplicateBlocks,
    unusedDependencies,
    orphanedAssets,
  };
}

function formatReport(res, limit) {
  const out = [`Corbow static probe: ${res.filesScanned} source files (${res.totalSourceFiles} incl. tests)`, ""];
  const section = (title, items, fmt) => {
    out.push(`## ${title} (${items.length})`);
    if (!items.length) {
      out.push("- none", "");
      return;
    }
    for (const item of items.slice(0, limit)) out.push(`- ${fmt(item)}`);
    if (items.length > limit) out.push(`- ... and ${items.length - limit} more`);
    out.push("");
  };

  section("Hotspots (last 100 commits)", res.hotspots, (x) => `${x.file} (${x.commits} commits)`);
  section("Debug leftovers", res.debugLeftovers, (x) => `${x.file}:${x.line} — \`${x.snippet}\``);
  section("Leftover markers", res.leftoverMarkers, (x) => `${x.file}:${x.line} — ${x.snippet}`);
  section("Duplicate blocks", res.duplicateBlocks, (x) => `${x.a} <-> ${x.b} (${x.lines} normalized lines)`);
  section("Unused dependency candidates", res.unusedDependencies, (x) => `${x.name} (${x.manifest})`);
  section("Orphaned asset candidates", res.orphanedAssets, (x) => `${x.file} (${formatBytes(x.bytes)})`);
  return out.join("\n").trim();
}

if (require.main === module) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    const res = scanRepo(opts);
    if (opts.json) console.log(JSON.stringify(res, null, 2));
    else console.log(formatReport(res, opts.limit));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

module.exports = { scanRepo, formatReport };
