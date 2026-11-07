import React from 'react';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  MapPin,
  Truck,
  Calculator,
  Building2,
  CheckCircle2,
  Boxes,
  Zap,
  PhoneCall,
  HardHat,
  Scale,
  Sparkles,
} from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useGeo } from '../context/GeoContext';

export const LandingPageView = ({
  onNavigateMarketplace,
  onNavigateEstimator,
  onNavigateSupplier,
  onSelectCategory,
  onOpenUserLogin,
  onOpenSupplierLogin,
}) => {
  const { t, lang } = useLang();
  const { locationName } = useGeo();

  const materials = [
    {
      id: 'Steel/Saria',
      name: lang === 'hi' ? 'TMT सरिया (Fe-550D)' : 'TMT Steel Rebar (Fe-550D)',
      price: '₹52,400',
      unit: 'MT',
      image: '/materials-steel.jpg',
      spec: 'SAIL, Jindal & Primary Mills',
      badge: lang === 'hi' ? 'उच्च मांग' : 'High Demand',
      tagline: lang === 'hi' ? 'रोलिंग मिल डायरेक्ट' : 'Mill Direct Dispatch',
    },
    {
      id: 'Cement',
      name: lang === 'hi' ? 'सीमेंट (PPC / OPC 53G)' : 'Portland Cement (PPC/OPC)',
      price: '₹315',
      unit: lang === 'hi' ? 'बोरी (50kg)' : 'Bag (50kg)',
      image: '/materials-cement.jpg',
      spec: 'UltraTech, ACC, Ambuja Grade',
      badge: lang === 'hi' ? 'दैनिक भाव' : 'Daily Rates',
      tagline: lang === 'hi' ? 'थोक टर्मिनल' : 'Bulk Terminal Stock',
    },
    {
      id: 'Sand',
      name: lang === 'hi' ? 'रेत (रिवर सैंड / M-सैंड)' : 'Construction Sand (River/M-Sand)',
      price: '₹38',
      unit: 'cu.ft',
      image: '/materials-sand.jpg',
      spec: 'Zone-II Silt-Free Clean Grade',
      badge: lang === 'hi' ? 'क्वेरी डायरेक्ट' : 'Quarry Direct',
      tagline: lang === 'hi' ? 'ट्रिपल-वाश ग्रेड' : 'Triple-Washed Sand',
    },
    {
      id: 'Aggregate',
      name: lang === 'hi' ? 'गिट्टी (10mm / 20mm)' : 'Crushed Aggregate (10/20mm)',
      price: '₹24',
      unit: 'cu.ft',
      image: '/materials-aggregate.jpg',
      spec: 'Machine-Crushed Blue Granite',
      badge: lang === 'hi' ? 'तौल पर्ची' : 'Weighbridge Slip',
      tagline: lang === 'hi' ? 'कांटा पर्ची गारंटी' : 'Digital Weighbridge',
    },
    {
      id: 'Bricks',
      name: lang === 'hi' ? 'फ्लाई ऐश ईंट एवं AAC ब्लॉक' : 'Bricks & AAC Lightweight Blocks',
      price: '₹6.50',
      unit: lang === 'hi' ? 'प्रति नग' : 'per piece',
      image: '/materials-bricks.jpg',
      spec: 'Class-1 Modular Strength',
      badge: lang === 'hi' ? 'थोक भाव' : 'Bulk Rate',
      tagline: lang === 'hi' ? 'फैक्ट्री डायरेक्ट' : 'Factory Direct',
    },
  ];

  const valueProps = [
    {
      icon: Scale,
      title: lang === 'hi' ? 'सीधे यार्ड भाव — शून्य बिचौलिया' : 'Direct Yard Rates — 0% Middleman',
      desc: lang === 'hi'
        ? 'सीधे प्राइमरी रोलिंग मिल, सीमेंट डिपो और क्रशर यार्ड से थोक भाव पर सामग्री खरीदें।'
        : 'Procure construction supplies directly from verified regional stockists and quarries at ex-depot prices.',
    },
    {
      icon: ShieldCheck,
      title: lang === 'hi' ? 'सत्यापित तौल पर्ची एवं मानक' : 'Calibrated Weighbridge Slips',
      desc: lang === 'hi'
        ? 'प्रत्येक लोड के साथ डिजिटल कांटा पर्ची और IS 456 / BIS गुणवत्ता परीक्षण रिपोर्ट।'
        : 'Guaranteed dispatch volume backed by computerized weighbridge receipts and IS 456 test certificates.',
    },
    {
      icon: Truck,
      title: lang === 'hi' ? 'तेज़ साइट डिलीवरी' : 'Transit Fleet & Site Delivery',
      desc: lang === 'hi'
        ? 'भिलाई, रायपुर, बिलासपुर, कोरबा और रायगढ़ के औद्योगिक क्षेत्रों में 24-48 घंटे में सीधी आपूर्ति।'
        : 'GPS-coordinated transit fleets delivering directly to contractor job sites across Chhattisgarh industrial corridors.',
    },
    {
      icon: Calculator,
      title: lang === 'hi' ? 'स्मार्ट सिविल कैलकुलेटर' : 'Engineered BOQ Estimator',
      desc: lang === 'hi'
        ? 'अपने प्लॉट साइज़ के आधार पर आवश्यक सीमेंट, सरिया और गिट्टी का 30 सेकंड में सटीक अनुमान लगाएं।'
        : 'Calculate exact structural tonnage and thumb-rule quantities according to CPWD schedule of rates.',
    },
  ];

  return (
    <div className="w-full bg-slate-50 text-slate-900">
      
      {/* 1. Hero Banner with Construction Background */}
      <section className="relative bg-slate-950 text-white overflow-hidden py-14 sm:py-20 border-b border-slate-800">
        <div className="absolute inset-0">
          <img
            src="/construction-bg.jpg"
            alt="Heavy civil construction works"
            className="w-full h-full object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-900/70" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-orange-400" />
                <span>{lang === 'hi' ? 'छत्तीसगढ़ का सबसे बड़ा निर्माण बाज़ार' : "Chhattisgarh's Premier B2B Building Materials Network"}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                {lang === 'hi' ? (
                  <>
                    सीमेंट, सरिया, रेत और गिट्टी <br />
                    <span className="text-orange-500">सीधे यार्ड भाव</span> पर खरीदें
                  </>
                ) : (
                  <>
                    Buy Steel, Cement & Aggregates <br />
                    <span className="text-orange-500">Direct From Verified Yards</span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {lang === 'hi'
                  ? 'ठेकेदारों, बिल्डरों और डेवलपर्स के लिए विश्वसनीय प्लेटफॉर्म। सत्यापित डिपो खोजें, दैनिक मंडी भाव की तुलना करें और तुरंत कोटेशन प्राप्त करें।'
                  : 'Connect directly with primary steel stockists, cement terminals, and crushed stone quarries across Bhilai, Raipur, Bilaspur, Korba, and Raigarh.'}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onNavigateMarketplace}
                  className="px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <Search className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'सामग्री बाज़ार देखें' : 'Explore Live Marketplace'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onNavigateEstimator}
                  className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all"
                >
                  <Calculator className="w-4 h-4 text-orange-400" />
                  <span>{lang === 'hi' ? 'सामग्री कैलकुलेटर (BOQ)' : 'Civil Material Estimator'}</span>
                </button>
              </div>

              {/* Micro stats */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/80 max-w-xl text-xs text-slate-300">
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-white">50+</div>
                  <div className="text-slate-400 text-[11px]">{lang === 'hi' ? 'वेरिफाइड डिपो' : 'Verified Yards'}</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-orange-400">0%</div>
                  <div className="text-slate-400 text-[11px]">{lang === 'hi' ? 'बिचौलिया कमीशन' : 'Brokerage / Margin'}</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-emerald-400">100%</div>
                  <div className="text-slate-400 text-[11px]">{lang === 'hi' ? 'कांटा पर्ची गारंटी' : 'Weighbridge Verified'}</div>
                </div>
              </div>

            </div>

            {/* Quick Procurement Box */}
            <div className="lg:col-span-4 bg-white/95 backdrop-blur-md rounded-2xl p-5 sm:p-6 text-slate-900 shadow-2xl border border-white/20">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900">
                    {lang === 'hi' ? 'तुरंत भाव खोजें' : 'Quick Rate Finder'}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {lang === 'hi' ? 'अपने साइट के पास डिपो ढूंढें' : 'Find yards near your site'}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                  LIVE
                </span>
              </div>

              <div className="space-y-3 pt-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    {lang === 'hi' ? 'सामग्री श्रेणी' : 'Commodity'}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {['Cement', 'Steel/Saria', 'Sand', 'Aggregate'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          onSelectCategory(cat);
                          onNavigateMarketplace();
                        }}
                        className="p-2 rounded-lg border border-slate-200 hover:border-orange-500 hover:bg-orange-50 text-xs font-medium text-slate-800 text-left transition-colors"
                      >
                        {cat === 'Steel/Saria' ? 'TMT Steel' : cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onNavigateMarketplace}
                    className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs transition-colors shadow-xs"
                  >
                    {lang === 'hi' ? 'सारे डिपो ब्राउज़ करें' : 'Browse All Nearby Yards'}
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={onOpenUserLogin}
                    className="text-orange-600 hover:underline font-semibold"
                  >
                    {lang === 'hi' ? 'खरीदार लॉगिन' : 'Contractor Login'}
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={onOpenSupplierLogin}
                    className="text-slate-600 hover:text-slate-900 font-semibold"
                  >
                    {lang === 'hi' ? 'डिपो मालिक पोर्टल' : 'Supplier Portal'}
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* 2. Visual Material Commodity Grid with FULL IMAGE BACKGROUND CARDS */}
      <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-orange-600 uppercase tracking-wider block">
              {lang === 'hi' ? 'मुख्य निर्माण सामग्रियां' : 'Primary Construction Commodities'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              {lang === 'hi' ? 'सामग्री कैटलॉग एवं आज के थोक भाव' : 'Materials Catalog & Spot Benchmarks'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onNavigateMarketplace}
            className="text-xs font-semibold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>{lang === 'hi' ? 'सभी 50+ सामग्रियां देखें' : 'View all items in marketplace'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 5 Material Cards each with full realistic photo as background */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {materials.map((m) => (
            <div
              key={m.id}
              onClick={() => {
                onSelectCategory(m.id);
                onNavigateMarketplace();
              }}
              className="relative min-h-[290px] rounded-3xl overflow-hidden p-5 flex flex-col justify-between group shadow-sm hover:shadow-xl hover:ring-2 hover:ring-orange-500 transition-all duration-300 cursor-pointer text-white"
            >
              {/* Full Background Image */}
              <div
                className="absolute inset-0 bg-cover bg-center group-hover:scale-108 transition-transform duration-700"
                style={{ backgroundImage: `url(${m.image})` }}
              />
              {/* Multi-layered Dark/Warm Gradient Scrim for crystal clear readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-900/30 group-hover:via-slate-950/60 transition-colors" />

              {/* Top Row: Badge & Category */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-orange-600/90 backdrop-blur-xs text-white text-[10px] font-bold tracking-wide shadow-sm">
                  {m.badge}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-black/50 backdrop-blur-xs text-slate-300 text-[10px] font-medium">
                  {m.tagline}
                </span>
              </div>

              {/* Bottom Content */}
              <div className="relative z-10 space-y-3 pt-8">
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-white leading-tight group-hover:text-orange-400 transition-colors">
                    {m.name}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-1">
                    {m.spec}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/20 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-300 uppercase block font-medium">
                      {lang === 'hi' ? 'यार्ड भाव:' : 'Spot Rate:'}
                    </span>
                    <span className="font-black text-xl text-white">
                      {m.price}
                    </span>
                    <span className="text-xs text-orange-300 ml-1 font-semibold">/ {m.unit}</span>
                  </div>
                  <span className="w-8 h-8 rounded-xl bg-orange-600 group-hover:bg-white text-white group-hover:text-orange-600 flex items-center justify-center transition-colors shadow-md">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Regional Logistics & Weighbridge Banner with Sand & Quarry Background */}
      <section className="py-6 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden p-8 sm:p-12 text-white shadow-xl">
          {/* Background Image: Sand quarry stockpile */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/materials-sand.jpg')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-900/80" />

          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
              <Truck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{lang === 'hi' ? 'सीधी खदान एवं मिल आपूर्ति' : 'Quarry & Mill Logistics Network'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              {lang === 'hi'
                ? 'कांटा तौल पर्ची के साथ सीधी साइट डिलीवरी'
                : 'Zero-Dispute Transit Dispatches with Computerized Slips'}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'भिलाई, रायपुर, बिलासपुर, कोरबा और रायगढ़ के सभी निर्माण स्थलों पर प्रमाणित लोड और सही वजन की गारंटी।'
                : 'Every truck dispatch of sand, steel, and crushed stone includes an unalterable computerized weighbridge slip ensuring you get 100% of the material you pay for.'}
            </p>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onNavigateMarketplace}
                className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <span>{lang === 'hi' ? 'डिपो दूरी व डिलीवरी देखें' : 'Check Fleet & Delivery Radius'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Why Contractors & Developers Choose BUILDPLUS */}
      <section className="bg-white border-y border-slate-200 py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">
              {lang === 'hi' ? 'विश्वास एवं पारदर्शिता' : 'Guaranteed Transparency'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {lang === 'hi' ? 'BUILDPLUS से सामग्री क्यों खरीदें?' : 'Why Contractors Buy Through BUILDPLUS'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {lang === 'hi'
                ? 'पारंपरिक दलालों और मनमाने दामों को अलविदा कहें। सीधे प्रमाणित स्रोतों से सामग्री प्राप्त करें।'
                : 'Replace opaque distributor chains with transparent yard pricing and direct weighbridge dispatches.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {valueProps.map((vp, i) => {
              const Icon = vp.icon;
              return (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 hover:border-slate-300 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 leading-snug">{vp.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{vp.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Civil Estimator Teaser with Steel & Concrete Background Banner */}
      <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden p-8 sm:p-12 shadow-2xl text-white">
          {/* Background Image: TMT Steel Rebar */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/materials-steel.jpg')" }}
          />
          {/* Vibrant Orange & Dark Scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-orange-950/95 via-orange-900/90 to-orange-800/80" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold">
                IS 456 & CPWD Standards
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                {lang === 'hi'
                  ? 'साइट के लिए सामग्री का सटीक अनुमान लगाएं'
                  : 'Need Exact Material Estimates Before Ordering?'}
              </h2>
              <p className="text-sm text-orange-100 leading-relaxed">
                {lang === 'hi'
                  ? 'हमारे स्मार्ट सिविल कैलकुलेटर से अपने प्लॉट के लिए आवश्यक सीमेंट बोरियों, सरिया टनेज, और रेत-गिट्टी की मात्रा 30 सेकंड में निकालें।'
                  : 'Use our civil engineering estimator to generate a thumb-rule Bill of Quantities (BOQ) with live market budgeting.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onNavigateEstimator}
              className="px-6 py-3.5 rounded-xl bg-white hover:bg-orange-50 text-orange-700 font-bold text-sm inline-flex items-center gap-2 shadow-lg transition-colors whitespace-nowrap self-start lg:self-center"
            >
              <Calculator className="w-4 h-4 text-orange-600" />
              <span>{lang === 'hi' ? 'कैलकुलेटर शुरू करें' : 'Open BOQ Calculator'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. Supplier / Depot Owner Onboarding Banner with Aggregate & Warehouse Background */}
      <section className="relative py-14 px-4 sm:px-6 border-t border-slate-800 text-white overflow-hidden">
        {/* Background Image: Crushed aggregate bays & tipper */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/materials-aggregate.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-900/85" />

        <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-orange-400 text-xs font-semibold uppercase tracking-wider block">
              {lang === 'hi' ? 'सप्लायर एवं डिपो नेटवर्क' : 'For Yard & Quarry Owners'}
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              {lang === 'hi'
                ? 'क्या आपका सीमेंट डिपो या स्टील यार्ड है?'
                : 'Are You a Steel Stockist or Cement Depot Owner?'}
            </h3>
            <p className="text-xs text-slate-300 max-w-xl">
              {lang === 'hi'
                ? 'BUILDPLUS पर अपना यार्ड रजिस्टर करें, दैनिक भाव अपडेट करें और सत्यापित ठेकेदारों से सीधे RFQ प्राप्त करें।'
                : 'Join our verified supply network to broadcast daily spot rates and receive high-volume contractor procurement requests.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSupplierLogin}
            className="px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap shadow-lg"
          >
            <Building2 className="w-4 h-4" />
            <span>{lang === 'hi' ? 'डिपो रजिस्टर करें' : 'Register Your Yard'}</span>
          </button>
        </div>
      </section>

    </div>
  );
};

export default LandingPageView;
