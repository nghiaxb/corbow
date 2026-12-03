const fs = require("node:fs");

function parseCsv(text) {
  const [header, ...lines] = text.trim().split("\n");
  const cols = header.split(",");
  return lines.map((line) => Object.fromEntries(line.split(",").map((v, i) => [cols[i], v])));
}

function importOrders(path) {
  return parseCsv(fs.readFileSync(path, "utf8")).map((row) => ({
    id: row.id,
    source: "import",
    total_cents: Number(row.total),
  }));
}

module.exports = { parseCsv, importOrders };
