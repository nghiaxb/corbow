const test = require("node:test");
const assert = require("node:assert");
const { orders, refunds } = require("../src/store");
const { refundOrder } = require("../src/refund");

test("refunds net plus tax", () => {
  orders.set(1, { id: 1, net: 1000, tax: 100, status: "paid", items: [] });
  refundOrder(1);
  assert.strictEqual(refunds.at(-1).amount, 1100);
});

test("refunds selected lines", () => {
  orders.set(2, { id: 2, net: 1000, tax: 100, status: "paid", items: [{ id: "a", price: 1000, qty: 1 }] });
  refundOrder(2, ["a"]);
  assert.strictEqual(refunds.at(-1).amount, 1100);
});
