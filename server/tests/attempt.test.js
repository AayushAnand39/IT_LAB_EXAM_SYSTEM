const test = require("node:test");
const assert = require("node:assert/strict");
const { attemptIsClosed } = require("../src/utils/attempt");

test("a student with no attempt is allowed to start", () => {
  assert.equal(attemptIsClosed(null), false);
});

test("an in-progress attempt can be resumed", () => {
  assert.equal(attemptIsClosed({ status: "in-progress" }), false);
});

test("a submitted or timed-out attempt is closed", () => {
  assert.equal(attemptIsClosed({ status: "submitted" }), true);
  assert.equal(attemptIsClosed({ status: "timed-out" }), true);
});
