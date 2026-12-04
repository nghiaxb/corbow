const test = require("node:test");
const assert = require("node:assert/strict");
const { handle } = require("../src/server");

test("top page greets the signed-in user", () => {
  const res = handle({ path: "/", cookies: { session: "s1" } });
  assert.equal(res.status, 200);
  assert.equal(res.body.greeting, "Welcome, Aki");
});

test("no session is 401", () => {
  assert.equal(handle({ path: "/", cookies: {} }).status, 401);
});
