import { RewardConfig, getOrCreateRewardConfig } from '../models/RewardConfig.js';
import { User } from '../models/User.js';
import { Owner } from '../models/Owner.js';

export function buildReferralCode(name = 'USER', id = '') {
  const prefix = String(name || 'USER')
    .replace(/[^a-zA-Z]/g, '')
    .slice(0, 4)
    .toUpperCase() || 'USER';
  const suffix = String(id || '2026').slice(-4).toUpperCase();
  return `BP-${prefix}${suffix}`;
}

/**
 * Credit referral coins to the referrer (Buyer or Supplier) when a new account registers.
 */
export async function awardReferralCoins({ referralCode, newAccountType = 'buyer', newAccountName = '' }) {
  if (!referralCode || typeof referralCode !== 'string') return null;
  const code = referralCode.trim().toUpperCase();
  if (!code) return null;

  const config = await getOrCreateRewardConfig();
  const coinsToAward =
    newAccountType === 'supplier' ? config.coinsPerSupplierReferral : config.coinsPerBuyerReferral;
  if (!coinsToAward || coinsToAward <= 0) return null;

  let referrer = await Owner.findOne({ referralCode: code });
  if (!referrer) {
    referrer = await User.findOne({ referralCode: code });
  }
  if (!referrer) return null;

  referrer.coinBalance = (referrer.coinBalance || 0) + coinsToAward;
  referrer.totalEarnedCoins = (referrer.totalEarnedCoins || 0) + coinsToAward;
  referrer.referralCount = (referrer.referralCount || 0) + 1;
  referrer.coinTransactions.unshift({
    type: 'earn',
    coins: coinsToAward,
    rupees: 0,
    note: `Referral bonus: ${newAccountType === 'supplier' ? 'New Supplier' : 'New Buyer'} (${newAccountName || 'Member'})`,
    createdAt: new Date(),
  });
  referrer.coinTransactions = referrer.coinTransactions.slice(0, 50);
  await referrer.save();
  return { coinsToAward, referrerId: referrer._id };
}

/**
 * GET /api/rewards/config (Public read — displays live coin rates)
 */
export const getRewardConfig = async (req, res) => {
  try {
    const cfg = await getOrCreateRewardConfig();
    return res.status(200).json({
      success: true,
      config: {
        coinsPerBuyerReferral: cfg.coinsPerBuyerReferral,
        coinsPerSupplierReferral: cfg.coinsPerSupplierReferral,
        coinsPerRupee: cfg.coinsPerRupee,
        minRedeemCoins: cfg.minRedeemCoins,
        rupeePerCoin: Math.round((1 / cfg.coinsPerRupee) * 1000) / 1000,
        updatedAt: cfg.updatedAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load reward configuration.' });
  }
};

/**
 * PUT /api/rewards/config (Admin only — update referral coin rewards & exchange rate)
 */
export const updateRewardConfig = async (req, res) => {
  try {
    const {
      coinsPerBuyerReferral,
      coinsPerSupplierReferral,
      coinsPerRupee,
      minRedeemCoins,
    } = req.body || {};

    const cfg = await getOrCreateRewardConfig();

    if (coinsPerBuyerReferral !== undefined) {
      const val = Number(coinsPerBuyerReferral);
      if (!Number.isFinite(val) || val < 0 || val > 100000) {
        return res.status(400).json({ success: false, message: 'Invalid buyer referral coins.' });
      }
      cfg.coinsPerBuyerReferral = Math.round(val);
    }
    if (coinsPerSupplierReferral !== undefined) {
      const val = Number(coinsPerSupplierReferral);
      if (!Number.isFinite(val) || val < 0 || val > 100000) {
        return res.status(400).json({ success: false, message: 'Invalid supplier referral coins.' });
      }
      cfg.coinsPerSupplierReferral = Math.round(val);
    }
    if (coinsPerRupee !== undefined) {
      const val = Number(coinsPerRupee);
      if (!Number.isFinite(val) || val <= 0 || val > 10000) {
        return res.status(400).json({ success: false, message: 'Coins per ₹1 must be greater than 0.' });
      }
      cfg.coinsPerRupee = val;
    }
    if (minRedeemCoins !== undefined) {
      const val = Number(minRedeemCoins);
      if (!Number.isFinite(val) || val < 1 || val > 100000) {
        return res.status(400).json({ success: false, message: 'Invalid minimum redeem coins.' });
      }
      cfg.minRedeemCoins = Math.round(val);
    }

    cfg.updatedBy = req.admin?.username || 'admin';
    await cfg.save();

    return res.status(200).json({
      success: true,
      message: 'BP Coin reward settings updated successfully.',
      config: {
        coinsPerBuyerReferral: cfg.coinsPerBuyerReferral,
        coinsPerSupplierReferral: cfg.coinsPerSupplierReferral,
        coinsPerRupee: cfg.coinsPerRupee,
        minRedeemCoins: cfg.minRedeemCoins,
        rupeePerCoin: Math.round((1 / cfg.coinsPerRupee) * 1000) / 1000,
        updatedAt: cfg.updatedAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update reward settings.' });
  }
};

/**
 * GET /api/rewards/wallet (Authenticated Buyer or Supplier)
 */
export const getMyWallet = async (req, res) => {
  try {
    const cfg = await getOrCreateRewardConfig();
    const isSupplier = Boolean(req.owner);
    const Model = isSupplier ? Owner : User;
    const accountId = isSupplier ? req.owner?._id : req.user?._id;
    if (!accountId) {
      return res.status(401).json({ success: false, message: 'User or Supplier login required.' });
    }

    const account = await Model.findById(accountId);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    // Backfill referralCode if missing
    if (!account.referralCode) {
      account.referralCode = buildReferralCode(
        isSupplier ? account.contactPerson || account.storeName : account.fullName,
        account._id
      );
      await account.save();
    }

    const coinBalance = account.coinBalance || 0;
    const rupeeValue = Math.round((coinBalance / cfg.coinsPerRupee) * 100) / 100;

    return res.status(200).json({
      success: true,
      wallet: {
        referralCode: account.referralCode,
        referralCount: account.referralCount || 0,
        coinBalance,
        rupeeValue,
        rewardWalletBalance: Math.round((account.rewardWalletBalance || 0) * 100) / 100,
        totalEarnedCoins: account.totalEarnedCoins || 0,
        totalExchangedRupees: Math.round((account.totalExchangedRupees || 0) * 100) / 100,
        transactions: (account.coinTransactions || []).slice(0, 20),
      },
      config: {
        coinsPerBuyerReferral: cfg.coinsPerBuyerReferral,
        coinsPerSupplierReferral: cfg.coinsPerSupplierReferral,
        coinsPerRupee: cfg.coinsPerRupee,
        minRedeemCoins: cfg.minRedeemCoins,
        rupeePerCoin: Math.round((1 / cfg.coinsPerRupee) * 1000) / 1000,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load coin wallet.' });
  }
};

/**
 * POST /api/rewards/exchange (Exchange BP Coins -> ₹ Wallet Balance using Admin's live rate)
 */
export const exchangeCoins = async (req, res) => {
  try {
    const coinsRequested = Math.floor(Number(req.body?.coins) || 0);
    const cfg = await getOrCreateRewardConfig();

    if (coinsRequested < cfg.minRedeemCoins) {
      return res.status(400).json({
        success: false,
        message: `Minimum ${cfg.minRedeemCoins} BP Coins required to exchange.`,
      });
    }

    const isSupplier = Boolean(req.owner);
    const Model = isSupplier ? Owner : User;
    const accountId = isSupplier ? req.owner?._id : req.user?._id;
    if (!accountId) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const account = await Model.findById(accountId);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    const currentCoins = account.coinBalance || 0;
    if (coinsRequested > currentCoins) {
      return res.status(400).json({
        success: false,
        message: `Insufficient BP Coins. You have ${currentCoins} coins.`,
      });
    }

    const rupeesEarned = Math.round((coinsRequested / cfg.coinsPerRupee) * 100) / 100;

    account.coinBalance = currentCoins - coinsRequested;
    account.rewardWalletBalance = Math.round(((account.rewardWalletBalance || 0) + rupeesEarned) * 100) / 100;
    account.totalExchangedRupees = Math.round(((account.totalExchangedRupees || 0) + rupeesEarned) * 100) / 100;
    account.coinTransactions.unshift({
      type: 'exchange',
      coins: coinsRequested,
      rupees: rupeesEarned,
      note: `Exchanged ${coinsRequested} BP Coins for ₹${rupeesEarned} (${cfg.coinsPerRupee} coins = ₹1)`,
      createdAt: new Date(),
    });
    account.coinTransactions = account.coinTransactions.slice(0, 50);

    await account.save();

    return res.status(200).json({
      success: true,
      message: `Exchanged ${coinsRequested} BP Coins for ₹${rupeesEarned}!`,
      wallet: {
        referralCode: account.referralCode,
        referralCount: account.referralCount || 0,
        coinBalance: account.coinBalance,
        rupeeValue: Math.round((account.coinBalance / cfg.coinsPerRupee) * 100) / 100,
        rewardWalletBalance: account.rewardWalletBalance,
        totalEarnedCoins: account.totalEarnedCoins || 0,
        totalExchangedRupees: account.totalExchangedRupees,
        transactions: (account.coinTransactions || []).slice(0, 20),
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Coin exchange failed.' });
  }
};
