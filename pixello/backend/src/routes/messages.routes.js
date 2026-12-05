import { Router } from 'express';
import { body, query } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { Conversations, Messages, Notifications } from '../models/index.js';

const router = Router();

router.use(protect);

// Get or create conversation
router.get('/conversation/:userId', async (req, res, next) => {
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

// Get messages
router.get('/conversation/:conversationId/messages', async (req, res, next) => {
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
  body('conversation_id').isInt({ min: 1 }).withMessage('Conversation ID is required'),
  body('body').trim().notEmpty().withMessage('Message body is required'),
];

router.post('/send', messageValidator, validate, async (req, res, next) => {
  try {
    const message = await Messages.create({
      conversation_id: parseInt(req.body.conversation_id),
      sender_id: req.user.id,
      body: req.body.body,
    });

    res.status(201).json({
      success: true,
      data: { message },
    });
  } catch (error) {
    next(error);
  }
});

export default router;