import { Payment, Booking, User, ProfessionalProfile, Notification } from '../models/index.js';
import { query } from '../config/database.js';

const allowedMethods = new Set(['card', 'upi', 'netbanking']);

const processSimulatedPayment = async (req, res, next, bookingId) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'customer') {
      return res.status(403).json({ status: 'error', message: 'Only customers can make payments.' });
    }

    const numericBookingId = Number(bookingId);
    if (!Number.isSafeInteger(numericBookingId) || numericBookingId <= 0) {
      return res.status(400).json({ status: 'error', message: 'A valid booking ID is required.' });
    }

    const booking = await Booking.findById(numericBookingId);
    if (!booking) {
      return res.status(404).json({ status: 'error', message: 'Booking not found.' });
    }

    if (Number(booking.customer_id) !== Number(user.id)) {
      return res.status(403).json({ status: 'error', message: 'You can only pay for your own bookings.' });
    }

    if (['cancelled', 'rejected'].includes(booking.status)) {
      return res.status(400).json({ status: 'error', message: 'This booking is no longer eligible for payment.' });
    }

    const method = req.body?.method || 'card';
    if (!allowedMethods.has(method)) {
      return res.status(400).json({ status: 'error', message: 'Choose a valid payment method.' });
    }

    const payment = await Payment.findByBookingId(booking.id);
    if (!payment) {
      return res.status(404).json({ status: 'error', message: 'Payment record not found for this booking.' });
    }

    if (Number(payment.amount) !== Number(booking.total_amount)) {
      return res.status(409).json({ status: 'error', message: 'Payment amount does not match the booking total. Please contact support.' });
    }

    if (payment.status === 'success') {
      return res.status(200).json({
        status: 'success',
        message: 'This booking has already been paid.',
        data: { payment, alreadyPaid: true },
      });
    }

    if (payment.status !== 'pending') {
      return res.status(400).json({
        status: 'error',
        message: 'Payment cannot be completed because its status is ' + payment.status + '.',
      });
    }

    const completedPayment = await Payment.completeSimulatedByBookingId(booking.id, method);
    if (!completedPayment || completedPayment.status !== 'success') {
      return res.status(409).json({
        status: 'error',
        message: 'Payment could not be completed. Refresh and try again.',
      });
    }

    if (booking.professional_user_id) {
      try {
        await Notification.create({
          user_id: booking.professional_user_id,
          type: 'payment_success',
          title: 'Payment received',
          body: 'The customer has completed the demo payment for your booking.',
          link: `/bookings/${booking.id}`,
        });
      } catch (notificationError) {
        console.error('Payment notification failed:', notificationError.message);
      }
    }

    return res.status(200).json({
      status: 'success',
      message: 'Simulated payment completed successfully.',
      data: { payment: completedPayment, alreadyPaid: false },
    });
  } catch (error) {
    next(error);
  }
};

const simulatePayment = (req, res, next) =>
  processSimulatedPayment(req, res, next, req.params.bookingId);

// Backward-compatible endpoint. The server uses the booking's stored amount;
// the client cannot supply or override the amount.
const createPayment = (req, res, next) =>
  processSimulatedPayment(req, res, next, req.body?.booking_id);

const getPayments = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = (page - 1) * limit;
    const payments = req.query.status
      ? await Payment.findByStatus(req.query.status, limit, offset)
      : await Payment.findAll({ limit, offset });

    return res.status(200).json({ status: 'success', data: { payments } });
  } catch (error) {
    next(error);
  }
};

const authorizePaymentViewer = async (payment, userId) => {
  const booking = await Booking.findById(payment.booking_id);
  const user = await User.findById(userId);
  const profile = user && user.role === 'professional'
    ? await ProfessionalProfile.findByUserId(userId)
    : null;
  const isCustomer = Number(booking?.customer_id) === Number(userId);
  const isProfessional = profile && Number(profile.id) === Number(booking?.professional_id);
  return user?.role === 'admin' || isCustomer || isProfessional;
};

const getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ status: 'error', message: 'Payment not found.' });
    }
    if (!(await authorizePaymentViewer(payment, req.user.id))) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to view this payment.' });
    }
    return res.status(200).json({ status: 'success', data: { payment } });
  } catch (error) {
    next(error);
  }
};

const getPaymentByTransactionRef = async (req, res, next) => {
  try {
    const payment = await Payment.findByTransactionRef(req.params.transactionRef);
    if (!payment) {
      return res.status(404).json({ status: 'error', message: 'Payment not found.' });
    }
    if (!(await authorizePaymentViewer(payment, req.user.id))) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to view this payment.' });
    }
    return res.status(200).json({ status: 'success', data: { payment } });
  } catch (error) {
    next(error);
  }
};

const refundPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ status: 'error', message: 'Payment not found.' });
    }
    if (payment.status !== 'success') {
      return res.status(400).json({ status: 'error', message: 'Only successful payments can be refunded.' });
    }
    await Payment.refund(req.params.id);
    return res.status(200).json({ status: 'success', message: 'Payment refunded successfully.' });
  } catch (error) {
    next(error);
  }
};

const getMyPayments = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found.' });
    }

    let payments = [];
    if (user.role === 'customer') {
      const sql = `
        SELECT p.*, b.booking_type, b.booking_date,
               bp.full_name AS professional_name
        FROM payments p
        JOIN bookings b ON p.booking_id = b.id
        JOIN professional_profiles pp ON b.professional_id = pp.id
        JOIN users bp ON pp.user_id = bp.id
        WHERE b.customer_id = ?
        ORDER BY p.id DESC
      `;
      payments = await query(sql, [userId]);
    } else if (user.role === 'professional') {
      const profile = await ProfessionalProfile.findByUserId(userId);
      if (profile) {
        const sql = `
          SELECT p.*, b.booking_type, b.booking_date,
                 u.full_name AS customer_name
          FROM payments p
          JOIN bookings b ON p.booking_id = b.id
          JOIN users u ON b.customer_id = u.id
          WHERE b.professional_id = ?
          ORDER BY p.id DESC
        `;
        payments = await query(sql, [profile.id]);
      }
    } else if (user.role === 'admin') {
      payments = await Payment.findAll();
    }

    return res.status(200).json({ status: 'success', data: { payments } });
  } catch (error) {
    next(error);
  }
};

export {
  createPayment,
  simulatePayment,
  getPayments,
  getPaymentById,
  getPaymentByTransactionRef,
  refundPayment,
  getMyPayments,
};
