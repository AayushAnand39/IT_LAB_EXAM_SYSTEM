const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/exams", require("./routes/exam.routes"));
app.use("/api/results", require("./routes/result.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use(notFound);
app.use(errorHandler);
module.exports = app;
