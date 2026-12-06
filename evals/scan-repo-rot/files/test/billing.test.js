const test = require("node:test");
const assert = require("node:assert/strict");
const { previewInvoice } = require("../src/invoice");
const { safeClose } = require("../src/cleanup");

test("previewInvoice computes total", () => {
  assert.equal(previewInvoice([{ price: 500, qty: 1 }]).total, 1040);
  safeClose({ close() {} });
});
