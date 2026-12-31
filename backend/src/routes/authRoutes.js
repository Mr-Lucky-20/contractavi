import { Router } from 'express';
import {
  register,
  login,
  getMe,
  registerUser,
  loginUser,
  updateSupplierProfile,
  updateUserProfile,
  whatsappLogin,
  adminLogin,
  registerOwnerSchema,
  loginOwnerSchema,
} from '../controllers/authController.js';
import { validate } from '../middleware/validateMiddleware.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Supplier / Depot Owner endpoints
router.post('/register', authLimiter, validate(registerOwnerSchema), register);
router.post('/login', authLimiter, validate(loginOwnerSchema), login);
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, updateSupplierProfile);

// Buyer / Site Contractor endpoints
router.post('/user/register', authLimiter, registerUser);
router.post('/user/login', authLimiter, loginUser);
router.put('/user/profile', updateUserProfile);

// WhatsApp Login endpoint (temporarily disabled until server-side OTP provider is configured)
router.post('/whatsapp-login', authLimiter, (req, res) => {
  return res.status(503).json({
    success: false,
    message: 'WhatsApp login is temporarily disabled. Please use Email & Password login.',
  });
});

// Admin Secret Login endpoint
router.post('/admin/login', authLimiter, adminLogin);

export default router;
