// In-memory stand-in for the database. Every query returns an array, empty when nothing matches.
const users = [{ id: "u1", name: "Aki", shopId: 7 }];
const sessions = { s1: "u1" };
const shops = [{ id: 7, name: "Moto Aki" }];
const products = [
  { id: 1, shopId: 7, name: "CB400", makerCode: 1, price: 890000, addedAt: 3 },
  { id: 2, shopId: 7, name: "MT-07", makerCode: 2, price: 1050000, addedAt: 5 },
];

function findUser(id) {
  return users.find((u) => u.id === id) || null;
}

function findSession(token) {
  return sessions[token] ? findUser(sessions[token]) : null;
}

function findShop(id) {
  return shops.find((s) => s.id === id) || null;
}

function findProducts(match) {
  return products.filter(match);
}

module.exports = { findUser, findSession, findShop, findProducts };
