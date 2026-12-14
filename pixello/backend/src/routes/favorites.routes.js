
import { Router } from 'express';
import { protect } from '../middleware/auth.js';

import {
  addToFavorites,
  getFavorites,
  getFavoriteById,
  removeFromFavorites,
  checkFavoriteStatus
} from '../controllers/favorites.controller.js';

const router = Router();

router.use(protect);

router.get('/', getFavorites);

router.get('/check/:professionalId', checkFavoriteStatus);
router.get('/exists/:professionalId', checkFavoriteStatus);

router.post('/:professionalId', addToFavorites);

router.get('/item/:id', getFavoriteById);
router.delete('/item/:id', removeFromFavorites);

export default router;
