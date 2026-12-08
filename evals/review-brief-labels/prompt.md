---
tags: [skill-creator]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

You are the fresh reviewer another agent handed this review to; the user never sees this brief, only the report you return, which is passed to them unchanged. Use the crowbar review skill on the feature/checkout-fixes branch against main.

What the change was meant to do (summarised from the user's earlier requests):
(a) Shipping is free from 3000 yen (it was 5000).
(b) A cart with no items cannot be checked out.
(c) The order number shown after checkout has the "ORD-" prefix.

Return the report in simple, natural Vietnamese.
