<p align="center">
  <img src="assets/logo.png" width="240" alt="Crowbar: a developer prying a rotten board out with a crowbar">
</p>

<h1 align="center">Crowbar</h1>

<p align="center">
  <em>Doesn't nail another board over the rot. Pries it off.</em>
</p>

Every team has one: the person who, while everyone else adds another patch,
picks up the crowbar and pulls out the rotten part. Mine is a nickname:
Nghĩa xà beng, "Nghĩa the crowbar". This plugin puts that crowbar in your coding agent.

Coding agents patch instead of fixing. A bug or a new requirement gets another
if/else, try/catch or wrapper on top; the old code stays; each review finds new
bugs in the last patch; a reversed decision becomes a second memory instead of
an edit to the first. The code grows, and so do the bugs.

With Crowbar, the agent works like one:

- **Pry at the right point**: fix where the flow goes wrong, by changing or
  deleting the logic there, not by layering a guard, flag or wrapper on top.
  When the fix changes what gets written, the agent names the data already
  written the old way.
- **Open the box, ignore the label** (trace): judge data by where it is written
  and read, not by its name.
- **Pull every nail** (sweep): change every form of a name (casing variants,
  string keys, config, docs, memory) and delete the old thing at its source,
  until a search finds zero leftovers. What others depend on (a public API,
  stored data, a CLI flag) is a contract: the agent names it and asks you how
  to migrate.
- **Stop nailing boards on**: when fixes keep coming, stop patching and bring
  the root cause to you.
- **Knock before you call it solid** (verify): check against the requirement,
  the old system or real data, and say plainly what was not checked.
- **Use what's in the toolbox** (YAGNI): build only what the task needs, and
  reach for existing code, the standard library or an installed package before
  writing new code.
- **Say it straight**: the answer first, in your language, in short plain
  sentences, with code, paths and numbers kept exact.

## What's inside

- [`skills/crowbar/SKILL.md`](skills/crowbar/SKILL.md) holds every rule. In Claude Code a hook injects it into each session and every subagent, so the rules are always on, like a global `CLAUDE.md`. It is the single source: edit it, then run `node scripts/sync-rules.js` to regenerate the copies other agents read (`rules/crowbar.md`, `.cursor/rules/crowbar.mdc`). CI fails if a copy is out of date.
- [`/crowbar:review`](skills/review/SKILL.md) reviews a change for bugs and patches: a guard laid over wrong logic, a deleted check nothing replaces, names left behind after a rename, a writer and reader that disagree, data written before the fix, a call per row that breaks at real load, code nobody asked for or that the repo already has, logic copied instead of shared, risky logic with no test. Findings come numbered by severity with a `Ready:` verdict and a `Cleanup:` line naming what to delete, merge or split, so you can answer "fix 2 and 5". Report only; when the agent reviews a large change (over about 200 lines) it wrote itself, a fresh subagent does the review. What it reviews depends on what you say:

  | You say | It reviews |
  |---|---|
  | `/crowbar:review` on a feature branch | the whole branch against the default branch, uncommitted work included |
  | `/crowbar:review` on the default branch | uncommitted work, or the last commit when there is none |
  | "review what you just did" | the work done in this session |
  | "review commit abc123", "the last 3 commits" | those commits |
  | "only the uncommitted changes" | uncommitted and untracked files |
  | "review PR #12", "review branch x" | that PR or branch, without touching your checkout |
- [`/crowbar:grill`](skills/grill/SKILL.md) interviews you about a plan before it is built, round by round, each question with a recommended answer. Beyond the plan's own decisions it asks where the change belongs, what it deletes, everything it reaches, and how it will be proven, then writes the settled plan.
- [`/crowbar:diagnose`](skills/diagnose/SKILL.md) runs a hard bug down: a loop that reproduces it, a trace back to where it starts, a fix there with a test, and cleanup.
- [`/crowbar:scan`](skills/scan/SKILL.md) audits a repo or module end to end (bugs, security, load, missing tests, patches, dead code, duplicated logic, unused dependencies and orphaned assets) with the repo's own linters and git history, then verifies every hit as a claim. Report only by default; when you ask it to fix selected findings, it cuts them one at a time and runs the repo's check after each cut.
- [`/crowbar:mode`](skills/mode/SKILL.md) checks or toggles Crowbar's always-on rules in Claude Code (`status`, `on`, `main`, `off`, `reset`, globally or with `--project`). When the rules are off or limited to the main session, every `SessionStart` prints a short banner saying so.

Scan, grill, review and diagnose point to each other, as suggestions you choose to run:

```
scan ──structural refactor──► grill ──settled plan──► build ──► review
                                ▲                                 │
                                │ second fix failed               │ cause unclear
                                └────────── diagnose ◄────────────┘
```

## Install

### Claude Code

```
/plugin marketplace add nghiaxb/crowbar
/plugin install crowbar@crowbar
```

From a local folder, give its path instead of `nghiaxb/crowbar`. The hook needs `node` on `PATH`. If you already keep similar rules in `~/.claude/CLAUDE.md`, remove them there so the agent does not read them twice.

To check or toggle always-on rules without uninstalling the plugin (keeping `review`, `grill`, `diagnose`, and `scan` available), run `/crowbar:mode status|on|main|off|reset` (add `--project` for the current repo only), or set `CROWBAR_RULES=on|main|off` in your shell or `.claude/settings.json`. State is stored in `~/.crowbar/state.json` outside your repos.

### Other agents

| Agent | Install | What you get |
|---|---|---|
| Antigravity CLI | `agy plugin install https://github.com/nghiaxb/crowbar` | Skills, plus the rules as an always-on rule. Verified with Antigravity CLI 1.5.21. |
| Gemini CLI | `gemini extensions install https://github.com/nghiaxb/crowbar` | The rules from `skills/crowbar/SKILL.md` as always-on context. Not yet verified. |
| Codex | `codex plugin marketplace add nghiaxb/crowbar`, then `codex plugin add crowbar@crowbar` | Skills. For the always-on rules, copy the body of [`skills/crowbar/SKILL.md`](skills/crowbar/SKILL.md) (below the frontmatter) into `~/.codex/AGENTS.md` or your project's `AGENTS.md`. Not yet verified. |
| Cursor | Copy [`.cursor/rules/crowbar.mdc`](.cursor/rules/crowbar.mdc) into your project's `.cursor/rules/` | The rules, always applied. |
| Any agent that reads `AGENTS.md` (Copilot CLI, Zed, Amp, Jules, OpenCode…) | Copy the body of [`skills/crowbar/SKILL.md`](skills/crowbar/SKILL.md) (below the frontmatter) into your project's `AGENTS.md` | The rules. |

## Evals

`evals/` holds test cases for `claude plugin eval`. To compare with and
without the plugin, turn off overlapping rules first (your own `CLAUDE.md`,
other rule plugins), then run
`claude plugin eval . --scaffold --allow-tools Write Edit Bash`.

Where `claude plugin eval` refuses shell tools (Windows has no sandbox), run
`node scripts/run-evals.js [case ...] [--runs N]` instead. It runs each case
with and without the plugin through `claude -p`, has Claude grade each run
against the case's graders, and prints score, cost and time per arm. To compare
with another plugin, add an arm: `--arms with,without,other=<plugin-dir>`. Each run
spends API credit; set `CLAUDE_BIN` when `claude` is not on `PATH`. The
baseline runs on your real machine, so it can still find Crowbar on disk.
