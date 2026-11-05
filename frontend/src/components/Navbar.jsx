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
import { useGeo } from '../context/GeoContext';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({ activeView, setActiveView, onOpenAuthModal, onOpenLocationModal }) => {
  const { locationName, isGpsActive } = useGeo();
  const { owner, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveView('marketplace')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 rounded-lg bg-slate-900 text-amber-500 flex items-center justify-center font-headline font-black text-lg tracking-wider shadow-sm group-hover:bg-slate-800 transition-colors">
                N
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-headline font-extrabold text-lg tracking-tight text-slate-900">
                    NIRMAN<span className="text-amber-600">.CG</span>
                  </span>
                  <span className="text-[10px] font-mono font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    B2B
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                  Chhattisgarh Civil Materials & Depot Exchange
                </p>
              </div>
            </button>
          </div>

          {/* Central Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveView('marketplace')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${
                activeView === 'marketplace'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <HardHat className="w-3.5 h-3.5 text-amber-600" />
              <span>Depot Directory</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('estimator')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${
                activeView === 'estimator'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-amber-600" />
              <span>IS 456 Estimator</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('portal')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${
                activeView === 'portal'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-amber-600" />
              <span>Supplier Desk</span>
            </button>
          </nav>

          {/* Right Toolbar: Location & Auth */}
          <div className="flex items-center gap-2">
            
            {/* Location Selector Pill */}
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium transition-colors"
              title="Change Delivery Location"
            >
              <MapPin className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
              <span className="max-w-[110px] sm:max-w-[150px] truncate text-[11px] sm:text-xs font-semibold">
                {locationName.split(',')[0]}
              </span>
              {isGpsActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              )}
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {/* Supplier Auth Status */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <button
                  type="button"
                  onClick={() => setActiveView('portal')}
                  className="hidden sm:block text-right group"
                >
                  <span className="text-[10px] text-slate-400 block font-mono uppercase">
                    Yard Owner
                  </span>
                  <span className="text-xs font-bold text-slate-800 group-hover:text-amber-600 transition-colors truncate max-w-[120px] block">
                    {owner?.storeName || 'My Depot'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-400" />
                <span>Supplier Sign In</span>
              </button>
            )}

          </div>

        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-100 bg-slate-50 px-2 py-1.5 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveView('marketplace')}
          className={`flex items-center gap-1 py-1 px-2.5 rounded-md ${
            activeView === 'marketplace' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
          }`}
        >
          <HardHat className="w-3.5 h-3.5 text-amber-600" />
          <span>Market</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('estimator')}
          className={`flex items-center gap-1 py-1 px-2.5 rounded-md ${
            activeView === 'estimator' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
          }`}
        >
          <Calculator className="w-3.5 h-3.5 text-amber-600" />
          <span>BOQ Estimator</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('portal')}
          className={`flex items-center gap-1 py-1 px-2.5 rounded-md ${
            activeView === 'portal' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 text-amber-600" />
          <span>Supplier Hub</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
