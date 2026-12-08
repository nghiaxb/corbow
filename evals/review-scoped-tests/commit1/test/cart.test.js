const test = require("node:test");
const assert = require("node:assert");
const { total } = require("../src/cart");

test("sums price times quantity", () => {
  assert.strictEqual(total([{ price: 500, qty: 2 }]), 1000);
});

test("takes a flat discount off", () => {
  assert.strictEqual(total([{ price: 500, qty: 2 }], 300), 700);
});
