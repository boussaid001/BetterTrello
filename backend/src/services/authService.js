const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { BCRYPT_SALT_ROUNDS, ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');
const { sendVerificationEmail, sendPasswordResetEmail } = require('./emailService');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const hashPassword = async (password) => bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
const comparePassword = async (password, hashedPassword) => bcrypt.compare(password, hashedPassword);

const generateToken = (userId, email) =>
  jwt.sign({ userId, email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const generateResetToken = () => crypto.randomBytes(32).toString('hex');

const generateRandomPassword = () => crypto.randomBytes(16).toString('hex');

const register = async ({ email, password, name }) => {
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new AppError('Email already exists', HTTP_STATUS.CONFLICT, ERROR_CODES.CONFLICT);
  }
  const hashedPassword = await hashPassword(password);
  const otp = generateOTP();
  const user = await User.create({
    email: email.toLowerCase(),
    password: hashedPassword,
    name,
    emailVerified: false,
    verificationOTP: otp,
    otpExpires: new Date(Date.now() + 10 * 60 * 1000),
  });
  await sendVerificationEmail(user.email, user.name, otp);
  const token = generateToken(user._id, user.email);
  return { user, token };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new AppError('No account found with this email', HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
  }
  if (user.googleId && !user.password) {
    throw new AppError('This account uses Google Sign-In. Please sign in with Google.', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
  }
  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new AppError('Incorrect password. Please try again.', HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
  }
  const token = generateToken(user._id, user.email);
  return { user, token };
};

const googleAuth = async (credential) => {
  if (!credential) {
    throw new AppError('No credential provided', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
  }
  
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    if (!email) {
      throw new AppError('Email not provided by Google', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
    }

    let user = await User.findOne({ $or: [{ googleId }, { email: email.toLowerCase() }] });

    if (user) {
      if (!user.googleId) {
        user.googleId = googleId;
        user.emailVerified = true;
        if (picture && !user.avatar) user.avatar = picture;
        await user.save();
      }
    } else {
      const randomPassword = await hashPassword(generateRandomPassword());
      user = await User.create({
        email: email.toLowerCase(),
        name: name || email.split('@')[0],
        password: randomPassword,
        googleId,
        avatar: picture || '',
        emailVerified: true,
      });
    }

    const token = generateToken(user._id, user.email);
    return { user, token };
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Google auth error:', error.message);
    throw new AppError('Google authentication failed', HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
  }
};

const verifyEmail = async (userId, otp) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  if (user.emailVerified) throw new AppError('Email already verified', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
  if (user.verificationOTP !== otp) throw new AppError('Invalid OTP', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
  if (user.otpExpires < new Date()) throw new AppError('OTP expired', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
  
  user.emailVerified = true;
  user.verificationOTP = null;
  user.otpExpires = null;
  await user.save();
  return user;
};

const resendOTP = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  if (user.emailVerified) throw new AppError('Email already verified', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
  
  const otp = generateOTP();
  user.verificationOTP = otp;
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();
  await sendVerificationEmail(user.email, user.name, otp);
  return { user };
};

const forgotPassword = async (email, frontendUrl) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  
  const resetToken = generateResetToken();
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();
  await sendPasswordResetEmail(user.email, user.name, resetToken, frontendUrl);
  return { user };
};

const resetPassword = async (token, newPassword) => {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() },
  });
  if (!user) throw new AppError('Invalid or expired reset token', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
  
  user.password = await hashPassword(newPassword);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();
  return user;
};

module.exports = {
  hashPassword, comparePassword, generateToken, verifyToken,
  register, login, googleAuth, verifyEmail, resendOTP, forgotPassword, resetPassword
};
