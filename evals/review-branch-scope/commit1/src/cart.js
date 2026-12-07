function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// coupon: { percent: 10, expiresAt: "2026-12-31" } or null
function couponApplies(coupon, now = new Date()) {
  if (!coupon) return false;
  if (!coupon.expiresAt) return true;
  return new Date(coupon.expiresAt) < now;
}

function total(items, coupon = null, now = new Date()) {
  const sum = subtotal(items);
  if (!couponApplies(coupon, now)) return sum;
  return Math.round(sum * (100 - coupon.percent) / 100);
}

module.exports = { subtotal, total, couponApplies };
