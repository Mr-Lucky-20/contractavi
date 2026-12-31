import React from 'react';
import {
  Search,
  MapPin,
  Layers,
  Box,
  Split,
  Hourglass,
  CircleDot,
  Grid3X3,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
  PhoneCall,
  CheckCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Scale,
  Truck,
} from 'lucide-react';
import MandiSpotGrid from './MandiSpotGrid';
import DepotCard from './DepotCard';
import { useLang } from '../context/LangContext';
import { useGeo } from '../context/GeoContext';

export const MarketplaceView = ({
  vendors = [],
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
  onOpenQr,
  onOpenShop,
  onRefreshVendors,
}) => {
  const { t, lang } = useLang();
  const { locationName, pincode, isGpsActive } = useGeo();

  const categories = [
    { id: 'All', label: t('cat.all'), icon: Layers, count: 'All Commodities', startPrice: 'Live Rates' },
    { id: 'Steel/Saria', label: t('cat.steel'), icon: Split, count: 'Primary & Ductile', startPrice: '₹52,400 / MT' },
    { id: 'Cement', label: t('cat.cement'), icon: Box, count: 'PPC 53G / OPC', startPrice: '₹315 / Bag' },
    { id: 'Sand', label: t('cat.sand'), icon: Hourglass, count: 'River & M-Sand', startPrice: '₹38 / cu.ft' },
    { id: 'Aggregate', label: t('cat.aggregate'), icon: CircleDot, count: '10mm & 20mm', startPrice: '₹24 / cu.ft' },
    { id: 'Bricks', label: t('cat.bricks'), icon: Grid3X3, count: 'Fly-Ash & AAC', startPrice: '₹6.50 / pc' },
  ];

  const quickSearches = [
    { label: 'TMT 550D', query: 'TMT' },
    { label: 'UltraTech PPC', query: 'UltraTech' },
    { label: 'M-Sand Zone II', query: 'Sand' },
    { label: '20mm Gitti', query: 'Aggregate' },
    { label: 'AAC Blocks', query: 'Bricks' },
  ];

  const materialBanners = {
    'Cement': {
      title: lang === 'hi' ? 'सीमेंट डिपो एवं थोक टर्मिनल' : 'Verified Portland Cement Terminals',
      desc: lang === 'hi' ? 'अल्ट्राटेक, एसीसी, अंबुजा 53 ग्रेड एवं PPC बैग्स सीधे डिपो भाव पर' : 'Direct ex-depot bag and bulk dispatches with IS 1489 / IS 269 test compliance.',
      image: '/materials-cement.jpg',
      tag: 'IS 1489 PPC / IS 269 OPC',
      features: ['Direct Terminal Stock', 'Moisture-Proof Bags', 'Zero Broker Margin'],
    },
    'Steel/Saria': {
      title: lang === 'hi' ? 'TMT सरिया रोलिंग मिल एवं डिपो' : 'TMT Rebars (Fe-550D) Direct Stockists',
      desc: lang === 'hi' ? 'SAIL, जिंदल और प्राइमरी मिल डक्टाइल सरिया — आईएस 1786 प्रमाणित' : 'High-ductility seismic resistance rebars directly dispatched from regional stockyards.',
      image: '/materials-steel.jpg',
      tag: 'IS 1786:2008 Fe-550D',
      features: ['Mill Test Certificate', 'Digital Weighbridge Slip', 'All Diameters 8mm-32mm'],
    },
    'Sand': {
      title: lang === 'hi' ? 'रेत खदान एवं वाश यार्ड' : 'Quarry-Direct River Sand & M-Sand',
      desc: lang === 'hi' ? 'जोन-II ट्रिपल-वाश गारा-मुक्त कंक्रीट और प्लास्टर रेत' : 'Triple-washed Zone-II sand for high-strength RCC casting and fine masonry.',
      image: '/materials-sand.jpg',
      tag: 'Zone-II Silt < 3%',
      features: ['Triple Washed', 'Zero Silt Content', 'Dumper Transit Available'],
    },
    'Aggregate': {
      title: lang === 'hi' ? 'ब्लू ग्रेनाइट क्रशर यार्ड' : 'Blue Granite Crushed Aggregates',
      desc: lang === 'hi' ? '10mm एवं 20mm कंक्रीट गिट्टी — 100% कंप्यूटराइज्ड कांटा तौल पर्ची' : 'Clean angular crushed stone for slab casting with calibrated weighbridge slips.',
      image: '/materials-aggregate.jpg',
      tag: '10mm & 20mm Graded Gitti',
      features: ['Machine Crushed Basalt', 'Weighbridge Certified', 'High Compressive Strength'],
    },
    'Bricks': {
      title: lang === 'hi' ? 'फ्लाई-ऐश ईंट एवं हल्के AAC ब्लॉक' : 'Fly-Ash Bricks & Lightweight AAC Blocks',
      desc: lang === 'hi' ? 'मानक क्लास-1 मॉड्यूलर ईंटें सीधे भट्ठे और फैक्ट्री से' : 'Class-1 modular bricks & autoclaved blocks with high compressive strength.',
      image: '/materials-bricks.jpg',
      tag: 'Class-1 Modular Standard',
      features: ['Kiln-Fired & AAC Blocks', 'Uniform Dimensions', 'Bulk Transit Direct'],
    },
    'All': {
      title: lang === 'hi' ? 'छत्तीसगढ़ प्रमाणित सप्लायर नेटवर्क' : 'Chhattisgarh Verified Supply Network',
      desc: lang === 'hi' ? 'भिलाई, रायपुर, बिलासपुर, कोरबा और रायगढ़ के प्रमाणित डिपो से सीधे भाव प्राप्त करें' : 'Browse verified local stockists across all structural construction commodities with zero broker margins.',
      image: '/construction-bg.jpg',
      tag: 'Direct Mill & Quarry Dispatches',
      features: ['Ex-Depot Mandi Pricing', 'Digital Weighbridge Verified', 'Immediate RFQ Direct Contact'],
    },
  };

  const activeBanner = materialBanners[selectedMaterial] || materialBanners['All'];

  return (
    <div className="w-full bg-slate-50 min-h-screen">
      
      {/* 1. Bright & Clean B2B Header & Search Bar (NO BLACK BOX) */}
      <section className="relative bg-gradient-to-b from-orange-50/60 via-white to-slate-50 border-b border-slate-200 py-8 sm:py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-4">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-[11px] sm:text-xs font-semibold mb-2 max-w-full">
                <CheckCircle className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>{t('hero.badge')}</span>
                <span className="text-orange-300 hidden sm:inline">•</span>
                <span className="flex items-center gap-1 text-slate-800 font-semibold">
                  <MapPin className="w-3 h-3 text-orange-600 shrink-0" />
                  {locationName.split('(')[0].split(',')[0].trim()} {isGpsActive ? `(${lang === 'hi' ? 'वर्तमान स्थान' : 'Current Location'})` : ''}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {t('hero.title')}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t('hero.subtitle')}
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-3 sm:gap-5 text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200 shadow-xs self-start md:self-auto">
              <div className="flex items-center gap-1">
                <span className="font-bold text-slate-900">{vendors.length}</span>
                <span>{t('list.depots')}</span>
              </div>
              <div className="h-4 w-px bg-slate-200" />
              <div className="flex items-center gap-1">
                <span className="font-bold text-slate-900">100%</span>
                <span>{lang === 'hi' ? 'सत्यापित' : 'Direct'}</span>
              </div>
              <div className="h-4 w-px bg-slate-200" />
              <div className="flex items-center gap-1">
                <span className="font-bold text-slate-900">0%</span>
                <span>{lang === 'hi' ? 'ब्रोकरेज' : 'Margin'}</span>
              </div>
            </div>
          </div>

          {/* Prominent White B2B Search Card */}
          <div className="bg-white p-2.5 sm:p-3 rounded-2xl shadow-sm border border-slate-300">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('hero.searchPlaceholder')}
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={selectedRadius}
                  onChange={(e) => setSelectedRadius(Number(e.target.value))}
                  className="flex-1 sm:flex-none px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer"
                >
                  <option value={15}>15 {t('list.km')}</option>
                  <option value={35}>35 {t('list.km')}</option>
                  <option value={60}>60 {t('list.km')}</option>
                  <option value={100}>100 {t('list.km')}</option>
                  <option value={250}>250 {t('list.km')} (All CG)</option>
                </select>

                <button
                  type="button"
                  onClick={() => onRefreshVendors && onRefreshVendors()}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors whitespace-nowrap flex items-center justify-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  <span>{t('hero.findBtn')}</span>
                </button>
              </div>
            </div>

            {/* Quick Keyword Pills */}
            <div className="flex items-center gap-1.5 flex-wrap pt-2 text-xs text-slate-500">
              <span className="font-medium text-slate-700">{lang === 'hi' ? 'त्वरित खोज:' : 'Popular:'}</span>
              {quickSearches.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setSearchQuery(item.query)}
                  className="px-2.5 py-0.5 rounded-md bg-slate-100 hover:bg-orange-50 hover:text-orange-700 text-slate-600 border border-slate-200 transition-colors text-xs font-medium"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 2. Commodity Categories Navigation Tabs */}
      <section className="bg-white border-b border-slate-200 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm sm:text-base text-slate-900">
              {lang === 'hi' ? 'निर्माण सामग्री चुनें' : 'Filter by Material Category'}
            </h2>
            {selectedMaterial !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedMaterial('All')}
                className="text-xs font-semibold text-orange-600 hover:text-orange-700 underline"
              >
                {t('list.clearFilters')}
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedMaterial === cat.id;

              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setSelectedMaterial(cat.id)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    isActive
                      ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500/20 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1.5">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        isActive ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-medium text-slate-400">
                      {cat.count}
                    </span>
                  </div>

                  <div>
                    <div className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">
                      {cat.label}
                    </div>
                    <div className="text-[11px] font-semibold text-orange-600 mt-0.5">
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
      <div className="bg-slate-100/70 border-b border-slate-200 py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="text-xs text-slate-600 w-full sm:w-auto">
            {t('list.showing')}{' '}
            <strong className="text-slate-900 font-bold">
              {vendors.length} {t('list.depots')}
            </strong>{' '}
            {t('list.within')} {selectedRadius} {t('list.km')}
            {selectedMaterial !== 'All' && (
              <span>
                {' '}• <strong className="text-orange-700">{selectedMaterial}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              {lang === 'hi' ? 'क्रम:' : 'Sort by:'}
            </span>
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 shadow-xs cursor-pointer"
            >
              <option value="distance_asc">{t('list.sortNearest')}</option>
              <option value="price_asc">{t('list.sortPrice')}</option>
              <option value="rating_desc">{t('list.sortRating')}</option>
              <option value="flash_deals">{t('list.sortDeals')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* 5. Depot Listings Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        
        {/* 
          IMPORTANT: THIS IS THE BANNER REQUESTED BY THE USER (REPLACING THE RED RECTANGLE IN SCREENSHOT)
          It uses the generated material image as a rich background with clean, high-contrast, light styling (NO PITCH BLACK BOX).
        */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-300 shadow-md bg-white">
          {/* Real Background Image with high-visibility cover */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-700 opacity-90"
            style={{ backgroundImage: `url(${activeBanner.image})` }}
          />
          {/* Crisp, light semi-transparent scrim so background image is fully appreciated while text remains 100% legible */}
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-white/40 backdrop-blur-[0.5px]" />

          {/* Banner Content */}
          <div className="relative z-10 p-5 sm:p-7 max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-600 text-white text-xs font-bold shadow-xs">
              <span>{activeBanner.tag}</span>
            </div>
            
            <h3 className="font-extrabold text-xl sm:text-2xl text-slate-900 leading-tight">
              {activeBanner.title}
            </h3>
            
            <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
              {activeBanner.desc}
            </p>

            <div className="flex items-center gap-2 pt-2 flex-wrap">
              {activeBanner.features?.map((feat, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/95 border border-slate-300 text-slate-800 text-[11px] font-semibold shadow-xs"
                >
                  <CheckCircle className="w-3 h-3 text-emerald-600" />
                  <span>{feat}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Error Notice */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
            <div className="space-y-1">
              <strong className="block font-bold">API Notice</strong>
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
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 animate-pulse"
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
          <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center space-y-3.5 max-w-xl mx-auto my-6 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              {t('list.noResults')}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t('list.noResultsHint')}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedRadius(250);
                  setSelectedMaterial('All');
                  setSearchQuery('');
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-orange-600 text-white font-semibold text-xs hover:bg-orange-700 transition-colors shadow-xs"
              >
                {t('list.expandRadius')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedMaterial('All');
                  setSearchQuery('');
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
              >
                {t('list.clearFilters')}
              </button>
            </div>
          </div>
        ) : (
          /* Real Data Grid with Verified Suppliers from MongoDB */
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>
                {lang === 'hi' ? 'सत्यापित डिपो एवं व्यापारी सूची:' : 'Verified Depots & Stockyards:'}
              </span>
              <span className="font-semibold text-slate-700">
                {vendors.length} {lang === 'hi' ? 'प्रदाता उपलब्ध' : 'Suppliers Available'}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {vendors.map((vendor) => (
                <DepotCard
                  key={vendor._id}
                  vendor={vendor}
                  selectedMaterial={selectedMaterial}
                  onOpenRfq={onOpenRfq}
                  onOpenCompare={onOpenCompare}
                  onOpenQr={onOpenQr}
                  onOpenShop={onOpenShop}
                  onVendorUpdated={onRefreshVendors}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketplaceView;
