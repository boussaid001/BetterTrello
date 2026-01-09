const commentService = require('../services/commentService');
const { HTTP_STATUS } = require('../utils/constants');

const create = async (req, res, next) => {
  try {
    const comment = await commentService.create({ ...req.body, author: req.user.id });
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: comment });
  } catch (error) {
    next(error);
  }
};

const getByCard = async (req, res, next) => {
  try {
    const comments = await commentService.getByCard(req.params.cardId);
    res.status(HTTP_STATUS.OK).json({ success: true, data: comments });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const comment = await commentService.update(req.params.id, { content: req.body.content });
    res.status(HTTP_STATUS.OK).json({ success: true, data: comment });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await commentService.remove(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Comment deleted successfully' } });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getByCard, update, remove };
