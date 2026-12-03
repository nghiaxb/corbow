# Corbow

One small plugin in place of a good `CLAUDE.md`: the agent traces the data before changing it, finishes a change with nothing left behind, and checks its work against an independent source before calling it done.

- **Trace**: judge data by where it is written and read, not by its name.
- **Sweep**: change every place a thing goes by, including casing variants, string keys, config, docs and memory; delete the old thing at its source, with no shim or alias left behind; grep again until zero leftovers.
- **Verify**: the smallest check against the requirement, the old system or real data, never against the code being checked; say plainly what was skipped or not verified, and any risk you must know.

It also covers fixing bugs at their origin, handling review feedback, code style, comments, commit messages and how the agent talks to you.

## What's inside

One skill, [`skills/corbow/SKILL.md`](skills/corbow/SKILL.md), holds every rule. A SessionStart hook injects it at the start of each session, so the rules are always on, like a global `CLAUDE.md`. Edit that one file to change the rules.

## Install (Claude Code)

From GitHub:

```
/plugin marketplace add <owner>/<repo>
/plugin install corbow@corbow
```

From a local folder:

```
/plugin marketplace add <path-to-this-folder>
/plugin install corbow@corbow
```

The hook needs `node` on `PATH`.

If you already keep similar rules in `~/.claude/CLAUDE.md`, remove them there so the agent does not read them twice.

## Alongside other plugins

Corbow works on its own. If you also use one of these, some rules overlap; they agree, so the cost is extra tokens, not conflicting behavior:

| Plugin | Overlap with Corbow |
|---|---|
| [andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | Simplicity first, surgical changes |
| [ponytail](https://github.com/dietrichgebert/ponytail) | Smallest solution; reuse before writing new code |
| [superpowers](https://github.com/obra/superpowers) | Verification before completion, receiving code review, systematic debugging |
| [mattpocock/skills](https://github.com/mattpocock/skills) | Diagnosing bugs |

One difference in approach: superpowers' brainstorming asks questions before building, while Corbow proceeds on a stated assumption unless the ambiguity would change the result.

## Other agents (Cursor, Codex, Copilot…)

Copy the body of `skills/corbow/SKILL.md` (below the frontmatter) into that tool's rules file (`AGENTS.md`, `.cursor/rules/…`).
