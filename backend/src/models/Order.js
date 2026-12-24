import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    inventoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inventory',
    },
    materialType: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      default: 'Standard Grade',
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.1,
    },
    unit: {
      type: String,
      required: true,
      trim: true,
    },
    unitPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    unitCost: {
      type: Number,
      default: null,
      min: 0,
    },
    subtotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    lineCost: {
      type: Number,
      default: null,
      min: 0,
    },
    lineProfit: {
      type: Number,
      default: null,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    buyerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    contractorName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    siteAddress: {
      type: String,
      required: true,
      trim: true,
    },
    projectNotes: {
      type: String,
      default: '',
      trim: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Owner',
      required: true,
    },
    storeName: {
      type: String,
      required: true,
      trim: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one material item is required.',
      },
    },
    totalEstimatedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    subtotalAmount: {
      type: Number,
      default: null,
      min: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    taxAmount: {
      type: Number,
      default: null,
      min: 0,
    },
    totalCost: {
      type: Number,
      default: null,
      min: 0,
    },
    netProfit: {
      type: Number,
      default: null,
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Cash', 'Card', 'Bank Transfer', 'Credit'],
      default: 'UPI',
    },
    orderType: {
      type: String,
      enum: ['RFQ', 'CartOrder'],
      default: 'CartOrder',
    },
    status: {
      type: String,
      enum: ['Pending', 'Quoted', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

orderSchema.index({ ownerId: 1, createdAt: -1 });
orderSchema.index({ buyerUserId: 1, createdAt: -1 });
orderSchema.index({ phone: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
