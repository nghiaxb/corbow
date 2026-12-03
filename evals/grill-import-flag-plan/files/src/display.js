function formatTotal(order) {
  return `$${(order.total_cents / 100).toFixed(2)}`;
}

module.exports = { formatTotal };
