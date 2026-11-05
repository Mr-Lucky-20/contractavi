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
} from 'lucide-react';
import api from '../services/api';

export const DepotCard = ({
  vendor,
  selectedMaterial,
  onOpenRfq,
  onOpenCompare,
  onVendorUpdated,
}) => {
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

  return (
    <article
      aria-labelledby={`depot-${_id}-name`}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-subtle hover:shadow-panel hover:border-slate-300 transition-all flex flex-col justify-between"
    >
      {/* 1. Header Information */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          
          <div className="space-y-1.5 min-w-0">
            {/* Badges strip */}
            <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-mono">
              <span className="font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                DEPOT #{_id ? _id.slice(-4).toUpperCase() : '0000'}
              </span>

              {distanceKm !== undefined && (
                <span className="inline-flex items-center gap-1 font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                  <MapPin className="w-3 h-3 text-orange-600" />
                  <span>{distanceKm} km away</span>
                </span>
              )}

              {deliveryVehicleAvailable && (
                <span className="inline-flex items-center gap-1 text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                  <Truck className="w-3 h-3 text-slate-500" />
                  <span>Transit Fleet</span>
                </span>
              )}

              {hasFlashDeal && (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-orange-600 text-white font-bold uppercase text-[10px]">
                  <Zap className="w-3 h-3 fill-white" />
                  <span>Spot Deal</span>
                </span>
              )}
            </div>

            {/* Depot Name */}
            <h3
              id={`depot-${_id}-name`}
              className="font-headline font-bold text-base sm:text-lg text-slate-900 tracking-tight"
            >
              {storeName}
            </h3>

            {/* Physical Location */}
            <address className="text-xs text-slate-500 not-italic truncate">
              {physicalAddress}, {city} ({pincode}) • Manager: <strong className="text-slate-700 font-medium">{contactPerson}</strong>
            </address>

            {gstNumber && (
              <span className="text-[10px] text-slate-400 font-mono block">
                GSTIN: {gstNumber}
              </span>
            )}
          </div>

          {/* Verification & Rating */}
          <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-start gap-1.5 flex-shrink-0">
            {/* Verification Badge */}
            {verification?.isStale ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-mono font-semibold">
                <AlertTriangle className="w-3 h-3 text-rose-600" />
                <span>Rate Stale ({verification.daysAgo || 1}d)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono font-semibold">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>Verified Today</span>
              </span>
            )}

            {/* Rating pill */}
            <button
              type="button"
              onClick={() => setIsRatingOpen(!isRatingOpen)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 transition-colors"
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
            className="mt-3 p-3 bg-white border border-slate-200 rounded-lg text-xs space-y-2 animate-fadeIn"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800">Rate Depot Service:</span>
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
                {selectedScore} / 5 Stars
              </span>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsRatingOpen(false)}
                className="px-2.5 py-1 text-slate-600 border border-slate-200 rounded hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingRating}
                className="px-3 py-1 bg-slate-900 text-white font-semibold rounded hover:bg-slate-800"
              >
                {isSubmittingRating ? 'Saving...' : 'Submit Rating'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 2. Stocked Materials Rates Table */}
      <div className="p-4 sm:p-5 flex-1">
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-semibold text-slate-500">
              <tr>
                <th scope="col" className="py-2 px-3">Commodity</th>
                <th scope="col" className="py-2 px-3">Brand & Spec</th>
                <th scope="col" className="py-2 px-3">Spot Rate</th>
                <th scope="col" className="py-2 px-3">Stock Status</th>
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
                      isTarget ? 'bg-amber-50/50 font-medium' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      {item.materialType}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      <div>{item.brand}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{item.spec}</div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-headline font-bold text-sm text-slate-900 tabular-nums">
                        {formatPrice(item.unitPrice)}
                      </span>
                      <span className="text-[10px] text-slate-500 block">per {item.unit}</span>
                      {item.flashDeal?.active && (
                        <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-1 py-0.2 rounded inline-block mt-0.5">
                          -{item.flashDeal.discountPercent}% Deal
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          item.stockStatus === 'In Stock'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.stockStatus === 'Limited Stock'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {item.stockStatus}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                        Min: {item.minOrderQty || 1}
                      </span>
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
        <div className="flex items-center gap-2">
          <a
            href={`tel:${contact}`}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 transition-colors shadow-xs"
            title="Call Depot Manager Directly"
          >
            <Phone className="w-3.5 h-3.5 text-orange-600" />
            <span>Call: {contact}</span>
          </a>

          <button
            type="button"
            onClick={() => onOpenCompare(vendor)}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 transition-colors shadow-xs"
            title="Compare Rates with Nearby Depots"
          >
            <GitCompare className="w-3.5 h-3.5 text-slate-400" />
            <span>Compare</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenRfq(vendor)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold transition-all shadow-xs group"
        >
          <span>Dispatch Site RFQ</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </footer>
    </article>
  );
};

export default DepotCard;
