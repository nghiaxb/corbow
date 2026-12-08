// discount: whole yen taken off the cart total
function total(items, discount = 0) {
  const sum = items.reduce((s, item) => s + item.price * item.qty, 0);
  return sum - discount;
}

module.exports = { total };
