const { latestProducts } = require("../products");

module.exports = function top(req) {
  const latest = latestProducts(req.user.shopId);
  return { status: 200, body: { greeting: `Welcome, ${req.user.name}`, latest: latest.items } };
};
