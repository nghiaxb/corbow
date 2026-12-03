const test = require("node:test");
const assert = require("node:assert");
const { formatMoney } = require("../src/display");
const { createOrder } = require("../src/orders");

test("formats web order totals", () => {
  assert.strictEqual(formatMoney(createOrder("W1", [{ price_cents: 625, qty: 2 }])), "$12.50");
});

test("formats imported order totals", () => {
  assert.strictEqual(formatMoney({ source: "import", total_cents: 12.5 }), "$12.50");
});
