import { Router } from 'express';
import {
  getRewardConfig,
  updateRewardConfig,
  getMyWallet,
  exchangeCoins,
} from '../controllers/rewardController.js';
import { requireAdmin, requireAnyAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/config', getRewardConfig);
router.put('/config', requireAdmin, updateRewardConfig);
router.get('/wallet', requireAnyAuth, getMyWallet);
router.post('/exchange', requireAnyAuth, exchangeCoins);

export default router;
