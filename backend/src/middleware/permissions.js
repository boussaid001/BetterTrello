const workspaceService = require('../services/workspaceService');
const boardService = require('../services/boardService');
const listService = require('../services/listService');
const cardService = require('../services/cardService');
const commentService = require('../services/commentService');
const labelService = require('../services/labelService');
const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const isWorkspaceOwner = async (req, res, next) => {
  try {
    const workspaceId = req.params.id || req.params.workspaceId || req.body.workspace;
    if (!workspaceId) throw new AppError('Workspace ID required', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
    const isOwner = await workspaceService.isOwner(workspaceId, req.user.id);
    if (!isOwner) throw new AppError('Not authorized - owner only', HTTP_STATUS.FORBIDDEN, ERROR_CODES.AUTHORIZATION_ERROR);
    next();
  } catch (error) {
    next(error);
  }
};

const isWorkspaceMember = async (req, res, next) => {
  try {
    let workspaceId = req.params.workspaceId || req.body.workspace;

    // Handle workspace routes directly - /workspaces/:id
    const path = req.baseUrl;
    if (!workspaceId && req.params.id && path.includes('/workspaces')) {
      workspaceId = req.params.id;
    }

    if (!workspaceId && req.params.id) {
      if (path.includes('/boards')) {
        const board = await boardService.getById(req.params.id);
        workspaceId = board.workspace._id || board.workspace;
      } else if (path.includes('/lists')) {
        const list = await listService.getById(req.params.id);
        const board = await boardService.getById(list.board._id || list.board);
        workspaceId = board.workspace._id || board.workspace;
      } else if (path.includes('/cards')) {
        const card = await cardService.getById(req.params.id);
        const list = await listService.getById(card.list._id || card.list);
        const board = await boardService.getById(list.board._id || list.board);
        workspaceId = board.workspace._id || board.workspace;
      } else if (path.includes('/comments')) {
        const comment = await commentService.getById(req.params.id);
        const card = await cardService.getById(comment.card);
        const list = await listService.getById(card.list._id || card.list);
        const board = await boardService.getById(list.board._id || list.board);
        workspaceId = board.workspace._id || board.workspace;
      } else if (path.includes('/labels')) {
        const label = await labelService.getById(req.params.id);
        const board = await boardService.getById(label.board);
        workspaceId = board.workspace._id || board.workspace;
      }
    }

    if (!workspaceId && req.params.boardId) {
      const board = await boardService.getById(req.params.boardId);
      workspaceId = board.workspace._id || board.workspace;
    }

    if (!workspaceId && req.params.listId) {
      const list = await listService.getById(req.params.listId);
      const board = await boardService.getById(list.board._id || list.board);
      workspaceId = board.workspace._id || board.workspace;
    }

    if (!workspaceId && req.params.cardId) {
      const card = await cardService.getById(req.params.cardId);
      const list = await listService.getById(card.list._id || card.list);
      const board = await boardService.getById(list.board._id || list.board);
      workspaceId = board.workspace._id || board.workspace;
    }

    if (!workspaceId && req.body.board) {
      const board = await boardService.getById(req.body.board);
      workspaceId = board.workspace._id || board.workspace;
    }

    if (!workspaceId && req.body.list) {
      const list = await listService.getById(req.body.list);
      const board = await boardService.getById(list.board._id || list.board);
      workspaceId = board.workspace._id || board.workspace;
    }

    if (!workspaceId && req.body.card) {
      const card = await cardService.getById(req.body.card);
      const list = await listService.getById(card.list._id || card.list);
      const board = await boardService.getById(list.board._id || list.board);
      workspaceId = board.workspace._id || board.workspace;
    }

    if (!workspaceId) throw new AppError('Cannot determine workspace', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);

    const isMember = await workspaceService.isMember(workspaceId, req.user.id);
    if (!isMember) throw new AppError('Not authorized - members only', HTTP_STATUS.FORBIDDEN, ERROR_CODES.AUTHORIZATION_ERROR);
    req.workspaceId = workspaceId;
    next();
  } catch (error) {
    next(error);
  }
};

const isCommentAuthor = async (req, res, next) => {
  try {
    const commentId = req.params.id;
    if (!commentId) throw new AppError('Comment ID required', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
    const isAuthor = await commentService.isAuthor(commentId, req.user.id);
    if (!isAuthor) throw new AppError('Not authorized - author only', HTTP_STATUS.FORBIDDEN, ERROR_CODES.AUTHORIZATION_ERROR);
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { isWorkspaceOwner, isWorkspaceMember, isCommentAuthor };
