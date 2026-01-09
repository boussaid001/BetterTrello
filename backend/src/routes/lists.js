const express = require('express');
const router = express.Router();
const listController = require('../controllers/listController');
const { authenticate } = require('../middleware/auth');
const { isWorkspaceMember } = require('../middleware/permissions');
const { validateList } = require('../middleware/validation');

router.use(authenticate);

router.post('/', validateList, isWorkspaceMember, listController.create);
router.get('/board/:boardId', isWorkspaceMember, listController.getByBoard);
router.put('/board/:boardId/reorder', isWorkspaceMember, listController.reorder);
router.get('/:id', isWorkspaceMember, listController.getOne);
router.put('/:id', isWorkspaceMember, listController.update);
router.delete('/:id', isWorkspaceMember, listController.remove);

module.exports = router;
