
import { Favourite } from '../models/index.js';

export const addToFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const professionalId = Number(req.params.professionalId);

    if (!Number.isInteger(professionalId) || professionalId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid professional ID'
      });
    }

    const exists = await Favourite.exists(userId, professionalId);

    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'Professional is already in your favorites'
      });
    }

    const favouriteId = await Favourite.create(userId, professionalId);

    return res.status(201).json({
      success: true,
      message: 'Added to favorites',
      data: {
        favorite_id: favouriteId,
        professional_id: professionalId
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 50, 1),
      100
    );

    const offset = Math.max(
      parseInt(req.query.offset, 10) || 0,
      0
    );

    const favourites = await Favourite.findByUser(
      userId,
      limit,
      offset
    );

    const professionalId = req.query.professionalId;

    const filtered = professionalId
      ? favourites.filter(
          item => String(item.professional_id) === String(professionalId)
        )
      : favourites;

    return res.status(200).json({
      success: true,
      data: {
        favorites: filtered
      }
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    next(error);
  }
};

export const getFavoriteById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid favorite ID'
      });
    }

    const favourite = await Favourite.findById(id);

    if (!favourite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    if (
      Number(favourite.user_id) !== Number(userId) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    return res.status(200).json({
      success: true,
      data: favourite
    });
  } catch (error) {
    next(error);
  }
};

export const removeFromFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid favorite ID'
      });
    }

    const favourite = await Favourite.findById(id);

    if (!favourite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    if (
      Number(favourite.user_id) !== Number(userId) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    const deleted = await Favourite.delete(id);

    if (!deleted) {
      return res.status(500).json({
        success: false,
        message: 'Failed to remove favorite'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Removed from favorites'
    });
  } catch (error) {
    console.error('Remove favorite error:', error);
    next(error);
  }
};

export const checkFavoriteStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const professionalId = Number(req.params.professionalId);

    if (!Number.isInteger(professionalId) || professionalId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid professional ID'
      });
    }

    const isFavourite = await Favourite.exists(
      userId,
      professionalId
    );

    return res.status(200).json({
      success: true,
      data: {
        is_favorited: Boolean(isFavourite)
      }
    });
  } catch (error) {
    next(error);
  }
};
