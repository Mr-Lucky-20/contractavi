import mongoose from 'mongoose';

const reportSyncSchema = new mongoose.Schema(
  {
    scope: {
      type: String,
      enum: ['admin', 'supplier'],
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Owner',
      default: null,
    },
    lastSyncedAt: {
      type: Date,
      default: Date.now,
    },
    orderCount: {
      type: Number,
      default: 0,
    },
    totalRevenue: {
      type: Number,
      default: 0,
    },
    xlsxBase64: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

reportSyncSchema.index({ scope: 1, ownerId: 1 }, { unique: true });

export const ReportSync = mongoose.model('ReportSync', reportSyncSchema);
