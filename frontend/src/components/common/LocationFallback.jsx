import React, { useState } from 'react';
import { Crosshair, Check, MapPin } from 'lucide-react';
import { useGeo, PRESET_HUBS } from '../../context/GeoContext';

export const LocationFallback = () => {
  const {
    locationName,
    pincode,
    isGpsActive,
    setCityManually,
    setCustomLocation,
    requestBrowserLocation,
  } = useGeo();

  const [inputVal, setInputVal] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const isZip = /^\d{6}$/.test(inputVal.trim());
    if (isZip) {
      setCustomLocation(`Pincode ${inputVal.trim()}`, inputVal.trim());
    } else {
      setCustomLocation(inputVal.trim(), '492001');
    }
    setIsEditing(false);
    setInputVal('');
  };

  return (
    <section
      aria-label="Corridor Locator"
      className="w-full max-w-full bg-[#FAF9F5] border-b border-[#D6D3CD] py-2 px-3 sm:px-6"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs font-mono min-w-0 w-full">
        
        {/* Active site location */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <Crosshair className={`w-3.5 h-3.5 flex-shrink-0 ${isGpsActive ? 'text-[#1E7B45]' : 'text-[#C26E2D]'}`} />
            <span className="text-[#5C5E62] text-[10px] uppercase font-bold hidden xs:inline">
              Site Zone:
            </span>
            <span className="font-bold text-[#18191B] bg-[#FFFFFF] px-2 py-0.5 border border-[#D6D3CD] rounded-xs truncate text-[11px] max-w-[170px] xs:max-w-xs">
              {locationName} {pincode ? `(${pincode})` : ''}
            </span>
            {isGpsActive && (
              <span className="text-[9px] text-[#1E7B45] bg-[#E8F5E9] px-1.5 py-0.5 border border-[#A5D6A7] rounded-xs font-bold flex-shrink-0">
                LIVE GPS
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 md:hidden flex-shrink-0">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-2 py-0.5 bg-[#18191B] text-[#FAF9F5] text-[10px] uppercase font-bold rounded-xs"
              >
                Change
              </button>
            ) : null}
            {!isGpsActive && (
              <button
                type="button"
                onClick={requestBrowserLocation}
                className="px-2 py-0.5 bg-[#FFFFFF] border border-[#D6D3CD] text-[10px] rounded-xs"
                title="Use GPS"
              >
                GPS
              </button>
            )}
          </div>
        </div>

        {/* District Shortcuts and custom input */}
        <div className="w-full min-w-0 overflow-hidden">
          {!isEditing ? (
            <nav
              aria-label="District Corridors"
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar w-full min-w-0"
            >
              <span className="text-[#5C5E62] text-[10px] uppercase font-bold hidden md:inline">
                Corridors:
              </span>
              {PRESET_HUBS.map((hub) => (
                <button
                  type="button"
                  key={hub.id}
                  onClick={() => setCityManually(hub)}
                  className="px-2 py-0.5 bg-[#FFFFFF] border border-[#D6D3CD] hover:border-[#18191B] text-[10px] text-[#18191B] whitespace-nowrap flex-shrink-0 rounded-xs transition-colors"
                >
                  {hub.name.split(',')[0]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="hidden md:inline-block px-2 py-0.5 bg-[#18191B] text-[#FAF9F5] text-[10px] uppercase tracking-wider hover:bg-[#C26E2D] transition-colors whitespace-nowrap rounded-xs font-bold"
              >
                Custom City
              </button>
              {!isGpsActive && (
                <button
                  type="button"
                  onClick={requestBrowserLocation}
                  className="hidden md:inline-flex px-2 py-0.5 bg-[#FFFFFF] border border-[#D6D3CD] text-[#18191B] hover:border-[#C26E2D] text-[10px] items-center gap-1 whitespace-nowrap rounded-xs transition-colors font-semibold"
                >
                  <MapPin className="w-3 h-3 text-[#C26E2D]" />
                  Auto GPS
                </button>
              )}
            </nav>
          ) : (
            <form onSubmit={handleSubmit} className="flex items-center gap-1.5 w-full">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Enter city or 6-digit Pincode..."
                className="flex-1 px-2.5 py-1 text-xs border border-[#D6D3CD] bg-[#FFFFFF] text-[#18191B] placeholder:text-[#8C8F94] rounded-xs focus:outline-none focus:border-[#18191B]"
                autoFocus
              />
              <button
                type="submit"
                className="px-2.5 py-1 bg-[#18191B] text-[#FAF9F5] text-xs uppercase font-bold hover:bg-[#C26E2D] flex items-center gap-1 flex-shrink-0 rounded-xs transition-colors"
              >
                <Check className="w-3 h-3" />
                Apply
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-2 py-1 bg-[#FFFFFF] border border-[#D6D3CD] text-[#18191B] text-xs hover:bg-[#FAF9F5] flex-shrink-0 rounded-xs transition-colors"
              >
                Cancel
              </button>
            </form>
          )}
        </div>

      </div>
    </section>
  );
};

export default LocationFallback;
