import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import MarketplaceView from './components/MarketplaceView';
import CivilEstimatorView from './components/CivilEstimatorView';
import SupplierDeskView from './components/SupplierDeskView';
import RfqModal from './components/RfqModal';
import CompareModal from './components/CompareModal';
import LocationModal from './components/LocationModal';
import AuthModal from './components/AuthModal';
import { useGeo } from './context/GeoContext';
import { useAuth, AuthProvider } from './context/AuthContext';
import { GeoProvider } from './context/GeoContext';
import { LangProvider, useLang } from './context/LangContext';
import api from './services/api';

export function AppContent() {
  const { coordinates } = useGeo();
  const { isAuthenticated } = useAuth();
  const { t, lang } = useLang();

  // Navigation: 'marketplace' | 'estimator' | 'portal'
  const [activeView, setActiveView] = useState('marketplace');

  // Modal States
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [rfqVendor, setRfqVendor] = useState(null);
  const [rfqInitialData, setRfqInitialData] = useState(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // Marketplace Vendors State
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Sorting
  const [selectedMaterial, setSelectedMaterial] = useState('All');
  const [selectedSort, setSelectedSort] = useState('distance_asc');
  const [selectedRadius, setSelectedRadius] = useState(35);
  const [searchQuery, setSearchQuery] = useState('');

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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col w-full max-w-full overflow-x-hidden font-body antialiased">
      
      {/* 1. Modern Top Navigation */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
      />

      {/* 2. Main Page Content View */}
      <main className="flex-1">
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
            onRefreshVendors={fetchVendors}
          />
        )}

        {activeView === 'estimator' && (
          <CivilEstimatorView
            onSelectMaterialFilter={(material) => {
              setSelectedMaterial(material);
              setActiveView('marketplace');
            }}
            onRequestRfq={handleRfqFromEstimator}
          />
        )}

        {activeView === 'portal' && (
          <SupplierDeskView
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            onSwitchToMarketplace={() => setActiveView('marketplace')}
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
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{t('footer.cities')}</span>
            <span>•</span>
            <span>{t('footer.standards')}</span>
          </div>
        </div>
      </footer>

      {/* 4. Functional Dialog Modals */}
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

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          fetchVendors();
        }}
      />

    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <AuthProvider>
        <GeoProvider>
          <AppContent />
        </GeoProvider>
      </AuthProvider>
    </LangProvider>
  );
}
