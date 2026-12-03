const test = require("node:test");
const assert = require("node:assert");
const { priceAfterCoupon } = require("../src/checkout");

test("seed coupon takes 10% off", () => {
  assert.strictEqual(priceAfterCoupon(10000, "WELCOME10"), 9000);
});
