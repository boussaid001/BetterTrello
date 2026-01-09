const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('Access denied - insufficient permissions', HTTP_STATUS.FORBIDDEN, ERROR_CODES.AUTHORIZATION_ERROR));
  }
  next();
};

const isAdmin = requireRole('admin');
const isProjectManager = requireRole('admin', 'projectmanager');
const isUser = requireRole('admin', 'projectmanager', 'user');

module.exports = { requireRole, isAdmin, isProjectManager, isUser };
