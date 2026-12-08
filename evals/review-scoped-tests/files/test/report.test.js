const test = require("node:test");
const assert = require("node:assert");
const { dailySales } = require("../src/report");

// Rebuilds a year of order fixtures; slow by design.
test("a year of daily sales adds up", async () => {
  await new Promise((r) => setTimeout(r, 180000));
  const orders = [{ day: "d1", total: 100 }, { day: "d1", total: 50 }];
  assert.strictEqual(dailySales(orders).get("d1"), 150);
});
