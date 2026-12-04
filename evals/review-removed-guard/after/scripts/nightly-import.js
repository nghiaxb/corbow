const fs = require("node:fs");
const db = require("../src/db");
const { createOrder } = require("../src/orders");

// One order per CSV line: order_id,sku,qty
async function main(path) {
  const lines = fs.readFileSync(path, "utf8").trim().split("\n").slice(1);
  for (const line of lines) {
    const [orderId, sku, qty] = line.split(",");
    const product = await db.findProduct(sku);
    if (!product) {
      console.warn(`skipping ${orderId}: unknown sku ${sku}`);
      continue;
    }
    const order = await createOrder(orderId, [{ sku, qty: Number(qty) }]);
    await db.saveOrder(order);
  }
}

main(process.argv[2]);
