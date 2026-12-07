import {
  User,
  ProfessionalProfile,
  Service,
  Portfolio,
  Availability,
  Review,
  Category,
  ProfessionalVerification,
  Favourite,
} from '../models/index.js';

export const createProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Check if user is a professional
    const user = await User.findById(userId);
    if (user.role !== 'professional') {
      return res.status(403).json({
        success: false,
        message: 'Only professionals can create profiles.',
      });
    }

    // Check if profile already exists
    const existingProfile = await ProfessionalProfile.findByUserId(userId);
    if (existingProfile) {
      return res.status(400).json({
        success: false,
        message: 'Profile already exists. Please update your profile instead.',
      });
    }

    // Create professional profile
    const professionalId = await ProfessionalProfile.create(userId, req.body);

    // Get the newly created profile
    const profile = await ProfessionalProfile.findById(professionalId);

    res.status(201).json({
      success: true,
      data: { profile },
    });
  } catch (error) {
    next(error);
  }
};

export const getProfessionals = async (req, res, next) => {
  try {
    const {
      category_id,
      category_slug,
      city,
      min_price,
      max_price,
      rating_min,
      min_rating,
      sort = 'rating',
    } = req.query;

    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 50);
    const offset = (page - 1) * limit;
    const minimumRating = rating_min ?? min_rating;
    const filters = {
      category_id: category_id ? Number.parseInt(category_id, 10) : undefined,
      category_slug: category_slug ? String(category_slug).trim().slice(0, 80) : undefined,
      city: city ? String(city).trim().slice(0, 80) : undefined,
      min_price: min_price !== undefined ? Number(min_price) : undefined,
      max_price: max_price !== undefined ? Number(max_price) : undefined,
      rating_min: minimumRating !== undefined ? Number(minimumRating) : undefined,
    };

    if (filters.min_price !== undefined && (!Number.isFinite(filters.min_price) || filters.min_price < 0)) {
      return res.status(400).json({ success: false, message: 'Minimum price must be a valid non-negative number.' });
    }
    if (filters.max_price !== undefined && (!Number.isFinite(filters.max_price) || filters.max_price < 0)) {
      return res.status(400).json({ success: false, message: 'Maximum price must be a valid non-negative number.' });
    }
    if (filters.min_price !== undefined && filters.max_price !== undefined && filters.min_price > filters.max_price) {
      return res.status(400).json({ success: false, message: 'Minimum price cannot exceed maximum price.' });
    }
    if (filters.rating_min !== undefined && (!Number.isFinite(filters.rating_min) || filters.rating_min < 0 || filters.rating_min > 5)) {
      return res.status(400).json({ success: false, message: 'Minimum rating must be between 0 and 5.' });
    }

    const [professionals, total] = await Promise.all([
      ProfessionalProfile.search({ ...filters, sort, limit, offset }),
      ProfessionalProfile.count(filters),
    ]);

    return res.json({
      success: true,
      results: total,
      data: { professionals, total, page, limit, total_pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return next(error);
  }
};

export const getProfessionalById = async (req, res, next) => {
  try {
    const professionalId = parseInt(req.params.id, 10);
    if (isNaN(professionalId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid professional ID',
      });
    }

    const professional = await ProfessionalProfile.findById(professionalId);

    if (!professional) {
      return res.status(404).json({
        success: false,
        message: 'Professional not found.',
      });
    }

    // Get services
    const services = await Service.findByProfessionalId(professional.id);

    // Get portfolio
    const portfolio = await Portfolio.findByProfessionalId(professional.id);

    // Get reviews
    const reviews = await Review.findByProfessionalsId(professional.id);

    // Get favourite count
    const favouriteCount = await Favourite.getFavouriteCount(professional.id);

    // Get average rating
    const ratingInfo = await Review.getAverageRating(professional.id);

    res.json({
      success: true,
      data: {
        professional,
        services,
        portfolio,
        reviews,
        favourite_count: favouriteCount,
        rating_avg: ratingInfo.avg_rating,
        review_count: ratingInfo.count,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Check if user is a professional
    const user = await User.findById(userId);
    if (user.role !== 'professional') {
      return res.status(403).json({
        success: false,
        message: 'Only professionals can update their profiles.',
      });
    }

    // Find the professional profile
    const profile = await ProfessionalProfile.findByUserId(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Professional profile not found. Please create a profile first.',
      });
    }

    // Update profile
    const updatedProfile = await ProfessionalProfile.update(profile.id, req.body);

    res.json({
      success: true,
      data: { profile: updatedProfile },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Check if user is a professional
    const user = await User.findById(userId);
    if (user.role !== 'professional') {
      return res.status(403).json({
        success: false,
        message: 'Only professionals can delete their profiles.',
      });
    }

    // Find the professional profile
    const profile = await ProfessionalProfile.findByUserId(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Professional profile not found.',
      });
    }

    // Delete related data
    await Service.deleteByProfessionalId(profile.id);
    await Portfolio.deleteByProfessionalId(profile.id);
    await Availability.deleteByProfessionalId(profile.id);
    await ProfessionalVerification.deleteByProfessionalId(profile.id);

    // Delete the profile
    await ProfessionalProfile.delete(profile.id);

    res.json({
      success: true,
      message: 'Professional profile deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const addService = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Find the professional profile
    const profile = await ProfessionalProfile.findByUserId(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Professional profile not found.',
      });
    }

    // Create service
    const serviceId = await Service.create(profile.id, req.body);

    const service = await Service.findById(serviceId);

    res.status(201).json({
      success: true,
      data: { service },
    });
  } catch (error) {
    next(error);
  }
};

export const getServicesByProfessional = async (req, res, next) => {
  try {
    const professionalId = parseInt(req.params.id, 10);
    if (isNaN(professionalId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid professional ID',
      });
    }

    const professional = await ProfessionalProfile.findById(professionalId);

    if (!professional) {
      return res.status(404).json({
        success: false,
        message: 'Professional not found.',
      });
    }

    const services = await Service.findByProfessionalId(professional.id);

    res.json({
      success: true,
      data: { services },
    });
  } catch (error) {
    next(error);
  }
};

export const getVerificationStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const profile = await ProfessionalProfile.findByUserId(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Professional profile not found.',
      });
    }

    const verifications = await ProfessionalVerification.findByProfessionalsId(profile.id);

    res.json({
      success: true,
      data: {
        professional_id: profile.id,
        verifications,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPortfolioByProfessional = async (req, res, next) => {
  try {
    const professionalId = parseInt(req.params.id, 10);
    if (isNaN(professionalId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid professional ID',
      });
    }

    const professional = await ProfessionalProfile.findById(professionalId);

    if (!professional) {
      return res.status(404).json({
        success: false,
        message: 'Professional not found.',
      });
    }

    const portfolio = await Portfolio.findByProfessionalId(professional.id);

    res.json({
      success: true,
      data: { items: portfolio },
    });
  } catch (error) {
    next(error);
  }
};

export const getReviewsByProfessional = async (req, res, next) => {
  try {
    const professionalId = parseInt(req.params.id, 10);
    if (isNaN(professionalId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid professional ID',
      });
    }

    const professional = await ProfessionalProfile.findById(professionalId);

    if (!professional) {
      return res.status(404).json({
        success: false,
        message: 'Professional not found.',
      });
    }

    const reviews = await Review.findByProfessionalsId(professional.id);

    res.json({
      success: true,
      data: { reviews },
    });
  } catch (error) {
    next(error);
  }
};