---
name: review
description: Use when the user asks to review a change, commit, branch or PR, including work just done in this session ("review it when you are done"), or asks whether a fix is a patch, left anything behind, or is over-engineered.
---

# Crowbar review

Review a change for bugs and for **patches**: a fix laid on top of wrong logic instead of put where it belongs. This is a report: change no code and leave the checkout as it is; read another branch or PR with `git show`, `gh pr diff` or a separate worktree.

**Fresh eyes.** An author reads their own code as correct, so when you wrote the change in this session and it is over about 200 changed lines (the scope's `git diff --shortstat` plus new untracked files), hand the review to a fresh subagent; review a smaller change here yourself. Brief it with the diff command, the requirement and settled decisions quoted in full as the user gave them, the path of this file (or sections 1 to 4 inline) and the user's language. Pass its report on unchanged and keep any pushback until the user asks you to act on it. With no subagent tool, review it yourself and note under Not verified that the review lacked fresh eyes.

## 1. Map the change

- Scope: what the user names (work done in this session counts as named). Otherwise, on a branch other than the default one (`origin/HEAD`, else `main` or `master`), the whole branch: `git diff $(git merge-base <default> HEAD)`, which includes uncommitted edits, plus untracked files. On the default branch, the uncommitted work with untracked files; with none, the last commit.
- From the diff, **trace** outward: who calls each changed function, what it calls, where the data it writes is read, and the tests and docs that describe it.
- Measure it against the requirement (issue, PR description, a settled plan from the crowbar `grill` skill, the user's words) and the rules the repo writes down (AGENTS.md, CLAUDE.md, CONTRIBUTING, or coding/testing guides under `docs/`). With no requirement, say so and judge the code on its own.
- Run the read-only checks the repo already defines (lint, static analysis, type check; no `--fix` or format) and the tests that cover the changed code, picked by file or filter (the whole suite is the author's run), when they run here, installing nothing: each hit on a changed line is a claim.
- Note the **load** it runs under (README, deploy config): single-user or multi-user, and which threads, background loops or user actions can run at the same time.

**Done:** you can say what the change does, what it was meant to do, and where its data flows.

## 2. Look for

The eleven, grouped by the crowbar rule they come from.

**Trace**: follow the data.

1. **Bug**: an input the change gets wrong or crashes on (empty, zero, rounding, a time zone), a caller it breaks, or a check it deletes or moves (guard, validation, error path, test) whose job nothing left does.
2. **Mismatch**: a writer and a reader of the same data, on any layer (backend, API, UI), that disagree on its meaning or state (such as a label claiming an action ran when a flag says it did not).
3. **Old data**: a change to how data is written that ignores rows, files or caches written before it, or a cache whose key drops an input that changes the output.
4. **Risk**: unvalidated input at a trust boundary, a leaked secret, an error swallowed so data is lost, writes that can half-finish.
5. **Load**: right for one run, wrong or slow at its **load**: two actions, threads or runs racing on shared state (such as a guard checked before I/O and acted on after), a query or call per item, work repeated inside a loop, memory or a list that only grows.

**Place**: where the fix sits.

6. **Patch**: a guard, flag, special-case branch, try/catch or wrapper that works around wrong logic and leaves it in place. The fix belongs where the **trace** shows the data first going wrong.

**Sweep**: what the change leaves behind.

7. **Leftover**: grep every name the change renames, replaces or removes. A remaining hit, alias, shim, dead flag or "deprecated" note is a finding.
8. **Extra**: dead or speculative code the task did not need (unused export, parameter or option no caller sets, abstraction with one caller), or logic that an existing helper in the repo (name its path), the standard library or the platform already provides.
9. **Bloat**: logic copied across hunks or files that must change together (name both sites), a function mixing unrelated jobs or passing long positional tuples, or added code that reads worse than it needs to (clever over plain, unnamed non-obvious value, stale or obvious comment).

**Verify**: what the change answers to.

10. **Off-spec**: a requirement missing, partial or done wrong; behaviour nobody asked for; a repo rule broken.
11. **Unverified**: risky logic (branching, parsing, money, security, data writes, a bug fix) with no test or check that goes **red** when it breaks.

**Done:** every hunk held against all eleven.

## 3. Test each claim

A finding is a **claim** until the code backs it.

- A claim needs a case: this input or situation gives this wrong result, this leftover misleads this reader, these copies will drift apart, or this dead code or mixed-job function can be deleted, split, or replaced by the helper at `<path>`. Without one it is a worry: drop it. A case whose trigger is uncertain (timing, config, a rare path) stays, with what would confirm it.
- Re-read the lines behind it: the caller is real, the value can be empty, the code is unused. Drop a claim that has a case only when a line you can quote proves it wrong or already handled.
- Put the fix where the **trace** says it belongs, preferring one that deletes code. When the cause is unclear, the fix is the crowbar `diagnose` skill, for the user to run.

**Done:** every claim left has its case and the lines you re-read; the rest are dropped.

## 4. Report

Write it in the user's language, headings and labels included, for a reader who has only this report: name each requirement and claim by what it says, not by a brief's (a) or 1. Its parts, in this order:

1. **The change**: the range you reviewed and how to ask for another (only the last commit, only uncommitted work, or a named commit, branch or PR), then two or three sentences on what it does, plus the load you assumed when it matters.
2. **The claims**: every verified claim from section 3 (trim wording, never a claim), numbered straight through so the user can answer "fix 2 and 5", under these headings, set by the harm it does and how often it happens (a claim takes its highest; leave out empty headings):
   - **Blocking**: wrong result, crash, missing requirement, security hole, data loss, existing data broken by the change, or a break under load, however rare.
   - **Fix in this change**: patch, leftover, mismatch, old data needing migration, duplicated logic, re-implemented repo helper, mixed-job function, dead/speculative code, unverified logic, unrequested behaviour, a broken repo rule or slowness under load.
   - **Follow-up**: a real defect that does little harm (cosmetic output, a race with no lasting effect, slowness nobody has measured), safe to fix in a later change.
   - **Optional**: readability only (naming, shorter form, small comment cleanup).

   Each claim: a bold title with `file:line`, then its case (what goes wrong, why, and what it costs and how often when that is not plain) and where the fix goes, each as a labelled bullet. One mistake repeated in several places is one claim that names them all. For example:

   ```
   2. **Refund can pay out more than the order** (`billing/refund.py:31`)
      - **Case:** `refund(order, 120)` on a 100 yen order pays 120, because only the form checks the amount. Any API caller can drain a shop's balance.
      - **Fix:** cap the amount in `refund()`, where every caller passes through, and add a test for 120 on 100.
   ```
3. **Checked**: one short line each for the requirements the change meets, the risky-looking spots you confirmed safe, and the checks you ran with their result.
4. **Outside this change**: a bug, security hole or data-loss risk you saw while tracing that the change did not cause, one line each with `file:line`; leave it out when there is none.
5. **Ready**: yes when only Follow-up and Optional claims are left, otherwise after the number of every Blocking and Fix claim (after 1 to 3); **Cleanup**: the code to delete, merge into an existing helper, or split, or none after checking for duplication, re-implemented helpers and mixed-job functions; **Not verified**: what mattered but could not be checked.

With no claims, parts 2 and 4 drop out and Ready is yes.
