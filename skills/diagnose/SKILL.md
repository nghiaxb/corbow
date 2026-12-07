---
name: diagnose
description: Use when the user asks to debug or diagnose a problem, or a bug's cause is unclear, it is flaky, something got slow, or an earlier fix did not hold.
---

# Crowbar diagnose

Find where the wrong behaviour starts, then fix it there. Work the steps in order; each ends on its **done** line.

## 1. Build a red loop

A loop is one command that drives the real code path and checks the user's exact symptom: a failing test, a script, a curl call, a CLI run diffed against the expected output. It turns guessing into checking, and every later step runs against it. Make it fast and deterministic: fixed input, pinned time, seeded randomness.

- Read code to find the path the loop must drive; a theory about the cause waits until the loop is red.
- Flaky bug: repeat the trigger or add load until it fails often enough to compare runs.
- Slowness: the loop is a timing measurement, and its first run gives the baseline number.
- No loop possible: stop, say what you tried, and ask for access to where it fails, a captured input or log, or permission to add logging.

**Done:** you ran the command and its output shows the user's symptom (the loop is **red**).

## 2. Shrink

When the failing case has many parts (inputs, steps, config, data), cut them one at a time, re-running the loop after each cut.

**Done:** removing any remaining part turns the loop green, or the case is already minimal.

## 3. Trace back

- **Trace** the wrong value back from the symptom to the first place it goes wrong.
- If the origin is still unclear, state two to four ranked hypotheses—each with an observable prediction ("if X is the cause, inspecting Z shows W")—and test the top one immediately without stopping for a reply. Revert any probe edit before step 4.
- Tag every temporary log with one random prefix, such as `[DBG-7f3a]`, so cleanup is a single grep. Write `<REDACTED>` for any secret in logs or captured requests you quote.

**Done:** you verified the cause and can name the line where the wrong behaviour starts.

## 4. Fix at the origin

- Turn the shrunk case into a test that reaches the real path, and watch it fail. If no test can reach it, say so: that is a design finding.
- Change or delete the wrong logic at the origin. Remove any workaround added downstream for this bug.
- A loop still red means the hypothesis was wrong: go back to step 3. When a second fix fails, stop and bring the root cause and the design change it needs to the user, suggesting the crowbar `grill` skill on that change for them to run.

**Done:** the test passes and the original loop is green.

## 5. Clean up and report

- Grep the debug prefix to zero hits; delete throwaway scripts.
- Name the data written while the bug was live and how to find it; repairing it is the user's call.
- Report the cause (the hypothesis that held), the fix, and what was and was not verified.
