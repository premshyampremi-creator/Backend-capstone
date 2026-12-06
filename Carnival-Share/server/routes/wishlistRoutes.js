import express from 'express';
import {
  getWishlist,
  removeWishlistItem,
  toggleWishlistItem,
} from '../controllers/wishlistController.js';
import { verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(verifyJWT);

router.get('/', getWishlist);
router.post('/toggle', toggleWishlistItem);
router.delete('/:productId', removeWishlistItem);

export default router;
