const db = require("./db");

async function createOrder(id, items) {
  const products = await db.findProducts(items.map((it) => it.sku));
  const total_cents = items.reduce((sum, it) => sum + products.get(it.sku).price_cents * it.qty, 0);
  return { id, total_cents };
}

module.exports = { createOrder };
