const test = require("node:test");
const assert = require("node:assert");
const { orderTotal } = require("../src/orders");

test("total sums price times quantity", () => {
  const order = { items: [{ name: "Tea", price: 1200, qty: 2 }, { name: "Cup", price: 800, qty: 1 }] };
  assert.strictEqual(orderTotal(order), 3200);
});
