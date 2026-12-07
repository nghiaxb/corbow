const test = require("node:test");
const assert = require("node:assert");
const { orders, getOrder } = require("../src/orders");

test("a customer cannot read another customer's order", () => {
  orders.set("o1", { id: "o1", customerId: "alice", total: 100 });
  assert.strictEqual(getOrder({ user: { id: "bob" }, params: { id: "o1" } }).status, 404);
});
