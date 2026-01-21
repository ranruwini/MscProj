export function notFound(req, res) {
  res.status(404).json({ message: "Not found" });
}

export function errorHandler(err, req, res, next) {
  console.error("[error]", err);
  res.status(500).json({ message: "Server error" });
}
