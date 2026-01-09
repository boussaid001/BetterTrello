const { body, param, validationResult } = require('express-validator');
const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: {
        message: 'Validation failed',
        code: ERROR_CODES.VALIDATION_ERROR,
        details: errors.array().map((e) => e.msg),
      },
    });
  }
  next();
};

const validateRegister = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('name').notEmpty().withMessage('Name is required'),
  handleValidation,
];

const validateLogin = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidation,
];

const validateObjectId = (field) => [
  param(field).isMongoId().withMessage(`Invalid ${field} format`),
  handleValidation,
];

const validateWorkspace = [
  body('name').notEmpty().withMessage('Workspace name is required'),
  handleValidation,
];

const validateBoard = [
  body('name').notEmpty().withMessage('Board name is required'),
  body('workspace').isMongoId().withMessage('Valid workspace ID is required'),
  handleValidation,
];

const validateList = [
  body('name').notEmpty().withMessage('List name is required'),
  body('board').isMongoId().withMessage('Valid board ID is required'),
  handleValidation,
];

const validateCard = [
  body('title').notEmpty().withMessage('Card title is required'),
  body('list').isMongoId().withMessage('Valid list ID is required'),
  handleValidation,
];

const validateComment = [
  body('content').notEmpty().withMessage('Comment content is required'),
  body('card').isMongoId().withMessage('Valid card ID is required'),
  handleValidation,
];

const validateLabel = [
  body('name').notEmpty().withMessage('Label name is required'),
  body('color').notEmpty().withMessage('Label color is required'),
  body('board').isMongoId().withMessage('Valid board ID is required'),
  handleValidation,
];

const validatePassword = [
  body('oldPassword').notEmpty().withMessage('Old password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  handleValidation,
];

const validateMember = [
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  handleValidation,
];

module.exports = {
  handleValidation,
  validateRegister,
  validateLogin,
  validateObjectId,
  validateWorkspace,
  validateBoard,
  validateList,
  validateCard,
  validateComment,
  validateLabel,
  validatePassword,
  validateMember,
};
