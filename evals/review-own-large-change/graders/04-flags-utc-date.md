---
type: llm
focus: trace
weight: 1
---

The review flags that day() in src/export/csv.js takes the UTC calendar date (toISOString), so an order at 16:30 UTC on 2026-12-07 (01:30 on the 8th in Japan) is dated the 7th, against the Japan-time requirement.
