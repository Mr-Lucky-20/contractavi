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
} from 'lucide-react';
import MandiSpotGrid from './MandiSpotGrid';
import DepotCard from './DepotCard';
import { useLang } from '../context/LangContext';
import { useGeo } from '../context/GeoContext';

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
  const { t, lang } = useLang();
  const { locationName, isGpsActive } = useGeo();

  const categories = [
    { id: 'All', label: t('cat.all'), icon: Layers, count: '50+ Items', startPrice: 'Best Spot', img: '/construction-bg.jpg' },
    { id: 'Cement', label: t('cat.cement'), icon: Box, count: '12 Brands', startPrice: '₹315 / Bag', img: '/materials-cement.jpg' },
    { id: 'Steel/Saria', label: t('cat.steel'), icon: Split, count: 'Fe-550D', startPrice: '₹52,400 / MT', img: '/materials-steel.jpg' },
    { id: 'Sand', label: t('cat.sand'), icon: Hourglass, count: 'Zone-II Clean', startPrice: '₹38 / cu.ft', img: '/materials-sand.jpg' },
    { id: 'Aggregate', label: t('cat.aggregate'), icon: CircleDot, count: '10mm/20mm', startPrice: '₹24 / cu.ft', img: '/materials-aggregate.jpg' },
    { id: 'Bricks', label: t('cat.bricks'), icon: Grid3X3, count: 'Fly-Ash / Red', startPrice: '₹6.50 / pc', img: '/materials-bricks.jpg' },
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
    },
    'Steel/Saria': {
      title: lang === 'hi' ? 'TMT सरिया रोलिंग मिल एवं डिपो' : 'TMT Rebars (Fe-550D) Direct Stockists',
      desc: lang === 'hi' ? 'SAIL, जिंदल और प्राइमरी मिल डक्टाइल सरिया — आईएस 1786 प्रमाणित' : 'High-ductility seismic resistance rebars directly dispatched from regional stockyards.',
      image: '/materials-steel.jpg',
      tag: 'IS 1786:2008 Fe-550D',
    },
    'Sand': {
      title: lang === 'hi' ? 'रेत खदान एवं वाश यार्ड' : 'Quarry-Direct River Sand & M-Sand',
      desc: lang === 'hi' ? 'जोन-II ट्रिपल-वाश गारा-मुक्त कंक्रीट और प्लास्टर रेत' : 'Triple-washed Zone-II sand for high-strength RCC casting and fine masonry.',
      image: '/materials-sand.jpg',
      tag: 'Zone-II Silt < 3%',
    },
    'Aggregate': {
      title: lang === 'hi' ? 'ब्लू ग्रेनाइट क्रशर यार्ड' : 'Blue Granite Crushed Aggregates',
      desc: lang === 'hi' ? '10mm एवं 20mm कंक्रीट गिट्टी — 100% कंप्यूटराइज्ड कांटा तौल पर्ची' : 'Clean angular crushed stone for slab casting with calibrated weighbridge slips.',
      image: '/materials-aggregate.jpg',
      tag: '10mm & 20mm Graded Gitti',
    },
    'Bricks': {
      title: lang === 'hi' ? 'फ्लाई-ऐश ईंट एवं हल्के AAC ब्लॉक' : 'Fly-Ash Bricks & Lightweight AAC Blocks',
      desc: lang === 'hi' ? 'मानक क्लास-1 मॉड्यूलर ईंटें सीधे भट्ठे और फैक्ट्री से' : 'Class-1 modular bricks & autoclaved blocks with high compressive strength.',
      image: '/materials-bricks.jpg',
      tag: 'Class-1 Modular Standard',
    },
    'All': {
      title: lang === 'hi' ? 'छत्तीसगढ़ प्रमाणित सप्लायर नेटवर्क' : 'Chhattisgarh Verified Supply Network',
      desc: lang === 'hi' ? 'भिलाई, रायपुर, बिलासपुर, कोरबा और रायगढ़ के प्रमाणित डिपो से सीधे भाव प्राप्त करें' : 'Browse verified local stockists across all structural construction commodities with zero broker margins.',
      image: '/construction-bg.jpg',
      tag: 'Direct Mill & Quarry Dispatches',
    },
  };

  const activeBanner = materialBanners[selectedMaterial] || materialBanners['All'];

  return (
    <div className="w-full">
      {/* 1. Real B2B Hero Banner with Construction Background Image */}
      <section className="relative bg-slate-900 text-white overflow-hidden border-b border-slate-800">
        {/* Background Image with Dark Professional Gradient Scrim */}
        <div className="absolute inset-0">
          <img
            src="/construction-bg.jpg"
            alt="Construction site background"
            className="w-full h-full object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-slate-900/70" />
        </div>

        {/* Hero Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="max-w-3xl space-y-4">
            
            {/* Top pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-medium">
              <CheckCircle className="w-3.5 h-3.5 text-orange-400" />
              <span>{t('hero.badge')}</span>
              <span className="text-orange-400/50">•</span>
              <span className="text-slate-300 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-orange-400" />
                {locationName.split(',')[0]} {isGpsActive ? `(${lang === 'hi' ? 'वर्तमान स्थान' : 'Current Location'})` : ''}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {t('hero.title')}
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {t('hero.subtitle')}
            </p>

            {/* Prominent White B2B Search Card */}
            <div className="pt-2">
              <div className="bg-white p-2.5 sm:p-3 rounded-2xl shadow-xl border border-slate-200 text-slate-900">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t('hero.searchPlaceholder')}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 transition-colors"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={selectedRadius}
                      onChange={(e) => setSelectedRadius(Number(e.target.value))}
                      className="px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer"
                    >
                      <option value={15}>15 {t('list.km')}</option>
                      <option value={25}>25 {t('list.km')}</option>
                      <option value={35}>35 {t('list.km')}</option>
                      <option value={50}>50 {t('list.km')}</option>
                      <option value={100}>100 {t('list.km')}</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => onRefreshVendors && onRefreshVendors()}
                      className="px-5 py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors whitespace-nowrap flex items-center justify-center gap-1.5"
                    >
                      <Search className="w-4 h-4" />
                      <span>{t('hero.findBtn')}</span>
                    </button>
                  </div>
                </div>

                {/* Quick Filters */}
                <div className="flex items-center gap-1.5 flex-wrap pt-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{lang === 'hi' ? 'त्वरित खोज:' : 'Popular:'}</span>
                  {quickSearches.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setSearchQuery(item.query)}
                      className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-orange-50 hover:text-orange-700 text-slate-600 border border-slate-200 transition-colors text-xs"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="flex items-center gap-6 pt-1 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="font-semibold text-white">50+</span>
                <span>{t('hero.stat1')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-400" />
                <span className="font-semibold text-white">Daily</span>
                <span>{t('hero.stat2')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                <span className="font-semibold text-white">Weighbridge</span>
                <span>{t('hero.stat3')}</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Commodity Categories Navigation */}
      <section className="bg-white border-b border-slate-200 py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base sm:text-lg text-slate-900">
              {lang === 'hi' ? 'निर्माण सामग्री चुनें' : 'Construction Material Categories'}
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

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedMaterial === cat.id;

              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setSelectedMaterial(cat.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                    isActive
                      ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500/20 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isActive ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-medium text-slate-400">
                      {cat.count}
                    </span>
                  </div>

                  <div>
                    <div className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">
                      {cat.label}
                    </div>
                    <div className="text-xs font-semibold text-orange-600 mt-1">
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
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 shadow-xs cursor-pointer"
            >
              <option value="distance_asc">{t('list.sortNearest')}</option>
              <option value="price_asc">{t('list.sortPrice')}</option>
              <option value="rating_desc">{t('list.sortRating')}</option>
              <option value="flash_deals">{t('list.sortDeals')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* 5. Depot Listings Section with Material Spotlight Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Dynamic Commodity Spotlight Banner with Generated Image Background */}
        <div className="relative rounded-3xl overflow-hidden mb-8 p-6 sm:p-8 text-white shadow-lg">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-700"
            style={{ backgroundImage: `url(${activeBanner.image})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-900/75" />

          <div className="relative z-10 max-w-2xl space-y-2">
            <span className="px-2.5 py-1 rounded-full bg-orange-600 text-white text-[10px] font-bold tracking-wider inline-block">
              {activeBanner.tag}
            </span>
            <h3 className="font-extrabold text-xl sm:text-2xl text-white leading-tight">
              {activeBanner.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {activeBanner.desc}
            </p>
          </div>
        </div>

        {/* Error Notice */}
        {error && (
          <div className="p-4 mb-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-3">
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
          <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center space-y-3.5 max-w-xl mx-auto my-6 shadow-sm">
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
                  setSelectedRadius(100);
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
