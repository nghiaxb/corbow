const FREE_FROM = 3000;
function shippingFee(subtotal) {
  return subtotal >= FREE_FROM ? 0 : 500;
}
module.exports = { shippingFee, FREE_FROM };
