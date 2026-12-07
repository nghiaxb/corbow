function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function total(items) {
  return subtotal(items);
}

module.exports = { subtotal, total };
