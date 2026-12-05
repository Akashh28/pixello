import { Router } from 'express';
import { servicesValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from '../controllers/services.controller.js';

const router = Router();

// Public routes
router.get('/', getServices);
router.get('/:id', servicesValidation.id, validate, getServiceById);

// Authenticated routes
router.post('/', protect, createService);
router.patch('/:id', protect, servicesValidation.id, validate, updateService);
router.delete('/:id', protect, deleteService);

export default router;