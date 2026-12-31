import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { Owner } from '../models/Owner.js';
import { User } from '../models/User.js';

let devFallbackSecret = null;

/**
 * Resolve JWT signing secret safely.
 * Production REQUIRES process.env.JWT_SECRET.
 * Development/Test generates a random ephemeral CSPRNG secret if unset (never a hardcoded string).
 */
export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: JWT_SECRET environment variable (min 16 chars) must be set in production.');
  }
  if (!devFallbackSecret) {
    devFallbackSecret = crypto.randomBytes(32).toString('hex');
    console.warn('[AUTH] JWT_SECRET not set; using ephemeral CSPRNG secret for this dev session.');
  }
  return devFallbackSecret;
}

/**
 * Strict Supplier (Owner) authentication middleware.
 */
export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authorization required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded?.id || decoded.role === 'SUPER_ADMIN') {
      return res.status(401).json({ success: false, message: 'Invalid supplier token' });
    }

    const owner = await Owner.findById(decoded.id).select('-password');
    if (!owner) {
      return res.status(401).json({ success: false, message: 'Account not found' });
    }

    req.owner = owner;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Session expired' });
  }
};

/**
 * Strict Buyer (User) authentication middleware.
 */
export const requireUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'User authorization required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded?.id) {
      return res.status(401).json({ success: false, message: 'Invalid user token' });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User account not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Session expired' });
  }
};

/**
 * Strict Admin (SUPER_ADMIN) authentication middleware.
 */
export const requireAdmin = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Admin authorization required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());

    if (!decoded || decoded.role !== 'SUPER_ADMIN' || !decoded.isAdmin) {
      return res.status(403).json({ success: false, message: 'Forbidden: Admin privileges required' });
    }

    req.admin = {
      role: decoded.role,
      username: decoded.username || 'admin@buildplus.shop',
    };
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin token' });
  }
};

/**
 * Flexible actor authentication (allows Supplier, Buyer, or Admin) for shared order endpoints.
 */
export const requireAnyAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());

    if (decoded?.role === 'SUPER_ADMIN' && decoded?.isAdmin) {
      req.admin = { role: decoded.role, username: decoded.username || 'admin@buildplus.shop' };
      return next();
    }

    if (decoded?.id) {
      const owner = await Owner.findById(decoded.id).select('-password');
      if (owner) {
        req.owner = owner;
        return next();
      }
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
        return next();
      }
    }

    return res.status(401).json({ success: false, message: 'Account not found' });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session' });
  }
};
