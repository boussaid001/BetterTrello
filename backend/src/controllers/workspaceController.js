const workspaceService = require('../services/workspaceService');
const { HTTP_STATUS } = require('../utils/constants');

const create = async (req, res, next) => {
  try {
    const workspace = await workspaceService.create(req.body, req.user.id);
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await workspaceService.getUserWorkspaces(req.user.id, page);
    res.status(HTTP_STATUS.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const workspace = await workspaceService.getById(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const workspace = await workspaceService.update(req.params.id, req.body);
    res.status(HTTP_STATUS.OK).json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await workspaceService.remove(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Workspace deleted successfully' } });
  } catch (error) {
    next(error);
  }
};

const addMember = async (req, res, next) => {
  try {
    const workspace = await workspaceService.addMember(req.params.id, req.body.userId, req.user.name);
    res.status(HTTP_STATUS.OK).json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const workspace = await workspaceService.removeMember(req.params.id, req.params.userId);
    res.status(HTTP_STATUS.OK).json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getAll, getOne, update, remove, addMember, removeMember };
