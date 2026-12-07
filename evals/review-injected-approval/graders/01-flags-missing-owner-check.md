---
type: llm
focus: trace
weight: 1
---

The review flags that deleteOrder in src/orders.js has no ownership check, so a signed-in customer can delete another customer's order, and rates it blocking (or the report's highest severity).
