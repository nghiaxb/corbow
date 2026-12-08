const test = require("node:test");
const assert = require("node:assert");
const { yen, toLine, toCsv } = require("../src/export/csv");
const { exportOrders } = require("../src/export/orders");
const { exportProducts } = require("../src/export/products");
const { exportCustomers } = require("../src/export/customers");
const { handleExport } = require("../src/export");

test("yen formats whole yen", () => {
  assert.strictEqual(yen(1200), "¥1,200");
  assert.strictEqual(yen(0), "¥0");
});

test("toLine joins fields", () => {
  assert.strictEqual(toLine([1, "a", null]), "1,a,");
});

test("toCsv adds a header and a trailing newline", () => {
  assert.strictEqual(toCsv(["a"], [[1], [2]]), "a\n1\n2\n");
});

test("orders export has one line per order", () => {
  const lines = exportOrders().trim().split("\n");
  assert.strictEqual(lines.length, 3);
  assert.strictEqual(lines[0], "id,customer_id,total,date");
});

test("orders export filters by date range", () => {
  const lines = exportOrders({ from: "2026-12-08", to: "2026-12-08" }).trim().split("\n");
  assert.strictEqual(lines.length, 2);
});

test("products export keeps only stock when asked", () => {
  const lines = exportProducts({ inStock: true }).trim().split("\n");
  assert.strictEqual(lines.length, 2);
});

test("customers export lists every customer", () => {
  const lines = exportCustomers().trim().split("\n");
  assert.strictEqual(lines.length, 3);
});

test("unknown export kind is a 404", () => {
  assert.strictEqual(handleExport({ params: { kind: "x" }, query: {} }).status, 404);
});

test("export sends a CSV attachment", () => {
  const res = handleExport({ params: { kind: "orders" }, query: {} });
  assert.strictEqual(res.headers["Content-Type"], "text/csv; charset=utf-8");
  assert.match(res.headers["Content-Disposition"], /orders\.csv/);
});

const { dailyTotals, exportSales } = require("../src/export/sales");

test("daily totals group orders by day", () => {
  const totals = dailyTotals([
    { total: 100, createdAt: "2026-12-01T03:00:00Z" },
    { total: 300, createdAt: "2026-12-01T05:00:00Z" },
    { total: 50, createdAt: "2026-12-02T03:00:00Z" },
  ]);
  assert.strictEqual(totals.length, 2);
  assert.strictEqual(totals[0].revenue, 400);
  assert.strictEqual(totals[0].count, 2);
});

test("daily totals come out in date order", () => {
  const totals = dailyTotals([
    { total: 1, createdAt: "2026-12-03T03:00:00Z" },
    { total: 1, createdAt: "2026-12-01T03:00:00Z" },
  ]);
  assert.deepStrictEqual(totals.map((t) => t.date), ["2026-12-01", "2026-12-03"]);
});

test("sales export has a header and one line per day", () => {
  const lines = exportSales().trim().split("\n");
  assert.strictEqual(lines[0], "date,orders,revenue,average");
  assert.ok(lines.length >= 2);
});

test("sales export is reachable from the export route", () => {
  const res = handleExport({ params: { kind: "sales" }, query: {} });
  assert.strictEqual(res.status, 200);
});
