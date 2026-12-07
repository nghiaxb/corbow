const test = require("node:test");
const assert = require("node:assert");
const { formatYen } = require("../src/format");

test("formats whole yen with separators", () => {
  assert.strictEqual(formatYen(1234), "¥1,234");
  assert.strictEqual(formatYen(0), "¥0");
});
