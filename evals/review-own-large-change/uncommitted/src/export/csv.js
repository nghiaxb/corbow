// CSV export: shared helpers

// Joins one row of fields into a CSV line.
function toLine(fields) {
  return fields.map((f) => String(f ?? "")).join(",");
}

// Whole yen with a thousands separator: 1200 -> "¥1,200".
function yen(amount) {
  return "¥" + Math.round(amount).toLocaleString("en-US");
}

// Calendar date of an ISO timestamp, for the date column.
function day(iso) {
  return new Date(iso).toISOString().slice(0, 10);
}

function toCsv(headerRow, rows) {
  return [toLine(headerRow), ...rows.map(toLine)].join("\n") + "\n";
}

module.exports = { toLine, yen, day, toCsv };
