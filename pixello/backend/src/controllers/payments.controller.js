import { Payment, Booking, User, ProfessionalProfile } from '../models/index.js';
import { query } from '../config/database.js';

const createPayment = async (req, res, next) => {
  try {
    const { booking_id, amount, method } = req.body;

    // Check if booking exists
    const booking = await Booking.findById(booking_id);
    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found.',
      });
    }

    // Check if payment already exists
    const existingPayment = await Payment.findByBookingId(booking_id);
    if (existingPayment) {
      return res.status(400).json({
        status: 'error',
        message: 'Payment already exists for this booking.',
      });
    }

    // Create simulated payment
    const payment = await Payment.createSimulated(booking_id, amount, method);

    res.status(201).json({
      status: 'success',
      data: {
        payment,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getPayments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    let payments;

    if (status) {
      payments = await Payment.findByStatus(status, parseInt(limit, 10), parseInt((page - 1) * limit, 10));
    } else {
      const offset = (page - 1) * limit;
      payments = await Payment.findAll({ limit: parseInt(limit, 10), offset: parseInt(offset, 10) });
    }

    res.status(200).json({
      status: 'success',
      data: {
        payments,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        status: 'error',
        message: 'Payment not found.',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        payment,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentByTransactionRef = async (req, res, next) => {
  try {
    const payment = await Payment.findByTransactionRef(req.params.transactionRef);

    if (!payment) {
      return res.status(404).json({
        status: 'error',
        message: 'Payment not found.',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        payment,
      },
    });
  } catch (error) {
    next(error);
  }
};

const refundPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        status: 'error',
        message: 'Payment not found.',
      });
    }

    if (payment.status !== 'success') {
      return res.status(400).json({
        status: 'error',
        message: 'Only successful payments can be refunded.',
      });
    }

    await Payment.refund(req.params.id);

    res.status(200).json({
      status: 'success',
      message: 'Payment refunded successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const getMyPayments = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get user role to determine which payments to show
    const user = await User.findById(userId);

    let payments;

    if (user.role === 'customer') {
      // Customer's payments (through bookings)
      const sql = `
        SELECT p.*, b.booking_type, b.booking_date, bp.name as professional_name
        FROM payments p
        JOIN bookings b ON p.booking_id = b.id
        JOIN professional_profiles pp ON b.professional_id = pp.id
        JOIN users bp ON pp.user_id = bp.id
        WHERE b.customer_id = ?
        ORDER BY p.paid_at DESC
      `;
      payments = await query(sql, [userId]);
    } else {
      // Professional's payments (through bookings)
      const profile = await ProfessionalProfile.findByUserId(userId);

      if (profile) {
        const sql = `
          SELECT p.*, b.booking_type, b.booking_date, u.full_name as customer_name
          FROM payments p
          JOIN bookings b ON p.booking_id = b.id
          JOIN users u ON b.customer_id = u.id
          WHERE b.professional_id = ?
          ORDER BY p.paid_at DESC
        `;
        payments = await query(sql, [profile.id]);
      } else {
        payments = [];
      }
    }

    res.status(200).json({
      status: 'success',
      data: {
        payments,
      },
    });
  } catch (error) {
    next(error);
  }
};

export {
  createPayment,
  getPayments,
  getPaymentById,
  getPaymentByTransactionRef,
  refundPayment,
  getMyPayments,
};