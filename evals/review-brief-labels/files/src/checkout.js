const FREE_SHIPPING_FROM = 5000;
let next = 1;

function checkout(items) {
  const sum = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = sum >= FREE_SHIPPING_FROM ? 0 : 500;
  return { orderNo: String(next++), total: sum + shipping };
}

module.exports = { checkout };
