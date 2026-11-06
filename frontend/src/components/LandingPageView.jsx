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
    },
    {
      id: 'Cement',
      name: lang === 'hi' ? 'सीमेंट (PPC / OPC 53G)' : 'Portland Cement (PPC/OPC)',
      price: '₹315',
      unit: lang === 'hi' ? 'बोरी (50kg)' : 'Bag (50kg)',
      image: '/materials-cement.jpg',
      spec: 'UltraTech, ACC, Ambuja Grade',
      badge: lang === 'hi' ? 'दैनिक भाव' : 'Daily Rates',
    },
    {
      id: 'Sand',
      name: lang === 'hi' ? 'रेत (रिवर सैंड / M-सैंड)' : 'Construction Sand (River/M-Sand)',
      price: '₹38',
      unit: 'cu.ft',
      image: '/materials-sand.jpg',
      spec: 'Zone-II Silt-Free Clean Grade',
      badge: lang === 'hi' ? 'क्वेरी डायरेक्ट' : 'Quarry Direct',
    },
    {
      id: 'Aggregate',
      name: lang === 'hi' ? 'गिट्टी (10mm / 20mm)' : 'Crushed Aggregate (10/20mm)',
      price: '₹24',
      unit: 'cu.ft',
      image: '/materials-aggregate.jpg',
      spec: 'Machine-Crushed Blue Granite',
      badge: lang === 'hi' ? 'तौल पर्ची' : 'Weighbridge Slip',
    },
    {
      id: 'Bricks',
      name: lang === 'hi' ? 'फ्लाई ऐश ईंट एवं AAC ब्लॉक' : 'Bricks & AAC Lightweight Blocks',
      price: '₹6.50',
      unit: lang === 'hi' ? 'प्रति नग' : 'per piece',
      image: '/materials-bricks.jpg',
      spec: 'Class-1 Modular Strength',
      badge: lang === 'hi' ? 'थोक भाव' : 'Bulk Rate',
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
      
      {/* 1. Hero Banner */}
      <section className="relative bg-slate-950 text-white overflow-hidden py-14 sm:py-20 border-b border-slate-800">
        <div className="absolute inset-0">
          <img
            src="/construction-bg.jpg"
            alt="Heavy civil construction works"
            className="w-full h-full object-cover object-center opacity-25"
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

      {/* 2. Visual Material Commodity Grid with Generated Photos */}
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

        {/* The 5 Material Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {materials.map((m) => (
            <div
              key={m.id}
              onClick={() => {
                onSelectCategory(m.id);
                onNavigateMarketplace();
              }}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-orange-400 transition-all cursor-pointer flex flex-col group"
            >
              {/* Material Image */}
              <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                <img
                  src={m.image}
                  alt={m.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-semibold">
                  {m.badge}
                </span>
              </div>

              {/* Content */}
              <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-orange-600 transition-colors leading-tight">
                    {m.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{m.spec}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">{lang === 'hi' ? 'यार्ड भाव:' : 'Spot Rate:'}</span>
                    <span className="font-bold text-base text-slate-900">
                      {m.price}
                    </span>
                    <span className="text-[11px] text-slate-500 ml-1">/ {m.unit}</span>
                  </div>
                  <span className="p-1.5 rounded-lg bg-orange-50 text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Why Contractors & Developers Choose BUILDPLUS */}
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

      {/* 4. Civil Estimator Teaser */}
      <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="rounded-3xl bg-gradient-to-br from-orange-600 to-orange-700 text-white p-8 sm:p-12 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold">
              IS 456 & CPWD Standards
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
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
            className="px-6 py-3.5 rounded-xl bg-white hover:bg-orange-50 text-orange-700 font-bold text-sm inline-flex items-center gap-2 shadow-lg transition-colors whitespace-nowrap"
          >
            <Calculator className="w-4 h-4 text-orange-600" />
            <span>{lang === 'hi' ? 'कैलकुलेटर शुरू करें' : 'Open BOQ Calculator'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 5. Supplier / Depot Owner Onboarding Callout */}
      <section className="bg-slate-900 text-white py-12 px-4 sm:px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="text-orange-400 text-xs font-semibold uppercase tracking-wider">
              {lang === 'hi' ? 'सप्लायर एवं डिपो नेटवर्क' : 'For Yard & Quarry Owners'}
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              {lang === 'hi'
                ? 'क्या आपका सीमेंट डिपो या स्टील यार्ड है?'
                : 'Are You a Steel Stockist or Cement Depot Owner?'}
            </h3>
            <p className="text-xs text-slate-400 max-w-xl">
              {lang === 'hi'
                ? 'BUILDPLUS पर अपना यार्ड रजिस्टर करें, दैनिक भाव अपडेट करें और सत्यापित ठेकेदारों से सीधे RFQ प्राप्त करें।'
                : 'Join our verified supply network to broadcast daily spot rates and receive high-volume contractor procurement requests.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSupplierLogin}
            className="px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm"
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
