const labelService = require('../services/labelService');
const { HTTP_STATUS } = require('../utils/constants');

const create = async (req, res, next) => {
  try {
    const label = await labelService.create(req.body);
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: label });
  } catch (error) {
    next(error);
  }
};

const getByBoard = async (req, res, next) => {
  try {
    const labels = await labelService.getByBoard(req.params.boardId);
    res.status(HTTP_STATUS.OK).json({ success: true, data: labels });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const label = await labelService.update(req.params.id, req.body);
    res.status(HTTP_STATUS.OK).json({ success: true, data: label });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await labelService.remove(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Label deleted successfully' } });
  } catch (error) {
    next(error);
  }
};

const applyToCard = async (req, res, next) => {
  try {
    const card = await labelService.applyToCard(req.params.cardId, req.params.labelId);
    res.status(HTTP_STATUS.OK).json({ success: true, data: card });
  } catch (error) {
    next(error);
  }
};

const removeFromCard = async (req, res, next) => {
  try {
    const card = await labelService.removeFromCard(req.params.cardId, req.params.labelId);
    res.status(HTTP_STATUS.OK).json({ success: true, data: card });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getByBoard, update, remove, applyToCard, removeFromCard };
