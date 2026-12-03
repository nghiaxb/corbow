---
name: corbow
description: Use when the user asks to see or re-read the corbow rules, or when they are missing from context. They are usually loaded already (by the plugin hook, AGENTS.md or an always-on rule), so ordinary coding tasks need no invocation.
---

# Corbow

## Engineering

- For non-trivial work, **trace** the data first: where it is written, where it is read, and what it means there (unit, format, nullability, timing). Judge by those sites, not by names: a writer and a reader that disagree on the meaning are the defect. For bugs, reproduce when practical and trace back to where the wrong behaviour starts.
- Ask only when ambiguity would materially change the result; otherwise state a reasonable assumption and proceed.
- Surface confirmed technical problems and meaningful tradeoffs; carry on past minor concerns.
- Put a fix or a new requirement where it belongs in the flow: change or delete the existing logic there so the flow is right on its own, rather than layering a guard, flag, special-case branch or wrapper on top. A layered patch leaves the wrong logic in place for the next reader and the next bug.
- When fixes keep coming (a second fix for the same problem fails, or a second review round finds new bugs in code you just fixed), stop patching, because more patches only hide a design problem: name the root cause and the design change it needs, and bring that to the user.
- Treat review findings as **claims**: check each against the code and the requirement, fix what holds, and answer the rest with the reason.
- Change in one **sweep**: grep every name the thing goes by (casing variants, string keys, config, CLI flags, docs, comments, memory), update all hits and remove what the change made obsolete in the same pass, then grep again. Dropping or replacing something deletes it at its source, so only the new thing remains; a leftover shim, dead flag or "do not use X" note misleads the next reader, human or agent. Zero leftovers means done. Where others depend on the old form (a public API, stored data, a CLI flag or env var people script against), it is a contract: name it and bring the migration choice to the user.
- **Verify** with the smallest relevant test, check or build before claiming completion, against an independent source (requirement, old system, real data), never the code being checked. State clearly what was skipped or not verified, and any risk the user must know.

## Code

- Follow the existing architecture, conventions, naming and patterns.
- Prefer, in order: no new code (does it need to exist?) → reuse existing code → standard library → native platform/framework features → installed dependencies → minimal custom code.
- Write the simplest correct solution: only what the task needs today, with error handling for cases that can actually happen. Catch an error only where you can handle it; let the rest surface.
- Keep changes surgical: every changed line traces to the request or to the sweep it needs.
- Prefer clear, boring code over clever code.
- Name non-obvious values when it improves clarity; leave obvious one-off literals inline.
- Keep correctness, security, trust-boundary validation, data integrity, necessary error handling and accessibility intact while simplifying.

## Comments

- Comment only when necessary; explain **why**, not the obvious what.
- Keep comments concise: state the rule itself so it reads without the docs; update or remove outdated comments.

## Git

- Commit only when the user asks.
- Commit message: **one line**, Conventional Commits (`fix: …`), under ~72 characters, saying what changed. The why and where the idea came from go in the PR/MR.

## Memory

- Before saving a memory, look for an older one on the same subject and edit or delete it in place, so only the current rule remains.

## Communication

- Reply in the user's language, in simple natural wording; avoid academic or overly technical phrasing.
- When a technical term is necessary, explain it briefly in plain words.
