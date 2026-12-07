import { Service, ProfessionalProfile } from '../models/index.js';

export const getServices = async (req, res, next) => {
  try {
    const { professional_id, page = 1, limit = 20 } = req.query;

    let services;
    if (professional_id) {
      services = await Service.findByProfessional(parseInt(professional_id, 10));
    } else {
      const offset = (page - 1) * limit;
      services = await Service.findAll({ limit: parseInt(limit, 10), offset: parseInt(offset, 10) });
    }

    res.json({
      success: true,
      data: { services },
    });
  } catch (error) {
    next(error);
  }
};

export const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    const professional = await ProfessionalProfile.findById(Number(service.professional_id));
    return res.json({
      success: true,
      data: {
        service: {
          ...service,
          category: professional?.category_name || '',
          cover_image_url: professional?.cover_image_url || null,
        },
        professional,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createService = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Find the professional profile
    const profile = await ProfessionalProfile.findByUserId(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Professional profile not found. Please create a profile first.',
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

export const updateService = async (req, res, next) => {
  try {
    const existingService = await Service.findById(req.params.id);
    if (!existingService) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    const profile = await ProfessionalProfile.findByUserId(req.user.id);
    if (!profile || Number(existingService.professional_id) !== Number(profile.id)) {
      return res.status(403).json({ success: false, message: 'You can only update your own services.' });
    }

    const service = await Service.update(req.params.id, req.body);

    res.json({
      success: true,
      data: { service },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (req, res, next) => {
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

    // Find the service
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    // Check if user owns the service
    if (Number(service.professional_id) !== Number(profile.id)) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own services.',
      });
    }

    // Delete the service (soft delete)
    await Service.delete(req.params.id);

    res.json({
      success: true,
      message: 'Service deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};