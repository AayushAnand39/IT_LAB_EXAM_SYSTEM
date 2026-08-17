function notFound(req, res) {
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.code === 11000)
    return res
      .status(409)
      .json({ message: "A matching record already exists" });
  if (err.name === "ValidationError")
    return res.status(400).json({
      message: Object.values(err.errors)
        .map((e) => e.message)
        .join(", "),
    });
  console.error(err);
  res
    .status(err.status || 500)
    .json({ message: err.message || "Internal server error" });
}
module.exports = { notFound, errorHandler };
