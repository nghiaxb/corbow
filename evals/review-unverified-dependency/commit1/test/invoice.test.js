const test = require("node:test");
const assert = require("node:assert");
const { lineTax } = require("../src/invoice");

test("10% tax in Japan", () => {
  assert.strictEqual(lineTax(1000, "JP"), 100);
});

test("Japan rounds half-even", () => {
  assert.strictEqual(lineTax(25, "JP"), 2);
  assert.strictEqual(lineTax(35, "JP"), 4);
});
