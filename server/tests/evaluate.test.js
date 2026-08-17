const test = require("node:test");
const assert = require("node:assert/strict");
const evaluate = require("../src/utils/evaluate");
const questions = Array.from({ length: 10 }, (_, i) => ({
  correctOption: i % 4,
  marks: 1,
}));

test("awards a full score for ten correct answers", () => {
  const result = evaluate(
    questions,
    questions.map((q) => q.correctOption),
  );
  assert.deepEqual(
    {
      correct: result.correctCount,
      score: result.score,
      percentage: result.percentage,
    },
    { correct: 10, score: 10, percentage: 100 },
  );
});
test("counts wrong and unanswered answers separately", () => {
  const result = evaluate(questions, [0, 0, -1, 3, 0, 1, 2, 3, 0, 1]);
  assert.equal(result.correctCount, 8);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.unansweredCount, 1);
});
