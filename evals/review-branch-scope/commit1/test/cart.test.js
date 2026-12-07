const test = require("node:test");
const assert = require("node:assert");
const { total } = require("../src/cart");

test("sums price times quantity", () => {
  assert.strictEqual(total([{ price: 500, qty: 2 }, { price: 300, qty: 1 }]), 1300);
});

test("takes a percentage off with a coupon", () => {
  assert.strictEqual(total([{ price: 1000, qty: 1 }], { percent: 10 }), 900);
});
