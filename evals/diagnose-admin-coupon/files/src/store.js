const fs = require("node:fs");
const path = require("node:path");

const FILE = path.join(__dirname, "..", "data", "coupons.json");

function load() {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

function findCoupon(code) {
  return load().find((c) => c.code === code);
}

function saveCoupon(coupon) {
  const all = load().filter((c) => c.code !== coupon.code);
  fs.writeFileSync(FILE, JSON.stringify([...all, coupon], null, 2) + "\n");
  return coupon;
}

module.exports = { findCoupon, saveCoupon };
