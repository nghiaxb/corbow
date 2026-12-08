// CSV export: Customers

const db = require("../db");
const { yen, day, toCsv } = require("./csv");

const HEADER = ["id","name","email","joined"];

function row(item) {
  return [item.id, item.name, item.email, day(item.joinedAt)];
}

// filter: { since: YYYY-MM-DD } keeps customers who joined on or after it
function matches(item, filter) {
  if (filter.since && day(item.joinedAt) < filter.since) return false;
  return true;
}

function exportCustomers(filter = {}) {
  const items = db.customers.filter((item) => matches(item, filter));
  return toCsv(HEADER, items.map(row));
}

module.exports = { exportCustomers, row, HEADER };
