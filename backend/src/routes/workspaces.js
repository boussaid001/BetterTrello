const express = require('express');
const router = express.Router();
const workspaceController = require('../controllers/workspaceController');
const { authenticate } = require('../middleware/auth');
const { isWorkspaceOwner, isWorkspaceMember } = require('../middleware/permissions');
const { validateWorkspace, validateMember } = require('../middleware/validation');

router.use(authenticate);

router.post('/', validateWorkspace, workspaceController.create);
router.get('/', workspaceController.getAll);
router.get('/:id', isWorkspaceMember, workspaceController.getOne);
router.put('/:id', isWorkspaceOwner, workspaceController.update);
router.delete('/:id', isWorkspaceOwner, workspaceController.remove);
router.post('/:id/members', isWorkspaceOwner, validateMember, workspaceController.addMember);
router.delete('/:id/members/:userId', isWorkspaceOwner, workspaceController.removeMember);

module.exports = router;
