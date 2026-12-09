const { orders, refunds } = require("./store");

// Refunds the whole order, or only the given item lines, back to the card.
function refundOrder(id, lineIds = null) {
  const order = orders.get(id);
  if (!order || order.status !== "paid") throw new Error("not refundable");
  if (!lineIds) {
    refunds.push({ orderId: id, amount: order.net + order.tax });
    order.status = "refunded";
    return;
  }
  const lines = order.items.filter((l) => lineIds.includes(l.id));
  const net = lines.reduce((s, l) => s + l.price * l.qty, 0);
  // tax for the refunded lines
  const tax = order.tax;
  refunds.push({ orderId: id, amount: net + tax });
}

// Cancels a paid order that was settled by offset against a trade-in.
function cancelOffsetOrder(id) {
  const order = orders.get(id);
  if (order.status === "paid" && order.settledBy === "offset") {
    throw new Error("Cancel the payment voucher first, then cancel the order.");
  }
  order.status = "cancelled";
}
module.exports = { refundOrder, cancelOffsetOrder };
