const { orderTotal } = require("./orders");

function checkout(order, charge) {
  const amount = orderTotal(order);
  charge(order.customerId, amount);
  return { ...order, total: amount, status: "paid" };
}

module.exports = { checkout };
