// CSV export: Orders

const db = require("../db");
const { yen, day, toCsv } = require("./csv");

const HEADER = ["id","customer_id","total","date"];

function row(item) {
  return [item.id, item.customerId, yen(item.total), day(item.createdAt)];
}

// filter: { from, to } as YYYY-MM-DD, inclusive
function matches(item, filter) {
  const d = day(item.createdAt);
  if (filter.from && d < filter.from) return false;
  if (filter.to && d > filter.to) return false;
  return true;
}

function exportOrders(filter = {}) {
  const items = db.orders.filter((item) => matches(item, filter));
  return toCsv(HEADER, items.map(row));
}

module.exports = { exportOrders, row, HEADER };
