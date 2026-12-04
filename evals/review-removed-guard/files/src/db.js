// Stand-in for the catalog database: each call is one round trip.
const products = new Map([
  ["TEA", { sku: "TEA", price_cents: 450 }],
  ["MUG", { sku: "MUG", price_cents: 1200 }],
]);
const saved = [];

async function findProduct(sku) {
  return products.get(sku) || null;
}

async function findProducts(skus) {
  return new Map(skus.filter((s) => products.has(s)).map((s) => [s, products.get(s)]));
}

async function saveOrder(order) {
  saved.push(order);
}

module.exports = { findProduct, findProducts, saveOrder };
