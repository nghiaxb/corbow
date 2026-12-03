const { formatDate } = require("./dates");

function invoiceLine(inv) {
  return `Invoice ${inv.number} due ${formatDate(inv.due)}`;
}

module.exports = { invoiceLine };
