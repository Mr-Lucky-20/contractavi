import React from 'react';
import { MapPin, Shield, Navigation, Compass, X } from 'lucide-react';
import { useGeo, PRESET_HUBS } from '../../context/GeoContext';

export const GeolocationModal = () => {
  const {
    isModalOpen,
    setIsModalOpen,
    requestBrowserLocation,
    setCityManually,
    geoError,
  } = useGeo();

  if (!isModalOpen) return null;

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="geo-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#18191B]/60"
    >
      <div className="relative w-full max-w-lg bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs shadow-lg p-4 sm:p-6 text-[#18191B] max-h-[90vh] overflow-y-auto">
        <header className="flex items-center justify-between pb-3 border-b border-[#D6D3CD] mb-4">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#C26E2D]" />
            <span className="font-mono text-xs uppercase tracking-wider font-bold text-[#5C5E62]">
              OPERATIONAL ZONE SELECTOR
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            className="text-[#5C5E62] hover:text-[#18191B] p-1 rounded-xs hover:bg-[#FAF9F5] transition-colors"
            aria-label="Dismiss modal"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="space-y-4 font-mono text-xs">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs flex-shrink-0">
              <MapPin className="w-5 h-5 text-[#C26E2D]" />
            </div>
            <div>
              <h2 id="geo-modal-title" className="font-headline font-bold text-base sm:text-lg text-[#18191B]">
                Set Your Site Location
              </h2>
              <p className="text-xs text-[#5C5E62] mt-1 leading-relaxed">
                Allow browser GPS telemetry or choose a Chhattisgarh industrial corridor to rank nearby steel mills, cement depots, and aggregate quarries by road distance.
              </p>
            </div>
          </div>

          <aside aria-label="Privacy assurance" className="p-3 bg-[#FAF9F5] border border-[#D6D3CD] rounded-xs flex items-start gap-2.5">
            <Shield className="w-4 h-4 text-[#C26E2D] flex-shrink-0 mt-0.5" />
            <div className="text-[11px] text-[#5C5E62] leading-snug">
              <span className="font-bold text-[#18191B] uppercase tracking-wider block mb-0.5">
                Privacy Guaranteed
              </span>
              Coordinates are calculated entirely in-memory using the Haversine formula ($d = 2R \arcsin(\dots)$) to measure depot distance. We never store or track personal telemetry.
            </div>
          </aside>

          {geoError && (
            <div className="p-2.5 bg-[#FFEBEE] border border-[#EF9A9A] text-[#BA2525] rounded-xs">
              {geoError}
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={requestBrowserLocation}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#18191B] text-[#FAF9F5] text-xs uppercase tracking-wider font-bold hover:bg-[#C26E2D] rounded-xs transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Use Browser GPS</span>
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-[#FFFFFF] border border-[#D6D3CD] text-xs uppercase tracking-wider font-semibold text-[#18191B] hover:bg-[#FAF9F5] rounded-xs transition-colors"
            >
              Cancel
            </button>
          </div>

          <nav aria-label="Preset districts" className="pt-3 border-t border-[#D6D3CD]">
            <div className="text-[10px] uppercase tracking-wider font-bold text-[#5C5E62] mb-2">
              Select Major Industrial Corridor:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_HUBS.map((hub) => (
                <button
                  type="button"
                  key={hub.id}
                  onClick={() => setCityManually(hub)}
                  className="px-2.5 py-1 text-xs border border-[#D6D3CD] hover:border-[#18191B] hover:bg-[#FAF9F5] transition-colors rounded-xs"
                >
                  {hub.name}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </section>
  );
};

export default GeolocationModal;
