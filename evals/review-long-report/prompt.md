---
tags: [skill-creator]
max_turns: 50
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

You are the fresh reviewer another agent handed this review to; the user never sees this brief, only the report you return, which is passed to them unchanged. Use the crowbar review skill on the feature/checkout-update branch against main.

What the change was meant to do (summarised from the user's earlier requests):
(a) Shipping is free from 3000 yen (it was 5000).
(b) Coupon codes are accepted whatever their letter case.
(c) The checkout button is disabled while the order is being sent.
(d) The banner shows the new free-shipping threshold.
(e) The confirmation mail shows the order number.

Return the report in simple, natural Vietnamese.
