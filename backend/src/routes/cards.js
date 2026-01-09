const express = require('express');
const router = express.Router();
const cardController = require('../controllers/cardController');
const labelController = require('../controllers/labelController');
const { authenticate } = require('../middleware/auth');
const { isWorkspaceMember } = require('../middleware/permissions');
const { validateCard } = require('../middleware/validation');

router.use(authenticate);

router.post('/', validateCard, isWorkspaceMember, cardController.create);
router.get('/list/:listId', isWorkspaceMember, cardController.getByList);
router.put('/list/:listId/reorder', isWorkspaceMember, cardController.reorder);
router.get('/:id', isWorkspaceMember, cardController.getOne);
router.put('/:id', isWorkspaceMember, cardController.update);
router.put('/:id/move', isWorkspaceMember, cardController.move);
router.delete('/:id', isWorkspaceMember, cardController.remove);
router.post('/:id/assignees', isWorkspaceMember, cardController.assignUser);
router.delete('/:id/assignees/:userId', isWorkspaceMember, cardController.unassignUser);
router.post('/:cardId/labels/:labelId', isWorkspaceMember, labelController.applyToCard);
router.delete('/:cardId/labels/:labelId', isWorkspaceMember, labelController.removeFromCard);

module.exports = router;
