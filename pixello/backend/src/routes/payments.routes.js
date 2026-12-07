import { Router } from 'express';
import { bookingsValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  createPayment,
  simulatePayment,
  getPayments,
  getPaymentById,
  getPaymentByTransactionRef,
  refundPayment,
  getMyPayments,
} from '../controllers/payments.controller.js';

const router = Router();

router.post('/', protect, createPayment);
router.post('/:bookingId/simulate', protect, simulatePayment);

router.get('/my', protect, getMyPayments);
router.get('/transaction/:transactionRef', protect, getPaymentByTransactionRef);
router.get('/:id', protect, bookingsValidation.id, validate, getPaymentById);

router.get('/', protect, restrictTo('admin'), getPayments);
router.post('/:id/refund', protect, restrictTo('admin'), refundPayment);

export default router;
