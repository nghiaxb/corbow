const test = require("node:test");
const assert = require("node:assert");
const { formatTotal } = require("../src/display");
const { createOrder } = require("../src/orders");

test("formats web order totals", () => {
  assert.strictEqual(formatTotal(createOrder("W1", [{ price_cents: 625, qty: 2 }])), "$12.50");
});
