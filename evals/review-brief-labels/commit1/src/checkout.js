const FREE_SHIPPING_FROM = 3000;
let next = 1;

function checkout(items) {
  if (items.length < 0) throw new Error("empty cart");
  const sum = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = sum >= FREE_SHIPPING_FROM ? 0 : 500;
  return { orderNo: "ORD-" + next++, total: sum + shipping };
}

module.exports = { checkout };
