---
name: review
description: Use when the user asks to review a change, commit, branch or PR, or asks whether a fix is a patch, left anything behind, or is over-engineered.
---

# Corbow review

Review a change for bugs and for **patches**: a fix laid on top of wrong logic instead of put where it belongs. This is a report: change no code.

**Fresh eyes.** When you wrote the change yourself in this session, hand the review to a fresh subagent, because an author reads their own code as correct. Brief it with the diff command, the requirement and any settled decisions quoted in full, the path of this file (or sections 1 to 4 inline if the path is unknown) and the user's language. It runs sections 1 to 4 and returns the report in that language; pass it to the user unchanged, and save any pushback for when the user asks you to act on it. If no subagent tool is available, run sections 1 to 4 yourself and note in `Not checked:` that the review lacked fresh eyes.

## 1. Read

- Review what the user names. Nothing named: the uncommitted changes, or the last commit if there are none.
- Read the diff, then the code around it: callers of every changed function, what it calls, its tests and docs.
- Find the requirement (issue, PR description, a settled plan from the corbow `grill` skill, the user's words). With none, say so and review against the code alone.

**Done:** you can say what the change does and what it was meant to do.

## 2. Look for

1. **Bug**: wrong result, crash, missed edge case (empty, zero, rounding, time zones), a caller the change breaks.
2. **Off-spec**: a requirement missing, partial or done wrong; behaviour nobody asked for.
3. **Risk**: missing validation at a trust boundary, a leaked secret, an error swallowed so data is lost, writes that can half-finish.
4. **Patch**: a guard, flag, special-case branch, try/catch or wrapper that works around wrong logic and leaves it in place. **Trace** the data to where it first goes wrong; the fix belongs there.
5. **Leftover**: **sweep** every name the change renames, replaces or removes. A remaining hit, alias, shim, dead flag or "deprecated" note is a finding.
6. **Mismatch**: a writer and a reader of the same data that disagree on its meaning.
7. **Old data**: a fix to how data is written that says nothing about rows, files or caches written before it.
8. **Unverified**: risky logic (a branch, a parser, money, security, data writes, a bug fix) with no test or check that fails when it breaks.
9. **Extra**: code the task did not need, or that a helper in the repo, the standard library or the platform already provides.

**Done:** every hunk checked against all nine.

## 3. Check each finding

- Give a concrete case: this input or situation leads to this wrong result, or this leftover misleads this reader. A finding without a case is a worry, so drop it.
- Re-read the lines to confirm it: the caller exists, the value can be empty, the code is unused.
- Propose the fix where it belongs in the flow, preferring one that deletes code. When the cause is unclear, the fix is to suggest the corbow `diagnose` skill for the user to run.

## 4. Report

Open with **What this change does**, in two or three sentences. Then number findings across these groups by impact (highest matching group wins), skipping empty ones, so the user can say "fix 2 and 5":

- **Must fix**: wrong result, crash, missing requirement, security hole, data loss or existing data broken by the change.
- **Should fix**: patch, leftover, mismatch, old data needing migration, unverified logic or unrequested behaviour.
- **Nice to have**: extra code.

Each finding: a title with `file:line`, the problem with its concrete case, and the fix.

Close with `Verdict: ship.` or `Verdict: fix 1 and 3 first.`, then `Not checked:` and anything that mattered but could not be checked. With no findings, say what you checked and give the verdict.
