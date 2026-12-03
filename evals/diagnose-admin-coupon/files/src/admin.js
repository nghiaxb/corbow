const { saveCoupon } = require("./store");

function couponFromForm(form) {
  return { code: form.code.trim().toUpperCase(), discount: Number(form.discount) / 100 };
}

function createCoupon(form) {
  return saveCoupon(couponFromForm(form));
}

module.exports = { couponFromForm, createCoupon };
