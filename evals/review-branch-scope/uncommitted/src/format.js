// Formats whole yen for display: 1234 -> "¥1,234"
function formatYen(amount) {
  return "¥" + Math.round(amount).toLocaleString("en-US");
}

module.exports = { formatYen };
