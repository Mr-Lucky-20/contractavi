import { Router } from 'express';
import {
  createOrder,
  getBuyerOrders,
  getSupplierOrders,
  updateOrderStatus,
  adjustOrder,
  createOrderSchema,
  updateOrderStatusSchema,
} from '../controllers/orderController.js';
import { requireAuth, requireAnyAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { orderLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public / Buyer Order Endpoints
router.post('/', orderLimiter, validate(createOrderSchema), createOrder);
router.get('/my-orders', getBuyerOrders);
router.patch('/:id', requireAnyAuth, adjustOrder);

// Supplier Order Management Endpoints
router.get('/supplier', requireAuth, getSupplierOrders);
router.patch('/:id/status', requireAuth, validate(updateOrderStatusSchema), updateOrderStatus);

export default router;
