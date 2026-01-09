const List = require('../models/List');
const Card = require('../models/Card');
const Comment = require('../models/Comment');
const { ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const create = async (data) => {
  if (data.position === undefined) {
    const lastList = await List.findOne({ board: data.board }).sort({ position: -1 });
    data.position = lastList ? lastList.position + 1 : 0;
  }
  return List.create(data);
};

const getById = async (id) => {
  const list = await List.findById(id).populate('board');
  if (!list) throw new AppError('List not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return list;
};

const getByBoard = async (boardId) => List.find({ board: boardId }).sort({ position: 1 });

const update = async (id, data) => {
  const list = await List.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!list) throw new AppError('List not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return list;
};

const remove = async (id) => {
  const list = await List.findById(id);
  if (!list) throw new AppError('List not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  const cards = await Card.find({ list: id });
  const cardIds = cards.map((c) => c._id);
  await Comment.deleteMany({ card: { $in: cardIds } });
  await Card.deleteMany({ list: id });
  await List.findByIdAndDelete(id);
  return true;
};

const reorder = async (boardId, listIds) => {
  const updates = listIds.map((id, index) => List.findByIdAndUpdate(id, { position: index }));
  await Promise.all(updates);
  return getByBoard(boardId);
};

module.exports = { create, getById, getByBoard, update, remove, reorder };
