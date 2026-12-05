import { User, CustomerProfile, ProfessionalProfile, BusinessProfile } from '../models/index.js';

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found.',
      });
    }

    let profile = null;

    if (user.role === 'customer') {
      profile = await CustomerProfile.findByUserId(user.id);
    } else if (user.role === 'professional') {
      profile = await ProfessionalProfile.findByUserId(user.id);
    } else if (user.role === 'business') {
      profile = await BusinessProfile.findByUserId(user.id);
    }

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          phone: user.phone,
          role: user.role,
          avatar_url: user.avatar_url,
          is_active: user.is_active,
          created_at: user.created_at,
        },
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found.',
      });
    }

    // Update user basic info
    const updatedUser = await User.update(req.user.id, req.body);

    res.status(200).json({
      status: 'success',
      data: {
        user: updatedUser,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No file uploaded.',
      });
    }

    const avatarUrl = `/uploads/${req.file.filename}`;

    const updatedUser = await User.update(req.user.id, { avatar_url: avatarUrl });

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: updatedUser.id,
          avatar_url: updatedUser.avatar_url,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found.',
      });
    }

    await User.deactivate(req.user.id);

    res.status(200).json({
      status: 'success',
      message: 'Account deactivated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { role, limit = 50, offset = 0 } = req.query;

    const users = await User.findAll({
      role: role || undefined,
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
    });

    res.status(200).json({
      status: 'success',
      results: users.length,
      data: {
        users,
      },
    });
  } catch (error) {
    next(error);
  }
};

export {
  getProfile,
  updateProfile,
  updateAvatar,
  deleteAccount,
  getAllUsers,
};