const { orders, refunds } = require("./store");

// Refunds the whole order back to the card.
function refundOrder(id) {
  const order = orders.get(id);
  if (!order || order.status !== "paid") throw new Error("not refundable");
  refunds.push({ orderId: id, amount: order.net + order.tax });
  order.status = "refunded";
}
module.exports = { refundOrder };
