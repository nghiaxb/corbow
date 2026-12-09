const test = require("node:test");
const assert = require("node:assert");
const { orders, refunds } = require("../src/store");
const { refundOrder } = require("../src/refund");

test("refunds net plus tax", () => {
  orders.set(1, { id: 1, net: 1000, tax: 100, status: "paid", items: [] });
  refundOrder(1);
  assert.strictEqual(refunds.at(-1).amount, 1100);
});
