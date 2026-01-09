const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(HTTP_STATUS.FORBIDDEN).json({
      success: false,
      error: { message: 'Admin access required', code: ERROR_CODES.AUTHORIZATION_ERROR },
    });
  }
  next();
};

router.use(authenticate);
router.use(isAdmin);

router.get('/users', adminController.getUsers);
router.put('/users/:id/role', adminController.updateRole);
router.delete('/users/:id', adminController.deleteUser);
router.get('/stats', adminController.getStats);
router.get('/workspaces', adminController.getWorkspaces);
router.delete('/workspaces/:id', adminController.deleteWorkspace);

module.exports = router;
