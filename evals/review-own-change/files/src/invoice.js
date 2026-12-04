// The invoice the customer gets by email after checkout.
function renderInvoice(order) {
  const lines = order.items.map((item) => `${item.name} x${item.qty}: ¥${item.price * item.qty}`);
  const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return [...lines, `Total: ¥${total}`].join("\n");
}

module.exports = { renderInvoice };
