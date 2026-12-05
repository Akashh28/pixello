import { User } from '../models/index.js';

// Role definitions
const ROLES = {
  CUSTOMER: 'customer',
  PROFESSIONAL: 'professional',
  BUSINESS: 'business',
  ADMIN: 'admin',
};

// Check if user has required role
const hasRole = (user, requiredRoles) => {
  if (!user || !user.role) return false;
  return requiredRoles.includes(user.role);
};

// Middleware for customer-only access
const isCustomer = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.CUSTOMER) {
    return res.status(403).json({
      status: 'error',
      message: 'This action is only available for customers.',
    });
  }
  next();
};

// Middleware for professional-only access
const isProfessional = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.PROFESSIONAL) {
    return res.status(403).json({
      status: 'error',
      message: 'This action is only available for professionals.',
    });
  }
  next();
};

// Middleware for business-only access
const isBusiness = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.BUSINESS) {
    return res.status(403).json({
      status: 'error',
      message: 'This action is only available for business users.',
    });
  }
  next();
};

// Middleware for admin-only access
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({
      status: 'error',
      message: 'This action is only available for administrators.',
    });
  }
  next();
};

// Middleware for multiple roles access
const isOneOf = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: `This action requires one of the following roles: ${roles.join(', ')}`,
      });
    }
    next();
  };
};

// Middleware for owner or admin access
const isOwnerOrAdmin = (model, idParam = 'id') => {
  return async (req, res, next) => {
    const resourceId = parseInt(req.params[idParam]);

    if (!resourceId) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid resource ID.',
      });
    }

    try {
      const resource = await model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({
          status: 'error',
          message: 'Resource not found.',
        });
      }

      // Admin can access all
      if (req.user.role === ROLES.ADMIN) {
        return next();
      }

      // Check if user owns the resource
      const userId = req.user.id;

      // Check different ownership patterns based on model
      let isOwner = false;
      if (resource.user_id !== undefined) {
        isOwner = resource.user_id === userId;
      } else if (resource.customer_id !== undefined) {
        isOwner = resource.customer_id === userId;
      } else if (resource.professional_id !== undefined) {
        // Load professional profile to check ownership
        const { ProfessionalProfile } = await import('./models/index.js');
        const profile = await ProfessionalProfile.findByUserId(userId);
        isOwner = profile && profile.id === resource.professional_id;
      }

      if (!isOwner) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to access this resource.',
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'An error occurred while checking permissions.',
      });
    }
  };
};

export {
  ROLES,
  hasRole,
  isCustomer,
  isProfessional,
  isBusiness,
  isAdmin,
  isOneOf,
  isOwnerOrAdmin,
};