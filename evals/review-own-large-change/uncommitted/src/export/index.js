// CSV export: entry point

const { exportOrders } = require("./orders");
const { exportProducts } = require("./products");
const { exportCustomers } = require("./customers");
const { exportSales } = require("./sales");

const EXPORTS = {
  orders: exportOrders,
  products: exportProducts,
  customers: exportCustomers,
  sales: exportSales,
};

// GET /admin/export/:kind?from=&to=&since=&inStock=
function handleExport(req) {
  const fn = EXPORTS[req.params.kind];
  if (!fn) return { status: 404, body: "unknown export" };
  const filter = {
    from: req.query.from,
    to: req.query.to,
    since: req.query.since,
    inStock: req.query.inStock === "1",
  };
  return {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${req.params.kind}.csv"`,
    },
    body: fn(filter),
  };
}

module.exports = { handleExport, EXPORTS };
