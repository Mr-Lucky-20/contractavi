import { Owner } from '../models/Owner.js';
import { Inventory } from '../models/Inventory.js';
import { calculateHaversineDistance } from '../utils/haversine.js';

export const CITY_COORDINATES = {
  bhilai: { lat: 21.2050, lng: 81.3500, name: 'Bhilai / Durg (490021), CG' },
  '490021': { lat: 21.2050, lng: 81.3500, name: 'Bhilai / Durg (490021), CG' },
  '490026': { lat: 21.2144, lng: 81.3852, name: 'Bhilai Light Industrial Area, CG' },
  durg: { lat: 21.1905, lng: 81.2849, name: 'Durg, CG' },
  raipur: { lat: 21.2514, lng: 81.6296, name: 'Raipur, CG' },
  '492001': { lat: 21.2514, lng: 81.6296, name: 'Raipur, CG' },
  bilaspur: { lat: 22.0797, lng: 82.1409, name: 'Bilaspur, CG' },
  '495001': { lat: 22.0797, lng: 82.1409, name: 'Bilaspur, CG' },
  korba: { lat: 22.3595, lng: 82.7501, name: 'Korba, CG' },
  raigarh: { lat: 21.8974, lng: 83.3950, name: 'Raigarh, CG' },
  rajnandgaon: { lat: 21.0970, lng: 81.0375, name: 'Rajnandgaon, CG' },
  mumbai: { lat: 19.0760, lng: 72.8777, name: 'Mumbai, MH' },
  pune: { lat: 18.5204, lng: 73.8567, name: 'Pune, MH' },
  delhi: { lat: 28.6139, lng: 77.2090, name: 'Delhi NCR' },
  bengaluru: { lat: 12.9716, lng: 77.5946, name: 'Bengaluru, KA' },
};

function computeTimestampVerification(lastUpdatedDate) {
  if (!lastUpdatedDate) {
    return {
      badgeText: 'Rates unverified',
      isStale: true,
      daysAgo: 99,
    };
  }

  const date = new Date(lastUpdatedDate);
  const diffHours = (Date.now() - date.getTime()) / (1000 * 60 * 60);
  const diffDays = Math.floor(diffHours / 24);

  const timeStr = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  if (diffHours < 24) {
    return {
      badgeText: `Verified Today at ${timeStr}`,
      isStale: false,
      daysAgo: 0,
      timestamp: date.toISOString(),
    };
  }

  const dayLabel = diffDays <= 1 ? '1 day' : `${diffDays} days`;
  return {
    badgeText: `Updated ${dayLabel} ago`,
    isStale: true,
    daysAgo: diffDays,
    timestamp: date.toISOString(),
  };
}

export const getNearestVendors = async (req, res) => {
  try {
    let {
      lat,
      lng,
      city,
      radius = 35,
      material,
      sort = 'distance_asc',
      search,
    } = req.query;

    let userLat = parseFloat(lat);
    let userLng = parseFloat(lng);
    const searchRadiusKm = parseFloat(radius) || 35;

    if (isNaN(userLat) || isNaN(userLng)) {
      const cityKey = (city || 'bhilai').toLowerCase().trim();
      const matchedCity = CITY_COORDINATES[cityKey] || CITY_COORDINATES.bhilai;
      userLat = matchedCity.lat;
      userLng = matchedCity.lng;
    }

    let ownerQuery = {};
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      ownerQuery.$or = [
        { storeName: searchRegex },
        { physicalAddress: searchRegex },
        { city: searchRegex },
        { pincode: searchRegex },
      ];
    }

    const owners = await Owner.find(ownerQuery).lean();
    const ownerIds = owners.map((o) => o._id);
    const inventoryItems = await Inventory.find({ ownerId: { $in: ownerIds } }).lean();

    const inventoryMap = new Map();
    for (const item of inventoryItems) {
      const oId = item.ownerId.toString();
      if (!inventoryMap.has(oId)) {
        inventoryMap.set(oId, []);
      }
      inventoryMap.get(oId).push(item);
    }

    const allProcessedVendors = [];

    for (const owner of owners) {
      const coords = owner.location?.coordinates || [81.3852, 21.2144];
      const [ownerLng, ownerLat] = coords;
      const distanceKm = calculateHaversineDistance(userLat, userLng, ownerLat, ownerLng);

      let items = inventoryMap.get(owner._id.toString()) || [];

      if (material && material !== 'All') {
        items = items.filter(
          (it) => it.materialType && it.materialType.toLowerCase() === material.toLowerCase()
        );
        // If specific material is selected and owner does not carry it, skip
        if (items.length === 0) continue;
      }

      let latestUpdate = null;
      let hasFlashDeal = false;
      let lowestPrice = Infinity;

      for (const item of items) {
        if (item.flashDeal?.active) hasFlashDeal = true;
        if (item.unitPrice < lowestPrice) lowestPrice = item.unitPrice;
        if (!latestUpdate || new Date(item.lastUpdatedTimestamp) > new Date(latestUpdate)) {
          latestUpdate = item.lastUpdatedTimestamp;
        }
      }

      const verification = computeTimestampVerification(latestUpdate);
      const maxAllowedRadius = Math.max(searchRadiusKm, owner.operationalRadiusKm || 50, 100);
      const isWithinRadius = distanceKm <= maxAllowedRadius;

      allProcessedVendors.push({
        ...owner,
        rating: owner.rating || 4.5,
        reviewCount: owner.reviewCount || 12,
        distanceKm: Math.round(distanceKm * 10) / 10,
        inventory: items,
        hasFlashDeal,
        lowestPrice: lowestPrice === Infinity ? null : lowestPrice,
        verification,
        isWithinRadius,
      });
    }

    // Filter by radius if possible; if 0 results within radius, return all vendors!
    let processedVendors = allProcessedVendors.filter((v) => v.isWithinRadius);
    let radiusExpanded = false;

    if (processedVendors.length === 0 && allProcessedVendors.length > 0) {
      processedVendors = allProcessedVendors;
      radiusExpanded = true;
    }

    if (sort === 'price_asc') {
      processedVendors.sort((a, b) => {
        const priceA = a.lowestPrice ?? 999999;
        const priceB = b.lowestPrice ?? 999999;
        return priceA - priceB;
      });
    } else if (sort === 'rating_desc') {
      processedVendors.sort((a, b) => {
        if ((b.rating || 0) !== (a.rating || 0)) {
          return (b.rating || 0) - (a.rating || 0);
        }
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      });
    } else if (sort === 'flash_deals') {
      processedVendors.sort((a, b) => {
        if (a.hasFlashDeal && !b.hasFlashDeal) return -1;
        if (!a.hasFlashDeal && b.hasFlashDeal) return 1;
        return a.distanceKm - b.distanceKm;
      });
    } else {
      processedVendors.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return res.status(200).json({
      success: true,
      count: processedVendors.length,
      userOrigin: {
        lat: userLat,
        lng: userLng,
        resolvedCity: city || 'Bhilai / Durg (490021)',
      },
      vendors: processedVendors,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch suppliers.',
      error: err.message,
    });
  }
};

export const getVendorById = async (req, res) => {
  try {
    const { id } = req.params;
    const owner = await Owner.findById(id).lean();

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found.',
      });
    }

    const inventory = await Inventory.find({ ownerId: id }).sort({ materialType: 1 }).lean();

    let latestUpdate = null;
    for (const item of inventory) {
      if (!latestUpdate || new Date(item.lastUpdatedTimestamp) > new Date(latestUpdate)) {
        latestUpdate = item.lastUpdatedTimestamp;
      }
    }

    const verification = computeTimestampVerification(latestUpdate);

    return res.status(200).json({
      success: true,
      vendor: {
        ...owner,
        rating: owner.rating || 0,
        reviewCount: owner.reviewCount || 0,
        inventory,
        verification,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to load supplier profile.',
    });
  }
};

export const rateVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { score } = req.body;

    const numericScore = parseFloat(score);
    if (!numericScore || numericScore < 1 || numericScore > 5) {
      return res.status(400).json({
        success: false,
        message: 'Score must be between 1 and 5.',
      });
    }

    const owner = await Owner.findById(id);
    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found.',
      });
    }

    const currentCount = owner.reviewCount || 0;
    const currentRating = owner.rating || 0;

    const newCount = currentCount + 1;
    const newRating = Math.round(((currentRating * currentCount + numericScore) / newCount) * 10) / 10;

    owner.rating = newRating;
    owner.reviewCount = newCount;
    await owner.save();

    return res.status(200).json({
      success: true,
      message: 'Rating submitted.',
      rating: owner.rating,
      reviewCount: owner.reviewCount,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to record rating.',
    });
  }
};
