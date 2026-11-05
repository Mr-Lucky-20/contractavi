import React from 'react';
import { MapPin, Store, Calculator, LogIn, LogOut, ChevronDown, Globe } from 'lucide-react';
import { useGeo } from '../context/GeoContext';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { LANGUAGES } from '../i18n';

export default function Navbar({ activeView, setActiveView, onOpenAuthModal, onOpenLocationModal }) {
  const { locationName, isGpsActive } = useGeo();
  const { owner, isAuthenticated, logout } = useAuth();
  const { lang, switchLang, t } = useLang();

  const tabs = [
    { id: 'marketplace', label: t('nav.market') },
    { id: 'estimator', label: t('nav.estimator') },
    { id: 'portal', label: t('nav.supplier') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16">

          {/* Logo */}
          <button onClick={() => setActiveView('marketplace')} className="flex items-center gap-2.5 shrink-0">
            <img src="/buildplus-logo.jpg" alt="BuildPlus" className="h-9 sm:h-10 w-auto rounded" />
            <div className="hidden sm:block">
              <div className="text-lg font-bold text-gray-900 leading-none">
                Build<span className="text-orange-600">Plus</span>
              </div>
              <div className="text-[11px] text-gray-500 leading-tight">{t('nav.tagline')}</div>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                className={`px-3.5 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeView === tab.id
                    ? 'bg-orange-50 text-orange-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">

            {/* Language switcher */}
            <div className="hidden sm:flex items-center border border-gray-200 rounded-md overflow-hidden text-xs">
              {LANGUAGES.map(l => (
                <button
                  key={l.code}
                  onClick={() => switchLang(l.code)}
                  className={`px-2.5 py-1.5 font-medium transition-colors ${
                    lang === l.code ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {l.nativeLabel}
                </button>
              ))}
            </div>

            {/* Location */}
            <button
              onClick={onOpenLocationModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-gray-200 hover:border-gray-300 text-sm transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              <span className="text-gray-700 font-medium max-w-[100px] truncate text-xs">
                {locationName.split(',')[0]}
              </span>
              {isGpsActive && <span className="w-1.5 h-1.5 rounded-full bg-green-500" />}
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>

            {/* Auth */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveView('portal')}
                  className="hidden sm:block text-right"
                >
                  <div className="text-[10px] text-gray-400">{t('nav.yardOwner')}</div>
                  <div className="text-xs font-semibold text-gray-800 truncate max-w-[100px]">
                    {owner?.storeName || 'My Depot'}
                  </div>
                </button>
                <button onClick={logout} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('nav.login')}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="md:hidden flex border-t border-gray-100">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id)}
            className={`flex-1 py-2.5 text-xs font-medium text-center transition-colors ${
              activeView === tab.id
                ? 'text-orange-700 border-b-2 border-orange-600 bg-orange-50/50'
                : 'text-gray-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
        {/* Mobile lang switcher */}
        <button
          onClick={() => switchLang(lang === 'en' ? 'hi' : 'en')}
          className="px-3 py-2.5 text-xs font-medium text-gray-500 border-l border-gray-100"
        >
          {lang === 'en' ? 'हिं' : 'EN'}
        </button>
      </div>
    </header>
  );
}
