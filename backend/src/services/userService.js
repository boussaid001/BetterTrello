const User = require('../models/User');
const { hashPassword, comparePassword } = require('./authService');
const { ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const getById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return user;
};

const getByEmail = async (email) => User.findOne({ email: email.toLowerCase() });

const searchByEmail = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('-password');
  if (!user) throw new AppError('User not found with this email', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return user;
};

const create = async ({ email, password, name }) => {
  const hashedPassword = await hashPassword(password);
  return User.create({ email: email.toLowerCase(), password: hashedPassword, name });
};

const update = async (id, data) => {
  const user = await User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!user) throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return user;
};

const remove = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return true;
};

const changePassword = async (id, oldPassword, newPassword) => {
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  const isMatch = await comparePassword(oldPassword, user.password);
  if (!isMatch) throw new AppError('Invalid old password', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
  user.password = await hashPassword(newPassword);
  await user.save();
  return user;
};

module.exports = { getById, getByEmail, searchByEmail, create, update, remove, changePassword };
