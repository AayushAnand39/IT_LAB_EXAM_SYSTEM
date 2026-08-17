const router = require("express").Router();
const User = require("../models/User");
const { protect, allow } = require("../middleware/auth");
router.use(protect, allow("admin"));
router.get("/", async (req, res, next) => {
  try {
    res.json(await User.find().sort({ createdAt: -1 }));
  } catch (e) {
    next(e);
  }
});
router.patch("/:id", async (req, res, next) => {
  try {
    const allowed = {};
    ["name", "role", "active"].forEach((k) => {
      if (req.body[k] !== undefined) allowed[k] = req.body[k];
    });
    const user = await User.findByIdAndUpdate(req.params.id, allowed, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (e) {
    next(e);
  }
});
module.exports = router;
