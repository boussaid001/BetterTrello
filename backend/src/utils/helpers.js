const mongoose = require('mongoose');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const formatResponse = (success, data = null, error = null) => {
  const response = { success };
  if (data) response.data = data;
  if (error) response.error = error;
  return response;
};

class AppError extends Error {
  constructor(message, statusCode, code = 'SERVER_ERROR', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = { isValidObjectId, formatResponse, AppError };
