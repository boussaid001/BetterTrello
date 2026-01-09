const cardService = require('../services/cardService');
const { HTTP_STATUS } = require('../utils/constants');

const create = async (req, res, next) => {
  try {
    const card = await cardService.create(req.body);
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: card });
  } catch (error) {
    next(error);
  }
};

const getByList = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await cardService.getByList(req.params.listId, page);
    res.status(HTTP_STATUS.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const card = await cardService.getById(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: card });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const card = await cardService.update(req.params.id, req.body);
    res.status(HTTP_STATUS.OK).json({ success: true, data: card });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await cardService.remove(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Card deleted successfully' } });
  } catch (error) {
    next(error);
  }
};

const assignUser = async (req, res, next) => {
  try {
    const card = await cardService.assignUser(req.params.id, req.body.userId);
    res.status(HTTP_STATUS.OK).json({ success: true, data: card });
  } catch (error) {
    next(error);
  }
};

const unassignUser = async (req, res, next) => {
  try {
    const card = await cardService.unassignUser(req.params.id, req.params.userId);
    res.status(HTTP_STATUS.OK).json({ success: true, data: card });
  } catch (error) {
    next(error);
  }
};

const reorder = async (req, res, next) => {
  try {
    const result = await cardService.reorder(req.params.listId, req.body.cardIds);
    res.status(HTTP_STATUS.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const move = async (req, res, next) => {
  try {
    const card = await cardService.moveToList(req.params.id, req.body.listId, req.body.position);
    res.status(HTTP_STATUS.OK).json({ success: true, data: card });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getByList, getOne, update, remove, assignUser, unassignUser, reorder, move };
