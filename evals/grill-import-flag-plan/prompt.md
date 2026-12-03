---
tags: [skill-creator]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

grill kế hoạch này giúp mình: đơn import từ csv đang hiện tổng tiền sai ($0.13 thay vì $12.50). mình định thêm field is_imported vào order, rồi trong formatTotal nếu is_imported thì nhân total với 100 trước khi hiển thị. làm vậy cho nhanh, khỏi đụng importer.

Input files: src/orders.js, src/import.js, src/display.js, src/report.js, data/orders.csv, test/display.test.js, package.json
