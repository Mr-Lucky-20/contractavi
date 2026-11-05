import React, { useState } from 'react';
import { MapPin, Navigation, Compass, X, Check, Shield } from 'lucide-react';
import { useGeo, PRESET_HUBS } from '../context/GeoContext';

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
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-panel p-5 sm:p-6 text-slate-900 max-h-[90vh] overflow-y-auto space-y-4">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                Delivery Site Location
              </h2>
              <span className="text-[11px] text-slate-400 font-mono">
                Calculates real road distance to nearby yards
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Current Location Pill */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-mono block">Current Active Zone:</span>
              <strong className="text-slate-900 font-semibold">{locationName} {pincode ? `(${pincode})` : ''}</strong>
            </div>
          </div>
          {isGpsActive && (
            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold">
              GPS ACTIVE
            </span>
          )}
        </div>

        {/* Browser GPS Button */}
        <div>
          <button
            type="button"
            onClick={() => {
              requestBrowserLocation();
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            <Navigation className="w-4 h-4 text-white" />
            <span>Use Browser Live GPS</span>
          </button>
          {geoError && (
            <p className="text-[11px] text-rose-600 mt-1 font-mono">{geoError}</p>
          )}
        </div>

        {/* Major Industrial Corridors */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <label className="block text-[11px] font-mono uppercase font-bold text-slate-500">
            Or Choose Chhattisgarh Corridor:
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
                className="p-2.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-left transition-colors"
              >
                <div className="font-bold text-xs text-slate-800">{hub.name.split(',')[0]}</div>
                <div className="text-[10px] text-slate-400 font-mono">Pin: {hub.pincode}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Pincode / City Input */}
        <form onSubmit={handleCustomSubmit} className="pt-2 border-t border-slate-100 space-y-2">
          <label className="block text-[11px] font-mono uppercase font-bold text-slate-500">
            Enter City or 6-digit Pincode:
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="e.g. 490026 or Bhilai Sector 6..."
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-slate-900"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              Apply
            </button>
          </div>
        </form>

        {/* Privacy Note */}
        <div className="pt-2 flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <Shield className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          <span>Coordinates are used purely in-memory via Haversine formula to compute road distance.</span>
        </div>

      </div>
    </div>
  );
};

export default LocationModal;
