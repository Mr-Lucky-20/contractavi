import React, { useState } from 'react';
import {
  MapPin,
  Store,
  Calculator,
  LogIn,
  LogOut,
  ChevronDown,
  Globe,
  HardHat,
  Building,
  User,
} from 'lucide-react';
import { useGeo } from '../context/GeoContext';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { LANGUAGES } from '../i18n';

export default function Navbar({
  activeView,
  setActiveView,
  onOpenUserLogin,
  onOpenSupplierLogin,
  onOpenLocationModal,
}) {
  const { locationName, isGpsActive } = useGeo();
  const {
    owner,
    buyerUser,
    isSupplierAuthenticated,
    isUserAuthenticated,
    logoutSupplier,
    logoutUser,
  } = useAuth();
  const { lang, switchLang, t } = useLang();

  const [isLoginDropdownOpen, setIsLoginDropdownOpen] = useState(false);

  const tabs = [
    { id: 'landing', label: t('nav.home') },
    { id: 'marketplace', label: t('nav.market') },
    { id: 'estimator', label: t('nav.estimator') },
    { id: 'portal', label: t('nav.supplier') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16">

          {/* Logo */}
          <button
            onClick={() => setActiveView('landing')}
            className="flex items-center gap-2.5 shrink-0 text-left"
          >
            <img
              src="/buildplus-logo.jpg"
              alt="BuildPlus"
              className="h-9 sm:h-10 w-auto rounded object-contain"
            />
            <div className="hidden sm:block">
              <div className="text-lg font-bold text-gray-900 leading-none">
                Build<span className="text-orange-600">Plus</span>
              </div>
              <div className="text-[11px] text-gray-500 leading-tight">
                {t('nav.tagline')}
              </div>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  activeView === tab.id
                    ? 'bg-orange-50 text-orange-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right side controls */}
          <div className="flex items-center gap-2">

            {/* Language switcher */}
            <div className="hidden sm:flex items-center border border-gray-200 rounded-xl overflow-hidden text-xs">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => switchLang(l.code)}
                  className={`px-2.5 py-1.5 font-semibold transition-colors ${
                    lang === l.code
                      ? 'bg-orange-600 text-white'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {l.nativeLabel}
                </button>
              ))}
            </div>

            {/* Location Selector */}
            <button
              onClick={onOpenLocationModal}
              title={isGpsActive ? (lang === 'hi' ? 'वर्तमान स्थान' : 'Current Location') : locationName}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-gray-200 hover:border-gray-300 text-sm transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              <span className="text-gray-700 font-medium max-w-[100px] truncate text-xs">
                {locationName.split(',')[0]}
              </span>
              {isGpsActive && (
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              )}
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>

            {/* User or Supplier Auth Session */}
            {isSupplierAuthenticated ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveView('portal')}
                  className="hidden sm:block text-right"
                >
                  <div className="text-[10px] text-orange-600 font-bold uppercase">{t('nav.yardOwner')}</div>
                  <div className="text-xs font-semibold text-gray-800 truncate max-w-[110px]">
                    {owner?.storeName || 'My Depot'}
                  </div>
                </button>
                <button
                  onClick={logoutSupplier}
                  title="Supplier Logout"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : isUserAuthenticated ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:block text-right">
                  <div className="text-[10px] text-emerald-600 font-bold uppercase">{buyerUser?.role || 'Contractor'}</div>
                  <div className="text-xs font-semibold text-gray-800 truncate max-w-[110px]">
                    {buyerUser?.fullName}
                  </div>
                </div>
                <button
                  onClick={logoutUser}
                  title="Buyer Logout"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              /* Separate Logins Dropdown / Buttons */
              <div className="relative">
                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    onClick={onOpenUserLogin}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors shadow-xs"
                  >
                    <HardHat className="w-3.5 h-3.5" />
                    <span>{t('nav.userLogin')}</span>
                  </button>

                  <button
                    onClick={onOpenSupplierLogin}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold transition-colors"
                  >
                    <Building className="w-3.5 h-3.5 text-gray-500" />
                    <span>{t('nav.supplierLogin')}</span>
                  </button>
                </div>

                {/* Mobile Single Button with Dropdown */}
                <div className="sm:hidden">
                  <button
                    onClick={() => setIsLoginDropdownOpen(!isLoginDropdownOpen)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-600 text-white text-xs font-semibold"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{t('nav.login')}</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>

                  {isLoginDropdownOpen && (
                    <div className="absolute right-0 mt-1 w-44 bg-white border border-gray-200 rounded-xl shadow-xl p-1.5 text-xs z-50 space-y-1">
                      <button
                        onClick={() => {
                          setIsLoginDropdownOpen(false);
                          onOpenUserLogin();
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-orange-50 text-gray-800 font-semibold flex items-center gap-2"
                      >
                        <HardHat className="w-3.5 h-3.5 text-orange-600" />
                        <span>{t('nav.userLogin')}</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsLoginDropdownOpen(false);
                          onOpenSupplierLogin();
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-orange-50 text-gray-800 font-semibold flex items-center gap-2 border-t border-gray-100"
                      >
                        <Building className="w-3.5 h-3.5 text-gray-600" />
                        <span>{t('nav.supplierLogin')}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="md:hidden flex border-t border-gray-100 bg-white">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id)}
            className={`flex-1 py-2.5 text-xs font-medium text-center transition-colors ${
              activeView === tab.id
                ? 'text-orange-700 border-b-2 border-orange-600 bg-orange-50/50 font-bold'
                : 'text-gray-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
        {/* Mobile lang switcher */}
        <button
          onClick={() => switchLang(lang === 'en' ? 'hi' : 'en')}
          className="px-3 py-2.5 text-xs font-bold text-orange-600 border-l border-gray-100"
        >
          {lang === 'en' ? 'हिन्दी' : 'EN'}
        </button>
      </div>
    </header>
  );
}
