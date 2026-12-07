const { tax } = require("@acme/tax");

// Tax for one invoice line, in whole yen.
function lineTax(amount, region) {
  return tax(amount, { region });
}

module.exports = { lineTax };
