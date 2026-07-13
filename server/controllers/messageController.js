const Message = require('../models/Message');
const User = require('../models/User');

/**
 * @desc    Send a private message to a user
 * @route   POST /api/messages
 * @access  Private
 */
const sendMessage = async (req, res) => {
  try {
    const { recipient, content } = req.body;

    if (!recipient || !content || !content.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Recipient and message content are required',
      });
    }

    // Verify recipient exists
    const recipientUser = await User.findById(recipient);
    if (!recipientUser) {
      return res.status(404).json({
        success: false,
        error: 'Recipient user not found',
      });
    }

    const message = await Message.create({
      sender: req.user._id,
      recipient,
      content: content.trim(),
    });

    const populatedMsg = await Message.findById(message._id)
      .populate('sender', 'username displayName avatar')
      .populate('recipient', 'username displayName avatar');

    return res.status(201).json({
      success: true,
      data: populatedMsg,
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error sending message',
    });
  }
};

/**
 * @desc    Get all conversations (inbox list)
 * @route   GET /api/messages/conversations
 * @access  Private
 */
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all messages involving current user
    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }],
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'username displayName avatar')
      .populate('recipient', 'username displayName avatar');

    // Extract unique chat partners
    const conversationMap = {};
    messages.forEach((msg) => {
      const chatPartner = msg.sender._id.toString() === userId.toString() ? msg.recipient : msg.sender;
      const partnerId = chatPartner._id.toString();

      if (!conversationMap[partnerId]) {
        conversationMap[partnerId] = {
          user: chatPartner,
          lastMessage: msg.content,
          updatedAt: msg.createdAt,
        };
      }
    });

    const conversations = Object.values(conversationMap);

    return res.status(200).json({
      success: true,
      data: conversations,
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving inbox conversations',
    });
  }
};

/**
 * @desc    Get chat history between authenticated user and a specific user
 * @route   GET /api/messages/:userId
 * @access  Private
 */
const getChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const partnerId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: userId, recipient: partnerId },
        { sender: partnerId, recipient: userId },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'username displayName avatar')
      .populate('recipient', 'username displayName avatar');

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving chat history',
    });
  }
};

module.exports = {
  sendMessage,
  getConversations,
  getChatHistory,
};
