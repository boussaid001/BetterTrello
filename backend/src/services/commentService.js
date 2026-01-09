const Comment = require('../models/Comment');
const { ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const create = async (data) => Comment.create(data);

const getById = async (id) => {
  const comment = await Comment.findById(id).populate('author', '-password');
  if (!comment) throw new AppError('Comment not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return comment;
};

const getByCard = async (cardId) => Comment.find({ card: cardId }).sort({ createdAt: 1 }).populate('author', '-password');

const update = async (id, data) => {
  const comment = await Comment.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!comment) throw new AppError('Comment not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return comment;
};

const remove = async (id) => {
  const comment = await Comment.findByIdAndDelete(id);
  if (!comment) throw new AppError('Comment not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return true;
};

const isAuthor = async (commentId, userId) => {
  const comment = await Comment.findById(commentId);
  return comment && comment.author.toString() === userId.toString();
};

module.exports = { create, getById, getByCard, update, remove, isAuthor };
