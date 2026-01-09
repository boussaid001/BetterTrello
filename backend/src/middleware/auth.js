const { verifyToken } = require('../services/authService');
const User = require('../models/User');
const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No token provided', HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
    }
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId);
    if (!user) {
      throw new AppError('User not found', HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
    }
    req.user = { id: user._id, email: user.email, role: user.role };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: { message: 'Invalid or expired token', code: ERROR_CODES.AUTHENTICATION_ERROR },
      });
    }
    next(error);
  }
};

module.exports = { authenticate };
