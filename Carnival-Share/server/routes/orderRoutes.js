import express from 'express';
import {
  cancelOrder,
  createOrder,
  getAdminStats,
  getAllOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { requireAdmin, verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(verifyJWT);

router
  .route('/')
  .post(createOrder)
  .get(requireAdmin, getAllOrders);

// Must remain above /:id to prevent Express from matching "my" or "admin" as an :id
router.get('/my', getMyOrders);
router.get('/admin/stats', requireAdmin, getAdminStats);

router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/status', requireAdmin, updateOrderStatus);

export default router;
