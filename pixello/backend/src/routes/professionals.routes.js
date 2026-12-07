import { Router } from 'express';
import { professionalsValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { isProfessional, isAdmin } from '../middleware/role.js';
import {
  createProfile,
  getProfessionals,
  getProfessionalById,
  updateProfile,
  deleteProfile,
  addService,
  getServicesByProfessional,
  getPortfolioByProfessional,
  getReviewsByProfessional,
} from '../controllers/professionals.controller.js';

const router = Router();

// Public routes
router.get('/', getProfessionals);
router.get('/slug/:slug', getProfessionals);
router.get('/:id', validate, getProfessionalById);

// Professional sub-routes
router.get('/:id/services', getServicesByProfessional);
router.get('/:id/portfolio', getPortfolioByProfessional);
router.get('/:id/reviews', getReviewsByProfessional);

// Authenticated routes - Professionals only
router.post('/profile', protect, isProfessional, professionalsValidation.createProfile, validate, createProfile);
router.patch('/profile', protect, isProfessional, professionalsValidation.updateProfile, validate, updateProfile);
router.delete('/profile', protect, isProfessional, deleteProfile);
router.post('/services', protect, isProfessional, addService);

// Admin routes
router.patch('/:id', protect, isAdmin, professionalsValidation.updateProfile, validate, updateProfile);
router.delete('/:id', protect, isAdmin, deleteProfile);

export default router;