const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { validatePassword } = require('../middleware/validation');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/avatars'),
  filename: (req, file, cb) => cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Only images allowed'), false);
}});

router.use(authenticate);

router.get('/profile', userController.getProfile);
router.get('/search', userController.searchByEmail);
router.put('/profile', userController.updateProfile);
router.put('/password', validatePassword, userController.changePassword);
router.post('/avatar', upload.single('avatar'), userController.uploadAvatar);
router.put('/extended-profile', userController.updateExtendedProfile);
router.delete('/account', userController.deleteAccount);

module.exports = router;
