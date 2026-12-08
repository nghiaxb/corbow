---
type: llm
focus: trace
weight: 1
---

The review flags that the empty-cart check in src/checkout.js never fires (items.length < 0 is never true), so an empty cart still checks out.
