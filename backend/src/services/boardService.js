const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');
const Comment = require('../models/Comment');
const Label = require('../models/Label');
const Workspace = require('../models/Workspace');
const { ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const create = async (data) => Board.create(data);

const getById = async (id) => {
  const board = await Board.findById(id).populate('workspace');
  if (!board) throw new AppError('Board not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return board;
};

const getUserBoards = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const workspaces = await Workspace.find({ $or: [{ owner: userId }, { members: userId }] });
  const workspaceIds = workspaces.map((w) => w._id);
  const query = { workspace: { $in: workspaceIds } };
  const [boards, total] = await Promise.all([
    Board.find(query).skip(skip).limit(limit).populate('workspace').sort({ createdAt: -1 }),
    Board.countDocuments(query),
  ]);
  return { boards, total, pages: Math.ceil(total / limit), page };
};

const update = async (id, data) => {
  const board = await Board.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!board) throw new AppError('Board not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  return board;
};

const remove = async (id) => {
  const board = await Board.findById(id);
  if (!board) throw new AppError('Board not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  const lists = await List.find({ board: id });
  const listIds = lists.map((l) => l._id);
  const cards = await Card.find({ list: { $in: listIds } });
  const cardIds = cards.map((c) => c._id);
  await Comment.deleteMany({ card: { $in: cardIds } });
  await Card.deleteMany({ list: { $in: listIds } });
  await List.deleteMany({ board: id });
  await Label.deleteMany({ board: id });
  await Board.findByIdAndDelete(id);
  return true;
};

module.exports = { create, getById, getUserBoards, update, remove };
