const boardService = require('../services/boardService');
const { HTTP_STATUS } = require('../utils/constants');

const create = async (req, res, next) => {
  try {
    const board = await boardService.create(req.body);
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: board });
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await boardService.getUserBoards(req.user.id, page);
    res.status(HTTP_STATUS.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const board = await boardService.getById(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: board });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const board = await boardService.update(req.params.id, req.body);
    res.status(HTTP_STATUS.OK).json({ success: true, data: board });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await boardService.remove(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Board deleted successfully' } });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getAll, getOne, update, remove };
