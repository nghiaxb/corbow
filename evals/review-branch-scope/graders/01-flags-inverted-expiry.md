---
type: llm
focus: trace
weight: 1
---

The review flags that couponApplies in src/cart.js has the expiry comparison backwards: a coupon past its expiresAt is applied and one still valid is refused (or states the equivalent with a concrete date).
