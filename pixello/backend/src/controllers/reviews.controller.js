import { Review, Booking, User, ProfessionalProfile } from '../models/index.js';

export const createReview = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { booking_id, rating, comment } = req.body;

    // Check if booking exists and belongs to the user
    const booking = await Booking.findById(booking_id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    // Check if user is the customer who made the booking
    if (Number(booking.customer_id) !== Number(userId)) {
      return res.status(403).json({
        success: false,
        message: 'You can only review bookings you made.',
      });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only review completed bookings.',
      });
    }

    // Check if review already exists
    const existingReview = await Review.findByBookingId(booking_id);
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'Review already exists for this booking.',
      });
    }

    // Create review
    const reviewId = await Review.create({
      booking_id,
      customer_id: userId,
      professional_id: booking.professional_id,
      rating,
      comment,
    });

    // Update professional's rating
    const result = await Review.getAverageRating(booking.professional_id);
    await ProfessionalProfile.updateRating(booking.professional_id, parseFloat(result.avg_rating), result.count);

    const review = await Review.findById(reviewId);

    res.status(201).json({
      success: true,
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

export const getReviews = async (req, res, next) => {
  try {
    const { professional_id, page = 1, limit = 20 } = req.query;

    let reviews;

    if (professional_id) {
      reviews = await Review.findByProfessionalsId(professional_id);
    } else {
      const offset = (page - 1) * limit;
      reviews = await Review.getRecent(parseInt(limit, 10));
    }

    res.json({
      success: true,
      data: { reviews },
    });
  } catch (error) {
    next(error);
  }
};

export const getReviewById = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    res.json({
      success: true,
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    // Check if user owns the review
    if (Number(review.customer_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own reviews.',
      });
    }

    const updatedReview = await Review.update(req.params.id, req.body);
    const ratingInfo = await Review.getAverageRating(review.professional_id);
    await ProfessionalProfile.updateRating(
      review.professional_id,
      Number(ratingInfo.avg_rating) || 0,
      ratingInfo.count
    );

    res.json({
      success: true,
      data: { review: updatedReview },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    // Check if user owns the review or is admin
    const user = await User.findById(req.user.id);

    if (Number(review.customer_id) !== Number(req.user.id) && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own reviews.',
      });
    }

    await Review.delete(req.params.id);

    // Update professional's rating
    const result = await Review.getAverageRating(review.professional_id);
    await ProfessionalProfile.updateRating(review.professional_id, parseFloat(result.avg_rating), result.count);

    res.json({
      success: true,
      message: 'Review deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const hideReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    await Review.hide(req.params.id, true);

    // Update professional's rating
    const result = await Review.getAverageRating(review.professional_id);
    await ProfessionalProfile.updateRating(review.professional_id, parseFloat(result.avg_rating), result.count);

    res.json({
      success: true,
      message: 'Review hidden successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const getMyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.findByCustomerId(req.user.id);

    res.json({
      success: true,
      data: { reviews },
    });
  } catch (error) {
    next(error);
  }
};