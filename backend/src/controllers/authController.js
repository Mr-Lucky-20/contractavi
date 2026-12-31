import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Owner } from '../models/Owner.js';
import { User } from '../models/User.js';
import { Inventory } from '../models/Inventory.js';
import { validatePhoneNumber, validateEmail } from '../utils/validationHelpers.js';
import { getJwtSecret } from '../middleware/authMiddleware.js';
import { buildReferralCode, awardReferralCoins } from './rewardController.js';

export const registerOwnerSchema = z.object({
  storeName: z.string().min(2).max(100),
  contactPerson: z.string().min(2).max(100),
  contact: z.string().min(8).max(25),
  email: z.string().email(),
  password: z.string().min(6),
  physicalAddress: z.string().min(5),
  city: z.string().min(2),
  pincode: z.string().min(4).max(10),
  gstNumber: z.string().optional().default(''),
  operationalRadiusKm: z.number().min(1).max(500).optional().default(35),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const loginOwnerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const generateToken = (id) => {
  return jwt.sign({ id }, getJwtSecret(), { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};

function safeTimingEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export const register = async (req, res) => {
  try {
    const data = req.body;

    const emailCheck = validateEmail(data.email);
    if (!emailCheck.isValid) {
      return res.status(400).json({
        success: false,
        message: emailCheck.error,
      });
    }

    const phoneCheck = validatePhoneNumber(data.contact);
    if (!phoneCheck.isValid) {
      return res.status(400).json({
        success: false,
        message: phoneCheck.error,
      });
    }

    const existing = await Owner.findOne({ email: emailCheck.email });
    if (existing) {
      const invCount = await Inventory.countDocuments({ ownerId: existing._id });
      if (invCount === 0) {
        await Owner.findByIdAndDelete(existing._id);
      } else {
        return res.status(409).json({
          success: false,
          message: 'Email already registered.',
        });
      }
    }

    const owner = await Owner.create({
      storeName: data.storeName,
      contactPerson: data.contactPerson,
      contact: phoneCheck.formatted,
      email: emailCheck.email,
      password: data.password,
      physicalAddress: data.physicalAddress,
      city: data.city,
      pincode: data.pincode,
      gstNumber: data.gstNumber || '',
      operationalRadiusKm: data.operationalRadiusKm || 35,
      rating: 0,
      reviewCount: 0,
      location: {
        type: 'Point',
        coordinates: [data.longitude, data.latitude],
      },
    });

    const defaultMaterials = [
      {
        materialType: 'Cement',
        brand: 'UltraTech PPC Cement',
        spec: 'Grade 53 Portland Pozzolana Cement',
        unitPrice: 350,
        unit: 'Bag (50kg)',
        stockStatus: 'In Stock',
        minOrderQty: 50,
      },
      {
        materialType: 'Steel/Saria',
        brand: 'Fe-550D TMT Rebar',
        spec: 'High-Ductility TMT Rebars (10mm, 12mm, 16mm)',
        unitPrice: 58500,
        unit: 'Metric Ton',
        stockStatus: 'In Stock',
        minOrderQty: 1,
      },
      {
        materialType: 'Bricks',
        brand: 'Kiln Fired Red Bricks',
        spec: 'Standard Heavy Density (9x4.25x2.75 in)',
        unitPrice: 8.5,
        unit: 'Per Piece',
        stockStatus: 'In Stock',
        minOrderQty: 2000,
      },
      {
        materialType: 'Sand',
        brand: 'River Washed Sand',
        spec: 'Double-Washed Plastering Sand Zone II',
        unitPrice: 42,
        unit: 'Cubic Foot (cu.ft)',
        stockStatus: 'In Stock',
        minOrderQty: 200,
      },
      {
        materialType: 'Aggregate',
        brand: 'Crushed Granite Metal 20mm',
        spec: 'Machine-Crushed Basalt Aggregate for Slab Casting',
        unitPrice: 32,
        unit: 'Cubic Foot (cu.ft)',
        stockStatus: 'In Stock',
        minOrderQty: 300,
      },
    ].map((m) => ({
      ...m,
      ownerId: owner._id,
      lastUpdatedTimestamp: new Date(),
    }));

    try {
      await Inventory.insertMany(defaultMaterials);
    } catch (invErr) {
      await Owner.findByIdAndDelete(owner._id);
      throw invErr;
    }

    const token = generateToken(owner._id);

    return res.status(201).json({
      success: true,
      token,
      owner: {
        id: owner._id,
        storeName: owner.storeName,
        contactPerson: owner.contactPerson,
        contact: owner.contact,
        email: owner.email,
        physicalAddress: owner.physicalAddress,
        city: owner.city,
        pincode: owner.pincode,
        gstNumber: owner.gstNumber || '',
        rating: 0,
        reviewCount: 0,
        operationalRadiusKm: owner.operationalRadiusKm,
        location: owner.location,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to create account.',
      error: err.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const owner = await Owner.findOne({ email: email.toLowerCase() }).select('+password');
    if (!owner) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
      });
    }

    const isMatch = await owner.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
      });
    }

    const token = generateToken(owner._id);

    return res.status(200).json({
      success: true,
      token,
      owner: {
        id: owner._id,
        storeName: owner.storeName,
        contactPerson: owner.contactPerson,
        contact: owner.contact,
        email: owner.email,
        physicalAddress: owner.physicalAddress,
        city: owner.city,
        pincode: owner.pincode,
        gstNumber: owner.gstNumber || '',
        rating: owner.rating || 0,
        reviewCount: owner.reviewCount || 0,
        operationalRadiusKm: owner.operationalRadiusKm,
        location: owner.location,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Authentication error.',
      error: err.message,
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const owner = req.owner;
    const inventory = await Inventory.find({ ownerId: owner._id }).sort({ materialType: 1 });

    return res.status(200).json({
      success: true,
      owner,
      inventory,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to load profile.',
    });
  }
};

export const registerUser = async (req, res) => {
  try {
    const { fullName, email, password, phone, role, preferredCity, referralCode } = req.body;
    const emailCheck = validateEmail(email);
    if (!emailCheck.isValid) {
      return res.status(400).json({ success: false, message: emailCheck.error });
    }
    const existing = await User.findOne({ email: emailCheck.email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }
    if (!password || String(password).length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
    }
    const user = await User.create({
      fullName: fullName || 'Site Contractor',
      email: emailCheck.email,
      password: String(password),
      phone: phone || '',
      role: role || 'Contractor',
      preferredCity: preferredCity || 'Bhilai',
      referredBy: referralCode ? String(referralCode).trim().toUpperCase() : null,
    });
    user.referralCode = buildReferralCode(user.fullName, user._id);
    await user.save();

    if (referralCode) {
      awardReferralCoins({
        referralCode,
        newAccountType: 'buyer',
        newAccountName: user.fullName,
      }).catch(() => {});
    }

    const token = generateToken(user._id);
    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        preferredCity: user.preferredCity,
        referralCode: user.referralCode,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Registration failed', error: err.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const emailCheck = validateEmail(email);
    if (!emailCheck.isValid) {
      return res.status(400).json({ success: false, message: emailCheck.error });
    }
    const user = await User.findOne({ email: emailCheck.email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    const token = generateToken(user._id);
    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        preferredCity: user.preferredCity,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Login failed', error: err.message });
  }
};

export const updateSupplierProfile = async (req, res) => {
  try {
    const owner = await Owner.findById(req.owner._id);
    if (!owner) {
      return res.status(404).json({ success: false, message: 'Supplier account not found.' });
    }

    const {
      storeName,
      contactPerson,
      contact,
      physicalAddress,
      city,
      pincode,
      gstNumber,
      operationalRadiusKm,
    } = req.body;

    if (contact) {
      const phoneCheck = validatePhoneNumber(contact);
      if (!phoneCheck.isValid) {
        return res.status(400).json({ success: false, message: phoneCheck.error });
      }
      owner.contact = phoneCheck.formatted;
    }

    if (storeName && storeName.trim()) owner.storeName = storeName.trim();
    if (contactPerson && contactPerson.trim()) owner.contactPerson = contactPerson.trim();
    if (physicalAddress && physicalAddress.trim()) owner.physicalAddress = physicalAddress.trim();
    if (city && city.trim()) owner.city = city.trim();
    if (pincode && pincode.trim()) owner.pincode = pincode.trim();
    if (gstNumber !== undefined) owner.gstNumber = String(gstNumber).trim();
    if (operationalRadiusKm !== undefined) {
      owner.operationalRadiusKm = Math.min(500, Math.max(1, Number(operationalRadiusKm) || 35));
    }

    await owner.save();

    return res.status(200).json({
      success: true,
      message: 'Supplier profile updated successfully.',
      owner: {
        id: owner._id,
        storeName: owner.storeName,
        contactPerson: owner.contactPerson,
        contact: owner.contact,
        email: owner.email,
        physicalAddress: owner.physicalAddress,
        city: owner.city,
        pincode: owner.pincode,
        gstNumber: owner.gstNumber || '',
        rating: owner.rating || 0,
        reviewCount: owner.reviewCount || 0,
        operationalRadiusKm: owner.operationalRadiusKm,
        location: owner.location,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update profile.', error: err.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    const { fullName, phone, role, preferredCity } = req.body;
    if (fullName && fullName.trim()) user.fullName = fullName.trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (role && role.trim()) user.role = role.trim();
    if (preferredCity && preferredCity.trim()) user.preferredCity = preferredCity.trim();

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        fullName: user.fullName,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        preferredCity: user.preferredCity,
      },
    });
  } catch (err) {
    const status = err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError' ? 401 : 500;
    return res.status(status).json({ success: false, message: 'Failed to update user profile.', error: err.message });
  }
};

export const whatsappLogin = async (req, res) => {
  try {
    const { phone, accountType = 'buyer', fullName, preferredCity } = req.body;
    const phoneCheck = validatePhoneNumber(phone || '');
    if (!phoneCheck.isValid) {
      return res.status(400).json({ success: false, message: phoneCheck.error || 'Enter a valid 10-digit WhatsApp number.' });
    }

    const digits = String(phone).replace(/\D/g, '').slice(-10);
    const phoneRegex = new RegExp(digits + '$');

    if (accountType === 'supplier') {
      const owner = await Owner.findOne({ contact: phoneRegex });
      if (!owner) {
        return res.status(404).json({
          success: false,
          needsRegistration: true,
          message: 'No supplier depot found with this WhatsApp number. Please register your shop first.',
        });
      }

      const token = generateToken(owner._id);
      return res.status(200).json({
        success: true,
        token,
        owner: {
          id: owner._id,
          storeName: owner.storeName,
          contactPerson: owner.contactPerson,
          contact: owner.contact,
          email: owner.email,
          physicalAddress: owner.physicalAddress,
          city: owner.city,
          pincode: owner.pincode,
          gstNumber: owner.gstNumber || '',
          rating: owner.rating || 0,
          reviewCount: owner.reviewCount || 0,
          operationalRadiusKm: owner.operationalRadiusKm,
          location: owner.location,
        },
      });
    }

    // Buyer / Contractor WhatsApp login (auto-creates account if first time)
    let user = await User.findOne({ phone: phoneRegex });
    if (!user) {
      user = await User.create({
        fullName: (fullName && fullName.trim()) || `WhatsApp User (${digits.slice(-4)})`,
        email: `wa_${digits}@whatsapp.buildplus.shop`,
        password: crypto.randomBytes(24).toString('hex'),
        phone: phoneCheck.formatted,
        role: 'Contractor',
        preferredCity: preferredCity || 'Bhilai',
      });
    }

    const token = generateToken(user._id);
    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        preferredCity: user.preferredCity,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'WhatsApp login failed.', error: err.message });
  }
};

// POST /api/auth/admin/login - Server-verified Admin JWT login (timing-safe, env-only)
export const adminLogin = async (req, res) => {
  try {
    const { secretKey, username = 'admin@buildplus.shop' } = req.body || {};
    const configuredKey = process.env.ADMIN_SECRET_KEY ? String(process.env.ADMIN_SECRET_KEY).trim() : '';

    if (!configuredKey) {
      return res.status(503).json({
        success: false,
        message: 'Admin authentication is not configured on the server. Set ADMIN_SECRET_KEY in environment variables.',
      });
    }

    const providedKey = secretKey ? String(secretKey).trim() : '';
    if (!providedKey || !safeTimingEqual(providedKey, configuredKey)) {
      return res.status(401).json({ success: false, message: 'Invalid Admin Secret Key.' });
    }

    const token = jwt.sign(
      { role: 'SUPER_ADMIN', isAdmin: true, username: String(username).trim() || 'admin@buildplus.shop' },
      getJwtSecret(),
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      success: true,
      token,
      admin: {
        role: 'SUPER_ADMIN',
        username: String(username).trim() || 'admin@buildplus.shop',
        sessionStart: new Date().toISOString(),
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Admin login failed.' });
  }
};
