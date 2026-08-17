function attemptIsClosed(attempt) {
  return Boolean(attempt && attempt.status !== "in-progress");
}

module.exports = { attemptIsClosed };
