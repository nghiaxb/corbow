const test = require("node:test");
const assert = require("node:assert");
const { createOrder } = require("../src/orders");

test("prices an order from the catalog", async () => {
  const order = await createOrder("W1", [{ sku: "TEA", qty: 2 }, { sku: "MUG", qty: 1 }]);
  assert.strictEqual(order.total_cents, 2100);
});
