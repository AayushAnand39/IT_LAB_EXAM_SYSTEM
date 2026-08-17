const router = require("express").Router();
const Exam = require("../models/Exam");
const Submission = require("../models/Submission");
const { protect, allow } = require("../middleware/auth");
const evaluate = require("../utils/evaluate");
const { attemptIsClosed } = require("../utils/attempt");

router.use(protect);
router.get("/", async (req, res, next) => {
  try {
    const filter =
      req.user.role === "examiner" ? { createdBy: req.user._id } : {};
    const exams = await Exam.find(filter)
      .select("-questions.correctOption")
      .sort({ scheduledAt: -1 })
      .populate("createdBy", "name");
    res.json(exams);
  } catch (e) {
    next(e);
  }
});
router.post("/", allow("examiner", "admin"), async (req, res, next) => {
  try {
    const exam = await Exam.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(exam);
  } catch (e) {
    next(e);
  }
});
router.put("/:id", allow("examiner", "admin"), async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    if (
      req.user.role !== "admin" &&
      String(exam.createdBy) !== String(req.user._id)
    )
      return res.status(403).json({ message: "You do not own this exam" });
    Object.assign(exam, req.body, { createdBy: exam.createdBy });
    await exam.save();
    res.json(exam);
  } catch (e) {
    next(e);
  }
});
router.delete("/:id", allow("examiner", "admin"), async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    if (
      req.user.role !== "admin" &&
      String(exam.createdBy) !== String(req.user._id)
    )
      return res.status(403).json({ message: "You do not own this exam" });
    await exam.deleteOne();
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});
router.post("/:id/start", allow("student"), async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam || exam.status !== "published" || new Date() < exam.scheduledAt)
      return res.status(404).json({ message: "Exam is not available yet" });
    let attempt = await Submission.findOne({
      exam: exam._id,
      student: req.user._id,
    });
    if (attemptIsClosed(attempt))
      return res
        .status(409)
        .json({ message: "This exam has already been submitted" });
    if (!attempt)
      attempt = await Submission.create({
        exam: exam._id,
        student: req.user._id,
      });
    const safeQuestions = exam.questions.map((q) => ({
      id: q._id,
      text: q.text,
      options: q.options,
      marks: q.marks,
    }));
    res.json({
      exam: {
        id: exam._id,
        title: exam.title,
        durationMinutes: exam.durationMinutes,
        questions: safeQuestions,
      },
      startedAt: attempt.startedAt,
      serverTime: new Date(),
    });
  } catch (e) {
    next(e);
  }
});
router.post("/:id/submit", allow("student"), async (req, res, next) => {
  try {
    const [exam, attempt] = await Promise.all([
      Exam.findById(req.params.id),
      Submission.findOne({ exam: req.params.id, student: req.user._id }),
    ]);
    if (!exam || !attempt)
      return res.status(404).json({ message: "Active attempt not found" });
    if (attempt.status !== "in-progress")
      return res.status(409).json({ message: "Exam already submitted" });
    const result = evaluate(exam.questions, req.body.answers);
    const { totalMarks, ...storedResult } = result;
    const deadline = new Date(
      attempt.startedAt.getTime() + exam.durationMinutes * 60000,
    );
    Object.assign(attempt, {
      ...storedResult,
      submittedAt: new Date(),
      status: new Date() > deadline ? "timed-out" : "submitted",
    });
    await attempt.save();
    res.json({
      correctCount: result.correctCount,
      incorrectCount: result.incorrectCount,
      unansweredCount: result.unansweredCount,
      score: result.score,
      totalMarks,
      percentage: result.percentage,
      status: attempt.status,
    });
  } catch (e) {
    next(e);
  }
});
module.exports = router;
