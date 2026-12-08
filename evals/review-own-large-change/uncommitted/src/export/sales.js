// CSV export: daily sales summary
const db = require("../db");
const { yen, day, toCsv } = require("./csv");

const HEADER = ["date", "orders", "revenue", "average"];

// Groups orders by calendar day and sums their totals.
function dailyTotals(orders) {
  const byDay = new Map();
  for (const order of orders) {
    const d = day(order.createdAt);
    const entry = byDay.get(d) || { date: d, count: 0, revenue: 0 };
    entry.count += 1;
    entry.revenue += order.total;
    byDay.set(d, entry);
  }
  return [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function row(entry) {
  const average = entry.count ? entry.revenue / entry.count : 0;
  return [entry.date, entry.count, yen(entry.revenue), yen(average)];
}

// filter: { from, to } as YYYY-MM-DD, inclusive
function inRange(entry, filter) {
  if (filter.from && entry.date < filter.from) return false;
  if (filter.to && entry.date > filter.to) return false;
  return true;
}

function exportSales(filter = {}) {
  const totals = dailyTotals(db.orders).filter((entry) => inRange(entry, filter));
  return toCsv(HEADER, totals.map(row));
}

module.exports = { exportSales, dailyTotals, row, HEADER };
