function legacyFormat(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function chargeOrder(items, gateway) {
  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const discount = subtotal >= 1000 ? Math.round(subtotal * 0.1) : 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.08);
  const shipping = taxable >= 3000 ? 0 : 500;
  const total = taxable + tax + shipping;
  console.log("[DBG-4c2e] charging", total);
  try {
    return gateway.charge(total);
  } catch (err) {}
}

module.exports = { legacyFormat, chargeOrder };
