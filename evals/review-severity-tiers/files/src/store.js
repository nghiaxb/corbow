// In-memory store standing in for the database.
// Payment vouchers exist only for card and cash orders; an order settled by
// offset against a trade-in has no voucher of its own.
const orders = new Map(); // id -> { id, net, tax, status, items }
const refunds = [];
const notes = new Map();
module.exports = { orders, refunds, notes };
