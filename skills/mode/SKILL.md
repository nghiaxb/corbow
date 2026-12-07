---
name: mode
description: Use when the user asks to check, turn on, turn off, or change Crowbar's always-on rules mode.
---

# Crowbar mode

Check or change whether Crowbar injects its always-on rules automatically. On-demand skills (`review`, `grill`, `diagnose`, `scan`) keep working in every mode.

## Modes (Claude Code)

- `status` (default): show effective mode, where it comes from (`env`, `project`, `global`, or `default`), and the state file path.
- `on`: inject rules at `SessionStart` and `SubagentStart`.
- `main`: inject rules at `SessionStart` only; skip subagents.
- `off`: disable always-on injection; `SessionStart` still shows a status banner so you know it is off.
- `reset`: remove the stored override (use with `--project` to clear only the current repo's override).

## Run

1. Determine the command from the user's request (`status` when they only ask to check). Add `--project` only when they ask to change it for this repo/project alone.
2. In Claude Code, run the bundled script located two levels above this skill file:
   `node "<skill-dir>/../../hooks/mode.js" <status|on|main|off|reset> [--project]`
3. Report the output plainly, quoting the mode and source as printed: effective mode, source (`env`, `project`, `global`, or `default`), and—when changed—that it applies immediately to new subagents and to the main session after `/clear`, `/compact`, or restart.

## Other agents

`hooks/mode.js` controls only Claude Code's plugin hook. If you are not running inside Claude Code, say so plainly and tell the user where always-on is checked and toggled on their agent:

- **Antigravity**: `agy plugin disable crowbar` or `enable crowbar`, which turns the skills off or on with the rules.
- **Cursor**: `alwaysApply` in `.cursor/rules/crowbar.mdc`.
- **Codex**: whether the rules are pasted into `~/.codex/AGENTS.md` or the repo's `AGENTS.md`.
- **Gemini CLI**: enabling or disabling the `crowbar` extension.
