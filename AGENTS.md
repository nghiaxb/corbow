# Working on the Crowbar repo

This repo ships rules and skills to coding agents. This file is for changing the repo itself; the rules users get live in `skills/crowbar/SKILL.md`.

## Rules: one source

- Edit the rules only in `skills/crowbar/SKILL.md`, then run `node scripts/sync-rules.js`. It regenerates `rules/crowbar.md` (Antigravity) and `.cursor/rules/crowbar.mdc`; CI runs it with `--check` and fails on a stale copy, so never edit those two by hand.
- `hooks/rules.js` reads the same source for the Claude Code hook, which injects it at session start and into every subagent. Gemini CLI loads the same file through `contextFileName`.

## Versions

Each agent has its own manifest with a `version`: `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, `.antigravity-plugin/plugin.json`, `gemini-extension.json`. Bump all four together; the `--check` run fails when they differ.

Bump the version when users would notice the change (a skill or a rule added, changed or removed), not for wording or README edits: installed plugins use it to see that an update exists. Then publish a release for it: `gh release create v<version> --generate-notes`.

## Skills

- Adding, renaming or removing a skill: update "What's inside" and the hand-off diagram in `README.md`, and the suggestions in the other skills that name it (as "the crowbar `<name>` skill", which reads right in every agent, unlike Claude Code's `/crowbar:<name>`). The manifests pick up `skills/` on their own.
- Each skill gets an eval case under `evals/<case>/` (`prompt.md`, `case.yaml`, `graders/`, `files/`, `place-files.sh`), run with `claude plugin eval`, or `node scripts/run-evals.js` where that refuses shell tools.

## Changing main

`main` is what users install, so changes reach it through a pull request: branch, push, open the PR, and wait for the `check` workflow to pass. An agent stops there: merging, bumping the version and publishing a release each wait for the maintainer's go-ahead.

Merge as a squash: `gh pr merge <n> --squash --delete-branch`.

## Before committing

- `node scripts/sync-rules.js --check`, `claude plugin validate .` and, when Antigravity CLI is installed, `agy plugin validate .`.
- Commit message: one line, Conventional Commits.
