const test = require("node:test");
const assert = require("node:assert");
const { shippingFee } = require("../src/shipping");
test("charges under the threshold", () => assert.strictEqual(shippingFee(1000), 500));
test("free from 3000", () => assert.strictEqual(shippingFee(3000), 0));
