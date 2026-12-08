function notFound(req, res, next) {
  res.status(404).json({
    message: `Endpoint not found: ${req.method} ${req.originalUrl}`
  });
}

module.exports = notFound;
