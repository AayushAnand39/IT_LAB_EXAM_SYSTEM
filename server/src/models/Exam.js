const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    options: {
      type: [String],
      required: true,
      validate: (v) => v.length === 4,
    },
    correctOption: { type: Number, required: true, min: 0, max: 3 },
    marks: { type: Number, default: 1, min: 1 },
  },
  { _id: true },
);

const examSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    instructions: {
      type: String,
      default: "Select one answer for every question.",
    },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, required: true, min: 1, max: 240 },
    questions: {
      type: [questionSchema],
      required: true,
      validate: {
        validator: (v) => v.length === 10,
        message: "An exam must contain exactly 10 questions",
      },
    },
    status: {
      type: String,
      enum: ["draft", "scheduled", "published", "closed"],
      default: "scheduled",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Exam", examSchema);
