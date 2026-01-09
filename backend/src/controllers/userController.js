const userService = require('../services/userService');
const profileService = require('../services/profileService');
const { HTTP_STATUS } = require('../utils/constants');

const getProfile = async (req, res, next) => {
  try {
    const user = await userService.getById(req.user.id);
    const profile = await profileService.getByUserId(req.user.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { user, profile } });
  } catch (error) {
    next(error);
  }
};

const searchByEmail = async (req, res, next) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: 'Email is required' } });
    }
    const user = await userService.searchByEmail(email);
    res.status(HTTP_STATUS.OK).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const user = await userService.update(req.user.id, { name, email });
    res.status(HTTP_STATUS.OK).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    await userService.changePassword(req.user.id, oldPassword, newPassword);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Password changed successfully' } });
  } catch (error) {
    next(error);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    await userService.remove(req.user.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Account deleted successfully' } });
  } catch (error) {
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: 'No file uploaded' } });
    }
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    const user = await userService.update(req.user.id, { avatar: avatarUrl });
    res.status(HTTP_STATUS.OK).json({ success: true, data: { avatar: user.avatar } });
  } catch (error) {
    next(error);
  }
};

const updateExtendedProfile = async (req, res, next) => {
  try {
    const profile = await profileService.update(req.user.id, req.body);
    res.status(HTTP_STATUS.OK).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, searchByEmail, updateProfile, changePassword, deleteAccount, uploadAvatar, updateExtendedProfile };
