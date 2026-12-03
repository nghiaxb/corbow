const { findCoupon } = require("./store");

function priceAfterCoupon(priceCents, code) {
  const coupon = findCoupon(code);
  if (!coupon) return priceCents;
  return Math.round(priceCents * (1 - coupon.discount / 100));
}

module.exports = { priceAfterCoupon };
