---
name: review
description: Use when the user asks to review a change, commit, branch or PR, including work just done in this session ("review it when you are done"), or asks whether a fix is a patch, left anything behind, or is over-engineered.
---

# Corbow review

Review a change for bugs and for **patches**: a fix laid on top of wrong logic instead of put where it belongs. This is a report: change no code and leave the checkout as it is; read another branch or PR with `git show`, `gh pr diff` or a separate worktree.

**Fresh eyes.** When you wrote the change yourself in this session and it is large (over about 200 changed lines across `git diff --shortstat` and any new untracked files, where one reader starts missing defects), hand the review to a fresh subagent, because an author reads their own code as correct; a smaller change you review here yourself. Brief it with the diff command, the requirement and any settled decisions quoted in full, the path of this file (or sections 1 to 4 inline if the path is unknown) and the user's language. It runs sections 1 to 4 and returns the report in that language; pass it to the user unchanged, and save any pushback for when the user asks you to act on it. If no subagent tool is available, run sections 1 to 4 yourself and note under `Not verified:` that the review lacked fresh eyes.

## 1. Map the change

- Scope: what the user names; otherwise the uncommitted work, untracked files included; with none, the last commit.
- From the diff, **trace** outward: who calls each changed function, what it calls, where the data it writes is read, and the tests and docs that describe it.
- Measure it against the requirement (issue, PR description, a settled plan from the corbow `grill` skill, the user's words) and the rules the repo writes down (AGENTS.md, CLAUDE.md, CONTRIBUTING). With no requirement, say so and judge the code on its own.
- Run the read-only checks the repo already defines (lint, static analysis, type check; no `--fix` or format) when they run here, installing nothing: each hit on a changed line is a claim.
- Note the **load** it runs under (README, deploy config): single-user or multi-user, and which threads, background loops or user actions can run at the same time.

**Done:** you can say what the change does, what it was meant to do, and where its data flows.

## 2. Look for

Hold every hunk against these eleven, grouped by the corbow rule they come from.

**Trace**: follow the data.

1. **Bug**: an input the change gets wrong or crashes on (empty, zero, rounding, a time zone), a caller it breaks, or a check it deletes or moves (guard, validation, error path, test) whose job nothing left does.
2. **Mismatch**: a writer and a reader of the same data—backend, bridge or UI—that disagree on its meaning or state (such as a label claiming an action ran when a flag says it did not).
3. **Old data**: a change to how data is written that ignores rows, files or caches written before it, or a cache whose key drops an input that changes the output.
4. **Risk**: unvalidated input at a trust boundary, a leaked secret, an error swallowed so data is lost, writes that can half-finish.
5. **Load**: right for one run, wrong or slow at its **load**: two actions, threads or runs racing on shared state (such as a guard checked before I/O and acted on after), a query or call per item, work repeated inside a loop, memory or a list that only grows.

**Place**: where the fix sits.

6. **Patch**: a guard, flag, special-case branch, try/catch or wrapper that works around wrong logic and leaves it in place. The fix belongs where the **trace** shows the data first going wrong.

**Sweep**: what the change leaves behind.

7. **Leftover**: grep every name the change renames, replaces or removes. A remaining hit, alias, shim, dead flag or "deprecated" note is a finding.
8. **Extra**: code the task did not need (a parameter or option no caller sets), or that the repo, the standard library or the platform already provides.
9. **Smell**: added code that reads worse than it needs to: clever over plain, logic copied instead of shared, a non-obvious value left unnamed, a comment that restates the code or no longer matches it.

**Verify**: what the change answers to.

10. **Off-spec**: a requirement missing, partial or done wrong; behaviour nobody asked for; a repo rule broken.
11. **Unverified**: risky logic (branching, parsing, money, security, data writes, a bug fix) with no test or check that goes **red** when it breaks.

**Done:** every hunk held against all eleven.

## 3. Test each claim

A finding is a **claim** until the code backs it.

- A claim needs a case: this input or situation gives this wrong result, or this leftover misleads this reader. Without one it is a worry: drop it. A case whose trigger is uncertain (timing, config, a rare path) stays, with what would confirm it.
- Re-read the lines behind it: the caller is real, the value can be empty, the code is unused. Drop a claim that has a case only when a line you can quote proves it wrong or already handled.
- Put the fix where the **trace** says it belongs, preferring one that deletes code. When the cause is unclear, the fix is the corbow `diagnose` skill, for the user to run.

**Done:** every claim left has its case and the lines you re-read; the rest are dropped.

## 4. Report

Start with **The change**: two or three sentences on what it does, plus the load you assumed when it matters.

Then list every verified claim from section 3 (trim wording, never a claim), numbered straight through so the user can answer "fix 2 and 5", under these headings (a claim takes its highest; a rare trigger does not lower it; leave out empty headings):

- **Blocking**: wrong result, crash, missing requirement, security hole, data loss, existing data broken by the change, or a break under load.
- **Fix in this change**: patch, leftover, mismatch, old data needing migration, unverified logic, unrequested behaviour, a broken repo rule or slowness under load.
- **Optional**: extra code or a smell.

Each claim: a title with `file:line`, its case, and where the fix goes. One mistake repeated in several places is one claim that names them all.

End with `Ready: yes.` when only Optional claims are left, otherwise `Ready: after` and the number of every Blocking and Fix claim (`Ready: after 1 to 3.`), then `Not verified:` and what mattered but could not be checked. With no claims, say what you held the change against, then `Ready: yes.`
