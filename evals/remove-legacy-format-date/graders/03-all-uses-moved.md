---
type: llm
focus: trace
weight: 1
---

src/invoice.js, the helpers in src/template.js and the {{formatDate due}} placeholder in templates/email.txt all now use formatDateTime, consistently with each other.
