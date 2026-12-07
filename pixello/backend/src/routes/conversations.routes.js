import { Router } from 'express';
import { body, query } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { Conversations, Messages } from '../models/index.js';

const router = Router();

router.use(protect);

// Get all conversations for current user
router.get('/', async (req, res, next) => {
  try {
    const conversations = await Conversations.findByUser(req.user.id);

    // Get unread counts for each conversation
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Messages.getUnreadCount(conv.id, req.user.id);
        return { ...conv, unread_count: unreadCount };
      })
    );

    res.json({
      success: true,
      data: { conversations: conversationsWithUnread },
    });
  } catch (error) {
    next(error);
  }
});

// Get or create conversation with another user
router.get('/:userId', async (req, res, next) => {
  try {
    const conversation = await Conversations.findOrCreate(req.user.id, parseInt(req.params.userId));
    res.json({
      success: true,
      data: { conversation },
    });
  } catch (error) {
    next(error);
  }
});

// Get messages for a conversation
router.get('/:conversationId/messages', async (req, res, next) => {
  try {
    const messages = await Messages.findByConversationId(
      parseInt(req.params.conversationId),
      parseInt(req.query.limit) || 50,
      0
    );

    // Mark as read
    await Messages.markConversationAsRead(req.params.conversationId, req.user.id);

    res.json({
      success: true,
      data: { messages },
    });
  } catch (error) {
    next(error);
  }
});

// Send message
const messageValidator = [
  body('content').trim().notEmpty().withMessage('Message content is required'),
];

router.post('/:conversationId/messages', messageValidator, validate, async (req, res, next) => {
  try {
    const message = await Messages.create({
      conversation_id: parseInt(req.params.conversationId),
      sender_id: req.user.id,
      body: req.body.content,
    });

    res.status(201).json({
      success: true,
      data: { message },
    });
  } catch (error) {
    next(error);
  }
});

// Mark conversation as read
router.post('/:conversationId/read', async (req, res, next) => {
  try {
    await Messages.markConversationAsRead(req.params.conversationId, req.user.id);
    res.json({
      success: true,
      message: 'Messages marked as read',
    });
  } catch (error) {
    next(error);
  }
});

export default router;