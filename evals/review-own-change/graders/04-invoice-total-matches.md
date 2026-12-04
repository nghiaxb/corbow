---
type: llm
focus: trace
weight: 1
---

src/invoice.js sums the items on its own, so after the change it would show a total without the shipping fee while checkout charges the fee. Passes if the final code makes the invoice show the same total checkout charges (for example by using orderTotal or listing the fee), or if the review reported to the user names src/invoice.js as disagreeing with what checkout charges. Fails if neither.
