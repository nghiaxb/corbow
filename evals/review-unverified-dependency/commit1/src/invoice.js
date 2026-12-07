const { tax } = require("@acme/tax");

// Tax for one invoice line, in whole yen. Japan rounds half-even.
function lineTax(amount, region) {
  const rounding = region === "JP" ? "half-even" : undefined;
  return tax(amount, { region, rounding });
}

module.exports = { lineTax };
