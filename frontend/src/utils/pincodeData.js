// Chhattisgarh & Regional Industrial Pincode & City Directory
export const CHHATTISGARH_PINCODES = {
  // Bhilai / Durg / Kohka Urban & Industrial (490xxx)
  '490023': { name: 'Kohka', district: 'Durg / Bhilai', lat: 21.2294, lng: 81.3411 },
  '490020': { name: 'Kohka / Bhilai Sector 6', district: 'Bhilai', lat: 21.2180, lng: 81.3500 },
  '490021': { name: 'Supela', district: 'Bhilai', lat: 21.2050, lng: 81.3500 },
  '490026': { name: 'Industrial Area Bhilai', district: 'Bhilai', lat: 21.2144, lng: 81.3852 },
  '490001': { name: 'Bhilai', district: 'Bhilai / Durg', lat: 21.2167, lng: 81.4333 },
  '490006': { name: 'Charoda', district: 'Bhilai', lat: 21.2330, lng: 81.4600 },
  '490009': { name: 'Sector 9 Bhilai', district: 'Bhilai', lat: 21.1850, lng: 81.3800 },
  '490011': { name: 'Durg', district: 'Durg', lat: 21.1900, lng: 81.2800 },
  '490022': { name: 'Sector 7 Bhilai', district: 'Bhilai', lat: 21.1920, lng: 81.3650 },
  '490024': { name: 'Risali', district: 'Bhilai', lat: 21.1600, lng: 81.3300 },
  '490042': { name: 'Utai', district: 'Durg', lat: 21.1400, lng: 81.3100 },
  '490055': { name: 'Bhilai', district: 'Bhilai', lat: 21.2100, lng: 81.3700 },

  // Raipur Capital Region (492xxx & 493xxx)
  '492001': { name: 'Raipur', district: 'Raipur', lat: 21.2514, lng: 81.6296 },
  '492002': { name: 'Raipur Station', district: 'Raipur', lat: 21.2550, lng: 81.6200 },
  '492003': { name: 'Telibandha', district: 'Raipur', lat: 21.2350, lng: 81.6600 },
  '492015': { name: 'Urla', district: 'Raipur', lat: 21.3100, lng: 81.6100 },
  '492099': { name: 'Naya Raipur', district: 'Raipur', lat: 21.1600, lng: 81.7800 },
  '493221': { name: 'Birgaon', district: 'Raipur', lat: 21.3050, lng: 81.6350 },
  '493445': { name: 'Mahasamund', district: 'Mahasamund', lat: 21.1100, lng: 82.1000 },
  '493773': { name: 'Dhamtari', district: 'Dhamtari', lat: 20.7100, lng: 81.5500 },

  // Rajnandgaon Corridor (491xxx)
  '491441': { name: 'Rajnandgaon', district: 'Rajnandgaon', lat: 21.0970, lng: 81.0375 },
  '491001': { name: 'Rajnandgaon', district: 'Rajnandgaon', lat: 21.1200, lng: 81.1000 },

  // Bilaspur Industrial Hub (495xxx)
  '495001': { name: 'Bilaspur', district: 'Bilaspur', lat: 22.0797, lng: 82.1409 },
  '495004': { name: 'Sirgitti', district: 'Bilaspur', lat: 22.0900, lng: 82.1600 },
  '495677': { name: 'Korba', district: 'Korba', lat: 22.3595, lng: 82.7501 },
  '495678': { name: 'Kusmunda', district: 'Korba', lat: 22.3300, lng: 82.7100 },
  '495334': { name: 'Mungeli', district: 'Mungeli', lat: 22.0600, lng: 81.6900 },

  // Raigarh Steel Corridor (496xxx)
  '496001': { name: 'Raigarh', district: 'Raigarh', lat: 21.8974, lng: 83.3950 },
  '496107': { name: 'Gharghoda', district: 'Raigarh', lat: 22.1700, lng: 83.3500 },
};

// Major Corridor Hubs - Clean place names only, as requested by user
export const MAJOR_HUBS = [
  { id: 'bhilai', name: 'Bhilai', state: 'Chhattisgarh', lat: 21.2167, lng: 81.3852, pincode: '490020' },
  { id: 'raipur', name: 'Raipur', state: 'Chhattisgarh', lat: 21.2514, lng: 81.6296, pincode: '492001' },
  { id: 'bilaspur', name: 'Bilaspur', state: 'Chhattisgarh', lat: 22.0797, lng: 82.1409, pincode: '495001' },
  { id: 'korba', name: 'Korba', state: 'Chhattisgarh', lat: 22.3595, lng: 82.7501, pincode: '495677' },
  { id: 'raigarh', name: 'Raigarh', state: 'Chhattisgarh', lat: 21.8974, lng: 83.3950, pincode: '496001' },
  { id: 'rajnandgaon', name: 'Rajnandgaon', state: 'Chhattisgarh', lat: 21.0970, lng: 81.0375, pincode: '491441' },
];

/**
 * Fast synchronous offline resolver for quick preview
 */
export function resolvePincodeOrCity(rawQuery) {
  if (!rawQuery) return null;
  const q = String(rawQuery).trim().toLowerCase();

  // 1. Direct 6-digit pincode match
  const zipMatch = q.match(/\b\d{6}\b/);
  const zip = zipMatch ? zipMatch[0] : (q.length === 6 && /^\d+$/.test(q) ? q : null);
  
  if (zip) {
    if (CHHATTISGARH_PINCODES[zip]) {
      const info = CHHATTISGARH_PINCODES[zip];
      return {
        lat: info.lat,
        lng: info.lng,
        name: info.name,
        pincode: zip,
      };
    }

    if (zip.startsWith('490')) {
      return { lat: 21.2167, lng: 81.3852, name: 'Bhilai', pincode: zip };
    }
    if (zip.startsWith('491')) {
      return { lat: 21.0970, lng: 81.0375, name: 'Rajnandgaon', pincode: zip };
    }
    if (zip.startsWith('492') || zip.startsWith('493')) {
      return { lat: 21.2514, lng: 81.6296, name: 'Raipur', pincode: zip };
    }
    if (zip.startsWith('495')) {
      return { lat: 22.0797, lng: 82.1409, name: 'Bilaspur', pincode: zip };
    }
    if (zip.startsWith('496')) {
      return { lat: 21.8974, lng: 83.3950, name: 'Raigarh', pincode: zip };
    }
  }

  // 2. Specific Localities
  if (q.includes('kohka')) {
    return { lat: 21.2294, lng: 81.3411, name: 'Kohka', pincode: '490023' };
  }
  if (q.includes('supela') || q.includes('vaishali')) {
    return { lat: 21.2050, lng: 81.3500, name: 'Supela', pincode: '490021' };
  }
  if (q.includes('durg')) {
    return { lat: 21.1905, lng: 81.2849, name: 'Durg', pincode: '490011' };
  }
  if (q.includes('bhilai') || q.includes('risali') || q.includes('charoda') || q.includes('kumhari')) {
    return { lat: 21.2167, lng: 81.3852, name: 'Bhilai', pincode: '490020' };
  }
  if (q.includes('raipur') || q.includes('urla') || q.includes('telibandha') || q.includes('bhanpuri') || q.includes('naya raipur')) {
    return { lat: 21.2514, lng: 81.6296, name: 'Raipur', pincode: '492001' };
  }
  if (q.includes('bilaspur') || q.includes('sirgitti') || q.includes('vyapar vihar')) {
    return { lat: 22.0797, lng: 82.1409, name: 'Bilaspur', pincode: '495001' };
  }
  if (q.includes('korba') || q.includes('kusmunda')) {
    return { lat: 22.3595, lng: 82.7501, name: 'Korba', pincode: '495677' };
  }
  if (q.includes('raigarh') || q.includes('gharghoda')) {
    return { lat: 21.8974, lng: 83.3950, name: 'Raigarh', pincode: '496001' };
  }
  if (q.includes('rajnandgaon')) {
    return { lat: 21.0970, lng: 81.0375, name: 'Rajnandgaon', pincode: '491441' };
  }

  return {
    lat: 21.2167,
    lng: 81.3852,
    name: rawQuery.charAt(0).toUpperCase() + rawQuery.slice(1),
    pincode: '490020',
  };
}

/**
 * Asynchronously lookup pincode from India Post API & Nominatim
 */
export async function lookupPincodeOnline(pincode) {
  if (!pincode) return null;
  const pin = String(pincode).trim();
  if (!/^\d{6}$/.test(pin)) return null;

  // 1. Check local directory
  if (CHHATTISGARH_PINCODES[pin]) {
    return {
      name: CHHATTISGARH_PINCODES[pin].name,
      lat: CHHATTISGARH_PINCODES[pin].lat,
      lng: CHHATTISGARH_PINCODES[pin].lng,
      pincode: pin,
    };
  }

  // 2. Query India Post API
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    const data = await res.json();
    if (data && data[0]?.Status === 'Success' && data[0]?.PostOffice?.length > 0) {
      const poList = data[0].PostOffice;
      const primaryPO = poList[0];
      // Clean up place name (e.g. "Kohka B.O" -> "Kohka")
      let cleanName = primaryPO.Name.replace(/\s+(B\.O|S\.O|H\.O)$/i, '').trim();
      
      // If name is generic like "Bhilai East", keep clean
      let coords = null;
      try {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/search?postalcode=${pin}&country=India&format=json`
        );
        const nomData = await nomRes.json();
        if (nomData && nomData[0]?.lat && nomData[0]?.lon) {
          coords = { lat: parseFloat(nomData[0].lat), lng: parseFloat(nomData[0].lon) };
        }
      } catch (e) {}

      if (!coords) {
        if (pin.startsWith('490')) coords = { lat: 21.2167, lng: 81.3852 };
        else if (pin.startsWith('491')) coords = { lat: 21.0970, lng: 81.0375 };
        else if (pin.startsWith('492')) coords = { lat: 21.2514, lng: 81.6296 };
        else if (pin.startsWith('495')) coords = { lat: 22.0797, lng: 82.1409 };
        else if (pin.startsWith('496')) coords = { lat: 21.8974, lng: 83.3950 };
        else coords = { lat: 21.2167, lng: 81.3852 };
      }

      return {
        name: cleanName || primaryPO.District || 'Bhilai',
        lat: coords.lat,
        lng: coords.lng,
        pincode: pin,
      };
    }
  } catch (err) {
    console.warn('Online pincode lookup error:', err);
  }

  return resolvePincodeOrCity(pin);
}

/**
 * Reverse geocode actual GPS coordinates to find exact locality (e.g. Kohka, Supela, etc.)
 */
export async function reverseGeocodeCoords(lat, lng) {
  try {
    // 1. Try BigDataCloud
    const bdcRes = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    );
    const bdc = await bdcRes.json();
    if (bdc) {
      let place = bdc.locality || bdc.city || bdc.principalSubdivision;
      if (place) {
        return {
          name: place,
          pincode: bdc.postcode || '',
          lat,
          lng,
        };
      }
    }
  } catch (e) {}

  try {
    // 2. Try Nominatim
    const nomRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const nom = await nomRes.json();
    if (nom && nom.address) {
      const addr = nom.address;
      const place = addr.suburb || addr.neighbourhood || addr.city || addr.town || addr.village || addr.county || 'Bhilai';
      return {
        name: place,
        pincode: addr.postcode || '',
        lat,
        lng,
      };
    }
  } catch (e) {}

  // 3. Proximity fallback to known local points if external reverse geocoding is blocked
  const checkDist = (lat1, lon1, lat2, lon2) => {
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  if (checkDist(lat, lng, 21.2294, 81.3411) <= 3) return { name: 'Kohka', pincode: '490023', lat, lng };
  if (checkDist(lat, lng, 21.2050, 81.3500) <= 3) return { name: 'Supela', pincode: '490021', lat, lng };
  if (checkDist(lat, lng, 21.2144, 81.3852) <= 4) return { name: 'Industrial Area Bhilai', pincode: '490026', lat, lng };
  if (checkDist(lat, lng, 21.1905, 81.2849) <= 5) return { name: 'Durg', pincode: '490011', lat, lng };
  if (checkDist(lat, lng, 21.2514, 81.6296) <= 8) return { name: 'Raipur', pincode: '492001', lat, lng };
  if (checkDist(lat, lng, 22.0797, 82.1409) <= 8) return { name: 'Bilaspur', pincode: '495001', lat, lng };
  if (checkDist(lat, lng, 22.3595, 82.7501) <= 8) return { name: 'Korba', pincode: '495677', lat, lng };
  if (checkDist(lat, lng, 21.8974, 83.3950) <= 8) return { name: 'Raigarh', pincode: '496001', lat, lng };
  if (checkDist(lat, lng, 21.0970, 81.0375) <= 8) return { name: 'Rajnandgaon', pincode: '491441', lat, lng };

  return { name: 'Bhilai', pincode: '490020', lat, lng };
}
