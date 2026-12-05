import { Booking, Payment, ProfessionalProfile, User, Service } from '../models/index.js';
import { query } from '../config/database.js';

const createBooking = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Check if user is a customer
    const user = await User.findById(userId);
    if (user.role !== 'customer') {
      return res.status(403).json({
        status: 'error',
        message: 'Only customers can create bookings.',
      });
    }

    const { professional_id, service_id, booking_type, booking_date, start_time, end_time, location, notes } = req.body;

    // Get the service to get prices
    const service = await Service.findById(service_id);

    if (!service) {
      return res.status(404).json({
        status: 'error',
        message: 'Service not found.',
      });
    }

    // Calculate total amount based on booking type
    let totalAmount = 0;
    if (booking_type === 'hourly' && service.hourly_price && start_time && end_time) {
      // Calculate hours (simplified)
      const [startH, startM] = start_time.split(':').map(Number);
      const [endH, endM] = end_time.split(':').map(Number);
      const hours = (endH * 60 + endM) - (startH * 60 + startM);
      totalAmount = service.hourly_price * (hours / 60) || service.hourly_price;
    } else if (booking_type === 'full_day' && service.day_price) {
      totalAmount = service.day_price;
    } else if (booking_type === 'project' && service.project_price) {
      totalAmount = service.project_price;
    } else {
      totalAmount = service.hourly_price || 0;
    }

    // Create booking
    const bookingId = await Booking.create({
      customer_id: userId,
      professional_id,
      service_id,
      booking_type,
      booking_date,
      start_time,
      end_time,
      location,
      notes,
      total_amount: totalAmount,
    });

    // Create simulated payment
    await Payment.createSimulated(bookingId, totalAmount, 'card');

    // Get the booking with details
    const booking = await Booking.findById(bookingId);

    res.status(201).json({
      status: 'success',
      data: {
        booking,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    let bookings;
    if (status) {
      bookings = await Booking.findByStatus(status, parseInt(limit, 10), parseInt((page - 1) * limit, 10));
    } else {
      bookings = await Booking.findAll({ limit: parseInt(limit, 10), offset: parseInt((page - 1) * limit, 10) });
    }

    res.status(200).json({
      status: 'success',
      data: {
        bookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let bookings;

    // Get user role to determine which bookings to show
    const user = await User.findById(userId);

    if (user.role === 'customer') {
      // Customer's bookings
      const sql = `
        SELECT b.*, p.headline as professional_headline, p.city as professional_city,
               s.title as service_title
        FROM bookings b
        JOIN professional_profiles p ON b.professional_id = p.id
        JOIN services s ON b.service_id = s.id
        WHERE b.customer_id = ?
      `;
      const params = [userId];

      if (status) {
        const sqlWithStatus = sql + ' AND b.status = ? ORDER BY b.created_at DESC';
        bookings = await query(sqlWithStatus, [...params, status]);
      } else {
        bookings = await query(sql + ' ORDER BY b.created_at DESC', params);
      }
    } else if (user.role === 'professional') {
      // Get professional profile
      const profile = await ProfessionalProfile.findByUserId(userId);
      if (!profile) {
        return res.status(404).json({
          status: 'error',
          message: 'Professional profile not found.',
        });
      }

      // Professional's bookings
      const sql = `
        SELECT b.*, u.full_name as customer_name, s.title as service_title
        FROM bookings b
        JOIN users u ON b.customer_id = u.id
        JOIN services s ON b.service_id = s.id
        WHERE b.professional_id = ?
      `;
      const params = [profile.id];

      if (status) {
        const sqlWithStatus = sql + ' AND b.status = ? ORDER BY b.created_at DESC';
        bookings = await query(sqlWithStatus, [...params, status]);
      } else {
        bookings = await query(sql + ' ORDER BY b.created_at DESC', params);
      }
    } else {
      bookings = [];
    }

    res.status(200).json({
      status: 'success',
      data: {
        bookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found.',
      });
    }

    // Get payment details
    const payment = await Payment.findByBookingId(req.params.id);

    res.status(200).json({
      status: 'success',
      data: {
        booking,
        payment,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const userId = req.user.id;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found.',
      });
    }

    // Check if user is the professional or customer
    const professional = await ProfessionalProfile.findByUserId(userId);
    const isProfessional = professional && professional.id === booking.professional_id;
    const isCustomer = booking.customer_id === userId;

    // Customers can cancel or update status
    // Professionals can accept, confirm, reject, mark as in_progress, complete
    if (!isProfessional && !isCustomer) {
      return res.status(403).json({
        status: 'error',
        message: 'You are not authorized to update this booking.',
      });
    }

    // Validate status transitions
    const validTransitions = {
      pending: ['accepted', 'rejected', 'cancelled'],
      accepted: ['confirmed', 'cancelled'],
      confirmed: ['in_progress', 'cancelled'],
      in_progress: ['completed', 'cancelled'],
      completed: [],
      rejected: [],
      cancelled: [],
    };

    if (booking.status !== 'cancelled' && !validTransitions[booking.status]?.includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: `Cannot transition from ${booking.status} to ${status}.`,
      });
    }

    const updatedBooking = await Booking.updateStatus(req.params.id, status);

    // Update payment status if booking is confirmed
    if (status === 'confirmed') {
      const payment = await Payment.findByBookingId(req.params.id);
      if (payment && payment.status === 'pending') {
        await Payment.updateStatus(payment.id, 'success');
      }
    }

    res.status(200).json({
      status: 'success',
      data: {
        booking: updatedBooking,
      },
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found.',
      });
    }

    // Check if user is the customer
    if (booking.customer_id !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only cancel your own bookings.',
      });
    }

    // Check if booking can be cancelled
    if (!['pending', 'accepted'].includes(booking.status)) {
      return res.status(400).json({
        status: 'error',
        message: 'This booking cannot be cancelled.',
      });
    }

    await Booking.updateStatus(req.params.id, 'cancelled');

    res.status(200).json({
      status: 'success',
      message: 'Booking cancelled successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const deleteBooking = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Find user to check role
    const user = await User.findById(userId);

    // Only customers can delete their own bookings, admins can delete any
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found.',
      });
    }

    if (user.role !== 'admin' && booking.customer_id !== userId) {
      return res.status(403).json({
        status: 'error',
        message: 'You are not authorized to delete this booking.',
      });
    }

    await Booking.delete(req.params.id);

    res.status(200).json({
      status: 'success',
      message: 'Booking deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export {
  createBooking,
  getBookings,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  deleteBooking,
};