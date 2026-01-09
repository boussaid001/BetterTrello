const Card = require('../models/Card');
const Comment = require('../models/Comment');
const { ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const create = async (data) => {
  if (data.position === undefined) {
    const lastCard = await Card.findOne({ list: data.list }).sort({ position: -1 });
    data.position = lastCard ? lastCard.position + 1 : 0;
  }
  return Card.create(data);
};

const getById = async (id) => {
  const card = await Card.findById(id).populate('list assignees labels');
  if (!card) throw new AppError('Card not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return card;
};

const getByList = async (listId, page = 1, limit = 50) => {
  const skip = (page - 1) * limit;
  const query = { list: listId };
  const [cards, total] = await Promise.all([
    Card.find(query).skip(skip).limit(limit).sort({ position: 1 }).populate('assignees labels'),
    Card.countDocuments(query),
  ]);
  return { cards, total, pages: Math.ceil(total / limit), page };
};

const update = async (id, data) => {
  const card = await Card.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!card) throw new AppError('Card not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return card;
};

const remove = async (id) => {
  const card = await Card.findById(id);
  if (!card) throw new AppError('Card not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  await Comment.deleteMany({ card: id });
  await Card.findByIdAndDelete(id);
  return true;
};

const moveToList = async (cardId, newListId, position) => {
  const update = { list: newListId };
  if (position !== undefined) {
    update.position = position;
  } else {
    const lastCard = await Card.findOne({ list: newListId }).sort({ position: -1 });
    update.position = lastCard ? lastCard.position + 1 : 0;
  }
  return Card.findByIdAndUpdate(cardId, update, { new: true });
};

const assignUser = async (cardId, userId) => {
  const card = await Card.findById(cardId);
  if (!card) throw new AppError('Card not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  if (!card.assignees.includes(userId)) {
    card.assignees.push(userId);
    await card.save();
  }
  return card;
};

const unassignUser = async (cardId, userId) => {
  const card = await Card.findById(cardId);
  if (!card) throw new AppError('Card not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  card.assignees = card.assignees.filter((a) => a.toString() !== userId.toString());
  await card.save();
  return card;
};

const reorder = async (listId, cardIds) => {
  const updates = cardIds.map((id, index) => Card.findByIdAndUpdate(id, { position: index, list: listId }));
  await Promise.all(updates);
  return getByList(listId);
};

module.exports = { create, getById, getByList, update, remove, moveToList, assignUser, unassignUser, reorder };
