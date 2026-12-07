import { Router } from 'express';
import { reviewsValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  createReview,
  getReviews,
  getReviewById,
  updateReview,
  deleteReview,
  hideReview,
  getMyReviews,
} from '../controllers/reviews.controller.js';

const router = Router();

// Public routes
router.get('/', getReviews);
router.get('/my', protect, getMyReviews);
router.get('/:id', reviewsValidation.id, validate, getReviewById);

// Authenticated routes
router.post('/', protect, reviewsValidation.createReview, validate, createReview);
router.patch('/:id', protect, reviewsValidation.id, reviewsValidation.updateReview, validate, updateReview);
router.delete('/:id', protect, deleteReview);
router.patch('/:id/hide', protect, restrictTo('admin'), hideReview);

export default router;