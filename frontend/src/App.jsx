import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import LandingPageView from './components/LandingPageView';
import MarketplaceView from './components/MarketplaceView';
import CivilEstimatorView from './components/CivilEstimatorView';
import SupplierDeskView from './components/SupplierDeskView';
import OrderRequestsView from './components/OrderRequestsView';
import ProfileView from './components/ProfileView';
import AdminSecretView from './components/AdminSecretView';
import CartDrawer from './components/CartDrawer';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import HindiVoiceGuide from './components/HindiVoiceGuide';
import QrShareModal from './components/QrShareModal';
import ShopMenuPage from './components/ShopMenuPage';
import RfqModal from './components/RfqModal';
import CompareModal from './components/CompareModal';
import LocationModal from './components/LocationModal';
import UserAuthModal from './components/UserAuthModal';
import SupplierAuthModal from './components/SupplierAuthModal';
import { useGeo } from './context/GeoContext';
import { useAuth, AuthProvider } from './context/AuthContext';
import { GeoProvider } from './context/GeoContext';
import { LangProvider, useLang } from './context/LangContext';
import { CartProvider, useCart } from './context/CartContext';
import BuildPlusLogo from './components/BuildPlusLogo';
import api from './services/api';

export function AppContent() {
  const { coordinates } = useGeo();
  const { t, lang } = useLang();
  const { isSupplierAuthenticated, owner } = useAuth();
  const { setIsCartOpen } = useCart();

  // Navigation: 'landing' | 'marketplace' | 'estimator' | 'orders' | 'profile' | 'portal' | 'shop' | 'admin'
  const [activeView, setActiveViewState] = useState('landing');
  const [selectedShop, setSelectedShop] = useState(null);

  const VIEW_PATHS = {
    landing: '/',
    marketplace: '/marketplace',
    estimator: '/estimator',
    orders: '/orders',
    profile: '/profile',
    portal: '/supplier',
    shop: '/shop',
  };

  // Wrapper that pushes a real browser history entry so Back/Forward stays inside BUILDPLUS
  const setActiveView = useCallback((nextView, options = {}) => {
    setActiveViewState(nextView);
    if (typeof window === 'undefined') return;
    if (nextView !== 'admin') {
      const targetPath = VIEW_PATHS[nextView] || '/';
      if (window.location.pathname !== targetPath) {
        if (options.replace) {
          window.history.replaceState({ view: nextView }, '', targetPath);
        } else {
          window.history.pushState({ view: nextView }, '', targetPath);
        }
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Separate Modal States for Buyer and Supplier
  const [isUserAuthModalOpen, setIsUserAuthModalOpen] = useState(false);
  const [isSupplierAuthModalOpen, setIsSupplierAuthModalOpen] = useState(false);

  // Other Modals
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [rfqVendor, setRfqVendor] = useState(null);
  const [rfqInitialData, setRfqInitialData] = useState(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [qrModal, setQrModal] = useState(null);

  // Marketplace Vendors State
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Sorting
  const [selectedMaterial, setSelectedMaterial] = useState('All');
  const [selectedSort, setSelectedSort] = useState('distance_asc');
  const [selectedRadius, setSelectedRadius] = useState(35);
  const [searchQuery, setSearchQuery] = useState('');

  // Browser History (Back/Forward) & Secret Admin URL Routing
  useEffect(() => {
    const SECRET_DEV_TOKEN = '9f4e2a7c8b1d03e6f5a94c2e8d7b1a60f3c4e982b71d55a0';

    const resolveViewFromLocation = (stateView) => {
      const search = window.location.search || '';
      const path = window.location.pathname || '';

      if (
        path.includes(`/dev-portal-${SECRET_DEV_TOKEN}`) ||
        search.includes(`dev_access=bp_enc_${SECRET_DEV_TOKEN}`)
      ) {
        return 'admin';
      }
      if (path.includes('/supplier/analytics') || path === '/supplier') {
        return 'portal';
      }
      if (path === '/marketplace' || new URLSearchParams(search).get('depot')) {
        return 'marketplace';
      }
      if (path === '/estimator') return 'estimator';
      if (path === '/orders') return 'orders';
      if (path === '/profile') return 'profile';
      if (stateView && ['landing', 'marketplace', 'estimator', 'orders', 'profile', 'portal', 'admin'].includes(stateView)) {
        return stateView;
      }
      return 'landing';
    };

    const handleUrlRoute = (event) => {
      const search = window.location.search || '';
      const refCode = new URLSearchParams(search).get('ref');
      if (refCode) {
        try {
          localStorage.setItem('buildplus_referred_by', refCode);
        } catch {}
      }

      const nextView = resolveViewFromLocation(event?.state?.view);
      setActiveViewState(nextView);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    // Ensure initial history entry has state so pressing Back from a sub-page returns to Home
    const initialView = resolveViewFromLocation(window.history.state?.view);
    if (!window.history.state?.view && initialView !== 'admin') {
      window.history.replaceState({ view: initialView }, '', window.location.pathname + window.location.search + window.location.hash);
    }
    setActiveViewState(initialView);

    window.addEventListener('popstate', handleUrlRoute);
    window.addEventListener('hashchange', handleUrlRoute);
    return () => {
      window.removeEventListener('popstate', handleUrlRoute);
      window.removeEventListener('hashchange', handleUrlRoute);
    };
  }, []);

  // Fetch nearest vendors from backend
  const fetchVendors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        lat: coordinates.lat,
        lng: coordinates.lng,
        radius: selectedRadius,
        sort: selectedSort,
      };

      if (selectedMaterial && selectedMaterial !== 'All') {
        params.material = selectedMaterial;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const res = await api.get('/vendors/nearest', { params });
      if (res.data.success) {
        setVendors(res.data.vendors);
      }
    } catch (err) {
      console.error('Error fetching vendors:', err);
      setError(
        err.response?.data?.message ||
          'Failed to connect to backend. Please ensure the API server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, [coordinates.lat, coordinates.lng, selectedRadius, selectedSort, selectedMaterial, searchQuery]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  // Handler to dispatch RFQ directly from Estimator view
  const handleRfqFromEstimator = (boqData) => {
    setRfqInitialData(boqData);
    if (vendors.length > 0) {
      setRfqVendor(vendors[0]);
    } else {
      setActiveView('marketplace');
      setSelectedMaterial(boqData.materialType);
    }
  };

  const openWebsiteQr = (customUrl = null, customBadge = null) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://buildplus.onrender.com';
    setQrModal({
      title: 'BUILDPLUS',
      subtitle: 'Your Local Construction Materials Marketplace',
      url: customUrl || origin,
      badgeText: customBadge || 'COMPLETE WEBSITE QR',
    });
  };

  const openShopQr = (vendorObj) => {
    if (!vendorObj) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://buildplus.onrender.com';
    const vId = vendorObj._id || vendorObj.id;
    setQrModal({
      title: vendorObj.storeName,
      subtitle: `${vendorObj.city || 'Chhattisgarh'}${vendorObj.pincode ? ` (${vendorObj.pincode})` : ''}`,
      url: `${origin}/?depot=${vId}`,
      badgeText: 'VERIFIED SHOP QR',
    });
  };

  // If in Secret Admin View, render the Admin Console directly
  if (activeView === 'admin') {
    return (
      <AdminSecretView
        vendors={vendors}
        onRefreshVendors={fetchVendors}
        onExitAdmin={() => {
          window.location.hash = '';
          setActiveView('landing');
        }}
      />
    );
  }

  // Standalone Profile Page (separate from main site header/footer)
  if (activeView === 'profile') {
    return (
      <>
        <ProfileView
          onNavigateOrders={() => setActiveView('orders')}
          onNavigateSupplierDesk={() => setActiveView('portal')}
          onNavigateMarketplace={() => setActiveView('marketplace')}
          onOpenUserLogin={() => setIsUserAuthModalOpen(true)}
          onOpenSupplierLogin={() => setIsSupplierAuthModalOpen(true)}
          onOpenShopQr={isSupplierAuthenticated && owner ? () => openShopQr(owner) : null}
          onOpenWebsiteQr={(url, badge) => openWebsiteQr(url, badge)}
          onLogoutDone={() => setActiveView('landing')}
        />
        <QrShareModal
          isOpen={!!qrModal}
          onClose={() => setQrModal(null)}
          title={qrModal?.title}
          subtitle={qrModal?.subtitle}
          url={qrModal?.url}
          badgeText={qrModal?.badgeText}
        />
      </>
    );
  }

  // Standalone Supplier Portal Page (opened on Supplier Login, separate from main site)
  if (activeView === 'portal' && isSupplierAuthenticated) {
    return (
      <>
        <SupplierDeskView
          onOpenAuthModal={() => setIsSupplierAuthModalOpen(true)}
          onSwitchToMarketplace={() => setActiveView('marketplace')}
          onOpenProfile={() => setActiveView('profile')}
          onOpenShopQr={owner ? () => openShopQr(owner) : null}
          onLogoutDone={() => setActiveView('landing')}
        />
        <QrShareModal
          isOpen={!!qrModal}
          onClose={() => setQrModal(null)}
          title={qrModal?.title}
          subtitle={qrModal?.subtitle}
          url={qrModal?.url}
          badgeText={qrModal?.badgeText}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col w-full max-w-full overflow-x-hidden font-body antialiased">
      
      {/* 1. Top Navigation with Separate User/Supplier Logins */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenUserLogin={() => setIsUserAuthModalOpen(true)}
        onOpenSupplierLogin={() => setIsSupplierAuthModalOpen(true)}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
        onOpenAdmin={() => setActiveView('admin')}
        onOpenWebsiteQr={() => openWebsiteQr()}
      />

      {/* 2. Main Page Views */}
      <main className="flex-1">
        
        {/* Landing Page View */}
        {activeView === 'landing' && (
          <LandingPageView
            onNavigateMarketplace={() => setActiveView('marketplace')}
            onNavigateEstimator={() => setActiveView('estimator')}
            onNavigateOrders={() => setActiveView('orders')}
            onNavigateSupplier={() => setActiveView('portal')}
            onSelectCategory={(cat) => setSelectedMaterial(cat)}
            onOpenUserLogin={() => setIsUserAuthModalOpen(true)}
            onOpenSupplierLogin={() => setIsSupplierAuthModalOpen(true)}
          />
        )}

        {/* Marketplace View */}
        {activeView === 'marketplace' && (
          <MarketplaceView
            vendors={vendors}
            loading={loading}
            error={error}
            selectedMaterial={selectedMaterial}
            setSelectedMaterial={setSelectedMaterial}
            selectedSort={selectedSort}
            setSelectedSort={setSelectedSort}
            selectedRadius={selectedRadius}
            setSelectedRadius={setSelectedRadius}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenRfq={(v) => {
              setRfqVendor(v);
              setRfqInitialData(null);
            }}
            onOpenCompare={() => setIsCompareOpen(true)}
            onOpenQr={(v) => openShopQr(v)}
            onOpenShop={(v) => {
              setSelectedShop(v);
              setActiveView('shop');
            }}
            onRefreshVendors={fetchVendors}
          />
        )}

        {/* Dedicated Shop Menu Page */}
        {activeView === 'shop' && (
          <ShopMenuPage
            vendor={selectedShop || vendors[0]}
            onBack={() => setActiveView('marketplace')}
            onOpenRfq={(v) => {
              setRfqVendor(v);
              setRfqInitialData(null);
            }}
            onOpenQr={(v) => openShopQr(v)}
          />
        )}

        {/* Civil Estimator View */}
        {activeView === 'estimator' && (
          <CivilEstimatorView
            onSelectMaterialFilter={(material) => {
              setSelectedMaterial(material);
              setActiveView('marketplace');
            }}
            onRequestRfq={handleRfqFromEstimator}
          />
        )}

        {/* Order Requests & Previous History View (hidden for supplier) */}
        {activeView === 'orders' && !isSupplierAuthenticated && (
          <OrderRequestsView
            onNavigateMarketplace={() => setActiveView('marketplace')}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}

        {/* Supplier Desk View - strictly guarded until supplier logs in */}
        {activeView === 'portal' && isSupplierAuthenticated && (
          <SupplierDeskView
            onOpenAuthModal={() => setIsSupplierAuthModalOpen(true)}
            onSwitchToMarketplace={() => setActiveView('marketplace')}
          />
        )}

        {/* Profile View */}
        {activeView === 'profile' && (
          <ProfileView
            onNavigateOrders={() => setActiveView('orders')}
            onNavigateSupplierDesk={() => setActiveView('portal')}
            onNavigateMarketplace={() => setActiveView('marketplace')}
            marketplaceProps={{
              vendors,
              loading,
              error,
              selectedMaterial,
              setSelectedMaterial,
              selectedSort,
              setSelectedSort,
              selectedRadius,
              setSelectedRadius,
              searchQuery,
              setSearchQuery,
              onOpenRfq: (v) => {
                setRfqVendor(v);
                setRfqInitialData(null);
              },
              onOpenCompare: () => setIsCompareOpen(true),
              onOpenQr: (v) => openShopQr(v),
              onRefreshVendors: fetchVendors,
            }}
            onOpenUserLogin={() => setIsUserAuthModalOpen(true)}
            onOpenSupplierLogin={() => setIsSupplierAuthModalOpen(true)}
            onOpenShopQr={() => openShopQr(owner)}
            onOpenWebsiteQr={(url, title) => openWebsiteQr(url, title)}
            onLogoutDone={() => setActiveView('landing')}
          />
        )}

      </main>

      {/* 3. Clean Editorial Footer (Dribbble-inspired Layout in BUILDPLUS Palette) */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-6 space-y-8">
          {/* Top Row: Brand | Bold Center Links | Social Icons */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => setActiveView('landing')}
              className="shrink-0"
              aria-label="BUILDPLUS Home"
            >
              <BuildPlusLogo size="sm" />
            </button>

            <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[13px] font-bold text-slate-900 font-headline">
              <button
                type="button"
                onClick={() => setActiveView('landing')}
                className="hover:text-orange-600 transition-colors"
              >
                {lang === 'hi' ? 'होम' : 'Home'}
              </button>
              <button
                type="button"
                onClick={() => setActiveView('marketplace')}
                className="hover:text-orange-600 transition-colors"
              >
                {lang === 'hi' ? 'मार्केटप्लेस' : 'Marketplace'}
              </button>
              <button
                type="button"
                onClick={() => setActiveView('estimator')}
                className="hover:text-orange-600 transition-colors"
              >
                {lang === 'hi' ? 'एस्टीमेटर' : 'BOQ Estimator'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isSupplierAuthenticated) setActiveView('portal');
                  else setIsSupplierAuthModalOpen(true);
                }}
                className="hover:text-orange-600 transition-colors"
              >
                {lang === 'hi' ? 'शॉपकीपर डेस्क' : 'Supplier Desk'}
              </button>
              <button
                type="button"
                onClick={() => openWebsiteQr()}
                className="hover:text-orange-600 transition-colors"
              >
                {lang === 'hi' ? 'वेबसाइट QR' : 'Website QR'}
              </button>
              <a
                href="https://wa.me/919926587416"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-orange-600 transition-colors"
              >
                {lang === 'hi' ? 'सपोर्ट' : 'Support'}
              </a>
            </nav>

            {/* Right: Bigger Branded Support Buttons (WhatsApp, Instagram, Facebook) */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
              <a
                href="https://wa.me/919926587416"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BUILDPLUS WhatsApp"
                title="WhatsApp: +91 99265 87416"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-transform active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2a9.94 9.94 0 0 0-8.49 15.14L2 22l5.02-1.31A9.94 9.94 0 1 0 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12a16.4 16.4 0 0 1-1.64-.61c-2.89-1.25-4.78-4.16-4.92-4.35-.14-.19-1.18-1.57-1.18-2.99s.75-2.12 1.01-2.41c.26-.29.58-.36.77-.36h.55c.18 0 .42-.07.65.49.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.3.37-.43.5-.14.14-.29.3-.12.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.26.1 1.66.78 1.95.93.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
                </svg>
                <span>WhatsApp</span>
              </a>
              <a
                href="https://www.instagram.com/buildplus.in?utm_source=qr&evlk=N2cycGZoZmQzandj"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BUILDPLUS Instagram"
                title="Instagram (@buildplus.in)"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-xs transition-transform active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                <span>Instagram</span>
              </a>
              <a
                href="https://www.facebook.com/share/1CNXgVhmWy/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BUILDPLUS Facebook"
                title="Facebook"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#163A5F] hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-transform active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="currentColor" aria-hidden="true">
                  <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
                </svg>
                <span>Facebook</span>
              </a>
            </div>
          </div>

          {/* Bottom Row: Copyright & Legal | Regional Cities */}
          <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5">
              <span>© 2026 BUILDPLUS</span>
              <button
                type="button"
                onClick={() => setIsPrivacyOpen(true)}
                className="hover:text-slate-900 transition-colors"
              >
                {lang === 'hi' ? 'शर्तें' : 'Terms'}
              </button>
              <button
                type="button"
                onClick={() => setIsPrivacyOpen(true)}
                className="hover:text-slate-900 transition-colors"
              >
                {lang === 'hi' ? 'गोपनीयता' : 'Privacy'}
              </button>
              <a
                href="https://wa.me/919926587416"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-orange-600 transition-colors"
              >
                +91 99265 87416
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-1.5">
              <button type="button" onClick={() => setActiveView('marketplace')} className="hover:text-slate-900 transition-colors">Bhilai</button>
              <button type="button" onClick={() => setActiveView('marketplace')} className="hover:text-slate-900 transition-colors">Raipur</button>
              <button type="button" onClick={() => setActiveView('marketplace')} className="hover:text-slate-900 transition-colors">Bilaspur</button>
              <button type="button" onClick={() => setActiveView('marketplace')} className="hover:text-slate-900 transition-colors">Korba</button>
              <button type="button" onClick={() => setActiveView('marketplace')} className="hover:text-slate-900 transition-colors">Raigarh</button>
            </div>
          </div>
        </div>
      </footer>

      {/* 4. Dialog Modals */}
      <RfqModal
        isOpen={!!rfqVendor}
        vendor={rfqVendor}
        initialData={rfqInitialData}
        onClose={() => {
          setRfqVendor(null);
          setRfqInitialData(null);
        }}
      />

      <CompareModal
        isOpen={isCompareOpen}
        vendors={vendors}
        onClose={() => setIsCompareOpen(false)}
      />

      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />

      {/* Separate Buyer Auth Modal */}
      <UserAuthModal
        isOpen={isUserAuthModalOpen}
        onClose={() => setIsUserAuthModalOpen(false)}
      />

      {/* Separate Supplier Auth Modal */}
      <SupplierAuthModal
        isOpen={isSupplierAuthModalOpen}
        onClose={() => {
          setIsSupplierAuthModalOpen(false);
          fetchVendors();
        }}
        onSuccess={() => {
          setIsSupplierAuthModalOpen(false);
          setActiveView('portal');
          fetchVendors();
        }}
      />

      <CartDrawer
        onViewOrderHistory={() => setActiveView('orders')}
      />

      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />

      <HindiVoiceGuide activeView={activeView} />

      <QrShareModal
        isOpen={!!qrModal}
        onClose={() => setQrModal(null)}
        title={qrModal?.title}
        subtitle={qrModal?.subtitle}
        url={qrModal?.url}
        badgeText={qrModal?.badgeText}
      />

    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <AuthProvider>
        <GeoProvider>
          <CartProvider>
            <AppContent />
          </CartProvider>
        </GeoProvider>
      </AuthProvider>
    </LangProvider>
  );
}
