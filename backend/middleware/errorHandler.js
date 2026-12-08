function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({
      message: errors[0] || 'Validation failed.',
      errors
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'record';
    return res.status(409).json({
      message: `Duplicate value for ${field}.`
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid identifier format for ${err.path || 'parameter'}.`
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Authentication token is invalid or expired.'
    });
  }

  const statusCode =
    err.statusCode && Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode < 600
      ? err.statusCode
      : 500;

  return res.status(statusCode).json({
    message: statusCode === 500 ? 'Internal server error.' : err.message
  });
}

module.exports = errorHandler;
