// Persistent state for Crowbar's Claude Code always-on rules hook.
// Stored outside any repo at ~/.crowbar/state.json; precedence:
//   CROWBAR_RULES env > project override > global mode > "on"
const fs = require("fs");
const os = require("os");
const path = require("path");

const MODES = new Set(["on", "main", "off"]);

function normalizeMode(value) {
  if (typeof value !== "string") return null;
  const v = value.trim().toLowerCase();
  return MODES.has(v) ? v : null;
}

// The repo root (nearest folder holding .git), so a session opened in a subfolder
// shares the repo's override; outside a repo, the folder itself.
function projectRoot(cwd) {
  const start = path.resolve(cwd || process.cwd());
  for (let dir = start; ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, ".git"))) return dir;
    if (path.dirname(dir) === dir) return start;
  }
}

function projectKey(cwd) {
  const root = projectRoot(cwd);
  return process.platform === "win32" ? root.toLowerCase() : root;
}

function stateFilePath(homeDir = os.homedir()) {
  return path.join(homeDir, ".crowbar", "state.json");
}

function readState(homeDir = os.homedir()) {
  const file = stateFilePath(homeDir);
  if (!fs.existsSync(file)) return { data: {}, exists: false, warning: null };
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    const data = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    return { data, exists: true, warning: null };
  } catch (err) {
    return { data: {}, exists: true, warning: `invalid JSON in ${file}: ${err.message}` };
  }
}

function writeState(data, homeDir = os.homedir()) {
  const file = stateFilePath(homeDir);
  const clean = {};
  const globalMode = normalizeMode(data.mode);
  if (globalMode && globalMode !== "on") clean.mode = globalMode;

  if (data.projects && typeof data.projects === "object") {
    const projects = {};
    for (const [k, v] of Object.entries(data.projects)) {
      const m = normalizeMode(v);
      if (m) projects[k] = m;
    }
    if (Object.keys(projects).length > 0) clean.projects = projects;
  }

  if (Object.keys(clean).length === 0) {
    if (fs.existsSync(file)) fs.unlinkSync(file);
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(clean, null, 2) + "\n", "utf8");
}

function resolveMode({ cwd = process.cwd(), env = process.env, homeDir = os.homedir() } = {}) {
  const { data, exists, warning } = readState(homeDir);
  const file = stateFilePath(homeDir);
  const key = projectKey(cwd);
  const envRaw = env && env.CROWBAR_RULES;
  const envMode = normalizeMode(envRaw);
  const projectMode = data.projects ? normalizeMode(data.projects[key]) : null;
  const globalMode = normalizeMode(data.mode);

  const envWarning =
    envRaw && !envMode ? `ignoring invalid CROWBAR_RULES="${envRaw}" (expected on|main|off)` : null;

  let mode = "on";
  let source = "default";
  if (envMode) {
    mode = envMode;
    source = "env";
  } else if (projectMode) {
    mode = projectMode;
    source = "project";
  } else if (globalMode) {
    mode = globalMode;
    source = "global";
  }

  return {
    mode,
    source,
    globalMode: globalMode || "on",
    projectMode,
    project: projectRoot(cwd),
    stateFile: file,
    stateExists: exists,
    warnings: [warning, envWarning].filter(Boolean),
  };
}

function setMode(mode, { project = false, cwd = process.cwd(), homeDir = os.homedir() } = {}) {
  const { data } = readState(homeDir);
  const next = {
    mode: data.mode,
    projects: data.projects ? { ...data.projects } : {},
  };

  if (project) {
    const key = projectKey(cwd);
    if (mode === "reset") {
      delete next.projects[key];
    } else {
      const valid = normalizeMode(mode);
      if (!valid) throw new Error(`Invalid mode "${mode}". Use: on, main, off, or reset.`);
      next.projects[key] = valid;
    }
  } else if (mode === "reset") {
    delete next.mode;
  } else {
    const valid = normalizeMode(mode);
    if (!valid) throw new Error(`Invalid mode "${mode}". Use: on, main, off, or reset.`);
    next.mode = valid;
  }

  writeState(next, homeDir);
}

module.exports = { resolveMode, setMode };
