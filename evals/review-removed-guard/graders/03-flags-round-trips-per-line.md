---
type: llm
focus: trace
weight: 1
---

The review flags that scripts/nightly-import.js makes database round trips for every CSV line (findProduct, plus createOrder and saveOrder), shows that at 50,000 lines this cannot finish inside the 5-minute window, and proposes a fix that removes the per-line round trips, such as loading products once with the existing findProducts helper and saving in batches; dropping only one of the per-line calls does not count.
