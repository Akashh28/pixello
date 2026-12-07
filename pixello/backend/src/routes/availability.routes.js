import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { isProfessional } from '../middleware/role.js';
import {
  getProfessionalAvailability,
  getMyAvailability,
  createAvailability,
  updateAvailability,
  deleteAvailability,
} from '../controllers/availability.controller.js';

const router = Router();

router.get('/my', protect, isProfessional, getMyAvailability);
router.get('/:professionalId', getProfessionalAvailability);
router.post('/', protect, isProfessional, createAvailability);
router.patch('/:id', protect, isProfessional, updateAvailability);
router.delete('/:id', protect, isProfessional, deleteAvailability);

export default router;
