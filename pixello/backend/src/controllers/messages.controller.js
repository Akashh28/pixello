import { Conversation, Message, ProfessionalProfile } from '../models/index.js';
import { execute } from '../config/database.js';

export const getConversations = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.findByUser(userId);

    res.json({
      success: true,
      data: conversations,
    });
  } catch (error) {
    next(error);
  }
};

export const getConversationById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const conversation = await Conversation.findById(parseInt(id));

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (conversation.user_a_id !== userId && conversation.user_b_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    res.json({
      success: true,
      data: conversation,
    });
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;

    const conversation = await Conversation.findById(parseInt(conversationId));

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (conversation.user_a_id !== userId && conversation.user_b_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const messages = await Message.findByConversationId(
      parseInt(conversationId),
      parseInt(req.query.limit) || 50,
      parseInt(req.query.offset) || 0
    );

    // Mark messages as read
    await Message.markConversationAsRead(parseInt(conversationId), userId);

    res.json({
      success: true,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;
    const { body } = req.body;

    const conversation = await Conversation.findById(parseInt(conversationId));

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (conversation.user_a_id !== userId && conversation.user_b_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const messageId = await Message.create({
      conversation_id: parseInt(conversationId),
      sender_id: userId,
      body: body.trim(),
    });

    // Update conversation timestamp
    const sql = 'UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    await execute(sql, [parseInt(conversationId)]);

    res.status(201).json({
      success: true,
      message: 'Message sent',
      data: { id: messageId },
    });
  } catch (error) {
    next(error);
  }
};

export const startConversation = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { professionalId, bookingId } = req.body;

    // Get professional's user ID
    const profile = await ProfessionalProfile.findById(parseInt(professionalId));

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Professional not found',
      });
    }

    const conversation = await Conversation.findOrCreate(userId, profile.user_id, bookingId ? parseInt(bookingId) : null);

    res.json({
      success: true,
      message: 'Conversation started',
      data: conversation,
    });
  } catch (error) {
    next(error);
  }
};

export const markMessageAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { messageId } = req.params;

    const message = await Message.findById(parseInt(messageId));

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    if (message.sender_id === userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot mark your own message as read',
      });
    }

    const sql = 'UPDATE messages SET is_read = 1 WHERE id = ? AND conversation_id IN (SELECT id FROM conversations WHERE user_a_id = ? OR user_b_id = ?)';
    await execute(sql, [parseInt(messageId), userId, userId]);

    res.json({
      success: true,
      message: 'Message marked as read',
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const message = await Message.findById(parseInt(id));

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    if (message.sender_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const deleted = await Message.delete(parseInt(id));

    if (deleted) {
      res.json({
        success: true,
        message: 'Message deleted',
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to delete message',
      });
    }
  } catch (error) {
    next(error);
  }
};