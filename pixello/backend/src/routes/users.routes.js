import { Router } from 'express';
import { usersValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { uploadSingle, handleUploadError } from '../middleware/upload.js';
import {
  getProfile,
  updateProfile,
  updateAvatar,
  deleteAccount,
  getAllUsers,
} from '../controllers/users.controller.js';

const router = Router();

// Protected routes
router.get('/profile', protect, getProfile);
router.patch('/profile', protect, usersValidation.updateProfile, validate, updateProfile);
router.patch('/avatar', protect, uploadSingle, handleUploadError, updateAvatar);
router.delete('/account', protect, deleteAccount);

// Admin routes (would need role middleware for full admin access)
router.get('/', protect, restrictTo('admin'), getAllUsers);

export default router;