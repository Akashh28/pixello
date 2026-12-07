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
      city,
      min_price,
      max_price,
      rating_min,
      page = 1,
      limit = 20,
    } = req.query;

    const offset = (page - 1) * limit;

    const professionals = await ProfessionalProfile.search({
      category_id: category_id ? parseInt(category_id, 10) : undefined,
      city: city || undefined,
      min_price: min_price ? parseFloat(min_price) : undefined,
      max_price: max_price ? parseFloat(max_price) : undefined,
      rating_min: rating_min ? parseFloat(rating_min) : undefined,
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
    });

    res.json({
      success: true,
      results: professionals.length,
      data: { professionals },
    });
  } catch (error) {
    next(error);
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