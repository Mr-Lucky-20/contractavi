import { Router } from 'express';
import {
  getAdminAnalytics,
  getSupplierAnalytics,
  syncAdminReport,
  syncSupplierReport,
  exportAdminExcel,
  exportSupplierExcel,
} from '../controllers/analyticsController.js';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware.js';

export const analyticsRouter = Router();
analyticsRouter.get('/admin', requireAdmin, getAdminAnalytics);
analyticsRouter.post('/admin/sync', requireAdmin, syncAdminReport);
analyticsRouter.get('/supplier', requireAuth, getSupplierAnalytics);
analyticsRouter.post('/supplier/sync', requireAuth, syncSupplierReport);

export const exportRouter = Router();
exportRouter.get('/admin/excel', requireAdmin, exportAdminExcel);
exportRouter.get('/supplier/excel', requireAuth, exportSupplierExcel);
