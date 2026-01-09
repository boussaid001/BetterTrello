const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { authenticate } = require('../middleware/auth');
const { isWorkspaceMember, isCommentAuthor } = require('../middleware/permissions');
const { validateComment } = require('../middleware/validation');

router.use(authenticate);

router.post('/', validateComment, isWorkspaceMember, commentController.create);
router.get('/card/:cardId', isWorkspaceMember, commentController.getByCard);
router.put('/:id', isCommentAuthor, commentController.update);
router.delete('/:id', isCommentAuthor, commentController.remove);

module.exports = router;
