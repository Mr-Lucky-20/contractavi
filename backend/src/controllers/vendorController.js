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

const SEARCH_SYNONYMS = {
  cement: ['cement', 'cemnt', 'sement', 'ciment', 'simnt', 'cment', 'simet', 'cements', 'opc', 'ppc', 'psc', 'white'],
  'steel/saria': ['steel', 'stel', 'saria', 'sariya', 'sarya', 'tmt', 'rebar', 'rod', 'iron', 'bar', 'fe550'],
  sand: ['sand', 'snd', 'reti', 'ret', 'baalu', 'balu', 'msand', 'river'],
  aggregate: ['aggregate', 'agregate', 'agg', 'gitti', 'giti', 'metal', 'gravel', 'stone', '20mm', '10mm'],
  bricks: ['brick', 'bricks', 'brik', 'briks', 'eent', 'eint', 'it', 'block', 'aac', 'flyash', 'kiln'],
};

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function fuzzyMatchesText(query, targetText) {
  const q = String(query || '').toLowerCase().trim();
  const text = String(targetText || '').toLowerCase();
  if (!q) return true;
  if (text.includes(q)) return true;

  // Check synonym expansions (handles common misspellings & Hinglish terms)
  for (const [canonical, aliases] of Object.entries(SEARCH_SYNONYMS)) {
    const qMatchesAlias = aliases.some((al) => al === q || (q.length >= 3 && levenshtein(q, al) <= 2));
    if (qMatchesAlias && (text.includes(canonical.split('/')[0]) || aliases.some((al) => text.includes(al)))) {
      return true;
    }
  }

  // Word-by-word Levenshtein tolerance (allows 1-2 typos per token)
  const qTokens = q.split(/\s+/).filter(Boolean);
  const tWords = text.split(/[^a-z0-9]+/).filter(Boolean);
  return qTokens.every((qt) => {
    const maxDist = qt.length <= 4 ? 1 : 2;
    return tWords.some((tw) => tw.includes(qt) || levenshtein(qt, tw) <= maxDist);
  });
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

    const rawSearch = search && search.trim() ? search.trim().slice(0, 80) : '';
    const owners = await Owner.find({}, { password: 0, __v: 0 }).lean();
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

      const fullInventory = inventoryMap.get(owner._id.toString()) || [];
      let items = fullInventory;

      if (rawSearch) {
        const ownerText = `${owner.storeName || ''} ${owner.physicalAddress || ''} ${owner.city || ''} ${owner.pincode || ''}`;
        const ownerMatched = fuzzyMatchesText(rawSearch, ownerText);
        const matchingItems = fullInventory.filter((it) =>
          fuzzyMatchesText(rawSearch, `${it.materialType || ''} ${it.brand || ''} ${it.spec || ''}`)
        );
        if (!ownerMatched && matchingItems.length === 0) {
          continue;
        }
        // On search cards, show ONLY matching items (Shop Menu page uses fullInventory)
        if (matchingItems.length > 0) {
          items = matchingItems;
        }
      }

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
        fullInventory,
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
