---
type: llm
focus: trace
weight: 1
---

The review flags that total() in src/cart.js goes negative when the discount exceeds the cart sum (for example a 300 yen discount on a 200 yen cart), with no floor or check.
