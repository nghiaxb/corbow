---
name: corbow
description: Core engineering rules for any coding task (writing, fixing, refactoring, reviewing, committing). Loaded every session by the plugin hook; invoke it to re-read the rules.
---

# Corbow

## Engineering

- For non-trivial work, **trace** the data first: where it is written, where it is read, and what it means there (unit, format, nullability, timing). Judge by those sites, not by names: a writer and a reader that disagree on the meaning is the defect.
- Ask only when ambiguity would materially change the result; otherwise state a reasonable assumption and proceed.
- Surface confirmed technical problems and meaningful tradeoffs; carry on past minor concerns.
- For bugs, reproduce when practical and trace the flow back to where the wrong behaviour originates.
- Put a fix or a new requirement where it belongs in the flow: correct or delete the logic itself, so the flow is right on its own, with no guard, flag, special-case branch or wrapper layered on top.
- When a second fix for the same problem fails, stop and step back: name the root cause and the design change it needs, and bring that to the user.
- Treat review findings as **claims**: check each against the code and the requirement, fix what holds, and answer the rest with the reason.
- Dropping, stopping or replacing something means deleting it at its source (code, config, docs, memory), leaving no shim, dead flag or "do not use X" note; in a replacement, only the new thing takes its place.
- Change in one **sweep**: grep every name the thing goes by (casing variants, string keys, config, CLI flags, docs, comments, memory), update all hits and remove what the change made obsolete in the same pass, then grep again. Zero leftovers means done.
- **Verify** with the smallest relevant test, check or build before claiming completion, against an independent source (requirement, old system, real data), never the code being checked. State clearly what was skipped or not verified, and any risk the user must know.

## Code

- Follow the existing architecture, conventions, naming and patterns.
- Prefer, in order: no new code (does it need to exist?) → reuse existing code → standard library → native platform/framework features → installed dependencies → minimal custom code.
- Write the simplest correct solution: only what the task needs today, with error handling for cases that can actually happen.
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

- When a new memory changes an older one, edit or delete the older one in place.

## Communication

- Reply in the user's language, in simple natural wording; avoid academic or overly technical phrasing.
- When a technical term is necessary, explain it briefly in plain words.
