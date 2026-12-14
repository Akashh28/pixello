
import { Router } from 'express';
import { servicesValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect, restrictTo } from '../middleware/auth.js';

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

router.get(
  '/:id',
  servicesValidation.id,
  validate,
  getServiceById
);

// Authenticated routes
router.post(
  '/',
  protect,
  restrictTo('professional'),
  servicesValidation.createService,
  validate,
  createService
);

router.patch(
  '/:id',
  protect,
  restrictTo('professional'),
  servicesValidation.id,
  validate,
  updateService
);

router.delete(
  '/:id',
  protect,
  restrictTo('professional'),
  deleteService
);

export default router;
