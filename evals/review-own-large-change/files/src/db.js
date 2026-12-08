// In-memory stand-in for the shop database.
const orders = [
  { id: 1, customerId: 10, total: 1200, createdAt: "2026-12-07T16:30:00Z" },
  { id: 2, customerId: 11, total: 5400, createdAt: "2026-12-08T01:10:00Z" },
];
const products = [{ sku: "TEA", name: "Green tea", price: 800, stock: 12 }];
const customers = [
  { id: 10, name: "Tanaka, Ltd", email: "t@example.jp", joinedAt: "2025-04-01T00:00:00Z" },
  { id: 11, name: "Sato", email: "s@example.jp", joinedAt: "2026-01-15T09:00:00Z" },
];
module.exports = { orders, products, customers };
