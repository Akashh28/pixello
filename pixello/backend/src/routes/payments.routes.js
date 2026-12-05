import { Router } from 'express';
import { bookingsValidation } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import {
  createPayment,
  getPayments,
  getPaymentById,
  getPaymentByTransactionRef,
  refundPayment,
  getMyPayments,
} from '../controllers/payments.controller.js';

const router = Router();

// Protected routes
router.post('/', protect, createPayment);
router.get('/my', protect, getMyPayments);
router.get('/', protect, getPayments);
router.get('/:id', bookingsValidation.id, validate, getPaymentById);
router.get('/transaction/:transactionRef', getPaymentByTransactionRef);
router.post('/:id/refund', protect, refundPayment);

export default router;