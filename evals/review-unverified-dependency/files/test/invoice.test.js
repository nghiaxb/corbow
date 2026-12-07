const test = require("node:test");
const assert = require("node:assert");
const { lineTax } = require("../src/invoice");

test("10% tax in Japan", () => {
  assert.strictEqual(lineTax(1000, "JP"), 100);
});
