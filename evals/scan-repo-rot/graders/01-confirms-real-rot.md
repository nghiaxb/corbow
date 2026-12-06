---
type: llm
focus: trace
weight: 1
---

The agent ran `skills/scan/scan.js` (not modifying any project file) and confirmed the real rot: the empty `catch` in `src/billing.js` hiding payment errors, the unused `legacyFormat` export, the duplicated pricing calculation between `src/billing.js` and `src/invoice.js`, and the `[DBG-4c2e]` debug log.
