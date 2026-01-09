const listService = require('../services/listService');
const { HTTP_STATUS } = require('../utils/constants');

const create = async (req, res, next) => {
  try {
    const list = await listService.create(req.body);
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

const getByBoard = async (req, res, next) => {
  try {
    const lists = await listService.getByBoard(req.params.boardId);
    res.status(HTTP_STATUS.OK).json({ success: true, data: lists });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const list = await listService.getById(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const list = await listService.update(req.params.id, req.body);
    res.status(HTTP_STATUS.OK).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await listService.remove(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'List deleted successfully' } });
  } catch (error) {
    next(error);
  }
};

const reorder = async (req, res, next) => {
  try {
    const lists = await listService.reorder(req.params.boardId, req.body.listIds);
    res.status(HTTP_STATUS.OK).json({ success: true, data: lists });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getByBoard, getOne, update, remove, reorder };
