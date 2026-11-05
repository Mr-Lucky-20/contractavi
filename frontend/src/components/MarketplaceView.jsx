import React from 'react';
import {
  Search,
  MapPin,
  Layers,
  Box,
  Split,
  Grid3X3,
  Hourglass,
  CircleDot,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
  Clock,
  ShieldCheck,
  Building2,
  HardHat,
} from 'lucide-react';
import MandiSpotGrid from './MandiSpotGrid';
import DepotCard from './DepotCard';

export const MATERIAL_CATEGORIES = [
  { id: 'All', label: 'All Commodities', icon: Layers },
  { id: 'Cement', label: 'Cement (PPC/OPC)', icon: Box },
  { id: 'Steel/Saria', label: 'TMT Steel / Saria', icon: Split },
  { id: 'Sand', label: 'Sand (M-Sand/River)', icon: Hourglass },
  { id: 'Aggregate', label: 'Aggregate (Gitti)', icon: CircleDot },
  { id: 'Bricks', label: 'Bricks & AAC Blocks', icon: Grid3X3 },
];

export const MarketplaceView = ({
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
  onOpenRfq,
  onOpenCompare,
  onRefreshVendors,
}) => {
  return (
    <div className="w-full">
      
      {/* 1. Atmospheric Civil Construction Hero Banner with Generated Background */}
      <section className="relative overflow-hidden bg-slate-900 border-b border-slate-200">
        {/* Background Image Layer */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35 mix-blend-luminosity scale-105"
          style={{ backgroundImage: "url('/construction-bg.jpg')" }}
          aria-hidden="true"
        />
        {/* Directional contrast gradient overlay */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/95 to-slate-900/75"
          aria-hidden="true"
        />

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-[11px] font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Chhattisgarh Civil Materials Exchange
            </span>
            <span className="text-slate-400 text-xs hidden sm:inline">•</span>
            <span className="text-slate-300 text-xs font-mono hidden sm:inline">
              Bhilai • Raipur • Bilaspur • Korba • Raigarh
            </span>
          </div>

          <div className="max-w-3xl space-y-2">
            <h1 className="font-headline font-black text-2xl sm:text-4xl text-white tracking-tight leading-tight">
              Primary Steel, Cement, Sand & Aggregate Procurement Network
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl font-normal">
              Direct site delivery from certified primary rebar mills, cement depots, and stone quarries across Chhattisgarh corridors. Zero middleman markups, IS 456 BOQ thumb rules, and transparent daily spot prices.
            </p>
          </div>

          {/* Quick Specifications Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 max-w-3xl">
            <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60 backdrop-blur-xs">
              <div className="text-[10px] text-slate-400 uppercase font-mono font-medium">Bhilai TMT Spot</div>
              <div className="text-sm font-bold text-white font-headline mt-0.5">
                ₹52,400 <span className="text-[10px] font-normal text-slate-400">/ MT</span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60 backdrop-blur-xs">
              <div className="text-[10px] text-slate-400 uppercase font-mono font-medium">Raipur PPC 53G</div>
              <div className="text-sm font-bold text-white font-headline mt-0.5">
                ₹315 <span className="text-[10px] font-normal text-slate-400">/ Bag</span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60 backdrop-blur-xs">
              <div className="text-[10px] text-slate-400 uppercase font-mono font-medium">Rate Verification</div>
              <div className="text-sm font-bold text-emerald-400 font-headline mt-0.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>&lt; 24h Daily</span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60 backdrop-blur-xs">
              <div className="text-[10px] text-slate-400 uppercase font-mono font-medium">Engineering Code</div>
              <div className="text-sm font-bold text-amber-400 font-headline mt-0.5">
                IS 456 / CPWD
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mandi Spot Rates Board */}
      <MandiSpotGrid
        activeCategory={selectedMaterial}
        onSelectMaterial={(cat) => setSelectedMaterial(cat)}
      />

      {/* 3. Search & Filter Command Strip */}
      <div className="bg-white border-b border-slate-200 py-4 px-4 sm:px-6 shadow-xs">
        <div className="max-w-7xl mx-auto space-y-3.5">
          
          {/* Main search input and radius */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by depot name, brand (UltraTech, Tata Tiscon, Jindal), or locality..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900 transition-colors"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  value={selectedSort}
                  onChange={(e) => setSelectedSort(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-slate-900 pr-8 cursor-pointer"
                >
                  <option value="distance_asc">Sort: Nearest Distance</option>
                  <option value="price_asc">Sort: Lowest Spot Price</option>
                  <option value="rating_desc">Sort: Highest Rated</option>
                  <option value="flash_deals">Sort: Active Deals</option>
                </select>
              </div>

              <div className="relative">
                <select
                  value={selectedRadius}
                  onChange={(e) => setSelectedRadius(Number(e.target.value))}
                  className="w-full sm:w-auto px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-slate-900 pr-8 cursor-pointer"
                >
                  <option value={15}>Radius: 15 km</option>
                  <option value={25}>Radius: 25 km</option>
                  <option value={35}>Radius: 35 km</option>
                  <option value={50}>Radius: 50 km</option>
                  <option value={100}>Radius: 100 km</option>
                </select>
              </div>
            </div>
          </div>

          {/* Commodity Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {MATERIAL_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedMaterial === cat.id;

              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setSelectedMaterial(cat.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* 4. Depot Listings Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        
        {/* Results Metadata Summary */}
        <div className="flex items-center justify-between gap-2 pb-4 text-xs font-medium text-slate-500">
          <div>
            Showing <strong className="text-slate-900 font-bold">{vendors.length} Verified Depots</strong> within {selectedRadius} km
            {selectedMaterial !== 'All' && (
              <span> • Stocking <strong className="text-slate-900">{selectedMaterial}</strong></span>
            )}
          </div>

          {selectedMaterial !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedMaterial('All')}
              className="text-amber-700 hover:underline font-semibold"
            >
              Reset to All Materials
            </button>
          )}
        </div>

        {/* Error Notice */}
        {error && (
          <div className="p-4 mb-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
            <div className="space-y-1">
              <strong className="block font-bold">API Connection Notice</strong>
              <p>{error}</p>
              <button
                type="button"
                onClick={onRefreshVendors}
                className="mt-2 px-3 py-1 rounded bg-white border border-rose-300 font-semibold text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Connection</span>
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 py-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 animate-pulse shadow-subtle"
              >
                <div className="h-4 w-32 bg-slate-200 rounded" />
                <div className="h-6 w-3/4 bg-slate-200 rounded" />
                <div className="h-24 w-full bg-slate-100 rounded-lg" />
                <div className="h-9 w-full bg-slate-200 rounded-lg" />
              </div>
            ))}
          </div>
        ) : vendors.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-12 text-center space-y-3.5 max-w-xl mx-auto my-6 shadow-subtle">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="font-headline font-bold text-lg text-slate-900">
              No Depots Found Within {selectedRadius} km
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              We couldn't find any suppliers stocking <strong className="text-slate-800">{selectedMaterial}</strong> in this perimeter. Try expanding your search radius to 50 km or 100 km.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedRadius(100);
                  setSelectedMaterial('All');
                  setSearchQuery('');
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors shadow-xs"
              >
                Expand Radius to 100 km
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedMaterial('All');
                  setSearchQuery('');
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        ) : (
          /* Real Data Grid */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {vendors.map((vendor) => (
              <DepotCard
                key={vendor._id}
                vendor={vendor}
                selectedMaterial={selectedMaterial}
                onOpenRfq={onOpenRfq}
                onOpenCompare={onOpenCompare}
                onVendorUpdated={onRefreshVendors}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default MarketplaceView;
