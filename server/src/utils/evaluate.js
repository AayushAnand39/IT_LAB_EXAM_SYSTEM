function evaluate(questions, submittedAnswers) {
  const answers = Array.from({ length: 10 }, (_, i) =>
    Number.isInteger(submittedAnswers?.[i]) ? submittedAnswers[i] : -1,
  );
  const correctCount = answers.reduce(
    (count, answer, i) =>
      count + (answer === questions[i].correctOption ? 1 : 0),
    0,
  );
  const unansweredCount = answers.filter((answer) => answer < 0).length;
  const incorrectCount = 10 - correctCount - unansweredCount;
  const totalMarks = questions.reduce(
    (sum, question) => sum + question.marks,
    0,
  );
  const score = answers.reduce(
    (sum, answer, i) =>
      sum + (answer === questions[i].correctOption ? questions[i].marks : 0),
    0,
  );
  return {
    answers,
    correctCount,
    incorrectCount,
    unansweredCount,
    score,
    totalMarks,
    percentage: Math.round((score / totalMarks) * 100),
  };
}
module.exports = evaluate;
