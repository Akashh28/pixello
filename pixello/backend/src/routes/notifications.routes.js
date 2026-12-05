import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  getNotifications,
  getUnreadCount,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '../controllers/notifications.controller.js';

const router = Router();

// Protected routes - notifications only accessible by the user themselves
router.use(protect);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.get('/:id', getNotificationById);
router.patch('/:id/read', markAsRead);
router.patch('/mark-all-as-read', markAllAsRead);
router.delete('/:id', deleteNotification);

export default router;