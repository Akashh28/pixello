import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  addToFavorites,
  getFavorites,
  getFavoriteById,
  removeFromFavorites,
  checkFavoriteStatus,
} from '../controllers/favorites.controller.js';

const router = Router();

router.use(protect);

// Get all favorites for the current user
router.get('/', getFavorites);

// Check if a professional is in favorites (frontend calls /check/:id)
router.get('/check/:professionalId', checkFavoriteStatus);

// Also keep the old endpoint for backward compatibility
router.get('/exists/:professionalId', checkFavoriteStatus);

// Add to favorites
router.post('/:professionalId', addToFavorites);

// Get specific favorite
router.get('/item/:id', getFavoriteById);

// Remove from favorites
router.delete('/item/:id', removeFromFavorites);

export default router;