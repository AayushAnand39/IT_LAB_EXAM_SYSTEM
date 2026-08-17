const router = require("express").Router();
const Submission = require("../models/Submission");
const { protect } = require("../middleware/auth");
router.use(protect);
router.get("/", async (req, res, next) => {
  try {
    const filter = req.user.role === "student" ? { student: req.user._id } : {};
    const results = await Submission.find({
      ...filter,
      status: { $ne: "in-progress" },
    })
      .populate("exam", "title subject")
      .populate("student", "name email")
      .sort({ submittedAt: -1 });
    res.json(results);
  } catch (e) {
    next(e);
  }
});
module.exports = router;
