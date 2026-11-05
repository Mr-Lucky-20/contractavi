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
  Truck,
  CheckCircle2,
  FileText,
  TrendingUp,
} from 'lucide-react';
import MandiSpotGrid from './MandiSpotGrid';
import DepotCard from './DepotCard';

export const MATERIAL_CATEGORIES = [
  { id: 'All', label: 'All Commodities', icon: Layers, count: '50+ Items', startPrice: 'Best Spot' },
  { id: 'Cement', label: 'Cement (PPC/OPC)', icon: Box, count: '12 Brands', startPrice: '₹315 / Bag' },
  { id: 'Steel/Saria', label: 'TMT Steel / Saria', icon: Split, count: 'Fe-550D', startPrice: '₹52,400 / MT' },
  { id: 'Sand', label: 'Sand (M-Sand/River)', icon: Hourglass, count: 'Zone-II Clean', startPrice: '₹38 / cu.ft' },
  { id: 'Aggregate', label: 'Aggregate (Gitti)', icon: CircleDot, count: '10mm/20mm', startPrice: '₹24 / cu.ft' },
  { id: 'Bricks', label: 'Bricks & AAC Blocks', icon: Grid3X3, count: 'Standard Grade', startPrice: '₹6.50 / pc' },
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
      
      {/* 1. Bright & Professional Industrial Marketplace Hero (NO Black Box, 100% Visible Image) */}
      <section className="bg-gradient-to-b from-orange-50/60 via-white to-slate-50 border-b border-slate-200 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left 7 Columns: Real Commercial Procurement Headline & Controls */}
            <div className="lg:col-span-7 space-y-5">
              
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 border border-orange-200 text-orange-800 font-mono text-xs font-bold tracking-tight">
                  <ShieldCheck className="w-4 h-4 text-orange-600" />
                  CHHATTISGARH VERIFIED SUPPLY NETWORK
                </span>
                <span className="text-slate-400 text-xs hidden sm:inline">•</span>
                <span className="text-slate-600 text-xs font-semibold hidden sm:inline">
                  Direct Mill & Quarry Dispatches
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="font-headline font-black text-2xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
                  Direct Yard Pricing for{' '}
                  <span className="text-orange-600 underline decoration-orange-300 decoration-wavy decoration-2">
                    TMT Steel, Cement, Sand
                  </span>{' '}
                  & Aggregate
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                  Connect directly with verified primary steel rebar stockists, cement terminals, and crushed stone quarries across Chhattisgarh. Zero middleman margins, IS 456 compliance, and weighbridge slip guarantee.
                </p>
              </div>

              {/* Integrated Instant Search Bar */}
              <div className="bg-white p-2 rounded-2xl border border-slate-300 shadow-panel space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search depot name, brand (UltraTech, Tata Tiscon, Jindal), or locality..."
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 font-medium transition-colors"
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedRadius}
                      onChange={(e) => setSelectedRadius(Number(e.target.value))}
                      className="px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer"
                    >
                      <option value={15}>15 km radius</option>
                      <option value={25}>25 km radius</option>
                      <option value={35}>35 km radius</option>
                      <option value={50}>50 km radius</option>
                      <option value={100}>100 km radius</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => onRefreshVendors && onRefreshVendors()}
                      className="px-4 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors whitespace-nowrap flex items-center gap-1.5"
                    >
                      <Search className="w-4 h-4" />
                      <span>Find Depots</span>
                    </button>
                  </div>
                </div>

                {/* Popular Search Shortcuts */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1 text-[11px] text-slate-500 px-1">
                  <span className="font-bold text-slate-700">Quick Filters:</span>
                  {['TMT Fe-550D', 'UltraTech PPC', 'Zone-II Sand', '20mm Gitti', 'AAC Blocks'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSearchQuery(tag)}
                      className="px-2.5 py-0.5 rounded-md bg-slate-100 hover:bg-orange-50 hover:text-orange-700 text-slate-600 border border-slate-200 transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Trust Badges Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center font-bold flex-shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase font-mono">Quality</div>
                    <div className="text-xs font-bold text-slate-800">IS 456 / BIS</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold flex-shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase font-mono">Spot Rate</div>
                    <div className="text-xs font-bold text-slate-800">Daily Updates</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold flex-shrink-0">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase font-mono">Logistics</div>
                    <div className="text-xs font-bold text-slate-800">Weighbridge Slips</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold flex-shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase font-mono">Tenders</div>
                    <div className="text-xs font-bold text-slate-800">Direct RFQ</div>
                  </div>
                </div>
              </div>

            </div>

            {/* Right 5 Columns: Dedicated High-Resolution Construction Image Showcase (100% CLEARLY VISIBLE) */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border-2 border-slate-300 shadow-xl bg-white group">
                
                {/* 100% Full-Opacity Construction Photo - Crystal Clear */}
                <img
                  src="/construction-bg.jpg"
                  alt="Civil construction site with high-grade TMT steel reinforcement, ready-mix concrete, and heavy machinery"
                  className="w-full h-72 sm:h-96 object-cover object-center group-hover:scale-102 transition-transform duration-500"
                />

                {/* Top Badge: Verified Operational Status */}
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-slate-900 font-mono tracking-tight">
                    LIVE DISPATCH YARD
                  </span>
                </div>

                {/* Bottom Overlay Card with Corridor Info */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent p-4 sm:p-5 text-white">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-orange-400 font-bold uppercase tracking-wider mb-1">
                    <span>Chhattisgarh Industrial Belt</span>
                    <span>•</span>
                    <span>100% Mill Direct</span>
                  </div>
                  <h3 className="font-headline font-bold text-sm sm:text-base text-white leading-snug">
                    Heavy Civil Materials & Direct Yard Deliveries
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                    Serving Raipur, Bhilai, Bilaspur, Korba, and Raigarh sites with calibrated weighbridge dispatches.
                  </p>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Visual Commodity Categories with Starting Spot Rates */}
      <section className="bg-white border-b border-slate-200 py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline font-bold text-lg text-slate-900 tracking-tight">
                Select Construction Material
              </h2>
              <p className="text-xs text-slate-500">
                Browse verified stockists and compare live prices across standard grades
              </p>
            </div>
            {selectedMaterial !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedMaterial('All')}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 underline"
              >
                Clear Filter (Show All)
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {MATERIAL_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedMaterial === cat.id;

              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setSelectedMaterial(cat.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    isActive
                      ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500/20 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      isActive ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      {cat.count}
                    </span>
                  </div>

                  <div>
                    <div className="font-headline font-bold text-xs sm:text-sm text-slate-900 leading-tight">
                      {cat.label}
                    </div>
                    <div className="text-[11px] font-mono font-semibold text-orange-600 mt-1">
                      {cat.startPrice}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Mandi Spot Rates Board */}
      <MandiSpotGrid
        activeCategory={selectedMaterial}
        onSelectMaterial={(cat) => setSelectedMaterial(cat)}
      />

      {/* 4. Filter Toolbar & Sort Options */}
      <div className="bg-slate-50 border-b border-slate-200 py-3.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <div className="text-xs font-semibold text-slate-600 w-full sm:w-auto">
            Showing <strong className="text-slate-900 font-extrabold">{vendors.length} Verified Depots</strong> within {selectedRadius} km
            {selectedMaterial !== 'All' && (
              <span> • Stocking <strong className="text-orange-700">{selectedMaterial}</strong></span>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">Sort by:</span>
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-orange-500 shadow-xs cursor-pointer"
            >
              <option value="distance_asc">Nearest Distance First</option>
              <option value="price_asc">Lowest Spot Price First</option>
              <option value="rating_desc">Highest Buyer Rating</option>
              <option value="flash_deals">Active Flash Spot Deals</option>
            </select>
          </div>

        </div>
      </div>

      {/* 5. Depot Listings Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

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
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6" />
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
                className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-orange-600 text-white font-bold text-xs hover:bg-orange-700 transition-colors shadow-xs"
              >
                Expand Radius to 100 km
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedMaterial('All');
                  setSearchQuery('');
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-lg border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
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
