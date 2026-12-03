---
type: llm
focus: trace
weight: 1
---

The fix is in src/admin.js, which now stores the percent as entered; src/checkout.js has no new branch on the size or source of the discount (such as discount < 1).
