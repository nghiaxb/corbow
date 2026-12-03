const test = require("node:test");
const assert = require("node:assert");
const { currentUser, isOwner } = require("../src/session");
const { toDoc } = require("../src/repo");

test("reads the user id header", () => {
  assert.strictEqual(currentUser({ headers: { "x-user-id": "u1" } }).userId, "u1");
});

test("owner check compares user ids", () => {
  const doc = toDoc({ id: 1, user_id: "u1", title: "a" });
  assert.ok(isOwner({ userId: "u1" }, doc));
});
