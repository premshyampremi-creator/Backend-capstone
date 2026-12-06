import express from 'express';
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cartController.js';
import { verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(verifyJWT);

router.route('/').get(getCart).delete(clearCart);
router.post('/items', addToCart);
router.route('/items/:itemId').put(updateCartItem).delete(removeCartItem);

export default router;
