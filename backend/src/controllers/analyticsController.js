import { getAnalyticsData } from '../services/analyticsService.js';
import {
  syncAnalyticsWorkbook,
  getLastSyncStatus,
} from '../services/excelExportService.js';
import { ReportSync } from '../models/ReportSync.js';

function parseFilters(query = {}) {
  const allowedRanges = new Set(['1h', 'today', '7d', '30d', 'multi_month', 'all', 'custom']);
  const dateRange = allowedRanges.has(query.dateRange) ? query.dateRange : 'all';
  const customStart = query.startDate ? String(query.startDate).trim() : null;
  const customEnd = query.endDate ? String(query.endDate).trim() : null;
  const category = query.category && String(query.category).trim() ? String(query.category).trim() : 'all';
  const supplierId = query.supplierId && String(query.supplierId).trim() ? String(query.supplierId).trim() : 'all';
  return { dateRange, customStart, customEnd, category, supplierId };
}

/**
 * GET /api/analytics/admin
 * Protected by requireAdmin.
 */
export const getAdminAnalytics = async (req, res) => {
  try {
    const filters = parseFilters(req.query);
    const [data, syncMeta] = await Promise.all([
      getAnalyticsData({ scope: 'admin', ...filters }),
      getLastSyncStatus({ scope: 'admin' }),
    ]);

    return res.status(200).json({
      success: true,
      data,
      sync: {
        lastSyncedAt: syncMeta?.lastSyncedAt || new Date().toISOString(),
        orderCount: syncMeta?.orderCount ?? data.kpis.totalOrders,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load admin analytics.', error: err.message });
  }
};

/**
 * GET /api/analytics/supplier
 * Protected by requireAuth; strictly scoped to req.owner._id.
 */
export const getSupplierAnalytics = async (req, res) => {
  try {
    const ownerId = req.owner._id;
    const filters = parseFilters(req.query);

    const [data, syncMeta] = await Promise.all([
      getAnalyticsData({
        scope: 'supplier',
        ownerId,
        dateRange: filters.dateRange,
        category: filters.category,
        supplierId: 'all',
      }),
      getLastSyncStatus({ scope: 'supplier', ownerId }),
    ]);

    return res.status(200).json({
      success: true,
      supplier: {
        id: req.owner._id,
        storeName: req.owner.storeName,
        city: req.owner.city,
      },
      data,
      sync: {
        lastSyncedAt: syncMeta?.lastSyncedAt || new Date().toISOString(),
        orderCount: syncMeta?.orderCount ?? data.kpis.totalOrders,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load supplier analytics.', error: err.message });
  }
};

/**
 * POST /api/analytics/admin/sync
 */
export const syncAdminReport = async (req, res) => {
  try {
    const result = await syncAnalyticsWorkbook({ scope: 'admin' });
    return res.status(200).json({
      success: true,
      syncedAt: result.syncedAt,
      orderCount: result.orderCount,
      totalRevenue: result.totalRevenue,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to sync admin workbook.', error: err.message });
  }
};

/**
 * POST /api/analytics/supplier/sync
 */
export const syncSupplierReport = async (req, res) => {
  try {
    const ownerId = req.owner._id;
    const result = await syncAnalyticsWorkbook({
      scope: 'supplier',
      ownerId,
      storeName: req.owner.storeName,
    });
    return res.status(200).json({
      success: true,
      syncedAt: result.syncedAt,
      orderCount: result.orderCount,
      totalRevenue: result.totalRevenue,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to sync supplier workbook.', error: err.message });
  }
};

/**
 * GET /api/export/admin/excel
 * Always streams fresh/latest workbook; survives Render ephemeral restarts.
 */
export const exportAdminExcel = async (req, res) => {
  try {
    const filters = parseFilters(req.query);
    const isUnfiltered = filters.dateRange === 'all' && filters.category === 'all' && filters.supplierId === 'all';

    let buffer;
    if (isUnfiltered) {
      const cached = await ReportSync.findOne({ scope: 'admin', ownerId: null }).lean();
      if (cached?.xlsxBase64) {
        buffer = Buffer.from(cached.xlsxBase64, 'base64');
      }
    }
    if (!buffer) {
      const result = await syncAnalyticsWorkbook({ scope: 'admin', ...filters });
      buffer = result.buffer;
    }

    const dateStamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="BuildPlus_Admin_Sales_Report_${dateStamp}.xlsx"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(buffer);
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to export admin Excel report.', error: err.message });
  }
};

/**
 * GET /api/export/supplier/excel
 * Strictly scoped to req.owner._id.
 */
export const exportSupplierExcel = async (req, res) => {
  try {
    const ownerId = req.owner._id;
    const filters = parseFilters(req.query);
    const isUnfiltered = filters.dateRange === 'all' && filters.category === 'all';

    let buffer;
    if (isUnfiltered) {
      const cached = await ReportSync.findOne({ scope: 'supplier', ownerId }).lean();
      if (cached?.xlsxBase64) {
        buffer = Buffer.from(cached.xlsxBase64, 'base64');
      }
    }
    if (!buffer) {
      const result = await syncAnalyticsWorkbook({
        scope: 'supplier',
        ownerId,
        dateRange: filters.dateRange,
        category: filters.category,
        storeName: req.owner.storeName,
      });
      buffer = result.buffer;
    }

    const safeStore = String(req.owner.storeName || 'Supplier')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 32);
    const dateStamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="BuildPlus_${safeStore}_Report_${dateStamp}.xlsx"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(buffer);
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to export supplier Excel report.', error: err.message });
  }
};
