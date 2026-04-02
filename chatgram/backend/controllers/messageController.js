const Message = require('../models/Message');
const User = require('../models/User');
const Notification = require('../models/Notification');

const getConversationId = (id1, id2) => {
  return [id1.toString(), id2.toString()].sort().join('_');
};

// @desc    Send message
// @route   POST /api/messages
const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, message } = req.body;

    if (!receiverId || !message) {
      return res.status(400).json({ success: false, message: 'Receiver and message required.' });
    }

    const conversationId = getConversationId(req.user._id, receiverId);

    const newMessage = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      message,
      conversationId,
    });

    const populated = await Message.findById(newMessage._id)
      .populate('sender', 'name username profilePicture')
      .populate('receiver', 'name username profilePicture');

    // Notification
    await Notification.create({
      recipient: receiverId,
      sender: req.user._id,
      type: 'message',
      message: `${req.user.username} sent you a message.`,
    });

    res.status(201).json({ success: true, message: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get conversation messages
// @route   GET /api/messages/:userId
const getMessages = async (req, res, next) => {
  try {
    const conversationId = getConversationId(req.user._id, req.params.userId);

    const messages = await Message.find({ conversationId })
      .populate('sender', 'name username profilePicture')
      .populate('receiver', 'name username profilePicture')
      .sort({ createdAt: 1 });

    // Mark as read
    await Message.updateMany(
      { conversationId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json({ success: true, messages });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all conversations
// @route   GET /api/messages/conversations
const getConversations = async (req, res, next) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate('sender', 'name username profilePicture isVerified')
      .populate('receiver', 'name username profilePicture isVerified')
      .sort({ createdAt: -1 });

    // Get unique conversations with latest message
    const conversationsMap = new Map();
    messages.forEach(msg => {
      const otherId = msg.sender._id.toString() === req.user._id.toString()
        ? msg.receiver._id.toString()
        : msg.sender._id.toString();

      if (!conversationsMap.has(otherId)) {
        const other = msg.sender._id.toString() === req.user._id.toString()
          ? msg.receiver
          : msg.sender;
        conversationsMap.set(otherId, {
          user: other,
          lastMessage: msg,
          unreadCount: 0,
        });
      }
    });

    // Count unread messages
    const unreadCounts = await Message.aggregate([
      { $match: { receiver: req.user._id, isRead: false } },
      { $group: { _id: '$sender', count: { $sum: 1 } } },
    ]);

    unreadCounts.forEach(item => {
      const conv = conversationsMap.get(item._id.toString());
      if (conv) conv.unreadCount = item.count;
    });

    res.json({ success: true, conversations: Array.from(conversationsMap.values()) });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendMessage, getMessages, getConversations };
