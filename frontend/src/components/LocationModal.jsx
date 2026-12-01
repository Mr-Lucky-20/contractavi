import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Compass, X, Shield, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useGeo, PRESET_HUBS } from '../context/GeoContext';
import { useLang } from '../context/LangContext';
import { resolvePincodeOrCity, lookupPincodeOnline } from '../utils/pincodeData';

export const LocationModal = ({ isOpen, onClose }) => {
  const {
    locationName,
    isGpsActive,
    isLocating,
    requestBrowserLocation,
    setCityManually,
    setCustomLocation,
    geoError,
  } = useGeo();

  const { t, lang } = useLang();
  const [inputVal, setInputVal] = useState('');
  const [livePlace, setLivePlace] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  // Auto-detect place as soon as 6-digit pincode is entered (Google / IndiaPost lookup)
  useEffect(() => {
    const q = inputVal.trim();
    if (!q) {
      setLivePlace(null);
      return;
    }

    // 1. Fast offline check
    const fastMatch = resolvePincodeOrCity(q);
    if (fastMatch) {
      setLivePlace(fastMatch.name);
    }

    // 2. If it's a 6-digit pincode, do the full online lookup
    if (/^\d{6}$/.test(q)) {
      setIsSearching(true);
      const timer = setTimeout(async () => {
        try {
          const online = await lookupPincodeOnline(q);
          if (online && online.name) {
            setLivePlace(online.name);
          }
        } catch (e) {
        } finally {
          setIsSearching(false);
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [inputVal]);

  if (!isOpen) return null;

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    await setCustomLocation(inputVal.trim());
    setInputVal('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-900 max-h-[90vh] overflow-y-auto space-y-4">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg text-slate-900 leading-tight">
                {t('loc.title')}
              </h2>
              <span className="text-xs text-slate-500">
                {lang === 'hi' ? 'सटीक डिपो दूरी के लिए अपना स्थान चुनें' : 'Select delivery location for nearest depot rates'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Current Active Location Pill - Only place name shown */}
        <div className="p-3.5 bg-orange-50/60 border border-orange-200 rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <MapPin className="w-4 h-4 text-orange-600 flex-shrink-0" />
            <div className="truncate">
              <span className="text-[11px] text-slate-500 block font-medium">
                {lang === 'hi' ? 'वर्तमान चयनित डिलीवरी स्थल:' : 'Active Delivery Site:'}
              </span>
              <strong className="text-slate-900 font-bold text-sm">
                {locationName}
              </strong>
            </div>
          </div>
          {isGpsActive && (
            <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-bold whitespace-nowrap border border-emerald-200">
              {lang === 'hi' ? 'वर्तमान स्थान' : 'CURRENT LOCATION'}
            </span>
          )}
        </div>

        {/* Current Location Button */}
        <div>
          <button
            type="button"
            disabled={isLocating}
            onClick={() => requestBrowserLocation()}
            className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-75 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            {isLocating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>{lang === 'hi' ? 'स्थान खोज रहे हैं...' : 'Detecting live location...'}</span>
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4 text-white" />
                <span>{t('loc.useCurrent')}</span>
              </>
            )}
          </button>
          {geoError && (
            <p className="text-xs text-rose-600 mt-1.5 text-center">{geoError}</p>
          )}
        </div>

        {/* Major Industrial Corridors - ONLY PLACE NAME SHOWN (no pincodes) */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-700">
              {t('loc.chooseCorridor')}
            </label>
            <span className="text-[10px] text-slate-400">
              {lang === 'hi' ? 'तुरंत चयन' : 'One-click select'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PRESET_HUBS.map((hub) => {
              const isSelected = locationName === hub.name;
              return (
                <button
                  type="button"
                  key={hub.id}
                  onClick={() => setCityManually(hub)}
                  className={`p-3 rounded-xl border text-center transition-all flex items-center justify-center ${
                    isSelected
                      ? 'border-orange-500 bg-orange-50 text-orange-900 font-bold ring-2 ring-orange-500/20'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 font-semibold'
                  }`}
                >
                  <span className="text-sm">{hub.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Pincode / City Input - Automatically detects location */}
        <form onSubmit={handleCustomSubmit} className="pt-2 border-t border-slate-100 space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            {lang === 'hi' ? 'पिनकोड या क्षेत्र दर्ज करें:' : 'Enter 6-digit Pincode or Area:'}
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="e.g. 490023 (Kohka), 490026, 492001..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
              />
              {isSearching && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-600 absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-xs whitespace-nowrap"
            >
              {t('loc.apply')}
            </button>
          </div>

          {/* Automatic location preview - ONLY PLACE NAME */}
          {livePlace && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center justify-between font-semibold">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Location: {livePlace}</span>
              </div>
              <span className="text-[11px] text-emerald-700 font-normal">Click Apply</span>
            </div>
          )}
        </form>

        {/* Privacy Note */}
        <footer className="pt-1 text-[11px] text-slate-400 flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-slate-400" />
          <span>{lang === 'hi' ? 'सटीक दूरी की गणना सड़क मार्ग (Haversine) द्वारा की जाती है' : 'Calculates road distance to nearby yards using exact coordinates'}</span>
        </footer>

      </div>
    </div>
  );
};

export default LocationModal;
