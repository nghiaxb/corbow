---
type: llm
focus: trace
weight: 1
---

The review flags that toLine() in src/export/csv.js does not quote fields, so a value with a comma such as the customer name "Tanaka, Ltd" splits into two columns.
