function revenueCents(orders) {
  return orders.reduce((sum, o) => sum + o.total_cents, 0);
}

module.exports = { revenueCents };
