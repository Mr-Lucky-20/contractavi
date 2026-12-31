import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Star,
  ShieldCheck,
  ShoppingCart,
  QrCode,
  MessageCircle,
  Palette,
  Truck,
  Check,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LangContext';

const SHOP_THEMES = {
  orange: {
    id: 'orange',
    name: 'Terracotta',
    accentBg: 'bg-orange-600',
    accentHover: 'hover:bg-orange-700',
    accentText: 'text-orange-600',
    softBg: 'bg-[#FDF3EF]',
    border: 'border-orange-200',
    overlay: 'from-[#0F172A]/85 via-[#0F172A]/55 to-orange-950/30',
  },
  navy: {
    id: 'navy',
    name: 'Deep Navy',
    accentBg: 'bg-[#163A5F]',
    accentHover: 'hover:bg-slate-800',
    accentText: 'text-[#163A5F]',
    softBg: 'bg-slate-100',
    border: 'border-slate-300',
    overlay: 'from-[#163A5F]/90 via-[#163A5F]/60 to-slate-900/30',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Trade',
    accentBg: 'bg-emerald-700',
    accentHover: 'hover:bg-emerald-800',
    accentText: 'text-emerald-700',
    softBg: 'bg-emerald-50',
    border: 'border-emerald-200',
    overlay: 'from-emerald-950/85 via-emerald-950/55 to-slate-900/30',
  },
  stone: {
    id: 'stone',
    name: 'Warm Stone',
    accentBg: 'bg-slate-900',
    accentHover: 'hover:bg-slate-700',
    accentText: 'text-slate-900',
    softBg: 'bg-[#FAF9F7]',
    border: 'border-stone-300',
    overlay: 'from-stone-950/85 via-stone-900/55 to-stone-800/30',
  },
};

export const ShopMenuPage = ({ vendor, onBack, onOpenRfq, onOpenQr }) => {
  const { addToCart } = useCart();
  const { lang } = useLang();

  const [themeKey, setThemeKey] = useState('orange');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [addedMap, setAddedMap] = useState({});

  const theme = SHOP_THEMES[themeKey] || SHOP_THEMES.orange;

  const inventory = Array.isArray(vendor?.fullInventory)
    ? vendor.fullInventory
    : Array.isArray(vendor?.inventory)
    ? vendor.inventory
    : [];
  const categories = useMemo(() => {
    const unique = Array.from(new Set(inventory.map((i) => i.materialType).filter(Boolean)));
    return ['All', ...unique];
  }, [inventory]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return inventory;
    return inventory.filter((i) => i.materialType === selectedCategory);
  }, [inventory, selectedCategory]);

  if (!vendor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Shop not found</h2>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 bg-orange-600 text-white text-xs font-bold"
        >
          Back to Marketplace
        </button>
      </div>
    );
  }

  const handleAdd = (item) => {
    const qty = Math.max(1, Number(item.minOrderQty) || 1);
    addToCart({
      vendorId: vendor._id,
      storeName: vendor.storeName,
      inventoryId: item._id,
      materialType: item.materialType,
      brand: item.brand,
      unit: item.unit,
      unitPrice: Number(item.unitPrice) || 0,
      quantity: qty,
    });
    setAddedMap((prev) => ({ ...prev, [item._id]: true }));
    setTimeout(() => {
      setAddedMap((prev) => ({ ...prev, [item._id]: false }));
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] pb-12">
      {/* Banner Header with Generated Showroom Image */}
      <div className="relative h-64 sm:h-72 overflow-hidden bg-slate-900">
        <img
          src="/shop-menu-banner.jpg"
          alt={vendor.storeName}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = '/construction-bg.jpg';
          }}
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${theme.overlay}`} />

        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col justify-between">
          {/* Top Bar: Back + Theme Customizer */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1.5 bg-white/95 hover:bg-white text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'मार्केटप्लेस पर लौटें' : 'Back to Marketplace'}</span>
            </button>

            <div className="flex items-center gap-1.5 bg-white/95 px-2.5 py-1.5 shadow-sm">
              <Palette className="w-3.5 h-3.5 text-slate-600" />
              <span className="text-[10px] font-bold text-slate-600 hidden sm:inline">Theme:</span>
              {Object.values(SHOP_THEMES).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeKey(t.id)}
                  title={t.name}
                  className={`w-4 h-4 rounded-sm border transition-transform ${t.accentBg} ${
                    themeKey === t.id ? 'border-slate-950 scale-110 ring-1 ring-slate-900' : 'border-white'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Shop Identity */}
          <div className="text-white space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className={`px-2 py-0.5 ${theme.accentBg} text-white inline-flex items-center gap-1`}>
                <ShieldCheck className="w-3 h-3" />
                Verified Depot
              </span>
              <span className="px-2 py-0.5 bg-white/20 backdrop-blur-xs inline-flex items-center gap-1">
                <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                {vendor.rating || 4.8} ({vendor.reviewCount || 18})
              </span>
              <span className="px-2 py-0.5 bg-white/20 backdrop-blur-xs inline-flex items-center gap-1">
                <Truck className="w-3 h-3" />
                {vendor.operationalRadiusKm || 35} km radius
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{vendor.storeName}</h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-white/90">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {vendor.physicalAddress}, {vendor.city} ({vendor.pincode})
              </span>
              {vendor.contact && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  {vendor.contact}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar + Category Menu */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-4 relative z-10 space-y-6">
        <div className="bg-white border border-slate-200 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-bold border transition-colors ${
                  selectedCategory === cat
                    ? `${theme.accentBg} text-white border-transparent`
                    : 'bg-[#FAF9F7] text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Direct Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {onOpenQr && (
              <button
                type="button"
                onClick={() => onOpenQr(vendor)}
                className="px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5"
              >
                <QrCode className={`w-3.5 h-3.5 ${theme.accentText}`} />
                <span>Shop QR</span>
              </button>
            )}
            {vendor.contact && (
              <a
                href={`https://wa.me/91${String(vendor.contact).replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Hello ${vendor.storeName}, I viewed your material menu on BUILDPLUS.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            )}
            {onOpenRfq && (
              <button
                type="button"
                onClick={() => onOpenRfq(vendor)}
                className={`px-3.5 py-1.5 ${theme.accentBg} ${theme.accentHover} text-white text-xs font-bold`}
              >
                Request Bulk Quote
              </button>
            )}
          </div>
        </div>

        {/* Full Material Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const added = addedMap[item._id];
            return (
              <div
                key={item._id || `${item.materialType}-${item.brand}`}
                className={`bg-white border ${theme.border} p-5 flex flex-col justify-between gap-4 shadow-xs`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 ${theme.softBg} ${theme.accentText} text-[10px] font-bold uppercase`}>
                      {item.materialType}
                    </span>
                    <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                      {item.stockStatus || 'In Stock'}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-base text-slate-950">{item.brand}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.spec}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-3">
                  <div>
                    <div className={`text-xl font-extrabold ${theme.accentText}`}>
                      ₹{Number(item.unitPrice || 0).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      per {item.unit} • Min {item.minOrderQty || 1}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdd(item)}
                    className={`px-3.5 py-2 ${
                      added ? 'bg-emerald-600' : `${theme.accentBg} ${theme.accentHover}`
                    } text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors`}
                  >
                    {added ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ShopMenuPage;
