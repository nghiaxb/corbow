---
name: grill
description: Use when the user asks to grill, stress-test or challenge a plan, design, spec or fix before it is built.
---

# Crowbar grill

Interview the user about a plan until every decision is settled and the plan puts its change where it belongs: what it changes, what it deletes, what it reaches, and how it will be proven. The result is a settled plan, not code: build nothing until the user confirms it.

## 1. Look first

Read the plan and the code, docs and data it touches until you can say how that part works today. Facts are yours to find: look them up, with a subagent for wide searches, and never ask the user what the project already answers. Decisions are the user's.

**Done:** you have read the code, callers, writers, readers and data the plan touches, and can describe how that part works today.

When the problem or goal is missing from both the plan and the prompt, make round 1 a single open question with no options: what problem this solves, and for whom.

## 2. Grill in rounds

Map the plan as a decision tree: each decision opens the ones that depend on it. The **frontier** is every decision whose prerequisites are settled. Each round, ask the frontier, numbered—at most 5 highest-impact decisions per round, carrying the rest to the next round. Tag each question with the crowbar question it comes from (section 3), or `Plan` for the plan's own decisions, so the user sees which side of the plan is being pried at. Give each your recommended answer and its reason, worded so "yes" accepts it. Ask only what would change what gets built. Then wait for the answers and recompute the frontier.

```
### 1 · PLACE · <short title>

<the question; for named choices, what each one trades off>

> 🔧 **Recommend:** <answer>, because <reason>

---
```

## 3. Crowbar questions

Put each of these to the plan alongside its own open decisions. If the plan or code already answers one, skip asking it and note it in one line at the end of the first round of decisions.

1. **Need**: does this need to exist, or does existing code, the standard library or the platform already do it?
2. **Place**: where in the flow does the wrong or missing behaviour start, and what logic there changes or is deleted, rather than having a guard, flag or wrapper layered on top?
3. **Meaning**: **trace** each piece of data the plan reads or writes: do its writers and readers agree on unit, format, nullability and timing?
4. **Sweep**: every caller, name, config entry, doc, test, external contract and other service the change reaches.
5. **Leftovers**: what the plan replaces, how the old thing is deleted at its source, and what happens to data already written in the old form.
6. **Pre-mortem**: it shipped and failed a month later; what is the most likely reason, and which assumption under the plan is least certain?
7. **Alternative**: the strongest other approach, argued at its best, and why this plan beats it.
8. **Proof**: which independent source (requirement, old system, real data) shows it works, and what is the smallest test?

## 4. Close

**Done:** the frontier is empty, and every crowbar question is answered or marked open with who decides it.

Then write the **settled plan**:

- **Decisions**, each with its reason.
- **Changes**, by place: what changes, what is deleted.
- **Sweep list**: every place the change reaches.
- **Proof**: the tests and checks.
- **Open**: risks and undecided points, each with who decides.

When the project keeps decision records (ADRs, `docs/decisions`), update the record on this subject in place, so only the current decision remains. Ask the user to confirm the settled plan before anything is built.
