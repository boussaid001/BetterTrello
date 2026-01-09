const chatService = require('../services/chatService');

exports.chatStream = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Message is required' },
      });
    }

    await chatService.chatStream(boardId, message.trim(), res);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message },
    });
  }
};
