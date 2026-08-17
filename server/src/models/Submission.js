const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
  {
    exam: { type: mongoose.Schema.Types.ObjectId, ref: "Exam", required: true },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    answers: { type: [Number], default: [] },
    startedAt: { type: Date, default: Date.now },
    submittedAt: Date,
    correctCount: { type: Number, default: 0 },
    incorrectCount: { type: Number, default: 0 },
    unansweredCount: { type: Number, default: 10 },
    score: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["in-progress", "submitted", "timed-out"],
      default: "in-progress",
    },
  },
  { timestamps: true },
);

submissionSchema.index({ exam: 1, student: 1 }, { unique: true });
module.exports = mongoose.model("Submission", submissionSchema);
