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
      
      {/* 1. Bright & Clean B2B Hero Banner with Light Construction Background */}
      <section className="relative bg-gradient-to-b from-orange-50/70 via-white to-slate-100 border-b border-slate-200 py-12 sm:py-16 px-4 sm:px-6 overflow-hidden">
        {/* Subtle, bright background image showing civil construction works */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/construction-bg.jpg"
            alt="Civil construction site"
            className="w-full h-full object-cover object-center opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-white/60" />
        </div>

        <div className="relative max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 border border-orange-200 text-orange-800 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-orange-600" />
                <span>{lang === 'hi' ? 'छत्तीसगढ़ का सबसे बड़ा निर्माण बाज़ार' : "Chhattisgarh's Premier B2B Building Materials Network"}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight leading-tight">
                {lang === 'hi' ? (
                  <>
                    सीमेंट, सरिया, रेत और गिट्टी <br />
                    <span className="text-orange-600">सीधे यार्ड भाव</span> पर खरीदें
                  </>
                ) : (
                  <>
                    Buy Steel, Cement & Aggregates <br />
                    <span className="text-orange-600">Direct From Verified Yards</span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                {lang === 'hi'
                  ? 'ठेकेदारों, बिल्डरों और डेवलपर्स के लिए विश्वसनीय B2B प्लेटफॉर्म। भिलाई, रायपुर, बिलासपुर, कोरबा और रायगढ़ के प्रमाणित डिपो से सीधे भाव प्राप्त करें।'
                  : 'Connect directly with primary steel stockists, cement terminals, and crushed stone quarries across Bhilai, Raipur, Bilaspur, Korba, and Raigarh.'}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onNavigateMarketplace}
                  className="px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <Search className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'सामग्री बाज़ार देखें' : 'Explore Live Marketplace'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onNavigateEstimator}
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all shadow-xs"
                >
                  <Calculator className="w-4 h-4 text-orange-600" />
                  <span>{lang === 'hi' ? 'सामग्री कैलकुलेटर (BOQ)' : 'Civil Material Estimator'}</span>
                </button>
              </div>

              {/* Micro stats */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 max-w-xl text-xs text-slate-600">
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-slate-900">50+</div>
                  <div className="text-slate-500 text-[11px]">{lang === 'hi' ? 'वेरिफाइड डिपो' : 'Verified Yards'}</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-orange-600">0%</div>
                  <div className="text-slate-500 text-[11px]">{lang === 'hi' ? 'बिचौलिया कमीशन' : 'Brokerage / Margin'}</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-emerald-600">100%</div>
                  <div className="text-slate-500 text-[11px]">{lang === 'hi' ? 'कांटा पर्ची गारंटी' : 'Weighbridge Verified'}</div>
                </div>
              </div>

            </div>

            {/* Quick Procurement Card */}
            <div className="lg:col-span-4 bg-white rounded-2xl p-5 sm:p-6 text-slate-900 shadow-md border border-slate-200">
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
                        className="p-2 rounded-lg border border-slate-200 hover:border-orange-500 hover:bg-orange-50 text-xs font-semibold text-slate-800 text-left transition-colors"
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

      {/* 2. Visual Material Commodity Grid with REAL PRODUCT CARDS (Clean B2B look, NO BLACK BOXES) */}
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

        {/* 5 Real B2B Commodity Cards: Realistic Photo on Top, Clean White Content on Bottom */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {materials.map((m) => (
            <div
              key={m.id}
              onClick={() => {
                onSelectCategory(m.id);
                onNavigateMarketplace();
              }}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-orange-400 transition-all cursor-pointer group flex flex-col justify-between"
            >
              {/* Product Photo with Badge */}
              <div className="relative h-40 overflow-hidden bg-slate-100">
                <img
                  src={m.image}
                  alt={m.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 left-2">
                  <span className="px-2 py-0.5 rounded-md bg-white/95 text-slate-800 text-[10px] font-bold shadow-xs">
                    {m.badge}
                  </span>
                </div>
                <div className="absolute top-2 right-2">
                  <span className="px-2 py-0.5 rounded-md bg-orange-600 text-white text-[10px] font-semibold shadow-xs">
                    {m.tagline}
                  </span>
                </div>
              </div>

              {/* Card Details */}
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-snug group-hover:text-orange-600 transition-colors">
                    {m.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                    {m.spec}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium uppercase">
                      {lang === 'hi' ? 'यार्ड भाव:' : 'Spot Rate:'}
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="font-extrabold text-base sm:text-lg text-slate-900">
                        {m.price}
                      </span>
                      <span className="text-[11px] text-slate-500 font-semibold">
                        / {m.unit}
                      </span>
                    </div>
                  </div>

                  <span className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 group-hover:bg-orange-600 group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Regional Logistics & Weighbridge Banner with Sand & Quarry Background (Clean Light Banner) */}
      <section className="py-6 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="relative rounded-2xl overflow-hidden p-6 sm:p-10 border border-slate-300 shadow-sm bg-white">
          {/* Background Image: Sand quarry stockpile */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-85"
            style={{ backgroundImage: "url('/materials-sand.jpg')" }}
          />
          {/* Crisp, light semi-transparent scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/50 backdrop-blur-[0.5px]" />

          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
              <Truck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{lang === 'hi' ? 'सीधी खदान एवं मिल आपूर्ति' : 'Quarry & Mill Logistics Network'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight">
              {lang === 'hi'
                ? 'कांटा तौल पर्ची के साथ सीधी साइट डिलीवरी'
                : 'Zero-Dispute Transit Dispatches with Computerized Slips'}
            </h2>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
              {lang === 'hi'
                ? 'भिलाई, रायपुर, बिलासपुर, कोरबा और रायगढ़ के सभी निर्माण स्थलों पर प्रमाणित लोड और सही वजन की गारंटी।'
                : 'Every truck dispatch of sand, steel, and crushed stone includes an unalterable computerized weighbridge slip ensuring you get 100% of the material you pay for.'}
            </p>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onNavigateMarketplace}
                className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 shadow-xs transition-colors"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {valueProps.map((vp, i) => {
              const Icon = vp.icon;
              return (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 hover:border-slate-300 transition-colors"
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

      {/* 5. Civil Estimator Teaser with Steel & Concrete Background Banner (Clean Light Banner) */}
      <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="relative rounded-2xl overflow-hidden p-6 sm:p-10 border border-slate-300 shadow-sm bg-white">
          {/* Background Image: TMT Steel Rebar */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-85"
            style={{ backgroundImage: "url('/materials-steel.jpg')" }}
          />
          {/* Light Orange/Warm Scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-orange-50/70 backdrop-blur-[0.5px]" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-semibold">
                IS 456 & CPWD Standards
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                {lang === 'hi'
                  ? 'अपने निर्माण कार्य के लिए सटीक सामग्री का अनुमान लगाएं'
                  : 'Calculate Exact Bill of Quantities (BOQ) Before Buying'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                {lang === 'hi'
                  ? 'स्लैब ढलाई, 1000 वर्ग फुट मकान, या बाउंड्री वॉल के लिए आवश्यक सीमेंट बोरियों और सरिया टन का तुरंत हिसाब निकालें।'
                  : 'Enter your plot dimensions to calculate exact metric tons of steel, bags of cement, and truckloads of sand and stone according to civil engineering schedules.'}
              </p>
            </div>

            <div className="flex-shrink-0">
              <button
                type="button"
                onClick={onNavigateEstimator}
                className="px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-xs transition-colors"
              >
                <Calculator className="w-4 h-4" />
                <span>{lang === 'hi' ? 'कैलकुलेटर शुरू करें' : 'Open BOQ Estimator'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default LandingPageView;
