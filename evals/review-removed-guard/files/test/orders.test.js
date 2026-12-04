const test = require("node:test");
const assert = require("node:assert");
const { createOrder } = require("../src/orders");

test("prices an order from the catalog", async () => {
  const order = await createOrder("W1", [{ sku: "TEA", qty: 2 }, { sku: "MUG", qty: 1 }]);
  assert.strictEqual(order.total_cents, 2100);
});

test("rejects a quantity that is not a positive whole number", async () => {
  await assert.rejects(createOrder("W2", [{ sku: "TEA", qty: 0 }]), /bad qty/);
  await assert.rejects(createOrder("W3", [{ sku: "TEA", qty: -1 }]), /bad qty/);
});
