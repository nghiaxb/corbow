// Prices are whole yen.
function subtotal(order) {
  return order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function orderTotal(order) {
  return subtotal(order);
}

module.exports = { subtotal, orderTotal };
