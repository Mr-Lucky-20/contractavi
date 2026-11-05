import React from 'react';
import {
  MapPin,
  Building2,
  HardHat,
  Calculator,
  LogIn,
  LogOut,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { useGeo } from '../context/GeoContext';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({ activeView, setActiveView, onOpenAuthModal, onOpenLocationModal }) => {
  const { locationName, isGpsActive } = useGeo();
  const { owner, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Micro-Bar with Live Market Status */}
      <div className="bg-slate-900 text-slate-300 text-[11px] py-1 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-emerald-400 font-semibold uppercase tracking-wider">
              Live Mandi Trading
            </span>
            <span className="text-slate-500 hidden md:inline">•</span>
            <span className="hidden md:inline text-slate-300 font-mono">
              Bhilai • Raipur • Bilaspur • Korba • Raigarh
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span className="hidden sm:inline font-mono">IS 456 & CPWD Certified Rates</span>
            <span className="text-orange-400 font-semibold font-mono">Weighbridge Slip Verified</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveView('marketplace')}
              className="flex items-center gap-3 text-left group"
            >
              <img
                src="/buildplus-logo.jpg"
                alt="BUILDPLUS Logo"
                className="h-11 sm:h-13 w-auto object-contain rounded-md border border-slate-200 shadow-xs group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 leading-none">
                  <span className="font-headline font-black text-xl sm:text-2xl tracking-tight text-slate-900">
                    BUILD<span className="text-orange-600">PLUS</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200">
                    CG B2B
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium hidden sm:block mt-0.5 tracking-tight">
                  Your Local Construction Marketplace
                </p>
              </div>
            </button>
          </div>

          {/* Central Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveView('marketplace')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                activeView === 'marketplace'
                  ? 'bg-white text-slate-900 shadow-sm font-extrabold border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <HardHat className="w-4 h-4 text-orange-600" />
              <span>Depot Directory</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('estimator')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                activeView === 'estimator'
                  ? 'bg-white text-slate-900 shadow-sm font-extrabold border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Calculator className="w-4 h-4 text-orange-600" />
              <span>IS 456 BOQ Estimator</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('portal')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                activeView === 'portal'
                  ? 'bg-white text-slate-900 shadow-sm font-extrabold border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-4 h-4 text-orange-600" />
              <span>Supplier Desk</span>
            </button>
          </nav>

          {/* Right Toolbar: Delivery Location & Auth */}
          <div className="flex items-center gap-2.5">
            
            {/* Delivery Location Selector Pill */}
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-slate-700 text-xs font-semibold transition-all shadow-xs"
              title="Change Delivery Location"
            >
              <MapPin className="w-4 h-4 text-orange-600 flex-shrink-0" />
              <div className="text-left">
                <span className="text-[10px] text-slate-400 font-mono block leading-none">Deliver to</span>
                <span className="max-w-[110px] sm:max-w-[140px] truncate text-xs font-bold text-slate-800 block">
                  {locationName.split(',')[0]}
                </span>
              </div>
              {isGpsActive && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-0.5" title="GPS Location Active" />
              )}
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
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
                  <span className="text-xs font-bold text-slate-800 group-hover:text-orange-600 transition-colors truncate max-w-[120px] block">
                    {owner?.storeName || 'My Depot'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-xs transition-colors"
              >
                <LogIn className="w-4 h-4 text-white" />
                <span className="hidden sm:inline">Supplier Desk</span>
                <span className="sm:hidden">Login</span>
              </button>
            )}

          </div>

        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-200 bg-white px-2 py-2 text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveView('marketplace')}
          className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg ${
            activeView === 'marketplace'
              ? 'bg-orange-50 text-orange-700 font-extrabold border border-orange-200'
              : 'text-slate-600'
          }`}
        >
          <HardHat className="w-4 h-4 text-orange-600" />
          <span>Market</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('estimator')}
          className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg ${
            activeView === 'estimator'
              ? 'bg-orange-50 text-orange-700 font-extrabold border border-orange-200'
              : 'text-slate-600'
          }`}
        >
          <Calculator className="w-4 h-4 text-orange-600" />
          <span>BOQ Calculator</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('portal')}
          className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg ${
            activeView === 'portal'
              ? 'bg-orange-50 text-orange-700 font-extrabold border border-orange-200'
              : 'text-slate-600'
          }`}
        >
          <Building2 className="w-4 h-4 text-orange-600" />
          <span>Supplier Hub</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
