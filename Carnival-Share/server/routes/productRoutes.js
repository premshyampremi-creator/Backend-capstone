import express from 'express';
import {
  createProduct,
  createProductReview,
  deleteProduct,
  getProductById,
  getProducts,
  updateProduct,
} from '../controllers/productController.js';
import { requireAdmin, verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getProducts)
  .post(verifyJWT, requireAdmin, createProduct);

router
  .route('/:id')
  .get(getProductById)
  .put(verifyJWT, requireAdmin, updateProduct)
  .delete(verifyJWT, requireAdmin, deleteProduct);

router.post('/:id/reviews', verifyJWT, createProductReview);

export default router;
