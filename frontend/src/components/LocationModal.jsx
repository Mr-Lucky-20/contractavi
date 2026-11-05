import React, { useState } from 'react';
import { MapPin, Navigation, Compass, X, Shield, ArrowRight } from 'lucide-react';
import { useGeo, PRESET_HUBS } from '../context/GeoContext';
import { useLang } from '../context/LangContext';

export const LocationModal = ({ isOpen, onClose }) => {
  const {
    locationName,
    pincode,
    isGpsActive,
    requestBrowserLocation,
    setCityManually,
    setCustomLocation,
    geoError,
  } = useGeo();

  const { t } = useLang();
  const [inputVal, setInputVal] = useState('');

  if (!isOpen) return null;

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const isZip = /^\d{6}$/.test(inputVal.trim());
    if (isZip) {
      setCustomLocation(`Pincode ${inputVal.trim()}`, inputVal.trim());
    } else {
      setCustomLocation(inputVal.trim(), '492001');
    }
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
                {t('loc.subtitle')}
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

        {/* Current Active Location Pill */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <MapPin className="w-4 h-4 text-orange-600 flex-shrink-0" />
            <div className="truncate">
              <span className="text-[11px] text-slate-500 block">{t('loc.current')}:</span>
              <strong className="text-slate-900 font-semibold">{locationName} {pincode ? `(${pincode})` : ''}</strong>
            </div>
          </div>
          {isGpsActive && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold whitespace-nowrap">
              {t('loc.active')}
            </span>
          )}
        </div>

        {/* Current Location Button (changed from Auto GPS) */}
        <div>
          <button
            type="button"
            onClick={() => {
              requestBrowserLocation();
              onClose();
            }}
            className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <Navigation className="w-4 h-4 text-white" />
            <span>{t('loc.useCurrent')}</span>
          </button>
          {geoError && (
            <p className="text-xs text-rose-600 mt-1.5 text-center">{geoError}</p>
          )}
        </div>

        {/* Major Industrial Corridors */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            {t('loc.chooseCorridor')}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PRESET_HUBS.map((hub) => (
              <button
                type="button"
                key={hub.id}
                onClick={() => {
                  setCityManually(hub);
                  onClose();
                }}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/50 text-left transition-all"
              >
                <div className="font-semibold text-xs text-slate-800">{hub.name.split(',')[0]}</div>
                <div className="text-[11px] text-slate-400">{hub.pincode}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Pincode / City Input */}
        <form onSubmit={handleCustomSubmit} className="pt-2 border-t border-slate-100 space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            {t('loc.customInput')}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="e.g. 490026, Bhilai, Raipur..."
              className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              {t('loc.apply')}
            </button>
          </div>
        </form>

        {/* Note */}
        <div className="pt-1 flex items-center gap-2 text-[11px] text-slate-400">
          <Shield className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          <span>{t('loc.distanceNote')}</span>
        </div>

      </div>
    </div>
  );
};

export default LocationModal;
