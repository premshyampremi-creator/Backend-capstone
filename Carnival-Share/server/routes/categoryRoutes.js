import express from 'express';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { requireAdmin, verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getCategories)
  .post(verifyJWT, requireAdmin, createCategory);

router
  .route('/:id')
  .put(verifyJWT, requireAdmin, updateCategory)
  .delete(verifyJWT, requireAdmin, deleteCategory);

export default router;
