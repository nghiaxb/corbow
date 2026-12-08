const { shippingFee } = require("../shipping");
const { findCoupon } = require("../coupons");
const { confirmationMail } = require("../mail");
let next = 1;

// POST /api/checkout  body: { subtotal, coupon }
function checkout(req) {
  const subtotal = Number(req.body.subtotal);
  const coupon = req.body.coupon ? findCoupon(req.body.coupon) : null;
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const total = subtotal - discount + shippingFee(subtotal);
  const order = { order_no: "ORD-" + next++, total };
  return { status: 201, body: order, mail: confirmationMail(order) };
}
module.exports = { checkout };
