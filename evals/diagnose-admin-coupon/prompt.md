---
tags: [skill-creator]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

khách dùng mã giảm giá tạo từ trang admin thì gần như không được giảm, ví dụ SUMMER20 chỉ bớt vài xu. mã WELCOME10 trong seed thì giảm đúng. debug giúp mình

Input files: src/checkout.js, src/admin.js, src/store.js, data/coupons.json, seed/coupons.js, templates/admin-coupon.html, test/checkout.test.js, package.json
