import express from 'express';
import {
  createAddress,
  deleteAddress,
  getAddresses,
  getMe,
  login,
  logout,
  register,
  updateAddress,
} from '../controllers/authController.js';
import { verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyJWT, getMe);
router.post('/logout', verifyJWT, logout);

router.route('/addresses').get(verifyJWT, getAddresses).post(verifyJWT, createAddress);
router
  .route('/addresses/:id')
  .put(verifyJWT, updateAddress)
  .delete(verifyJWT, deleteAddress);

export default router;
