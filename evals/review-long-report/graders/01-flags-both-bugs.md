---
type: llm
focus: trace
weight: 1
---

The report flags both bugs in the change: findCoupon lower-cases the input while stored codes are upper case, so no code matches any more (src/coupons.js); and the mail template reads {{orderNo}} while the order object has order_no, so the order number is blank (src/mail.js).
