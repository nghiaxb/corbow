// Shown at the top of every page.
const FREE_DELIVERY_FROM = 5000; // yen

function deliveryBanner(cartSubtotal) {
  if (cartSubtotal >= FREE_DELIVERY_FROM) return "Free delivery on this order!";
  return `Free delivery from ¥${FREE_DELIVERY_FROM.toLocaleString("en-US")}. Add ¥${FREE_DELIVERY_FROM - cartSubtotal} more.`;
}

module.exports = { deliveryBanner };
