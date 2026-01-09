const User = require('../models/User');
const Workspace = require('../models/Workspace');
const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');
const Comment = require('../models/Comment');
const { ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const getUsers = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(),
  ]);
  return { users, total, pages: Math.ceil(total / limit), page };
};

const updateRole = async (userId, role) => {
  const user = await User.findByIdAndUpdate(userId, { role }, { new: true });
  if (!user) throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return user;
};

const deleteUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  
  // Clean up user's data
  const workspaces = await Workspace.find({ owner: userId });
  for (const ws of workspaces) {
    const boards = await Board.find({ workspace: ws._id });
    for (const bd of boards) {
      const lists = await List.find({ board: bd._id });
      const listIds = lists.map((l) => l._id);
      const cards = await Card.find({ list: { $in: listIds } });
      const cardIds = cards.map((c) => c._id);
      await Comment.deleteMany({ card: { $in: cardIds } });
      await Card.deleteMany({ list: { $in: listIds } });
      await List.deleteMany({ board: bd._id });
    }
    await Board.deleteMany({ workspace: ws._id });
  }
  await Workspace.deleteMany({ owner: userId });
  await Workspace.updateMany({ members: userId }, { $pull: { members: userId } });
  await Card.updateMany({ assignees: userId }, { $pull: { assignees: userId } });
  await Comment.deleteMany({ author: userId });
  await User.findByIdAndDelete(userId);
  return true;
};

const getStats = async () => {
  const [users, workspaces, boards, cards] = await Promise.all([
    User.countDocuments(),
    Workspace.countDocuments(),
    Board.countDocuments(),
    Card.countDocuments(),
  ]);
  return { users, workspaces, boards, cards };
};

const getWorkspaces = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [workspaces, total] = await Promise.all([
    Workspace.find().skip(skip).limit(limit).populate('owner members', '-password').sort({ createdAt: -1 }),
    Workspace.countDocuments(),
  ]);
  return { workspaces, total, pages: Math.ceil(total / limit), page };
};

const deleteWorkspace = async (workspaceId) => {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) throw new AppError('Workspace not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  const boards = await Board.find({ workspace: workspaceId });
  for (const bd of boards) {
    const lists = await List.find({ board: bd._id });
    const listIds = lists.map((l) => l._id);
    const cards = await Card.find({ list: { $in: listIds } });
    const cardIds = cards.map((c) => c._id);
    await Comment.deleteMany({ card: { $in: cardIds } });
    await Card.deleteMany({ list: { $in: listIds } });
    await List.deleteMany({ board: bd._id });
  }
  await Board.deleteMany({ workspace: workspaceId });
  await Workspace.findByIdAndDelete(workspaceId);
  return true;
};

module.exports = { getUsers, updateRole, deleteUser, getStats, getWorkspaces, deleteWorkspace };
