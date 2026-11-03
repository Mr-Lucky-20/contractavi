import React from 'react';
import {
  MapPin,
  Building2,
  HardHat,
  Calculator,
  LogIn,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useGeo, PRESET_HUBS } from '../../context/GeoContext';
import { useAuth } from '../../context/AuthContext';

export const Header = ({ activeView, setActiveView, onOpenAuthModal, onOpenEstimator }) => {
  const { locationName, setIsModalOpen, isGpsActive, setCityManually } = useGeo();
  const { owner, isAuthenticated, logout } = useAuth();

  return (
    <header className="w-full max-w-full bg-[#FFFFFF] border-b border-[#D6D3CD] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3 min-w-0">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3 min-w-0">
          <figure className="w-8 h-8 sm:w-9 sm:h-9 bg-[#18191B] border border-[#18191B] p-0.5 flex-shrink-0 flex items-center justify-center overflow-hidden rounded-xs m-0">
            <img
              src="/logo.jpg"
              alt="STRUCT//CG"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </figure>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-headline font-extrabold text-base sm:text-lg tracking-tight text-[#18191B]">
                STRUCT<span className="text-[#C26E2D]">//</span>CG
              </span>
              <span className="font-mono text-[9px] uppercase font-bold px-1.5 py-0.5 bg-[#FAF9F5] border border-[#D6D3CD] text-[#5C5E62] rounded-xs">
                Civil Index
              </span>
            </div>
            <p className="text-[10px] font-mono text-[#5C5E62] tracking-tight hidden lg:block">
              Chhattisgarh Civil Materials & Direct Yard Procurement
            </p>
          </div>
        </div>

        {/* Central District Selector - Desktop */}
        <div className="hidden xl:flex items-center gap-1 font-mono text-xs text-[#5C5E62]">
          <span className="text-[10px] uppercase font-bold text-[#8C8F94] mr-1">Hub:</span>
          {PRESET_HUBS.slice(0, 4).map((hub) => (
            <button
              key={hub.id}
              type="button"
              onClick={() => setCityManually(hub)}
              className="px-2 py-0.5 bg-[#FAF9F5] hover:bg-[#EAE7E0] border border-[#D6D3CD] rounded-xs text-[11px] text-[#18191B] transition-colors"
            >
              {hub.name.split(',')[0].split(' ')[0]}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-1.5 py-0.5 text-[11px] text-[#C26E2D] hover:underline"
          >
            More...
          </button>
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2 flex-shrink-0 font-mono">
          
          {/* Location button */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FAF9F5] border border-[#D6D3CD] hover:border-[#18191B] text-[#18191B] rounded-xs text-xs transition-colors"
            title="Set site location"
          >
            <MapPin className="w-3.5 h-3.5 text-[#C26E2D] flex-shrink-0" />
            <span className="max-w-[100px] sm:max-w-[140px] truncate font-semibold text-[11px]">
              {locationName.split(',')[0]}
            </span>
            {isGpsActive && (
              <span className="text-[9px] bg-[#1E7B45]/10 text-[#1E7B45] font-bold px-1 rounded-xs">
                GPS
              </span>
            )}
            <ChevronDown className="w-3 h-3 text-[#5C5E62]" />
          </button>

          {/* Quick BOQ Estimator Launcher */}
          {onOpenEstimator && (
            <button
              type="button"
              onClick={onOpenEstimator}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FAF9F5] border border-[#D6D3CD] hover:border-[#C26E2D] text-[#18191B] rounded-xs text-xs font-semibold transition-colors"
              title="Civil Construction BOQ Calculator (IS 456)"
            >
              <Calculator className="w-3.5 h-3.5 text-[#C26E2D]" />
              <span className="hidden md:inline">BOQ Estimator</span>
              <span className="text-[10px] text-[#C26E2D] font-bold">IS 456</span>
            </button>
          )}

          {/* View Toggle: Buyer vs Supplier */}
          <nav
            aria-label="Portal Selection"
            className="flex items-center border border-[#D6D3CD] bg-[#FAF9F5] p-0.5 rounded-xs text-xs"
          >
            <button
              type="button"
              onClick={() => setActiveView('marketplace')}
              className={`px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1 rounded-xs transition-colors ${
                activeView === 'marketplace'
                  ? 'bg-[#18191B] text-[#FAF9F5] font-bold shadow-xs'
                  : 'text-[#5C5E62] hover:text-[#18191B]'
              }`}
            >
              <HardHat className="w-3 h-3" />
              <span className="hidden sm:inline">Contractor</span>
              <span className="sm:hidden">Buyer</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('portal')}
              className={`px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1 rounded-xs transition-colors ${
                activeView === 'portal'
                  ? 'bg-[#18191B] text-[#FAF9F5] font-bold shadow-xs'
                  : 'text-[#5C5E62] hover:text-[#18191B]'
              }`}
            >
              <Building2 className="w-3 h-3" />
              <span className="hidden sm:inline">Supplier Yard</span>
              <span className="sm:hidden">Yard</span>
            </button>
          </nav>

          {/* Auth Button */}
          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 pl-1.5 border-l border-[#D6D3CD]">
              <div className="hidden lg:block text-right">
                <span className="text-[9px] text-[#5C5E62] uppercase block">Supplier</span>
                <span className="text-xs font-bold text-[#18191B] truncate max-w-[110px] block">
                  {owner?.storeName || 'My Depot'}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="p-1.5 border border-[#D6D3CD] hover:border-[#BA2525] text-[#18191B] hover:text-[#BA2525] bg-[#FFFFFF] rounded-xs transition-colors"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="px-2.5 py-1.5 bg-[#C26E2D] hover:bg-[#A3581E] text-white text-xs font-bold uppercase tracking-wider rounded-xs inline-flex items-center gap-1 transition-colors"
            >
              <LogIn className="w-3 h-3" />
              <span>Login</span>
            </button>
          )}

        </div>
      </div>
    </header>
  );
};

export default Header;
