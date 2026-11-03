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
  { id: 'Sand', label: 'Sand (M-Sand/River)', icon: Hourglass },
  { id: 'Aggregate', label: 'Aggregate (Gitti)', icon: CircleDot },
];

export const SORT_OPTIONS = [
  { id: 'distance_asc', label: 'Nearest Yard', icon: MapPin },
  { id: 'price_asc', label: 'Lowest Rate', icon: ArrowUpDown },
  { id: 'rating_desc', label: 'Top Rated', icon: Star },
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
      aria-label="Procurement Registry Filters"
      className="w-full max-w-full bg-[#FAF9F5] border-b border-[#D6D3CD] py-3 px-3 sm:px-6"
    >
      <div className="max-w-7xl mx-auto space-y-3 w-full min-w-0">
        
        {/* Commodity Categories as high-density horizontal segment bar */}
        <div className="flex items-center justify-between gap-2">
          <ul
            role="tablist"
            aria-label="Material categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar list-none m-0 p-0 w-full min-w-0"
          >
            {MATERIAL_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedMaterial === cat.id;
              return (
                <li key={cat.id} role="presentation" className="flex-shrink-0">
                  <button
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setSelectedMaterial(cat.id)}
                    className={`px-3 py-1.5 text-xs font-mono whitespace-nowrap border rounded-xs flex items-center gap-1.5 transition-colors ${
                      isActive
                        ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold shadow-xs'
                        : 'bg-[#FFFFFF] text-[#18191B] border-[#D6D3CD] hover:border-[#C26E2D] hover:bg-[#F5F4F0]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#C26E2D]' : 'text-[#5C5E62]'}`} />
                    <span>{cat.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Search, Sort and Radius Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-[#D6D3CD]">
          
          {/* Search Bar */}
          <div className="sm:col-span-5 relative">
            <Search className="w-3.5 h-3.5 text-[#5C5E62] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search yard name, brand (Tata, UltraTech, Jindal) or town..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#D6D3CD] text-[#18191B] placeholder:text-[#8C8F94] font-mono rounded-xs focus:outline-none focus:border-[#18191B]"
            />
          </div>

          {/* Desktop Sort Criteria */}
          <div className="hidden sm:flex sm:col-span-5 items-center gap-1 font-mono text-xs overflow-x-auto">
            {SORT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = selectedSort === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedSort(opt.id)}
                  className={`px-2.5 py-1.5 text-[11px] whitespace-nowrap border rounded-xs flex items-center gap-1 transition-colors ${
                    isActive
                      ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold'
                      : 'bg-[#FFFFFF] text-[#18191B] border-[#D6D3CD] hover:bg-[#F5F4F0]'
                  }`}
                >
                  <Icon className={`w-3 h-3 ${isActive ? 'text-[#C26E2D]' : 'text-[#5C5E62]'}`} />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile Sort Dropdown & Radius */}
          <div className="grid grid-cols-2 sm:hidden gap-2 w-full font-mono text-xs">
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="w-full px-2 py-1.5 bg-[#FFFFFF] border border-[#D6D3CD] text-[#18191B] rounded-xs focus:outline-none"
            >
              <option value="distance_asc">Nearest Yard</option>
              <option value="price_asc">Lowest Rate</option>
              <option value="rating_desc">Top Rated</option>
              <option value="flash_deals">Flash Deals</option>
            </select>

            <select
              value={selectedRadius}
              onChange={(e) => setSelectedRadius(Number(e.target.value))}
              className="w-full px-2 py-1.5 bg-[#FFFFFF] border border-[#D6D3CD] text-[#18191B] rounded-xs focus:outline-none"
            >
              <option value={15}>Perimeter: 15 km</option>
              <option value={25}>Perimeter: 25 km</option>
              <option value={35}>Perimeter: 35 km</option>
              <option value={50}>Perimeter: 50 km</option>
              <option value={100}>Perimeter: 100 km</option>
            </select>
          </div>

          {/* Desktop Radius Selector */}
          <div className="hidden sm:flex sm:col-span-2 items-center justify-end gap-1.5 text-xs font-mono">
            <label htmlFor="desktop-radius-select" className="text-[10px] text-[#5C5E62] uppercase font-bold">
              Radius:
            </label>
            <select
              id="desktop-radius-select"
              value={selectedRadius}
              onChange={(e) => setSelectedRadius(Number(e.target.value))}
              className="px-2 py-1 text-xs font-mono bg-[#FFFFFF] border border-[#D6D3CD] text-[#18191B] rounded-xs focus:outline-none focus:border-[#18191B]"
            >
              <option value={15}>15 km</option>
              <option value={25}>25 km</option>
              <option value={35}>35 km</option>
              <option value={50}>50 km</option>
              <option value={100}>100 km</option>
            </select>
          </div>

        </div>

        {/* Results Metadata Output Bar */}
        <output className="flex items-center justify-between text-[11px] font-mono text-[#5C5E62] pt-0.5 block">
          <span className="font-bold text-[#18191B]">
            {totalResults} Verified {totalResults === 1 ? 'Yard Depot' : 'Yard Depots'} Active
          </span>
          <span className="text-[10px]">
            Filtered within {selectedRadius} km corridor radius
          </span>
        </output>
      </div>
    </nav>
  );
};

export default FilterBar;
