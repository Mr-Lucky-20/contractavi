import { z } from 'zod';
import { Order } from '../models/Order.js';
import { Owner } from '../models/Owner.js';
import { triggerOrderWorkbookSync } from '../services/excelExportService.js';

export const createOrderSchema = z.object({
  contractorName: z.string().min(2).max(120),
  phone: z.string().min(8).max(25),
  email: z.string().email().optional().or(z.literal('')),
  siteAddress: z.string().min(4).max(300),
  projectNotes: z.string().max(500).optional().default(''),
  buyerUserId: z.string().optional().nullable(),
  ownerId: z.string().min(1),
  storeName: z.string().optional(),
  paymentMethod: z.enum(['UPI', 'Cash', 'Card', 'Bank Transfer', 'Credit']).optional().default('UPI'),
  discountAmount: z.number().min(0).optional().default(0),
  orderType: z.enum(['RFQ', 'CartOrder']).optional().default('CartOrder'),
  items: z
    .array(
      z.object({
        inventoryId: z.string().optional().nullable(),
        materialType: z.string().min(1),
        brand: z.string().optional().default('Standard Grade'),
        quantity: z.number().min(0.1),
        unit: z.string().min(1),
        unitPrice: z.number().min(0).optional().default(0),
        unitCost: z.number().min(0).optional(),
        subtotal: z.number().min(0).optional(),
      })
    )
    .min(1),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['Pending', 'Quoted', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled']),
});

function generateOrderCode(type = 'ORD') {
  const prefix = type === 'RFQ' ? 'RFQ' : 'ORD';
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${num}`;
}

export const createOrder = async (req, res) => {
  try {
    const data = req.body;
    const owner = await Owner.findById(data.ownerId).lean();
    if (!owner) {
      return res.status(404).json({ success: false, message: 'Selected supplier depot not found.' });
    }

    const processedItems = data.items.map((it) => {
      const price = Number(it.unitPrice) || 0;
      const qty = Number(it.quantity) || 1;
      const subtotal = it.subtotal !== undefined ? Number(it.subtotal) : Math.round(price * qty);
      const unitCost = it.unitCost !== undefined ? Number(it.unitCost) : Math.round(price * 0.76 * 100) / 100;
      const lineCost = Math.round(unitCost * qty * 100) / 100;
      const lineTax = Math.round(((subtotal * 0.18) / 1.18) * 100) / 100;
      const lineProfit = Math.round((subtotal - lineTax - lineCost) * 100) / 100;
      return {
        inventoryId: it.inventoryId || undefined,
        materialType: it.materialType,
        brand: it.brand || 'Standard Grade',
        quantity: qty,
        unit: it.unit,
        unitPrice: price,
        unitCost,
        subtotal,
        lineCost,
        lineProfit,
      };
    });

    const discountAmount = Number(data.discountAmount) || 0;
    const grossTotal = processedItems.reduce((sum, it) => sum + (it.subtotal || 0), 0);
    const totalEstimatedAmount = Math.max(0, grossTotal - discountAmount);
    const taxAmount = Math.round(((totalEstimatedAmount * 0.18) / 1.18) * 100) / 100;
    const subtotalAmount = Math.round(Math.max(0, totalEstimatedAmount - taxAmount + discountAmount) * 100) / 100;
    const totalCost = Math.round(processedItems.reduce((sum, it) => sum + (it.lineCost || 0), 0) * 100) / 100;
    const netProfit = Math.round((totalEstimatedAmount - taxAmount - totalCost) * 100) / 100;

    const order = await Order.create({
      orderCode: generateOrderCode(data.orderType === 'RFQ' ? 'RFQ' : 'ORD'),
      buyerUserId: data.buyerUserId || null,
      contractorName: data.contractorName,
      phone: data.phone,
      email: data.email || '',
      siteAddress: data.siteAddress,
      projectNotes: data.projectNotes || '',
      ownerId: owner._id,
      storeName: data.storeName || owner.storeName,
      items: processedItems,
      totalEstimatedAmount,
      subtotalAmount,
      discountAmount,
      taxAmount,
      totalCost,
      netProfit,
      paymentMethod: data.paymentMethod || 'UPI',
      orderType: data.orderType || 'CartOrder',
      status: 'Pending',
    });

    // Auto-sync Admin + Supplier Excel workbooks in background
    triggerOrderWorkbookSync(owner._id);

    return res.status(201).json({
      success: true,
      message: 'Order request submitted successfully.',
      order,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to create order request.',
      error: err.message,
    });
  }
};

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const getBuyerOrders = async (req, res) => {
  try {
    const { buyerUserId, phone, email, orderCodes } = req.query;
    const orConditions = [];

    if (buyerUserId && buyerUserId.trim()) {
      orConditions.push({ buyerUserId: buyerUserId.trim() });
    }
    if (email && email.trim()) {
      orConditions.push({ email: email.trim().toLowerCase() });
    }
    if (phone && phone.trim()) {
      const digits = phone.replace(/\D/g, '').slice(-10);
      if (digits.length >= 8) {
        orConditions.push({ phone: new RegExp(escapeRegex(digits) + '$') });
      }
    }
    if (orderCodes && orderCodes.trim()) {
      const codes = orderCodes
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      if (codes.length > 0) {
        orConditions.push({ orderCode: { $in: codes } });
      }
    }

    if (orConditions.length === 0) {
      return res.status(200).json({ success: true, orders: [] });
    }

    const orders = await Order.find({ $or: orConditions })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to load order history.',
      error: err.message,
    });
  }
};

export const getSupplierOrders = async (req, res) => {
  try {
    const ownerId = req.owner._id;
    const orders = await Order.find({ ownerId }).sort({ createdAt: -1 }).limit(100).lean();

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to load supplier order requests.',
      error: err.message,
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.owner._id;
    const { status } = req.body;

    const order = await Order.findOneAndUpdate(
      { _id: id, ownerId },
      { $set: { status } },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or access denied.',
      });
    }

    triggerOrderWorkbookSync(ownerId);

    return res.status(200).json({
      success: true,
      message: `Order ${order.orderCode} marked as ${status}.`,
      order,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update order status.',
      error: err.message,
    });
  }
};

export const adjustOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { items, siteAddress, projectNotes, status } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order / Enquiry not found.' });
    }

    // Strict ownership check (prevent IDOR): only Admin, order's Supplier, or order's Buyer may adjust
    const isAdminActor = Boolean(req.admin?.role === 'SUPER_ADMIN');
    const isOwnerActor = Boolean(req.owner && String(order.ownerId) === String(req.owner._id));
    const isBuyerActor = Boolean(
      req.user && order.buyerUserId && String(order.buyerUserId) === String(req.user._id)
    );

    if (!isAdminActor && !isOwnerActor && !isBuyerActor) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to modify this order.',
      });
    }

    if (Array.isArray(items) && items.length > 0) {
      order.items = items.map((it) => {
        const qty = Math.max(0.1, Number(it.quantity) || 1);
        const price = Math.max(0, Number(it.unitPrice) || 0);
        return {
          inventoryId: it.inventoryId || undefined,
          materialType: it.materialType,
          brand: it.brand || 'Standard Grade',
          quantity: qty,
          unit: it.unit,
          unitPrice: price,
          subtotal: Math.round(qty * price),
        };
      });
      order.totalEstimatedAmount = order.items.reduce((sum, i) => sum + (i.subtotal || 0), 0);
    }

    if (siteAddress && siteAddress.trim()) {
      order.siteAddress = siteAddress.trim();
    }
    if (projectNotes !== undefined) {
      order.projectNotes = String(projectNotes).trim();
    }
    if (status && ['Pending', 'Quoted', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'].includes(status)) {
      order.status = status;
    }

    await order.save();

    triggerOrderWorkbookSync(order.ownerId);

    return res.status(200).json({
      success: true,
      message: `Order ${order.orderCode} updated successfully.`,
      order,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to adjust order.',
      error: err.message,
    });
  }
};
