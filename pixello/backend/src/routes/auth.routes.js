import { Router } from 'express';
import { authValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import {
  register,
  login,
  logout,
  refreshToken,
  getMe,
} from '../controllers/auth.controller.js';

const router = Router();

// Public routes
router.post('/register', authValidation.register, validate, register);
router.post('/login', authValidation.login, validate, login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);

// Protected routes
router.get('/me', protect, getMe);

export default router;