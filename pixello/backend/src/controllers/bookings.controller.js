import { Booking, Payment, ProfessionalProfile, User, Service, Notification } from '../models/index.js';
import { query } from '../config/database.js';

const createBooking = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user || user.role !== 'customer') {
      return res.status(403).json({ status: 'error', message: 'Only customers can create bookings.' });
    }
    const { service_id, booking_type, booking_date, start_time, end_time, location, notes } = req.body;
    if (!booking_date || booking_date < new Date().toISOString().slice(0, 10)) {
      return res.status(400).json({ status: 'error', message: 'Choose a booking date that is today or later.' });
    }

    const service = await Service.findById(Number(service_id));
    if (!service) return res.status(404).json({ status: 'error', message: 'Service not found.' });
    if (req.body.professional_id && Number(req.body.professional_id) !== Number(service.professional_id)) {
      return res.status(400).json({ status: 'error', message: 'The selected service does not belong to that professional.' });
    }
    let totalAmount;
    if (booking_type === 'hourly') {
      if (service.hourly_price == null || !start_time || !end_time) {
        return res.status(400).json({ status: 'error', message: 'This service does not offer hourly booking or the time range is incomplete.' });
      }
      const minutes = (value) => { const parts = value.split(':').map(Number); return parts[0] * 60 + parts[1]; };
      const duration = minutes(end_time) - minutes(start_time);
      if (!Number.isFinite(duration) || duration <= 0) {
        return res.status(400).json({ status: 'error', message: 'End time must be later than start time.' });
      }
      totalAmount = Number(service.hourly_price) * duration / 60;
    } else if (booking_type === 'full_day') {
      if (service.day_price == null) return res.status(400).json({ status: 'error', message: 'This service does not offer daily booking.' });
      totalAmount = Number(service.day_price);
    } else if (booking_type === 'project') {
      if (service.project_price == null) return res.status(400).json({ status: 'error', message: 'This service does not offer project booking.' });
      totalAmount = Number(service.project_price);
    } else {
      return res.status(400).json({ status: 'error', message: 'Invalid booking type.' });
    }
    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({ status: 'error', message: 'The service has an invalid price. Please contact the professional.' });
    }
    const amount = Number(totalAmount.toFixed(2));
    const bookingId = await Booking.createWithConflictCheck({
      customer_id: userId, professional_id: service.professional_id, service_id: service.id,
      booking_type, booking_date, start_time: booking_type === 'hourly' ? start_time : null,
      end_time: booking_type === 'hourly' ? end_time : null, location, notes, total_amount: amount,
    });
    const booking = await Booking.findById(bookingId);
    return res.status(201).json({ status: 'success', data: { booking } });
  } catch (error) { next(error); }
}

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
        SELECT b.*, p.id AS professional_profile_id, p.user_id AS professional_user_id,
               p.headline AS professional_headline, p.city AS professional_city,
               p.cover_image_url AS professional_cover_image_url,
               p.rating_avg AS professional_rating_avg, p.review_count AS professional_review_count,
               pu.full_name AS professional_name, pu.avatar_url AS professional_avatar_url,
               s.title AS service_title, pay.id AS payment_id,
               pay.status AS payment_status, pay.method AS payment_method,
               pay.transaction_ref AS payment_transaction_ref, pay.paid_at AS payment_paid_at
        FROM bookings b
        JOIN professional_profiles p ON b.professional_id = p.id
        JOIN users pu ON p.user_id = pu.id
        JOIN services s ON b.service_id = s.id
        LEFT JOIN payments pay ON pay.booking_id = b.id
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
        SELECT b.*, u.full_name AS customer_name, u.avatar_url AS customer_avatar_url,
               p.id AS professional_profile_id, p.user_id AS professional_user_id,
               p.headline AS professional_headline, p.city AS professional_city,
               p.cover_image_url AS professional_cover_image_url,
               p.rating_avg AS professional_rating_avg, p.review_count AS professional_review_count,
               pu.full_name AS professional_name, pu.avatar_url AS professional_avatar_url,
               s.title AS service_title, pay.id AS payment_id, pay.status AS payment_status,
               pay.method AS payment_method, pay.transaction_ref AS payment_transaction_ref,
               pay.paid_at AS payment_paid_at
        FROM bookings b
        JOIN users u ON b.customer_id = u.id
        JOIN professional_profiles p ON b.professional_id = p.id
        JOIN users pu ON p.user_id = pu.id
        JOIN services s ON b.service_id = s.id
        LEFT JOIN payments pay ON pay.booking_id = b.id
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
    if (!booking) return res.status(404).json({ status: 'error', message: 'Booking not found.' });
    const user = await User.findById(req.user.id);
    const profile = user && user.role === 'professional' ? await ProfessionalProfile.findByUserId(req.user.id) : null;
    const isCustomer = Number(booking.customer_id) === Number(req.user.id);
    const isProfessional = profile && Number(profile.id) === Number(booking.professional_id);
    if (user?.role !== 'admin' && !isCustomer && !isProfessional) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to view this booking.' });
    }
    const payment = await Payment.findByBookingId(req.params.id);
    return res.status(200).json({ status: 'success', data: { booking, payment } });
  } catch (error) { next(error); }
}

const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const userId = req.user.id;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ status: 'error', message: 'Booking not found.' });
    const user = await User.findById(userId);
    const profile = user && user.role === 'professional' ? await ProfessionalProfile.findByUserId(userId) : null;
    const isProfessional = profile && Number(profile.id) === Number(booking.professional_id);
    const isCustomer = Number(booking.customer_id) === Number(userId);
    const transitions = {
      customer: { pending: ['cancelled'], accepted: ['confirmed', 'cancelled'], confirmed: ['cancelled'] },
      professional: { pending: ['accepted', 'rejected'], confirmed: ['in_progress'], in_progress: ['completed'] },
      admin: { pending: ['accepted', 'rejected', 'cancelled'], accepted: ['confirmed', 'cancelled'], confirmed: ['in_progress', 'cancelled'], in_progress: ['completed', 'cancelled'] },
    };
    const role = user?.role === 'admin' ? 'admin' : isProfessional ? 'professional' : isCustomer ? 'customer' : null;
    if (!role) return res.status(403).json({ status: 'error', message: 'You are not authorized to update this booking.' });
    if (!(transitions[role]?.[booking.status] || []).includes(status)) {
      return res.status(400).json({ status: 'error', message: `You cannot change this booking from ${booking.status} to ${status}.` });
    }
    if (role === 'customer' && status === 'confirmed') {
      const payment = await Payment.findByBookingId(req.params.id);
      if (payment?.status !== 'success') {
        return res.status(402).json({
          status: 'error',
          message: 'Complete the payment before confirming this booking.',
        });
      }
    }

    const updatedBooking = await Booking.updateStatus(req.params.id, status);
    const recipients = role === 'admin'
      ? [booking.customer_id, booking.professional_user_id]
      : [role === 'professional' ? booking.customer_id : booking.professional_user_id];
    try {
      await Promise.all(recipients.filter(Boolean).map((recipientId) =>
        Notification.createBookingNotification(recipientId, booking.id, status)
      ));
    } catch (notificationError) {
      console.error('Booking status notification failed:', notificationError.message);
    }
    return res.status(200).json({ status: 'success', data: { booking: updatedBooking } });
  } catch (error) { next(error); }
}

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
    if (Number(booking.customer_id) !== Number(req.user.id)) {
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

    if (user.role !== 'admin' && Number(booking.customer_id) !== Number(userId)) {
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