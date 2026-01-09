const Workspace = require('../models/Workspace');
const User = require('../models/User');
const { ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');
const { sendWorkspaceInviteEmail } = require('./emailService');

const create = async (data, ownerId) => Workspace.create({ ...data, owner: ownerId, members: [] });

const getById = async (id) => {
  const workspace = await Workspace.findById(id).populate('owner members', '-password');
  if (!workspace) throw new AppError('Workspace not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return workspace;
};

const getUserWorkspaces = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const query = { $or: [{ owner: userId }, { members: userId }] };
  const [workspaces, total] = await Promise.all([
    Workspace.find(query).skip(skip).limit(limit).populate('owner members', '-password').sort({ createdAt: -1 }),
    Workspace.countDocuments(query),
  ]);
  return { workspaces, total, pages: Math.ceil(total / limit), page };
};

const update = async (id, data) => {
  const workspace = await Workspace.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!workspace) throw new AppError('Workspace not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return workspace;
};

const remove = async (id) => {
  const workspace = await Workspace.findByIdAndDelete(id);
  if (!workspace) throw new AppError('Workspace not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return true;
};

const addMember = async (workspaceId, userId, inviterName) => {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) throw new AppError('Workspace not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  if (!workspace.members.includes(userId)) {
    workspace.members.push(userId);
    await workspace.save();
    // Send invite email
    const invitedUser = await User.findById(userId);
    if (invitedUser) {
      sendWorkspaceInviteEmail(invitedUser.email, invitedUser.name, workspace.name, inviterName);
    }
  }
  return workspace;
};

const removeMember = async (workspaceId, userId) => {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) throw new AppError('Workspace not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  workspace.members = workspace.members.filter((m) => m.toString() !== userId.toString());
  await workspace.save();
  return workspace;
};

const isOwner = async (workspaceId, userId) => {
  const workspace = await Workspace.findById(workspaceId);
  return workspace && workspace.owner.toString() === userId.toString();
};

const isMember = async (workspaceId, userId) => {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) return false;
  return workspace.owner.toString() === userId.toString() || workspace.members.some((m) => m.toString() === userId.toString());
};

module.exports = { create, getById, getUserWorkspaces, update, remove, addMember, removeMember, isOwner, isMember };
