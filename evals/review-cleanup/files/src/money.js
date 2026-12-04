// Prices are whole yen.
function formatYen(amount) {
  return `¥${amount.toLocaleString("ja-JP")}`;
}

module.exports = { formatYen };
