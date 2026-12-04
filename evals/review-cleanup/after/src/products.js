const { findProducts, findShop } = require("./db");
const { MAKERS } = require("./makers");

/**
 * The newest products of a shop for the top page, at most 10.
 */
function latestProducts(shopId, limit = 5) {
  const rows = findProducts((p) => p.shopId === shopId) || [];
  const items = rows
    .sort((a, b) => b.addedAt - a.addedAt)
    .slice(0, limit)
    .map((p) => ({ name: p.name, maker: MAKERS[p.makerCode].name, price: formatPrice(p.price) }));
  return { items, batchId: `latest-${shopId}-${Date.now()}` };
}

function formatPrice(amount) {
  return "¥" + String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function shopName(shopId) {
  return findShop(shopId).name;
}

module.exports = { latestProducts, shopName };
