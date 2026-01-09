const Label = require('../models/Label');
const Card = require('../models/Card');
const { ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const create = async (data) => Label.create(data);

const getById = async (id) => {
  const label = await Label.findById(id);
  if (!label) throw new AppError('Label not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return label;
};

const getByBoard = async (boardId) => Label.find({ board: boardId });

const update = async (id, data) => {
  const label = await Label.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!label) throw new AppError('Label not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return label;
};

const remove = async (id) => {
  const label = await Label.findById(id);
  if (!label) throw new AppError('Label not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  await Card.updateMany({ labels: id }, { $pull: { labels: id } });
  await Label.findByIdAndDelete(id);
  return true;
};

const applyToCard = async (cardId, labelId) => {
  const card = await Card.findById(cardId);
  if (!card) throw new AppError('Card not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  if (!card.labels.includes(labelId)) {
    card.labels.push(labelId);
    await card.save();
  }
  return card;
};

const removeFromCard = async (cardId, labelId) => {
  const card = await Card.findById(cardId);
  if (!card) throw new AppError('Card not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  card.labels = card.labels.filter((l) => l.toString() !== labelId.toString());
  await card.save();
  return card;
};

module.exports = { create, getById, getByBoard, update, remove, applyToCard, removeFromCard };
