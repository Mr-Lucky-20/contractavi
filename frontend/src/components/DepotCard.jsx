import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Star,
  Truck,
  Zap,
  ArrowRight,
  GitCompare,
  X,
  ShieldCheck,
  AlertTriangle,
  ShoppingCart,
  Check,
  MessageCircle,
  QrCode,
} from 'lucide-react';
import api from '../services/api';
import { useLang } from '../context/LangContext';
import { useCart } from '../context/CartContext';

export const DepotCard = ({
  vendor,
  selectedMaterial,
  onOpenRfq,
  onOpenCompare,
  onOpenQr,
  onOpenShop,
  onVendorUpdated,
}) => {
  const { t, lang } = useLang();
  const { addToCart } = useCart();
  const [addedKey, setAddedKey] = useState(null);
  const {
    _id,
    storeName,
    contactPerson,
    contact,
    physicalAddress,
    city,
    pincode,
    rating = 0,
    reviewCount = 0,
    deliveryVehicleAvailable,
    distanceKm,
    inventory = [],
    verification,
    hasFlashDeal,
    gstNumber,
  } = vendor;

  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [selectedScore, setSelectedScore] = useState(5);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [currentRating, setCurrentRating] = useState(rating);
  const [currentReviewCount, setCurrentReviewCount] = useState(reviewCount);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: price < 100 ? 2 : 0,
    }).format(price);
  };

  const handleRateSubmit = async () => {
    setIsSubmittingRating(true);
    try {
      const res = await api.post(`/vendors/${_id}/rate`, { score: selectedScore });
      if (res.data.success) {
        setCurrentRating(res.data.rating);
        setCurrentReviewCount(res.data.reviewCount);
        setIsRatingOpen(false);
        if (onVendorUpdated) onVendorUpdated();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const getStockLabel = (status) => {
    if (status === 'In Stock') return t('list.inStock');
    if (status === 'Limited Stock') return t('list.limited');
    return t('list.outOfStock');
  };

  return (
    <article
      aria-labelledby={`depot-${_id}-name`}
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between"
    >
      {/* 1. Header Information */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/60">
        {onOpenShop && (
          <button
            type="button"
            onClick={() => onOpenShop(vendor)}
            className="mb-2 text-[11px] font-bold text-orange-600 hover:underline inline-flex items-center gap-1"
          >
            <span>{lang === 'hi' ? 'पूरी दुकान का मेन्यू और थीम देखें' : 'Open Shop Menu & All Materials'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0 flex-1">
            {/* Badges strip */}
            <div className="flex items-center gap-2 flex-wrap text-xs">
              {distanceKm !== undefined && (
                <span className="inline-flex items-center gap-1 font-semibold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200 text-xs">
                  <MapPin className="w-3.5 h-3.5 text-orange-600" />
                  <span>{distanceKm} {t('list.kmAway')}</span>
                </span>
              )}

              {deliveryVehicleAvailable && (
                <span className="inline-flex items-center gap-1 text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200 text-[11px]">
                  <Truck className="w-3 h-3 text-slate-500" />
                  <span>{lang === 'hi' ? 'डिलीवरी वाहन उपलब्ध' : 'Direct Fleet'}</span>
                </span>
              )}

              {hasFlashDeal && (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-orange-600 text-white font-semibold text-[11px]">
                  <Zap className="w-3 h-3 fill-white" />
                  <span>{t('list.flashDeal')}</span>
                </span>
              )}
            </div>

            {/* Depot Name */}
            <h3
              id={`depot-${_id}-name`}
              className="font-bold text-base sm:text-lg text-slate-900 leading-tight"
            >
              {storeName}
            </h3>

            {/* Physical Location */}
            <address className="text-xs text-slate-500 not-italic truncate">
              {physicalAddress}, {city} ({pincode}) • {lang === 'hi' ? 'प्रबंधक:' : 'Contact:'}{' '}
              <strong className="text-slate-700 font-medium">{contactPerson}</strong>
            </address>

            {gstNumber && (
              <span className="text-[11px] text-slate-400 block font-normal">
                GSTIN: {gstNumber}
              </span>
            )}
          </div>

          {/* Verification & Rating */}
          <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-start gap-1.5 flex-shrink-0">
            {verification?.isStale ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-medium">
                <AlertTriangle className="w-3 h-3 text-rose-600" />
                <span>{t('list.staleRate')}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>{t('list.verifiedRate')}</span>
              </span>
            )}

            {/* Rating pill */}
            <button
              type="button"
              onClick={() => setIsRatingOpen(!isRatingOpen)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 transition-colors"
            >
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{Number(currentRating || 5).toFixed(1)}</span>
              <span className="text-[11px] text-slate-400 font-normal">
                ({currentReviewCount || 0})
              </span>
            </button>
          </div>
        </div>

        {/* Rating Submission Drawer */}
        {isRatingOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRateSubmit();
            }}
            className="mt-3 p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800">
                {lang === 'hi' ? 'डिपो सेवा को रेटिंग दें:' : 'Rate Depot Service:'}
              </span>
              <button
                type="button"
                onClick={() => setIsRatingOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedScore(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-4 h-4 ${
                      star <= selectedScore
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-slate-200'
                    }`}
                  />
                </button>
              ))}
              <span className="font-bold text-xs text-slate-800 ml-2">
                {selectedScore} / 5
              </span>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsRatingOpen(false)}
                className="px-2.5 py-1 text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                {lang === 'hi' ? 'रद्द' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isSubmittingRating}
                className="px-3 py-1 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800"
              >
                {isSubmittingRating ? '...' : lang === 'hi' ? 'रेटिंग दर्ज करें' : 'Submit'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 2. Stocked Materials Rates (Mobile Cards + Tablet/Desktop Table) */}
      <div className="p-3.5 sm:p-5 flex-1">
        {/* Mobile View (< md) */}
        <div className="md:hidden space-y-2.5">
          {inventory.map((item) => {
            const isTarget =
              selectedMaterial &&
              selectedMaterial !== 'All' &&
              item.materialType.toLowerCase() === selectedMaterial.toLowerCase();
            const k = item._id || item.materialType;
            const isAdded = addedKey === k;

            return (
              <div
                key={k}
                className={`p-3 border rounded-xl space-y-2 ${
                  isTarget ? 'bg-orange-50/60 border-orange-300' : 'bg-[#FAF9F7] border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 block">
                      {item.materialType}
                    </span>
                    <div className="font-bold text-xs text-slate-900 leading-snug">{item.brand}</div>
                    {item.spec && (
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{item.spec}</div>
                    )}
                  </div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border shrink-0 ${
                      item.stockStatus === 'In Stock'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : item.stockStatus === 'Limited Stock'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {getStockLabel(item.stockStatus)}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                  <div>
                    <span className="font-extrabold text-sm text-slate-950">
                      {formatPrice(item.unitPrice)}
                    </span>
                    <span className="text-[11px] text-slate-500 ml-1">/ {item.unit}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addToCart(vendor, item);
                      setAddedKey(k);
                      setTimeout(() => setAddedKey(null), 1400);
                    }}
                    disabled={item.stockStatus === 'Out of Stock'}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold border transition-colors ${
                      isAdded
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-orange-700 border-orange-300 hover:bg-orange-600 hover:text-white'
                    } disabled:opacity-40`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>{lang === 'hi' ? 'जुड़ा' : 'Added'}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-3 h-3" />
                        <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tablet & Desktop Table (>= md) */}
        <div className="hidden md:block border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
              <tr>
                <th scope="col" className="py-2 px-3">{lang === 'hi' ? 'सामग्री' : 'Commodity'}</th>
                <th scope="col" className="py-2 px-3">{lang === 'hi' ? 'ब्रांड और ग्रेड' : 'Brand & Grade'}</th>
                <th scope="col" className="py-2 px-3">{lang === 'hi' ? 'यार्ड भाव' : 'Spot Rate'}</th>
                <th scope="col" className="py-2 px-3">{lang === 'hi' ? 'उपलब्धता' : 'Stock'}</th>
                <th scope="col" className="py-2 px-3 text-right">{lang === 'hi' ? 'कार्ट' : 'Cart'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventory.map((item) => {
                const isTarget =
                  selectedMaterial &&
                  selectedMaterial !== 'All' &&
                  item.materialType.toLowerCase() === selectedMaterial.toLowerCase();

                return (
                  <tr
                    key={item._id || item.materialType}
                    className={`transition-colors ${
                      isTarget ? 'bg-orange-50/50 font-medium' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {item.materialType}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      <div>{item.brand}</div>
                      <div className="text-[11px] text-slate-400">{item.spec}</div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-bold text-sm text-slate-900">
                        {formatPrice(item.unitPrice)}
                      </span>
                      <span className="text-[11px] text-slate-500 block">/ {item.unit}</span>
                      {item.flashDeal?.active && (
                        <span className="text-[10px] font-semibold text-orange-700 bg-orange-100 px-1.5 py-0.2 rounded inline-block mt-0.5">
                          -{item.flashDeal.discountPercent}%
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium border ${
                          item.stockStatus === 'In Stock'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.stockStatus === 'Limited Stock'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {getStockLabel(item.stockStatus)}
                      </span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        Min: {item.minOrderQty || 1} {item.unit}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(vendor, item);
                          const k = item._id || item.materialType;
                          setAddedKey(k);
                          setTimeout(() => setAddedKey(null), 1400);
                        }}
                        disabled={item.stockStatus === 'Out of Stock'}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold border transition-colors ${
                          addedKey === (item._id || item.materialType)
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-[#FDF3EF] text-orange-700 border-orange-200 hover:bg-orange-600 hover:text-white hover:border-orange-600'
                        } disabled:opacity-40`}
                      >
                        {addedKey === (item._id || item.materialType) ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>{lang === 'hi' ? 'जुड़ा' : 'Added'}</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3 h-3" />
                            <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Depot Action Buttons */}
      <footer className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs font-semibold">
        <div className="flex items-center gap-2 flex-wrap">
          <a
            href={`tel:${contact}`}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 transition-colors shadow-xs"
            title="Call Depot Manager"
          >
            <Phone className="w-3.5 h-3.5 text-orange-600" />
            <span>{t('list.callDepot')}</span>
          </a>

          <a
            href={`https://wa.me/91${String(contact || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Hello ${storeName}, I saw your material rates on BUILDPLUS and want to enquire.`)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-xs"
            title="Chat on WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => onOpenCompare(vendor)}
            className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 transition-colors shadow-xs"
            title="Compare Rates"
          >
            <GitCompare className="w-3.5 h-3.5 text-slate-400" />
            <span>{t('list.compare')}</span>
          </button>

          {onOpenQr && (
            <button
              type="button"
              onClick={() => onOpenQr(vendor)}
              className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-[#FDF3EF] border border-orange-200 text-orange-700 hover:bg-orange-600 hover:text-white transition-colors shadow-xs"
              title="Generate Shop QR"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'शॉप QR' : 'Shop QR'}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenRfq(vendor)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold transition-all shadow-xs group"
        >
          <span>{t('list.getQuote')}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </footer>
    </article>
  );
};

export default DepotCard;
