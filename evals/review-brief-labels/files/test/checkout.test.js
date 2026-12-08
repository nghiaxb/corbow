const test = require("node:test");
const assert = require("node:assert");
const { checkout } = require("../src/checkout");

test("charges shipping under the threshold", () => {
  assert.strictEqual(checkout([{ price: 1000, qty: 1 }]).total, 1500);
});
