import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      default: 'Site Contractor',
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    role: {
      type: String,
      enum: ['Contractor', 'Builder', 'Architect', 'Individual Home Builder'],
      default: 'Contractor',
    },
    savedVendors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Owner',
      },
    ],
    preferredCity: {
      type: String,
      default: 'Bhilai',
    },
    preferredPincode: {
      type: String,
      default: '490026',
    },
    referralCode: {
      type: String,
      default: '',
      index: true,
    },
    referredBy: {
      type: String,
      default: null,
    },
    referralCount: {
      type: Number,
      default: 0,
    },
    coinBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    rewardWalletBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalEarnedCoins: {
      type: Number,
      default: 0,
    },
    totalExchangedRupees: {
      type: Number,
      default: 0,
    },
    coinTransactions: [
      {
        type: { type: String, enum: ['earn', 'exchange'], required: true },
        coins: { type: Number, required: true },
        rupees: { type: Number, default: 0 },
        note: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', userSchema);
