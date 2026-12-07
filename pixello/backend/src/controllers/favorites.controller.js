import { Favourite } from '../models/index.js';

export const addToFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { professionalId } = req.params;

    const exists = await Favourite.exists(userId, parseInt(professionalId));
    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'Professional is already in your favorites',
      });
    }

    const favouriteId = await Favourite.create(userId, parseInt(professionalId));

    res.status(201).json({
      success: true,
      message: 'Added to favorites',
      data: { id: favouriteId, professional_id: professionalId },
    });
  } catch (error) {
    next(error);
  }
};

export const getFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { professionalId } = req.query;

    const favourites = await Favourite.findByUser(
      userId,
      parseInt(req.query.limit) || 50,
      parseInt(req.query.offset) || 0
    );
    const filtered = professionalId
      ? favourites.filter((f) => String(f.professional_id) === String(professionalId))
      : favourites;

    res.json({
      success: true,
      data: { favorites: filtered },
    });
  } catch (error) {
    next(error);
  }
};

export const getFavoriteById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const favourite = await Favourite.findById(parseInt(id));

    if (!favourite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found',
      });
    }

    if (Number(favourite.user_id) !== Number(userId) && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    res.json({
      success: true,
      data: favourite,
    });
  } catch (error) {
    next(error);
  }
};

export const removeFromFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const favourite = await Favourite.findById(parseInt(id));

    if (!favourite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found',
      });
    }

    if (favourite.user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const deleted = await Favourite.delete(parseInt(id));

    if (deleted) {
      res.json({
        success: true,
        message: 'Removed from favorites',
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to remove from favorites',
      });
    }
  } catch (error) {
    next(error);
  }
};

export const checkFavoriteStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { professionalId } = req.params;

    const isFavourite = await Favourite.exists(userId, parseInt(professionalId));

    res.json({
      success: true,
      data: { is_favorited: isFavourite },
    });
  } catch (error) {
    next(error);
  }
};