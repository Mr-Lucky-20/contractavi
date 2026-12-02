import { z } from 'zod';
import { Order } from '../models/Order.js';
import { Owner } from '../models/Owner.js';

export const createOrderSchema = z.object({
  contractorName: z.string().min(2).max(120),
  phone: z.string().min(8).max(25),
  email: z.string().email().optional().or(z.literal('')),
  siteAddress: z.string().min(4).max(300),
  projectNotes: z.string().max(500).optional().default(''),
  buyerUserId: z.string().optional().nullable(),
  ownerId: z.string().min(1),
  storeName: z.string().optional(),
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
      return {
        inventoryId: it.inventoryId || undefined,
        materialType: it.materialType,
        brand: it.brand || 'Standard Grade',
        quantity: qty,
        unit: it.unit,
        unitPrice: price,
        subtotal: it.subtotal !== undefined ? Number(it.subtotal) : Math.round(price * qty),
      };
    });

    const totalEstimatedAmount = processedItems.reduce((sum, it) => sum + (it.subtotal || 0), 0);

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
      orderType: data.orderType || 'CartOrder',
      status: 'Pending',
    });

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
        orConditions.push({ phone: new RegExp(digits + '$') });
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
