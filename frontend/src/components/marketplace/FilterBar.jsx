import React from 'react';
import {
  ArrowUpDown,
  MapPin,
  Star,
  Zap,
  Search,
  Layers,
  Box,
  Split,
  Grid3X3,
  Hourglass,
  CircleDot,
} from 'lucide-react';

export const MATERIAL_CATEGORIES = [
  { id: 'All', label: 'All Materials', icon: Layers },
  { id: 'Cement', label: 'Cement (PPC/OPC)', icon: Box },
  { id: 'Steel/Saria', label: 'Steel / TMT', icon: Split },
  { id: 'Bricks', label: 'Bricks / Blocks', icon: Grid3X3 },
  { id: 'Sand', label: 'River / M-Sand', icon: Hourglass },
  { id: 'Aggregate', label: 'Gitti / Aggregate', icon: CircleDot },
];

export const SORT_OPTIONS = [
  { id: 'distance_asc', label: 'Closest Distance', icon: MapPin },
  { id: 'price_asc', label: 'Lowest Price', icon: ArrowUpDown },
  { id: 'rating_desc', label: 'Highest Rated', icon: Star },
  { id: 'flash_deals', label: 'Flash Deals', icon: Zap },
];

export const FilterBar = ({
  selectedMaterial,
  setSelectedMaterial,
  selectedSort,
  setSelectedSort,
  selectedRadius,
  setSelectedRadius,
  searchQuery,
  setSearchQuery,
  totalResults = 0,
}) => {
  return (
    <nav
      aria-label="Material Categories and Search Parameters"
      className="w-full max-w-full bg-[#FDFBF7] border-b border-cement py-2.5 px-2.5 sm:px-6 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto space-y-2.5 min-w-0 w-full">
        {/* Material Category Tabs as Semantic List */}
        <ul
          role="tablist"
          aria-label="Commodity category tabs"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar list-none m-0 p-0 w-full min-w-0"
        >
          {MATERIAL_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedMaterial === cat.id;
            return (
              <li key={cat.id} role="presentation" className="flex-shrink-0">
                <button
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedMaterial(cat.id)}
                  className={`px-3 py-1.5 text-xs font-mono whitespace-nowrap border flex items-center gap-1.5 rounded transition-colors ${
                    isActive
                      ? 'bg-charcoal text-[#F9F8F6] border-charcoal font-bold'
                      : 'bg-white text-charcoal border-cement hover:border-raw-umber hover:bg-[#F7F2EB]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-raw-umber-light' : 'text-raw-umber'}`} />
                  <span>{cat.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Search & Sorting Controls Form */}
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-cement"
        >
          {/* Search bar */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search vendor name, brand (Tata, UltraTech), or area..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-cement text-charcoal placeholder:text-charcoal-muted font-mono rounded focus:outline-none focus:border-charcoal"
            />
          </div>

          {/* Desktop Sort Options List */}
          <ul
            role="toolbar"
            aria-label="Sorting vectors"
            className="hidden sm:flex sm:col-span-5 items-center gap-1 overflow-x-auto list-none m-0 p-0"
          >
            {SORT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = selectedSort === opt.id;
              return (
                <li key={opt.id} className="flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedSort(opt.id)}
                    className={`px-2.5 py-1.5 text-[11px] font-mono flex items-center gap-1 whitespace-nowrap border rounded transition-colors ${
                      isActive
                        ? 'bg-raw-umber text-white border-raw-umber font-bold'
                        : 'bg-white text-charcoal border-cement hover:bg-[#F2EFE9]'
                    }`}
                  >
                    <Icon className={`w-3 h-3 ${isActive ? 'text-white' : 'text-raw-umber'}`} />
                    <span>{opt.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Mobile Sort Dropdown & Radius */}
          <div className="grid grid-cols-2 sm:hidden gap-2 w-full">
            <div>
              <label className="sr-only" htmlFor="mobile-sort">Sort suppliers</label>
              <select
                id="mobile-sort"
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value)}
                className="w-full px-2 py-1.5 text-xs font-mono bg-white border border-cement text-charcoal rounded focus:outline-none focus:border-charcoal"
              >
                <option value="distance_asc">Nearest First</option>
                <option value="price_asc">Lowest Price</option>
                <option value="rating_desc">Highest Rated</option>
                <option value="flash_deals">Flash Deals</option>
              </select>
            </div>

            <div>
              <label className="sr-only" htmlFor="mobile-radius">Search radius</label>
              <select
                id="mobile-radius"
                value={selectedRadius}
                onChange={(e) => setSelectedRadius(Number(e.target.value))}
                className="w-full px-2 py-1.5 text-xs font-mono bg-white border border-cement text-charcoal rounded focus:outline-none focus:border-charcoal"
              >
                <option value={15}>Radius: 15 km</option>
                <option value={25}>Radius: 25 km</option>
                <option value={35}>Radius: 35 km</option>
                <option value={50}>Radius: 50 km</option>
                <option value={100}>Radius: 100 km</option>
              </select>
            </div>
          </div>

          {/* Desktop Radius Selector */}
          <div className="hidden sm:flex sm:col-span-2 items-center justify-end gap-1.5 text-xs font-mono">
            <label htmlFor="desktop-radius" className="text-[11px] text-charcoal-muted uppercase font-bold">
              Radius:
            </label>
            <select
              id="desktop-radius"
              value={selectedRadius}
              onChange={(e) => setSelectedRadius(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs font-mono bg-white border border-cement text-charcoal rounded focus:outline-none focus:border-charcoal"
            >
              <option value={15}>15 km</option>
              <option value={25}>25 km</option>
              <option value={35}>35 km</option>
              <option value={50}>50 km</option>
              <option value={100}>100 km</option>
            </select>
          </div>
        </form>

        {/* Results Metadata Output */}
        <output className="flex items-center justify-between text-[11px] font-mono text-charcoal-muted pt-0.5 block">
          <span className="font-bold text-charcoal">
            {totalResults} {totalResults === 1 ? 'Supplier Available' : 'Suppliers Available'}
          </span>
          <span className="text-[10px]">Perimeter: {selectedRadius} km</span>
        </output>
      </div>
    </nav>
  );
};

export default FilterBar;
