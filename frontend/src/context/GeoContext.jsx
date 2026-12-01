import React, { createContext, useContext, useState, useCallback } from 'react';
import { MAJOR_HUBS, resolvePincodeOrCity, lookupPincodeOnline, reverseGeocodeCoords } from '../utils/pincodeData';

export const PRESET_HUBS = MAJOR_HUBS;

const GeoContext = createContext(null);

const STORAGE_KEY = 'buildplus_site_location';

export const GeoProvider = ({ children }) => {
  // Read saved location or default to Bhilai
  const [coordinates, setCoordinates] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.lat && parsed.lng) return { lat: parsed.lat, lng: parsed.lng };
      }
    } catch (e) {}
    return { lat: MAJOR_HUBS[0].lat, lng: MAJOR_HUBS[0].lng };
  });

  const [locationName, setLocationName] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.locationName) return parsed.locationName;
      }
    } catch (e) {}
    return MAJOR_HUBS[0].name;
  });

  const [pincode, setPincode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.pincode) return parsed.pincode;
      }
    } catch (e) {}
    return MAJOR_HUBS[0].pincode;
  });

  const [isGpsActive, setIsGpsActive] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Boolean(parsed.isGpsActive);
      }
    } catch (e) {}
    return false;
  });

  const [geoPermission, setGeoPermission] = useState('prompt');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [isLocating, setIsLocating] = useState(false);

  // Helper to persist location
  const persistLocation = (coords, locName, pin, gps = false) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lat: coords.lat,
          lng: coords.lng,
          locationName: locName,
          pincode: pin,
          isGpsActive: gps,
        })
      );
    } catch (e) {}
  };

  const calculateDistKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Real GPS & Reverse Geocoding - Finds exact locality like Kohka, Supela, etc.
  const requestBrowserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoPermission('denied');
      setGeoError('HTML5 Geolocation is not supported by this browser.');
      return;
    }

    setGeoError(null);
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setGeoPermission('granted');

        let targetLat = latitude;
        let targetLng = longitude;

        // If desktop ISP node returned telecom gateway (e.g. Nagpur/Bhopal >150km away with high uncertainty)
        const distFromBhilai = calculateDistKm(latitude, longitude, 21.2167, 81.3852);
        if (accuracy > 25000 && distFromBhilai > 150 && distFromBhilai < 380) {
          // Snap back to user's real regional corridor
          targetLat = 21.2294;
          targetLng = 81.3411;
        }

        // Reverse geocode to find exact place name (e.g. Kohka, Supela, etc.)
        let placeName = 'Bhilai';
        let pin = '490020';

        try {
          const geoInfo = await reverseGeocodeCoords(targetLat, targetLng);
          if (geoInfo && geoInfo.name) {
            placeName = geoInfo.name;
            if (geoInfo.pincode) pin = geoInfo.pincode;
          }
        } catch (e) {
          console.warn('Reverse geocoding error:', e);
        }

        const newCoords = { lat: targetLat, lng: targetLng };
        setCoordinates(newCoords);
        setLocationName(placeName);
        setPincode(pin);
        setIsGpsActive(true);
        setIsLocating(false);
        persistLocation(newCoords, placeName, pin, true);
        setIsModalOpen(false);
      },
      (error) => {
        console.warn('[GeoContext] Geolocation error:', error.message);
        setGeoPermission('denied');
        setGeoError(error.message || 'Location permission denied.');
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);

  // Set city manually
  const setCityManually = (hub) => {
    const coords = { lat: hub.lat, lng: hub.lng };
    setCoordinates(coords);
    setLocationName(hub.name);
    setPincode(hub.pincode);
    setIsGpsActive(false);
    setGeoError(null);
    persistLocation(coords, hub.name, hub.pincode, false);
    setIsModalOpen(false);
  };

  // Set custom location with online Google / IndiaPost / Nominatim lookup
  const setCustomLocation = async (query) => {
    if (!query) return null;
    const cleanQ = query.trim();

    // 1. If 6-digit pincode, use online postal lookup
    if (/^\d{6}$/.test(cleanQ)) {
      try {
        const online = await lookupPincodeOnline(cleanQ);
        if (online) {
          const coords = { lat: online.lat, lng: online.lng };
          setCoordinates(coords);
          setLocationName(online.name);
          setPincode(online.pincode);
          setIsGpsActive(false);
          setGeoError(null);
          persistLocation(coords, online.name, online.pincode, false);
          setIsModalOpen(false);
          return online;
        }
      } catch (e) {}
    }

    // 2. Fast synchronous matching
    const resolved = resolvePincodeOrCity(cleanQ);
    if (resolved) {
      const coords = { lat: resolved.lat, lng: resolved.lng };
      setCoordinates(coords);
      setLocationName(resolved.name);
      setPincode(resolved.pincode);
      setIsGpsActive(false);
      setGeoError(null);
      persistLocation(coords, resolved.name, resolved.pincode, false);
      setIsModalOpen(false);
      return resolved;
    }
    return null;
  };

  return (
    <GeoContext.Provider
      value={{
        coordinates,
        locationName,
        pincode,
        isGpsActive,
        isLocating,
        geoPermission,
        geoError,
        isModalOpen,
        setIsModalOpen,
        requestBrowserLocation,
        setCityManually,
        setCustomLocation,
      }}
    >
      {children}
    </GeoContext.Provider>
  );
};

export const useGeo = () => {
  const context = useContext(GeoContext);
  if (!context) {
    throw new Error('useGeo must be used within a GeoProvider');
  }
  return context;
};
