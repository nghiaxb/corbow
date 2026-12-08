// CSV export: Products

const db = require("../db");
const { yen, day, toCsv } = require("./csv");

const HEADER = ["sku","name","price","stock"];

function row(item) {
  return [item.sku, item.name, yen(item.price), item.stock];
}

// filter: { inStock: true } keeps products with stock left
function matches(item, filter) {
  if (filter.inStock && item.stock <= 0) return false;
  return true;
}

function exportProducts(filter = {}) {
  const items = db.products.filter((item) => matches(item, filter));
  return toCsv(HEADER, items.map(row));
}

module.exports = { exportProducts, row, HEADER };
