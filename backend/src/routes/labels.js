const express = require('express');
const router = express.Router();
const labelController = require('../controllers/labelController');
const { authenticate } = require('../middleware/auth');
const { isWorkspaceMember } = require('../middleware/permissions');
const { validateLabel } = require('../middleware/validation');

router.use(authenticate);

router.post('/', validateLabel, isWorkspaceMember, labelController.create);
router.get('/board/:boardId', isWorkspaceMember, labelController.getByBoard);
router.put('/:id', isWorkspaceMember, labelController.update);
router.delete('/:id', isWorkspaceMember, labelController.remove);

module.exports = router;
