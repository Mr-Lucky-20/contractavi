import React from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Calculator,
  Scale,
  PhoneCall,
  MapPin,
  ChevronRight,
  Star,
  HardHat,
  Layers,
  Hammer,
} from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useGeo } from '../context/GeoContext';
import ConstructionHeroTitle from './ConstructionHeroTitle';

export const LandingPageView = ({
  onNavigateMarketplace,
  onNavigateEstimator,
  onNavigateOrders,
  onSelectCategory,
  onOpenUserLogin,
  onOpenSupplierLogin,
}) => {
  const { lang } = useLang();
  const { locationName } = useGeo();

  const highlights = [
    {
      icon: Scale,
      title: lang === 'hi' ? 'सीधे यार्ड भाव — शून्य बिचौलिया' : 'Direct Yard Rates Everywhere',
      desc: lang === 'hi'
        ? 'सीधे प्राइमरी रोलिंग मिल, सीमेंट डिपो और क्रशर यार्ड से थोक भाव पर सामग्री खरीदें।'
        : 'Every depot is verified for ex-yard wholesale pricing so your site gets primary mill rates without broker markups.',
      action: () => onNavigateMarketplace(),
    },
    {
      icon: ShieldCheck,
      title: lang === 'hi' ? 'सत्यापित तौल पर्ची एवं मानक' : 'Weighbridge Verified Loads',
      desc: lang === 'hi'
        ? 'प्रत्येक लोड के साथ डिजिटल कांटा पर्ची और IS 456 / BIS गुणवत्ता परीक्षण रिपोर्ट।'
        : 'Guaranteed dispatch volume backed by computerized weighbridge receipts and IS 456 compliance.',
      action: () => onNavigateMarketplace(),
    },
    {
      icon: Calculator,
      title: lang === 'hi' ? 'स्मार्ट सिविल BOQ कैलकुलेटर' : 'Just a Click Away Estimation',
      desc: lang === 'hi'
        ? 'अपने प्लॉट साइज़ के आधार पर आवश्यक सीमेंट, सरिया (kg) और रेत (m³) का सटीक अनुमान लगाएं।'
        : 'Calculate exact steel tonnage, cement bags, and sand cubic meters in seconds before placing your order.',
      action: () => onNavigateEstimator(),
    },
  ];

  const materials = [
    {
      id: 'Steel/Saria',
      name: lang === 'hi' ? 'TMT सरिया (Fe-550D)' : 'TMT Steel Rebar (Fe-550D)',
      price: '₹52.4 / kg',
      subPrice: '₹52,400 / MT',
      image: '/materials-steel.jpg',
      spec: 'SAIL, Jindal & Primary Mills',
      location: 'Bhilai & Raipur Yards',
    },
    {
      id: 'Cement',
      name: lang === 'hi' ? 'सीमेंट (PPC / OPC 53G)' : 'Portland Cement (PPC/OPC)',
      price: '₹315 / Bag',
      subPrice: '50kg Standard Bag',
      image: '/materials-cement.jpg',
      spec: 'UltraTech, ACC, Ambuja Grade',
      location: 'Direct Terminal Stock',
    },
    {
      id: 'Sand',
      name: lang === 'hi' ? 'रेत (रिवर सैंड / M-सैंड)' : 'Construction Sand (Zone-II)',
      price: '₹1,480 / m³',
      subPrice: '₹42 / cu.ft',
      image: '/materials-sand.jpg',
      spec: 'Triple-Washed Clean Concrete Sand',
      location: 'Quarry Direct Dispatch',
    },
    {
      id: 'Aggregate',
      name: lang === 'hi' ? 'गिट्टी (10mm / 20mm)' : 'Blue Granite Aggregate',
      price: '₹1,130 / m³',
      subPrice: '₹32 / cu.ft',
      image: '/materials-aggregate.jpg',
      spec: 'Machine-Crushed 10mm & 20mm Gitti',
      location: 'Crusher Yards',
    },
    {
      id: 'Bricks',
      name: lang === 'hi' ? 'फ्लाई ऐश ईंट एवं AAC ब्लॉक' : 'Fly-Ash Bricks & AAC Blocks',
      price: '₹6.50 / pc',
      subPrice: 'Class-1 Modular',
      image: '/materials-bricks.jpg',
      spec: 'High Compressive Strength Blocks',
      location: 'Factory Direct',
    },
  ];

  return (
    <div className="w-full bg-white text-slate-900">
      
      {/* 1. Full-Bleed Architectural Hero (BRICKLINE Editorial Style) */}
      <section className="relative min-h-[540px] sm:min-h-[600px] flex items-end sm:items-center overflow-hidden border-b border-slate-200">
        {/* Background Image */}
        <img
          src="/construction-bg.jpg"
          alt="Construction materials supply network"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Clean Editorial Scrim for White Typography Readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/45 to-slate-900/20" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            
            {/* Left Editorial Headline */}
            <div className="max-w-2xl space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 bg-white/20 backdrop-blur-sm border border-white/30 text-white text-[11px] font-bold tracking-wider uppercase">
                <HardHat className="w-3.5 h-3.5 text-orange-400" />
                <span>{lang === 'hi' ? 'IS 456:2000 एवं CPWD प्रमाणित सप्लाई' : 'IS 456:2000 & CPWD Grade Construction Supply'}</span>
              </span>

              <ConstructionHeroTitle lang={lang} />

              <p className="text-sm sm:text-base text-white/90 max-w-xl leading-relaxed font-normal">
                {lang === 'hi'
                  ? 'भिलाई, रायपुर, बिलासपुर, कोरबा और रायगढ़ की निर्माण साइट्स के लिए सीधे डिपो भाव पर Fe-550D TMT सरिया (kg), OPC/PPC सीमेंट, ज़ोन-II रेत (m³) और 20mm गिट्टी मंगाएं।'
                  : 'Procure Fe-550D TMT Steel (kg), OPC 53 / PPC Cement, Zone-II Washed Sand (m³), and 20mm Crushed Aggregate directly from regional depots with weighbridge slips.'}
              </p>

              {/* Construction Material Quick Tags */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[
                  { id: 'Steel/Saria', label: lang === 'hi' ? 'Fe-550D सरिया (kg)' : 'Fe-550D TMT Steel (kg)' },
                  { id: 'Cement', label: lang === 'hi' ? 'PPC / OPC 53 सीमेंट' : 'OPC 53 / PPC Cement' },
                  { id: 'Sand', label: lang === 'hi' ? 'ज़ोन-II रेत (m³)' : 'Zone-II River Sand (m³)' },
                  { id: 'Aggregate', label: lang === 'hi' ? '20mm गिट्टी (m³)' : '20mm Blue Metal (m³)' },
                  { id: 'Bricks', label: lang === 'hi' ? 'फ्लाई ऐश ईंट' : 'Fly-Ash Bricks' },
                ].map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(tag.id);
                      onNavigateMarketplace();
                    }}
                    className="px-3 py-1 bg-slate-950/55 hover:bg-orange-600 border border-white/25 text-white text-[11px] font-semibold transition-colors backdrop-blur-xs"
                  >
                    {tag.label}
                  </button>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onNavigateMarketplace}
                  className="px-6 py-3.5 bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs uppercase tracking-widest inline-flex items-center gap-2.5 transition-colors shadow-lg"
                >
                  <span>{lang === 'hi' ? 'निर्माण सामग्री खोजें' : 'Find Materials'}</span>
                  <ChevronRight className="w-4 h-4 text-orange-600" />
                </button>

                <button
                  type="button"
                  onClick={onNavigateEstimator}
                  className="px-5 py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-widest inline-flex items-center gap-2 transition-colors shadow-lg"
                >
                  <Calculator className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'सिविल BOQ कैलकुलेटर' : 'BOQ Estimator'}</span>
                </button>

                <button
                  type="button"
                  onClick={onNavigateOrders}
                  className="px-5 py-3.5 bg-slate-950/50 hover:bg-slate-950/75 backdrop-blur-sm border border-white/30 text-white font-bold text-xs uppercase tracking-widest inline-flex items-center gap-2 transition-colors"
                >
                  <span>{lang === 'hi' ? 'ऑर्डर हिस्ट्री' : 'Order History'}</span>
                </button>
              </div>
            </div>

            {/* Right Floating Terracotta Consultation / Quick Finder Card */}
            <div className="w-full max-w-xs bg-white shadow-2xl border border-slate-200 self-start lg:self-end">
              <div className="bg-orange-600 px-5 py-3.5 text-white flex items-center gap-2.5">
                <PhoneCall className="w-4 h-4 shrink-0" />
                <span className="font-bold text-xs uppercase tracking-wider">
                  {lang === 'hi' ? 'तुरंत कोटेशन एवं रेट कार्ड' : 'Book a Yard Quote'}
                </span>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                  <span className="text-slate-500">{lang === 'hi' ? 'सक्रिय क्षेत्र' : 'Active Site'}</span>
                  <span className="font-bold text-slate-900 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-orange-600" />
                    {locationName.split('(')[0].split(',')[0].trim()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {['Steel/Saria', 'Cement', 'Sand', 'Aggregate'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        onSelectCategory(cat);
                        onNavigateMarketplace();
                      }}
                      className="px-2.5 py-2 bg-[#FAF9F7] hover:bg-[#FDF3EF] border border-slate-200 hover:border-orange-400 text-[11px] font-bold text-slate-800 text-left transition-colors"
                    >
                      {cat === 'Steel/Saria' ? 'TMT Steel (kg)' : cat === 'Sand' ? 'Sand (m³)' : cat}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <button
                    type="button"
                    onClick={onOpenUserLogin}
                    className="text-orange-600 font-bold hover:underline"
                  >
                    {lang === 'hi' ? 'खरीदार लॉगिन' : 'Buyer Login'}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSupplierLogin}
                    className="text-slate-600 font-bold hover:text-slate-950"
                  >
                    {lang === 'hi' ? 'सप्लायर लॉगिन' : 'Supplier Login'}
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 1.5 Construction Stage Quick-Access Strip */}
      <section className="border-b border-slate-200 bg-[#FAF9F7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Layers,
                stage: lang === 'hi' ? 'नींव एवं फुटिंग' : 'Foundation & Footing',
                mats: lang === 'hi' ? 'OPC सीमेंट • 20mm गिट्टी • रेत' : 'OPC Cement • 20mm Gitti • Sand',
                cat: 'Aggregate',
              },
              {
                icon: Hammer,
                stage: lang === 'hi' ? 'RCC स्लैब एवं कॉलम' : 'RCC Slab & Columns',
                mats: lang === 'hi' ? 'Fe-550D सरिया (kg) • कंक्रीट ग्रेड' : 'Fe-550D TMT (kg) • M20 Mix',
                cat: 'Steel/Saria',
              },
              {
                icon: HardHat,
                stage: lang === 'hi' ? 'दीवार एवं चिनाई' : 'Brickwork & Masonry',
                mats: lang === 'hi' ? 'फ्लाई ऐश ईंट • AAC ब्लॉक • रेत' : 'Fly-Ash Bricks • AAC • Mortar Sand',
                cat: 'Bricks',
              },
              {
                icon: Truck,
                stage: lang === 'hi' ? 'प्लास्टर एवं फिनिशिंग' : 'Plastering & Finishing',
                mats: lang === 'hi' ? 'ट्रिपल-वाश प्लास्टर रेत (m³) • PPC' : 'Fine Plaster Sand (m³) • PPC',
                cat: 'Sand',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onSelectCategory(item.cat);
                    onNavigateMarketplace();
                  }}
                  className="p-3.5 bg-white border border-slate-200 hover:border-orange-500 text-left flex items-start gap-3 transition-colors group"
                >
                  <div className="p-2 bg-[#FDF3EF] text-orange-600 shrink-0 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-slate-950">{item.stage}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.mats}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. "Outstanding highlights" 3-Column Peach/Blush Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
            {lang === 'hi' ? 'प्रमुख विशेषताएं' : 'Outstanding highlights'}
          </h2>
          <button
            type="button"
            onClick={onNavigateMarketplace}
            className="px-4 py-2 border border-slate-300 hover:border-slate-900 text-slate-900 text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
          >
            <span>{lang === 'hi' ? 'शुरू करें' : 'Get Started'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {highlights.map((hl, idx) => {
            const Icon = hl.icon;
            return (
              <div
                key={idx}
                onClick={hl.action}
                className="bg-[#FDF3EF] p-7 sm:p-8 flex flex-col justify-between space-y-6 cursor-pointer hover:bg-[#FCE8E0] transition-colors border border-orange-100"
              >
                <div className="space-y-4">
                  <Icon className="w-7 h-7 text-orange-600 stroke-[1.5]" />
                  <h3 className="text-lg sm:text-xl font-bold text-slate-950 leading-snug">
                    {hl.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {hl.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                  <span>{lang === 'hi' ? 'और जानें' : 'Learn More'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-orange-600" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Materials Showcase (Editorial Grid like "Executed & in-progress projects") */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-200 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-6">
            <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600 block mb-2">
              {lang === 'hi' ? 'निर्माण सामग्री कैटलॉग' : 'Direct Depot Catalog'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight leading-tight">
              {lang === 'hi' ? 'सत्यापित सामग्री एवं आज के थोक भाव —' : 'Verified commodities & daily spot rates —'}
            </h2>
          </div>
          <div className="lg:col-span-6 lg:pl-8 space-y-3">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
              {lang === 'hi'
                ? 'गुणवत्ता और पारदर्शिता के साथ निर्मित — हमारे सत्यापित डिपो नेटवर्क से सीधे अपनी साइट के लिए सामग्री चुनें।'
                : 'Built on transparency and calibrated weighbridge standards — explore direct stockist rates across Chhattisgarh.'}
            </p>
            <button
              type="button"
              onClick={onNavigateMarketplace}
              className="text-xs font-bold text-slate-950 underline underline-offset-4 hover:text-orange-600 transition-colors"
            >
              {lang === 'hi' ? 'सभी सप्लायर डिपो देखें' : 'Explore all verified depots'}
            </button>
          </div>
        </div>

        {/* Clean Editorial Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.slice(0, 3).map((mat, idx) => (
            <div
              key={mat.id}
              onClick={() => {
                onSelectCategory(mat.id);
                onNavigateMarketplace();
              }}
              className="group cursor-pointer flex flex-col justify-between bg-white border border-slate-200 hover:border-slate-400 transition-all"
            >
              <div className="relative h-60 overflow-hidden bg-slate-100">
                <img
                  src={mat.image}
                  alt={mat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-3 left-3 bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-900">
                  {mat.location}
                </div>
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-bold text-base text-slate-950">{mat.name}</h3>
                    <span className="text-sm font-extrabold text-orange-600 shrink-0">{mat.price}</span>
                  </div>
                  <p className="text-xs text-slate-500">{mat.spec} • {mat.subPrice}</p>
                </div>

                <button
                  type="button"
                  className={`w-full py-2.5 px-4 text-[11px] font-bold uppercase tracking-wider flex items-center justify-between transition-colors ${
                    idx === 0
                      ? 'bg-orange-600 text-white group-hover:bg-orange-700'
                      : 'bg-white border border-slate-300 text-slate-900 group-hover:bg-slate-900 group-hover:text-white'
                  }`}
                >
                  <span>{lang === 'hi' ? 'भाव देखें' : 'View Details'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Remaining 2 Materials */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {materials.slice(3).map((mat) => (
            <div
              key={mat.id}
              onClick={() => {
                onSelectCategory(mat.id);
                onNavigateMarketplace();
              }}
              className="group cursor-pointer flex flex-col sm:flex-row bg-white border border-slate-200 hover:border-slate-400 transition-all overflow-hidden"
            >
              <div className="sm:w-48 h-44 sm:h-auto overflow-hidden bg-slate-100 shrink-0">
                <img
                  src={mat.image}
                  alt={mat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
                    {mat.location}
                  </span>
                  <h3 className="font-bold text-base text-slate-950 mt-1">{mat.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{mat.spec}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="font-extrabold text-base text-slate-950">{mat.price}</span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 inline-flex items-center gap-1">
                    {lang === 'hi' ? 'देखें' : 'View'} <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Full-Width Quarry Spotlight Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="relative min-h-[340px] flex items-center overflow-hidden border border-slate-200">
          <img
            src="/materials-sand.jpg"
            alt="River Sand & Aggregates"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/50 to-transparent" />

          <div className="relative z-10 p-8 sm:p-12 max-w-xl space-y-4">
            <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-xs text-white text-[10px] font-bold uppercase tracking-widest">
              {lang === 'hi' ? 'स्पॉटलाइट सप्लाई' : 'Logistics Spotlight'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white leading-tight">
              {lang === 'hi'
                ? 'हर निर्माण में सही वजन और गुणवत्ता की गारंटी'
                : 'Where every site receives calibrated, weighbridge-verified supply'}
            </h2>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onNavigateMarketplace}
                className="px-5 py-3 bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
              >
                <span>{lang === 'hi' ? 'नजदीकी डिपो देखें' : 'Find Nearby Depots'}</span>
                <ChevronRight className="w-4 h-4 text-orange-600" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Client Testimonial Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-slate-200">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
            {lang === 'hi' ? 'ठेकेदारों का विश्वास' : 'Our contractor testimonial'}
          </h2>
          <button
            type="button"
            onClick={onNavigateOrders}
            className="px-4 py-2 border border-slate-300 hover:border-slate-900 text-slate-900 text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <span>{lang === 'hi' ? 'ऑर्डर हिस्ट्री' : 'Order History'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-[#FAF9F7] border border-slate-200 p-6 sm:p-8">
          <div className="md:col-span-4 h-48 overflow-hidden bg-slate-200">
            <img
              src="/materials-cement.jpg"
              alt="Verified Cement Depot"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-8 space-y-4">
            <div className="flex items-center gap-1 text-orange-600">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-4 h-4 fill-orange-600" />
              ))}
            </div>
            <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
              {lang === 'hi'
                ? '“BUILDPLUS के साथ काम करने का अनुभव शानदार रहा। भिलाई में हमारे प्रोजेक्ट के लिए सही कीमत पर TMT सरिया और सीमेंट समय पर साइट पर डिलीवर हुआ।”'
                : '“Working with BUILDPLUS transformed how we procure cement and TMT steel in Bhilai. Direct depot rates saved us over 8% on our residential slab casting.”'}
            </p>
            <div>
              <div className="font-bold text-sm text-slate-950">Rajeshwar Verma</div>
              <div className="text-xs text-slate-500">Civil Contractor • Bhilai & Raipur Corridor</div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default LandingPageView;
