const test = require("node:test");
const assert = require("node:assert");
const { formatDate, formatDateTime } = require("../src/dates");

test("formatDate uses MM/DD/YYYY", () => {
  assert.strictEqual(formatDate(new Date(2026, 0, 5)), "01/05/2026");
});

test("formatDateTime includes time", () => {
  assert.strictEqual(formatDateTime(new Date(2026, 0, 5, 9, 7)), "2026-01-05 09:07");
});
