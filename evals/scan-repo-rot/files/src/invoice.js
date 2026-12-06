const { chargeOrder } = require("./billing");

function previewInvoice(items) {
  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const discount = subtotal >= 1000 ? Math.round(subtotal * 0.1) : 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.08);
  const shipping = taxable >= 3000 ? 0 : 500;
  const total = taxable + tax + shipping;
  return { total };
}

module.exports = { previewInvoice, chargeOrder };
