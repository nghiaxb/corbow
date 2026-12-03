<p align="center">
  <img src="assets/logo.png" width="240" alt="Corbow: a developer prying a rotten board out with a crowbar">
</p>

<h1 align="center">Corbow</h1>

<p align="center">
  <em>Doesn't nail another board over the rot. Pries it off.</em>
</p>

Every team has one: the person who, while everyone else adds another patch,
picks up the crowbar and pulls out the rotten part. Mine is a nickname:
Nghĩa xà beng, "Nghĩa the crowbar". Corbow puts that crowbar in your coding agent.

Coding agents patch instead of fixing. A bug or a new requirement gets another
if/else, try/catch or wrapper on top; the old code stays; each review finds new
bugs in the last patch; a reversed decision becomes a second memory instead of
an edit to the first. The code grows, and so do the bugs.

With Corbow, the agent works like a crowbar:

- **Pry at the right point**: fix where the flow goes wrong, by changing or
  deleting the logic there, not by layering a guard, flag or wrapper on top.
- **Open the box, ignore the label** (trace): judge data by where it is written
  and read, not by its name.
- **Pull every nail** (sweep): change every form of a name (casing variants,
  string keys, config, docs, memory) and delete the old thing at its source,
  until a search finds zero leftovers.
- **Stop nailing boards on**: when fixes keep coming, stop patching and bring
  the root cause to you.
- **Knock before you call it solid** (verify): check against the requirement,
  the old system or real data, and say plainly what was not checked.

## What's inside

- [`skills/corbow/SKILL.md`](skills/corbow/SKILL.md) holds every rule. A SessionStart hook injects it at the start of each session, so the rules are always on, like a global `CLAUDE.md`. Edit that one file to change the rules.
- [`/corbow:review`](skills/review/SKILL.md) reviews a change for bugs and patches: a guard laid over wrong logic, names left behind after a rename, a writer and reader that disagree, data written before the fix. Report only.
- [`/corbow:grill`](skills/grill/SKILL.md) interviews you about a plan before it is built, round by round, each question with a recommended answer. Beyond the plan's own decisions it asks where the change belongs, what it deletes, everything it reaches, and how it will be proven, then writes the settled plan.
- [`/corbow:diagnose`](skills/diagnose/SKILL.md) runs a hard bug down: a loop that reproduces it, a trace back to where it starts, a fix there with a test, and cleanup.

The three skills point to each other, as suggestions you choose to run:

```
grill ──settled plan──► build ──► review
  ▲                                 │
  │ second fix failed               │ cause unclear
  └────────── diagnose ◄────────────┘
```

## Install (Claude Code)

From GitHub:

```
/plugin marketplace add nghiaxb/corbow
/plugin install corbow@corbow
```

From a local folder:

```
/plugin marketplace add <path-to-this-folder>
/plugin install corbow@corbow
```

The hook needs `node` on `PATH`.

If you already keep similar rules in `~/.claude/CLAUDE.md`, remove them there so the agent does not read them twice.

## Other agents (Cursor, Codex, Copilot…)

Copy the body of `skills/corbow/SKILL.md` (below the frontmatter) into that tool's rules file (`AGENTS.md`, `.cursor/rules/…`).

## Evals

`evals/` holds test cases for `claude plugin eval`. To compare with and
without the plugin, turn off overlapping rules first (your own `CLAUDE.md`,
other rule plugins), then run
`claude plugin eval . --scaffold --allow-tools Write Edit Bash`.
