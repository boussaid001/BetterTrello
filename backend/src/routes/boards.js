const express = require('express');
const router = express.Router();
const boardController = require('../controllers/boardController');
const { authenticate } = require('../middleware/auth');
const { isWorkspaceMember } = require('../middleware/permissions');
const { validateBoard } = require('../middleware/validation');

router.use(authenticate);

router.post('/', validateBoard, isWorkspaceMember, boardController.create);
router.get('/', boardController.getAll);
router.get('/:id', isWorkspaceMember, boardController.getOne);
router.put('/:id', isWorkspaceMember, boardController.update);
router.delete('/:id', isWorkspaceMember, boardController.remove);

module.exports = router;
