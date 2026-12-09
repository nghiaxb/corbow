// CSV export of sales for a period; the period may span several months.
function salesCsv(from, to, rows) {
  const tmp2 = rows.map((r) => `${r.date},${r.total}`);
  const filename = `sales-${from.slice(0, 7)}.csv`;
  return { filename, body: ["date,total", ...tmp2].join("\n") };
}
module.exports = { salesCsv };
