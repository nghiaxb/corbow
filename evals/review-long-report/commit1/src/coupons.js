// Codes are stored upper case, as the admin screen saves them.
const COUPONS = [{ code: "SPRING10", percent: 10 }];
function findCoupon(code) {
  return COUPONS.find((c) => c.code === code.toLowerCase()) || null;
}
module.exports = { findCoupon };
