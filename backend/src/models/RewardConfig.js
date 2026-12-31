import mongoose from 'mongoose';

const rewardConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true,
    },
    coinsPerBuyerReferral: {
      type: Number,
      default: 20, // Worth ₹5 at 4 coins = ₹1
      min: 0,
      max: 100000,
    },
    coinsPerSupplierReferral: {
      type: Number,
      default: 40, // Worth ₹10 at 4 coins = ₹1
      min: 0,
      max: 100000,
    },
    coinsPerRupee: {
      type: Number,
      default: 4, // 4 BP Coins = ₹1 (₹0.25 per coin)
      min: 0.1,
      max: 10000,
    },
    minRedeemCoins: {
      type: Number,
      default: 20,
      min: 1,
      max: 100000,
    },
    updatedBy: {
      type: String,
      default: 'system',
    },
  },
  { timestamps: true }
);

export const RewardConfig = mongoose.model('RewardConfig', rewardConfigSchema);

export async function getOrCreateRewardConfig() {
  let cfg = await RewardConfig.findOne({ key: 'global' });
  if (!cfg) {
    cfg = await RewardConfig.create({ key: 'global' });
  }
  return cfg;
}
