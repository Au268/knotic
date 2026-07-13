const express = require('express');
const { sendMessage, getConversations, getChatHistory } = require('../controllers/messageController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', protect, sendMessage);
router.get('/conversations', protect, getConversations);
router.get('/:userId', protect, getChatHistory);

module.exports = router;
