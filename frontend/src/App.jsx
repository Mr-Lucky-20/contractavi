import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/layout/Header';
import LocationFallback from './components/common/LocationFallback';
import GeolocationModal from './components/common/GeolocationModal';
import IndustrialTerminalHub from './components/marketplace/IndustrialTerminalHub';
import FilterBar from './components/marketplace/FilterBar';
import VendorCard from './components/marketplace/VendorCard';
import MaterialCompareMatrix from './components/marketplace/MaterialCompareMatrix';
import RfqModal from './components/marketplace/RfqModal';
import MaterialEstimatorChatbot from './components/common/MaterialEstimatorChatbot';
import OwnerAuthModal from './components/portal/OwnerAuthModal';
import OwnerInventoryView from './components/portal/OwnerInventoryView';
import { useGeo } from './context/GeoContext';
import { useAuth } from './context/AuthContext';
import api from './services/api';
import {
  Layers,
  RefreshCw,
  AlertCircle,
  Building,
  ArrowRight,
} from 'lucide-react';

export function AppContent() {
  const { coordinates } = useGeo();
  const { isAuthenticated } = useAuth();

  // Navigation & View State
  const [activeView, setActiveView] = useState('marketplace'); // 'marketplace' | 'portal'
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isEstimatorOpen, setIsEstimatorOpen] = useState(false);

  // Marketplace State
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Sorting
  const [selectedMaterial, setSelectedMaterial] = useState('All');
  const [selectedSort, setSelectedSort] = useState('distance_asc');
  const [selectedRadius, setSelectedRadius] = useState(35);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [rfqVendor, setRfqVendor] = useState(null);
  const [rfqInitialData, setRfqInitialData] = useState(null);
  const [compareVendor, setCompareVendor] = useState(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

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
          'Failed to connect to marketplace backend. Ensure API server is operational.'
      );
    } finally {
      setLoading(false);
    }
  }, [coordinates.lat, coordinates.lng, selectedRadius, selectedSort, selectedMaterial, searchQuery]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  const scrollToRegistry = () => {
    const el = document.getElementById('marketplace-registry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectMaterialFromTerminal = (materialKey) => {
    setActiveView('marketplace');
    setSelectedMaterial(materialKey);
    scrollToRegistry();
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#18191B] font-body flex flex-col w-full max-w-full overflow-x-hidden">
      
      {/* 1. Universal Industrial Header */}
      <Header
        activeView={activeView}
        setActiveView={(view) => {
          if (view === 'portal' && !isAuthenticated) {
            setIsAuthModalOpen(true);
          } else {
            setActiveView(view);
          }
        }}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenEstimator={() => setIsEstimatorOpen(true)}
      />

      {/* 2. Geolocation Corridor Strip */}
      {activeView === 'marketplace' && <LocationFallback />}

      {/* 3. MAIN WORKSPACE VIEW */}
      <main className="flex-1 pb-16">
        {activeView === 'marketplace' ? (
          <div>
            {/* Real Industrial Terminal Command Hub (Anti-AI Asymmetric Layout) */}
            <IndustrialTerminalHub
              onOpenEstimator={() => setIsEstimatorOpen(true)}
              onOpenCompare={() => setIsCompareOpen(true)}
              onSelectMaterial={handleSelectMaterialFromTerminal}
              onScrollToRegistry={scrollToRegistry}
            />

            {/* Filter & Sorting Toolbar */}
            <div id="marketplace-registry">
              <FilterBar
                selectedMaterial={selectedMaterial}
                setSelectedMaterial={setSelectedMaterial}
                selectedSort={selectedSort}
                setSelectedSort={setSelectedSort}
                selectedRadius={selectedRadius}
                setSelectedRadius={setSelectedRadius}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                totalResults={vendors.length}
              />
            </div>

            {/* Content Container */}
            <section aria-label="Marketplace Suppliers" className="max-w-7xl mx-auto px-3 sm:px-6 pt-5 w-full min-w-0">
              
              {/* Error Notice */}
              {error && (
                <div className="p-3 mb-5 bg-[#FFEBEE] border border-[#EF9A9A] text-[#BA2525] font-mono text-xs flex items-start gap-3 rounded-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold uppercase tracking-wider block">
                      Connection Notice:
                    </span>
                    <p>{error}</p>
                    <button
                      type="button"
                      onClick={fetchVendors}
                      className="px-2 py-0.5 bg-[#FFFFFF] border border-[#EF9A9A] text-[#BA2525] font-bold text-[11px] hover:bg-[#FFEBEE] mt-1 inline-flex items-center gap-1 rounded-xs transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Retry Connection</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {loading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-8" aria-label="Loading suppliers">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="bg-[#FFFFFF] border border-[#D6D3CD] p-5 space-y-3 rounded-xs"
                    >
                      <div className="h-4 w-32 bg-[#E5E2DC] rounded-xs animate-pulse"></div>
                      <div className="h-6 w-3/4 bg-[#E5E2DC] rounded-xs animate-pulse"></div>
                      <div className="h-20 w-full bg-[#FAF9F5] border border-[#E5E2DC] rounded-xs"></div>
                      <div className="h-8 w-full bg-[#E5E2DC] rounded-xs animate-pulse"></div>
                    </div>
                  ))}
                </div>
              ) : vendors.length === 0 ? (
                /* Empty state */
                <article aria-label="No suppliers found" className="bg-[#FFFFFF] border border-[#D6D3CD] p-8 sm:p-12 text-center space-y-4 my-8 rounded-xs font-mono">
                  <div className="w-12 h-12 bg-[#FAF9F5] border border-[#D6D3CD] flex items-center justify-center mx-auto text-[#5C5E62] rounded-xs">
                    <Layers className="w-6 h-6 text-[#C26E2D]" />
                  </div>
                  <h3 className="font-headline font-bold text-lg sm:text-xl text-[#18191B]">
                    No Yard Depots Located Within {selectedRadius} km
                  </h3>
                  <p className="text-xs text-[#5C5E62] max-w-md mx-auto leading-relaxed">
                    No active building material suppliers stocking{' '}
                    <strong className="text-[#18191B]">{selectedMaterial}</strong> were found in your
                    selected perimeter. Expand radius or reset filters.
                  </p>
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRadius(100);
                        setSelectedMaterial('All');
                        setSearchQuery('');
                      }}
                      className="w-full sm:w-auto px-4 py-2 bg-[#18191B] text-[#FAF9F5] uppercase tracking-wider font-bold hover:bg-[#C26E2D] rounded-xs transition-colors"
                    >
                      Expand Radius to 100 km
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMaterial('All');
                        setSearchQuery('');
                      }}
                      className="w-full sm:w-auto px-4 py-2 bg-[#FFFFFF] border border-[#D6D3CD] text-[#18191B] uppercase hover:bg-[#FAF9F5] rounded-xs transition-colors font-semibold"
                    >
                      Reset Filters
                    </button>
                  </div>
                </article>
              ) : (
                /* Authentic Industrial Depot Registry Grid */
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 w-full min-w-0">
                  {vendors.map((vendor) => (
                    <VendorCard
                      key={vendor._id}
                      vendor={vendor}
                      selectedMaterial={selectedMaterial}
                      onOpenRfq={(v) => setRfqVendor(v)}
                      onOpenCompare={(v) => {
                        setCompareVendor(v);
                        setIsCompareOpen(true);
                      }}
                      onVendorUpdated={fetchVendors}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* SUPPLIER YARD PORTAL VIEW */
          <div>
            {isAuthenticated ? (
              <OwnerInventoryView onSwitchToMarketplace={() => setActiveView('marketplace')} />
            ) : (
              <article aria-label="Supplier Portal Sign-in" className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4 font-mono">
                <div className="w-12 h-12 bg-[#FFFFFF] border border-[#D6D3CD] flex items-center justify-center mx-auto rounded-xs">
                  <Building className="w-6 h-6 text-[#C26E2D]" />
                </div>
                <h2 className="font-headline font-bold text-xl sm:text-2xl text-[#18191B]">
                  Supplier Yard Registry Portal
                </h2>
                <p className="text-xs text-[#5C5E62] max-w-md mx-auto leading-relaxed">
                  Sign in to your registered yard manager account to update daily material spot rates, manage inventory stock status, and respond to contractor RFQs.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAuthModalOpen(true)}
                    className="px-5 py-2.5 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] text-xs uppercase tracking-wider font-bold inline-flex items-center gap-2 rounded-xs transition-colors"
                  >
                    <span>Sign In to Yard Desk</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            )}
          </div>
        )}
      </main>

      {/* Industrial Footer */}
      <footer className="bg-[#FAF9F5] border-t border-[#D6D3CD] py-5 px-4 text-xs font-mono text-[#5C5E62] mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="font-bold text-[#18191B]">STRUCT // CHHATTISGARH</span>
            <span>•</span>
            <span>Heavy Civil Construction & Industrial Materials Procurement Network</span>
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 text-[11px]">
            <span>BHILAI • RAIPUR • BILASPUR • KORBA • RAIGARH</span>
            <span>•</span>
            <span>IS 456 & CPWD BENCHMARK</span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <GeolocationModal />

      <RfqModal
        isOpen={!!rfqVendor}
        vendor={rfqVendor}
        initialData={rfqInitialData}
        onClose={() => {
          setRfqVendor(null);
          setRfqInitialData(null);
        }}
      />

      {/* Civil Construction Material BOQ Calculator */}
      <MaterialEstimatorChatbot
        isOpen={isEstimatorOpen}
        onToggle={setIsEstimatorOpen}
        onSelectMaterialFilter={(material) => {
          setActiveView('marketplace');
          setSelectedMaterial(material);
          setIsEstimatorOpen(false);
          scrollToRegistry();
        }}
        onRequestRfq={(estimateData) => {
          setRfqInitialData(estimateData);
          setIsEstimatorOpen(false);
          setActiveView('marketplace');
          if (vendors && vendors.length > 0) {
            setRfqVendor(vendors[0]);
          } else {
            setSelectedMaterial(estimateData.materialType);
          }
        }}
      />

      <MaterialCompareMatrix
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        vendors={vendors}
        initialVendor={compareVendor}
      />

      <OwnerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          fetchVendors();
        }}
      />
    </div>
  );
}

import { AuthProvider } from './context/AuthContext';
import { GeoProvider } from './context/GeoContext';

export default function App() {
  return (
    <AuthProvider>
      <GeoProvider>
        <AppContent />
      </GeoProvider>
    </AuthProvider>
  );
}
