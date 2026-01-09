const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');

router.post('/board/:boardId/stream', authenticate, chatController.chatStream);

module.exports = router;
