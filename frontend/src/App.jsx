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
import WhatsAppSupportButton from './components/WhatsAppSupportButton';
import QrShareModal from './components/QrShareModal';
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
import api from './services/api';

export function AppContent() {
  const { coordinates } = useGeo();
  const { t, lang } = useLang();
  const { isSupplierAuthenticated, owner } = useAuth();
  const { setIsCartOpen } = useCart();

  // Navigation: 'landing' | 'marketplace' | 'estimator' | 'portal' | 'admin'
  const [activeView, setActiveView] = useState('landing');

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

  // Long Encrypted Secret URL Detection for Developer / Admin Console
  useEffect(() => {
    const handleUrlRoute = () => {
      const search = window.location.search || '';
      const path = window.location.pathname || '';
      const SECRET_DEV_TOKEN = '9f4e2a7c8b1d03e6f5a94c2e8d7b1a60f3c4e982b71d55a0';

      if (
        path.includes(`/dev-portal-${SECRET_DEV_TOKEN}`) ||
        search.includes(`dev_access=bp_enc_${SECRET_DEV_TOKEN}`)
      ) {
        setActiveView('admin');
      } else if (path.includes('/supplier/analytics')) {
        setActiveView('portal');
      }

      const params = new URLSearchParams(search);
      const depotId = params.get('depot');
      if (depotId) {
        setActiveView('marketplace');
      }
      const refCode = params.get('ref');
      if (refCode) {
        try {
          localStorage.setItem('buildplus_referred_by', refCode);
        } catch {}
      }
    };

    handleUrlRoute();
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
            onRefreshVendors={fetchVendors}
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

      {/* 3. Clean B2B Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 sm:px-6 mt-auto text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2.5">
            <img
              src="/buildplus-logo.jpg"
              alt="BUILDPLUS"
              className="h-7 w-auto object-contain rounded"
            />
            <span className="font-bold text-slate-900 text-sm">
              BUILD<span className="text-orange-600">PLUS</span>
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-600 text-xs">
              {t('footer.tagline')}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap justify-center">
            <span>{t('footer.cities')}</span>
            <span>•</span>
            <button
              type="button"
              onClick={() => openWebsiteQr()}
              className="text-slate-700 hover:text-orange-600 font-semibold"
            >
              {lang === 'hi' ? 'वेबसाइट QR' : 'Website QR'}
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsPrivacyOpen(true)}
              className="text-slate-700 hover:text-orange-600 font-semibold underline"
            >
              {lang === 'hi' ? 'गोपनीयता नीति एवं सुरक्षा' : 'Privacy Policy & Security'}
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                if (isSupplierAuthenticated) setActiveView('portal');
                else setIsSupplierAuthModalOpen(true);
              }}
              className="text-slate-700 hover:text-orange-600 font-semibold"
            >
              {lang === 'hi' ? 'शॉपकीपर डैशबोर्ड' : 'Shopkeeper Dashboard'}
            </button>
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

      <WhatsAppSupportButton />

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
