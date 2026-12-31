import React, { useState, useEffect } from 'react';
import {
  MapPin,
  LogIn,
  LogOut,
  ChevronDown,
  HardHat,
  Building,
  User,
  ShoppingCart,
  ShieldCheck,
  QrCode,
} from 'lucide-react';
import { useGeo } from '../context/GeoContext';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import BuildPlusLogo from './BuildPlusLogo';
import { useCart } from '../context/CartContext';
import { LANGUAGES } from '../i18n';

export default function Navbar({
  activeView,
  setActiveView,
  onOpenUserLogin,
  onOpenSupplierLogin,
  onOpenLocationModal,
  onOpenAdmin,
  onOpenWebsiteQr,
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
  const { cartCount, setIsCartOpen } = useCart();

  const [isLoginDropdownOpen, setIsLoginDropdownOpen] = useState(false);
  const [fontScale, setFontScale] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('buildplus_font_scale'));
      if ([13, 16, 19].includes(saved)) return saved;
    } catch {}
    return 16;
  });

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}px`;
    try {
      localStorage.setItem('buildplus_font_scale', String(fontScale));
    } catch {}
  }, [fontScale]);

  const decreaseText = () => setFontScale((prev) => (prev === 19 ? 16 : 13));
  const resetText = () => setFontScale(16);
  const increaseText = () => setFontScale((prev) => (prev === 13 ? 16 : 19));

  const tabs = [
    { id: 'landing', label: t('nav.home') },
    { id: 'marketplace', label: t('nav.market') },
    { id: 'estimator', label: t('nav.estimator') },
    ...(isSupplierAuthenticated ? [{ id: 'portal', label: t('nav.supplier') }] : []),
    ...((isSupplierAuthenticated || isUserAuthenticated)
      ? [{ id: 'profile', label: lang === 'hi' ? 'प्रोफाइल' : 'Profile' }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-2 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-1.5 sm:gap-2">

          {/* Left: Brand Wordmark + Logo (compact on mobile so right buttons never clip) */}
          <button
            onClick={() => setActiveView('landing')}
            className="flex items-center shrink-0 text-left min-w-0"
          >
            <span className="sm:hidden">
              <BuildPlusLogo size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <BuildPlusLogo size="md" />
            </span>
          </button>

          {/* Center: Clean Editorial Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                className={`text-xs font-bold uppercase tracking-wider py-2 border-b-2 transition-colors ${
                  activeView === tab.id
                    ? 'text-orange-600 border-orange-600'
                    : 'text-slate-600 border-transparent hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right side controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">

            {/* Language switcher (Desktop/Tablet) */}
            <div className="hidden sm:flex items-center border border-slate-300 text-[11px]">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => switchLang(l.code)}
                  className={`px-2 py-1.5 font-bold transition-colors ${
                    lang === l.code
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {l.nativeLabel}
                </button>
              ))}
            </div>

            {/* Text Size Accessibility Control (Desktop/Tablet) */}
            <div
              className="hidden md:flex items-center border border-slate-300 bg-white text-[11px] font-bold"
              title={lang === 'hi' ? 'टेक्स्ट का आकार बदलें' : 'Adjust Text Size'}
            >
              <button
                type="button"
                onClick={decreaseText}
                className={`px-1.5 py-1.5 transition-colors ${
                  fontScale === 13 ? 'bg-orange-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
                aria-label="Decrease text size"
              >
                A-
              </button>
              <button
                type="button"
                onClick={resetText}
                className={`px-1.5 py-1.5 border-x border-slate-200 transition-colors ${
                  fontScale === 16 ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
                aria-label="Default text size"
              >
                A
              </button>
              <button
                type="button"
                onClick={increaseText}
                className={`px-1.5 py-1.5 transition-colors ${
                  fontScale === 19 ? 'bg-orange-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
                aria-label="Increase text size"
              >
                A+
              </button>
            </div>

            {/* Location Selector (Place Name Only) */}
            <button
              onClick={onOpenLocationModal}
              title={isGpsActive ? (lang === 'hi' ? 'वर्तमान स्थान' : 'Current Location') : locationName}
              className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 border border-slate-300 hover:border-slate-500 text-[11px] sm:text-xs transition-colors bg-white"
            >
              <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span className="text-slate-900 font-semibold max-w-[54px] sm:max-w-[150px] truncate">
                {locationName.split('(')[0].split(',')[0].trim()}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400 shrink-0 hidden sm:inline" />
            </button>

            {/* Complete Website QR Share Button (hidden on < sm; placed in mobile tab bar) */}
            {onOpenWebsiteQr && (
              <button
                type="button"
                onClick={onOpenWebsiteQr}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 hover:border-orange-600 bg-white text-slate-900 text-xs font-bold transition-colors"
                title={lang === 'hi' ? 'वेबसाइट QR और लिंक शेयर करें' : 'Share Website QR & Link'}
              >
                <QrCode className="w-4 h-4 text-orange-600" />
                <span className="hidden xl:inline">QR</span>
              </button>
            )}

            {/* Cart Button (shown for Buyers / Guests, hidden when Supplier is logged in) */}
            {!isSupplierAuthenticated && (
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 border border-slate-300 hover:border-orange-600 bg-white text-slate-900 text-xs font-bold transition-colors"
                title={lang === 'hi' ? 'सामग्री कार्ट' : 'Material Cart'}
              >
                <ShoppingCart className="w-4 h-4 text-orange-600" />
                <span className="hidden sm:inline">{lang === 'hi' ? 'कार्ट' : 'Cart'}</span>
                {cartCount > 0 && (
                  <span className="px-1.5 py-0.2 bg-orange-600 text-white text-[10px] font-extrabold leading-tight">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* User or Supplier Auth Session */}
            {isSupplierAuthenticated ? (
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <button
                  onClick={() => setActiveView('profile')}
                  className="hidden sm:flex items-center gap-2 text-right px-2 py-1 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors"
                  title="View Supplier Profile"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 leading-tight max-w-[120px] truncate">
                      {owner?.storeName}
                    </div>
                    <div className="text-[10px] text-orange-600 font-bold uppercase tracking-wider">
                      {t('nav.yardOwner')}
                    </div>
                  </div>
                  <User className="w-4 h-4 text-slate-600" />
                </button>
                <button
                  onClick={() => {
                    logoutSupplier();
                    if (activeView === 'portal' || activeView === 'profile') setActiveView('landing');
                  }}
                  title="Logout Supplier"
                  className="p-1.5 border border-slate-300 text-slate-600 hover:text-rose-600 hover:border-rose-300 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : isUserAuthenticated ? (
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <button
                  onClick={() => setActiveView('profile')}
                  className="hidden sm:flex items-center gap-2 text-right px-2 py-1 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors"
                  title="View Profile"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 leading-tight max-w-[120px] truncate">
                      {buyerUser?.fullName || buyerUser?.name}
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase">
                      {buyerUser?.role || t('nav.contractor')}
                    </div>
                  </div>
                  <User className="w-4 h-4 text-slate-600" />
                </button>
                <button
                  onClick={() => {
                    logoutUser();
                    if (activeView === 'profile') setActiveView('landing');
                  }}
                  title="Logout Buyer"
                  className="p-1.5 border border-slate-300 text-slate-600 hover:text-rose-600 hover:border-rose-300 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <div className="relative">
                  <button
                    onClick={() => setIsLoginDropdownOpen(!isLoginDropdownOpen)}
                    className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-4 py-1.5 sm:py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-[10px] sm:text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
                  >
                    <LogIn className="w-3.5 h-3.5 shrink-0" />
                    <span>{t('nav.login')}</span>
                    <ChevronDown className="w-3 h-3 hidden sm:inline shrink-0" />
                  </button>

                  {isLoginDropdownOpen && (
                    <div className="absolute right-0 mt-1.5 w-60 bg-white border border-slate-200 shadow-xl p-1.5 space-y-1 z-50 text-xs">
                      <button
                        onClick={() => {
                          setIsLoginDropdownOpen(false);
                          onOpenUserLogin();
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-[#FDF3EF] text-slate-900 font-semibold flex items-center gap-2"
                      >
                        <HardHat className="w-3.5 h-3.5 text-orange-600" />
                        <span>{t('nav.userLogin')}</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsLoginDropdownOpen(false);
                          onOpenSupplierLogin();
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-[#FDF3EF] text-slate-900 font-semibold flex items-center gap-2 border-t border-slate-100"
                      >
                        <Building className="w-3.5 h-3.5 text-orange-600" />
                        <span>{lang === 'hi' ? 'शॉपकीपर डैशबोर्ड लॉगिन' : 'Shopkeeper Dashboard'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Row (zero overlap with shrink-0) */}
      <div className="lg:hidden flex items-stretch border-t border-slate-200 bg-white overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id)}
            className={`shrink-0 flex-1 py-2.5 px-3.5 text-[11px] font-bold uppercase tracking-wider text-center transition-colors whitespace-nowrap ${
              activeView === tab.id
                ? 'text-orange-600 border-b-2 border-orange-600 bg-[#FDF3EF]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Mobile Compact Utility Bar: Text Size (A- A A+) | QR | Language */}
      <div className="sm:hidden flex items-center justify-between px-3 py-1.5 bg-[#FAF9F7] border-t border-slate-200 text-[11px] font-bold">
        <div className="flex items-center border border-slate-300 bg-white rounded-sm overflow-hidden">
          <button
            type="button"
            onClick={decreaseText}
            className={`px-2.5 py-1 ${fontScale === 13 ? 'bg-orange-600 text-white' : 'text-slate-700'}`}
            aria-label="Decrease text size"
          >
            A-
          </button>
          <button
            type="button"
            onClick={resetText}
            className={`px-2.5 py-1 border-x border-slate-200 ${fontScale === 16 ? 'bg-slate-900 text-white' : 'text-slate-700'}`}
            aria-label="Default text size"
          >
            A
          </button>
          <button
            type="button"
            onClick={increaseText}
            className={`px-2.5 py-1 ${fontScale === 19 ? 'bg-orange-600 text-white' : 'text-slate-700'}`}
            aria-label="Increase text size"
          >
            A+
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onOpenWebsiteQr && (
            <button
              type="button"
              onClick={onOpenWebsiteQr}
              className="px-2.5 py-1 border border-slate-300 bg-white text-slate-800 rounded-sm inline-flex items-center gap-1"
              title="Share Website QR"
            >
              <QrCode className="w-3.5 h-3.5 text-orange-600" />
              <span>QR</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => switchLang(lang === 'en' ? 'hi' : 'en')}
            className="px-3 py-1 border border-orange-300 bg-[#FDF3EF] text-orange-700 rounded-sm font-bold"
          >
            {lang === 'en' ? 'हिन्दी' : 'English'}
          </button>
        </div>
      </div>
    </header>
  );
}
