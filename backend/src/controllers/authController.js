const authService = require('../services/authService');
const { HTTP_STATUS } = require('../utils/constants');

const register = async (req, res, next) => {
  try {
    const { user, token } = await authService.register(req.body);
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: { user, token } });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, token } = await authService.login(req.body);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { user, token } });
  } catch (error) {
    next(error);
  }
};

const googleAuth = async (req, res, next) => {
  try {
    const { credential } = req.body;
    const { user, token } = await authService.googleAuth(credential);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { user, token } });
  } catch (error) {
    next(error);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const user = await authService.verifyEmail(req.user.id, req.body.otp);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { user, message: 'Email verified successfully' } });
  } catch (error) {
    next(error);
  }
};

const resendOTP = async (req, res, next) => {
  try {
    await authService.resendOTP(req.user.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'OTP sent successfully' } });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const frontendUrl = req.headers.origin || process.env.CORS_ORIGIN || 'http://localhost:3000';
    await authService.forgotPassword(req.body.email, frontendUrl);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Password reset email sent' } });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    await authService.resetPassword(req.body.token, req.body.password);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Password reset successfully' } });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, googleAuth, verifyEmail, resendOTP, forgotPassword, resetPassword };
