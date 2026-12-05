import { Router } from 'express';
import { categoriesValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import {
  getCategories,
  getCategoryBySlug,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getProfessionalsByCategory,
} from '../controllers/categories.controller.js';

const router = Router();

// Public routes
router.get('/', optionalAuth, getCategories);
router.get('/slug/:slug', getCategoryBySlug);
router.get('/:id', categoriesValidation.id, validate, getCategoryById);
router.get('/:id/professionals', getProfessionalsByCategory);

// Protected routes (for authenticated users)
router.post('/', protect, createCategory);
router.patch('/:id', protect, categoriesValidation.id, validate, updateCategory);
router.delete('/:id', protect, deleteCategory);

export default router;