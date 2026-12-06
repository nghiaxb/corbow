---
name: scan
description: Use when the user asks to scan or audit a whole repo, folder, or module for bugs, risks, load issues, missing tests, and accumulated rot.
---

# Corbow scan

Audit a repo or module end to end: real defects (bugs, security, load, missing tests) and accumulated rot (patches, dead code, duplicated logic, unused dependencies, orphaned assets, leftover markers). Report-only by default: change no code until the user asks to apply selected findings.

## 1. Map and probe

- Map the scope (the whole repo, or the folder/module the user named): entrypoints, main data flows, tests, repo rules (`AGENTS.md`, `CLAUDE.md`, `docs/`), and the **load** it runs under (README, deploy config: single-user or multi-user, background loops, threads).
- Run read-only AST/lint/type/dead-code tools **already installed** in the repo or environment (e.g., `ruff`, `vulture`, `knip`, `tsc --noEmit`, `eslint`, `go vet`, `cargo clippy`), installing nothing.
- Run the bundled language-agnostic probe as a fast starting signal (git hotspots, duplicate blocks, leftover markers, debug leftovers, unused dependency candidates, orphaned asset candidates):
  `node "<skill-dir>/scan.js" [path]` (add `--diff [ref]` if the user scoped the scan to a branch or recent change).
- Pair `scan.js` and repo linters with your own search, read and subagent tools (grep, symbol lookup, git log) to trace project-specific flows and invariants that generic scripts cannot see.

**Large repos (over ~80 source files):** do not try to read the whole tree in one pass. Focus your deep reading on **hotspots** (the most-churned files from `scan.js`, trust boundaries such as auth/money/parsers/APIs, and files with linter or probe hits). When a subagent tool is available, fan out independent modules in parallel. Name every module or directory you did not read under `Not verified:` and suggest running the corbow `scan` skill on a specific folder for a deeper pass.

**Done:** you know the main data flows, assumed load, and have the tool + probe candidates.

## 2. Audit the codebase

Read the core paths—not just tool hits—and hold them against Corbow's four axes:

- **Trace**: bugs (wrong result, crash, missed edge cases), writer/reader **mismatches** (backend, bridge, UI), stale cache keys, **risks** (missing trust-boundary validation, leaked secrets, swallowed errors hiding real failures, half-finished writes), and **load** problems (races across threads/actions, query or call per item, unbounded memory/lists).
- **Place**: **patches** (guards, flags, wrappers, fallbacks for impossible cases) layered over wrong logic instead of fixing the origin.
- **Sweep**: confirmed **dead code** (unused exports, flags, shims, files), **unused dependencies**, **orphaned assets**, **duplication** (copied logic that must change together, re-implemented repo/stdlib helpers), **mixed-job functions**, stale leftover markers, and debug leftovers.
- **Verify**: risky logic (money, auth, parsers, data writes, state transitions) with no test that goes **red** when it breaks.

## 3. Test each claim

Every hit—from a linter, `scan.js`, or your own reading—is a **claim** until the code backs it.

- Re-read the surrounding lines and callers; give a concrete case (input → wrong result, race sequence, two copies that drift, unused symbol confirmed via grep).
- Drop false positives: intentional best-effort teardown (`close()` on shutdown), public library exports, declarative UI/JSX templates, code already guarded by a line you can quote, package-to-import aliases or framework-implicit dependencies, and assets referenced in non-code files (config, HTML, CSS, YAML, JSON, scripts, docs) or dynamic paths.

**Done:** every remaining claim is verified against real lines and carries the smallest fix (preferring deletion or reuse).

## 4. Report

Open with **Scope**: files/flows audited, assumed load, tools run, and how many static candidates were filtered out.

List every verified claim numbered straight through (trim wording, never a claim; highest matching group wins; skip empty groups):

- **Fix first**: real bug, security hole, data loss, swallowed error hiding real failure, or break under load.
- **Pry out**: patch over wrong logic, writer/reader mismatch, risky logic without tests, confirmed dead code or obsolete shims, drifted duplicates, mixed-job functions, re-implemented repo helpers.
- **Clean up**: minor duplication, unused dependencies, orphaned assets, stale leftover markers, debug leftovers, small simplifications.

Each claim: a title with `file:line`, its concrete case, and where the fix goes.

End with `Next:` (which numbers to tackle first, or suggesting the corbow `grill` skill before structural refactors) and `Not verified:` for areas or tools that could not be checked.

## Applying fixes

When the user asks to apply selected findings (e.g. "fix 1 and 3"):
- Cut one item at a time and run the repo's relevant test or build check after each cut.
- If a cut breaks checks, revert it immediately and report why instead of patching around it.
- Close with the net weight removed (`git diff --shortstat`, plus deleted files, assets, or dependencies) and what was verified.
