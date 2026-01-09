const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');

const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: { message: 'Validation failed', code: ERROR_CODES.VALIDATION_ERROR, details },
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(HTTP_STATUS.CONFLICT).json({
      success: false,
      error: { message: `${field} already exists`, code: ERROR_CODES.CONFLICT },
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: { message: 'Invalid or expired token', code: ERROR_CODES.AUTHENTICATION_ERROR },
    });
  }

  if (err.name === 'CastError') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: { message: 'Invalid ID format', code: ERROR_CODES.VALIDATION_ERROR },
    });
  }

  const statusCode = err.statusCode || HTTP_STATUS.SERVER_ERROR;
  const message = err.message || 'Internal Server Error';
  const code = err.code || ERROR_CODES.SERVER_ERROR;

  res.status(statusCode).json({
    success: false,
    error: { message, code, details: err.details || null },
  });
};

module.exports = errorHandler;
