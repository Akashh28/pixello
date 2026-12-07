import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { Conversations, Messages, User } from '../models/index.js';

const router = Router();
router.use(protect);

const requireConversationMember = async (req, res, next) => {
  try {
    const conversationId = Number(req.params.conversationId);
    if (!Number.isSafeInteger(conversationId) || conversationId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid conversation ID.' });
    }
    const conversation = await Conversations.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }
    const userId = Number(req.user.id);
    if (Number(conversation.user_a_id) !== userId && Number(conversation.user_b_id) !== userId) {
      return res.status(403).json({ success: false, message: 'You are not a member of this conversation.' });
    }
    req.conversation = conversation;
    return next();
  } catch (error) {
    return next(error);
  }
};

router.get('/', async (req, res, next) => {
  try {
    const conversations = await Conversations.findByUser(req.user.id);
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => ({
        ...conv,
        unread_count: await Messages.getUnreadCount(conv.id, req.user.id),
      }))
    );
    return res.json({ success: true, data: { conversations: conversationsWithUnread } });
  } catch (error) {
    return next(error);
  }
});

router.get('/:userId', async (req, res, next) => {
  try {
    const otherUserId = Number(req.params.userId);
    if (!Number.isSafeInteger(otherUserId) || otherUserId <= 0 || otherUserId === Number(req.user.id)) {
      return res.status(400).json({ success: false, message: 'Choose a different valid user.' });
    }
    const otherUser = await User.findById(otherUserId);
    if (!otherUser || !otherUser.is_active) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    const conversation = await Conversations.findOrCreate(req.user.id, otherUserId);
    return res.json({ success: true, data: { conversation } });
  } catch (error) {
    return next(error);
  }
});

router.get('/:conversationId/messages', requireConversationMember, async (req, res, next) => {
  try {
    const requestedLimit = Number.parseInt(req.query.limit, 10) || 50;
    const limit = Math.min(Math.max(requestedLimit, 1), 100);
    const messages = await Messages.findByConversationId(req.conversation.id, limit, 0);
    await Messages.markConversationAsRead(req.conversation.id, req.user.id);
    return res.json({ success: true, data: { messages } });
  } catch (error) {
    return next(error);
  }
});

const messageValidator = [
  body('content').trim().notEmpty().withMessage('Message content is required')
    .isLength({ max: 5000 }).withMessage('Message must be 5000 characters or fewer'),
];

router.post('/:conversationId/messages', requireConversationMember, messageValidator, validate, async (req, res, next) => {
  try {
    const messageId = await Messages.create({
      conversation_id: req.conversation.id,
      sender_id: req.user.id,
      body: req.body.content,
    });
    const message = await Messages.findById(messageId);
    return res.status(201).json({ success: true, data: { message } });
  } catch (error) {
    return next(error);
  }
});

router.post('/:conversationId/read', requireConversationMember, async (req, res, next) => {
  try {
    await Messages.markConversationAsRead(req.conversation.id, req.user.id);
    return res.json({ success: true, message: 'Messages marked as read' });
  } catch (error) {
    return next(error);
  }
});

export default router;
