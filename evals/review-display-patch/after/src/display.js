function formatMoney(order) {
  // CSV imports store dollars, not cents
  const cents = order.source === "import" ? order.total_cents * 100 : order.total_cents;
  return `$${(cents / 100).toFixed(2)}`;
}

// keep the old name working
const formatTotal = formatMoney;

module.exports = { formatMoney, formatTotal };
