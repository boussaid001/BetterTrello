const adminService = require('../services/adminService');
const { HTTP_STATUS } = require('../utils/constants');

const getUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await adminService.getUsers(page);
    res.status(HTTP_STATUS.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const updateRole = async (req, res, next) => {
  try {
    const user = await adminService.updateRole(req.params.id, req.body.role);
    res.status(HTTP_STATUS.OK).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await adminService.deleteUser(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'User deleted' } });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const stats = await adminService.getStats();
    res.status(HTTP_STATUS.OK).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

const getWorkspaces = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await adminService.getWorkspaces(page);
    res.status(HTTP_STATUS.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const deleteWorkspace = async (req, res, next) => {
  try {
    await adminService.deleteWorkspace(req.params.id);
    res.status(HTTP_STATUS.OK).json({ success: true, data: { message: 'Workspace deleted' } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, updateRole, deleteUser, getStats, getWorkspaces, deleteWorkspace };
