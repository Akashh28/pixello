import { Router } from 'express';
import { bookingsValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  createBooking,
  getBookings,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  deleteBooking,
} from '../controllers/bookings.controller.js';

const router = Router();

// Protected routes
router.post('/', protect, bookingsValidation.createBooking, validate, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/', protect, restrictTo('admin'), getBookings);
router.get('/:id', protect, bookingsValidation.id, validate, getBookingById);
router.patch('/:id/status', protect, bookingsValidation.updateStatus, validate, updateBookingStatus);
router.delete('/:id', protect, deleteBooking);
router.post('/:id/cancel', protect, cancelBooking);

export default router;