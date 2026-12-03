// Orders keep money as integer cents.
function createOrder(id, items) {
  const total_cents = items.reduce((sum, it) => sum + it.price_cents * it.qty, 0);
  return { id, source: "web", total_cents };
}

module.exports = { createOrder };
