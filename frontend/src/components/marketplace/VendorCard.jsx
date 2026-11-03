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
  Building,
  CheckCircle2,
} from 'lucide-react';
import VerificationBadge from '../common/VerificationBadge';
import api from '../../services/api';

export const VendorCard = ({
  vendor,
  onOpenRfq,
  onOpenCompare,
  selectedMaterial,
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
      aria-labelledby={`vendor-${_id}-name`}
      className="w-full bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs flex flex-col justify-between overflow-hidden shadow-xs hover:border-[#18191B] transition-colors"
    >
      {/* 1. Industrial Yard Header */}
      <header className="p-4 bg-[#FAF9F5] border-b border-[#D6D3CD] space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap font-mono text-[10px]">
              <span className="font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[#18191B] text-[#FAF9F5] rounded-xs">
                REG://CG-{city ? city.slice(0, 3).toUpperCase() : 'YRD'}-{_id ? _id.slice(-4).toUpperCase() : '0000'}
              </span>

              {distanceKm !== undefined && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#C26E2D] bg-[#FFFFFF] px-1.5 py-0.5 border border-[#D6D3CD] rounded-xs">
                  <MapPin className="w-3 h-3 text-[#C26E2D]" />
                  {distanceKm} km away
                </span>
              )}

              {deliveryVehicleAvailable && (
                <span className="inline-flex items-center gap-1 text-[#5C5E62] bg-[#FFFFFF] px-1.5 py-0.5 rounded-xs border border-[#D6D3CD]">
                  <Truck className="w-3 h-3 text-[#5C5E62]" />
                  Site Transit Fleet
                </span>
              )}

              {hasFlashDeal && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#FFF3E0] border border-[#FFB74D] text-[#C26E2D] font-bold uppercase rounded-xs">
                  <Zap className="w-3 h-3 fill-[#C26E2D]" />
                  Mandi Deal
                </span>
              )}

              {gstNumber && (
                <span className="text-[#8C8F94] hidden md:inline">
                  GST: {gstNumber}
                </span>
              )}
            </div>

            <h3
              id={`vendor-${_id}-name`}
              className="font-headline font-bold text-base sm:text-lg text-[#18191B] tracking-tight"
            >
              {storeName}
            </h3>

            <address className="text-xs text-[#5C5E62] font-mono not-italic truncate">
              {physicalAddress}, {city} ({pincode}) • Contact: {contactPerson}
            </address>
          </div>

          {/* Rating and Verification Status */}
          <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-start gap-1.5 flex-shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-[#E5E2DC]">
            <VerificationBadge verification={verification} />

            {currentReviewCount > 0 && currentRating > 0 ? (
              <button
                type="button"
                onClick={() => setIsRatingOpen(true)}
                className="flex items-center gap-1 px-2 py-0.5 bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs hover:border-[#18191B] transition-colors"
                title="Rate this supplier"
              >
                <Star className="w-3 h-3 fill-[#C26E2D] text-[#C26E2D]" />
                <span className="font-headline font-bold text-xs text-[#18191B]">
                  {Number(currentRating).toFixed(1)}
                </span>
                <span className="text-[10px] font-mono text-[#5C5E62]">
                  ({currentReviewCount})
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsRatingOpen(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs text-[#5C5E62] hover:text-[#18191B] text-[10px] font-mono transition-colors"
              >
                <Star className="w-2.5 h-2.5 text-[#8C8F94]" />
                <span>Rate Depot</span>
              </button>
            )}
          </div>
        </div>

        {/* Rating Submission Form Drawer */}
        {isRatingOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRateSubmit();
            }}
            className="p-2.5 bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs font-mono text-xs space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#18191B]">Submit Contractor Review:</span>
              <button
                type="button"
                onClick={() => setIsRatingOpen(false)}
                className="text-[#5C5E62] hover:text-[#18191B]"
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
                  className="p-1 hover:scale-105 transition-transform"
                >
                  <Star
                    className={`w-4 h-4 ${
                      star <= selectedScore
                        ? 'fill-[#C26E2D] text-[#C26E2D]'
                        : 'text-[#D6D3CD]'
                    }`}
                  />
                </button>
              ))}
              <span className="font-bold text-xs text-[#18191B] ml-2">
                {selectedScore} / 5 Stars
              </span>
            </div>
            <div className="flex justify-end gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setIsRatingOpen(false)}
                className="px-2 py-0.5 text-[11px] border border-[#D6D3CD] rounded-xs hover:bg-[#F5F4F0]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingRating}
                className="px-2.5 py-0.5 text-[11px] bg-[#18191B] text-[#FAF9F5] font-bold rounded-xs hover:bg-[#C26E2D]"
              >
                {isSubmittingRating ? 'Saving...' : 'Submit Rating'}
              </button>
            </div>
          </form>
        )}
      </header>

      {/* 2. Stocked Materials Rate Ledger Table */}
      <section aria-label="Stocked Materials and Unit Rates" className="p-3 sm:p-4 flex-1">
        
        {/* Mobile View: High density list */}
        <div className="block sm:hidden space-y-2 font-mono text-xs">
          {inventory.map((item) => {
            const isTarget =
              selectedMaterial &&
              selectedMaterial !== 'All' &&
              item.materialType.toLowerCase() === selectedMaterial.toLowerCase();

            return (
              <div
                key={item._id || item.materialType}
                className={`p-2.5 border rounded-xs ${
                  isTarget ? 'bg-[#FAF9F5] border-[#18191B]' : 'bg-[#FFFFFF] border-[#E5E2DC]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <strong className="font-bold text-xs text-[#18191B] block">
                      {item.materialType}
                    </strong>
                    <span className="text-[11px] text-[#5C5E62]">
                      {item.brand} {item.spec ? `• ${item.spec}` : ''}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm text-[#18191B] block tabular-nums">
                      {formatPrice(item.unitPrice)}
                    </span>
                    <span className="text-[10px] text-[#5C5E62] block">per {item.unit}</span>
                  </div>
                </div>

                <div className="mt-1.5 pt-1.5 border-t border-[#E5E2DC] flex items-center justify-between text-[10px]">
                  <span
                    className={`px-1.5 py-0.5 uppercase font-semibold border rounded-xs ${
                      item.stockStatus === 'In Stock'
                        ? 'bg-[#E8F5E9] border-[#A5D6A7] text-[#1E7B45]'
                        : item.stockStatus === 'Limited Stock'
                        ? 'bg-[#FFF3E0] border-[#FFCC80] text-[#E65100]'
                        : 'bg-[#FFEBEE] border-[#EF9A9A] text-[#BA2525]'
                    }`}
                  >
                    {item.stockStatus}
                  </span>

                  {item.flashDeal?.active ? (
                    <span className="font-bold text-[#C26E2D]">
                      -{item.flashDeal.discountPercent}% Mandi Deal
                    </span>
                  ) : (
                    <span className="text-[#5C5E62]">
                      Min: {item.minOrderQty || 1} {item.unit}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop View: Structural Tabular Data Sheet */}
        <div className="hidden sm:block border border-[#D6D3CD] rounded-xs overflow-hidden">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-[#FAF9F5] border-b border-[#D6D3CD] text-[10px] uppercase text-[#5C5E62]">
              <tr>
                <th scope="col" className="py-2 px-3 font-semibold">Material</th>
                <th scope="col" className="py-2 px-3 font-semibold">Brand & Specification</th>
                <th scope="col" className="py-2 px-3 font-semibold">Unit Rate</th>
                <th scope="col" className="py-2 px-3 font-semibold">Stock Status</th>
                <th scope="col" className="py-2 px-3 font-semibold text-right">Offer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {inventory.map((item) => {
                const isTarget =
                  selectedMaterial &&
                  selectedMaterial !== 'All' &&
                  item.materialType.toLowerCase() === selectedMaterial.toLowerCase();

                return (
                  <tr
                    key={item._id || item.materialType}
                    className={`hover:bg-[#FAF9F5] transition-colors ${
                      isTarget ? 'bg-[#FAF9F5] font-semibold' : ''
                    }`}
                  >
                    <td className="py-2 px-3 font-bold text-[#18191B] whitespace-nowrap">
                      {item.materialType}
                    </td>
                    <td className="py-2 px-3 text-[#18191B]">
                      <div>{item.brand}</div>
                      <div className="text-[10px] text-[#5C5E62]">{item.spec}</div>
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span className="font-bold text-sm text-[#18191B] tabular-nums">
                        {formatPrice(item.unitPrice)}
                      </span>
                      <span className="text-[10px] text-[#5C5E62] block">per {item.unit}</span>
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-1.5 py-0.5 text-[10px] uppercase font-semibold border rounded-xs ${
                          item.stockStatus === 'In Stock'
                            ? 'bg-[#E8F5E9] border-[#A5D6A7] text-[#1E7B45]'
                            : item.stockStatus === 'Limited Stock'
                            ? 'bg-[#FFF3E0] border-[#FFCC80] text-[#E65100]'
                            : 'bg-[#FFEBEE] border-[#EF9A9A] text-[#BA2525]'
                        }`}
                      >
                        {item.stockStatus}
                      </span>
                      <span className="text-[10px] text-[#5C5E62] block mt-0.5">
                        Min: {item.minOrderQty || 1}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      {item.flashDeal?.active ? (
                        <span className="inline-block px-1.5 py-0.5 bg-[#C26E2D] text-white text-[10px] font-bold rounded-xs">
                          -{item.flashDeal.discountPercent}% DEAL
                        </span>
                      ) : (
                        <span className="text-[#8C8F94] text-[11px]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Card Action Footer */}
      <footer className="p-3 sm:p-4 bg-[#FAF9F5] border-t border-[#D6D3CD] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 font-mono">
        <div className="flex items-center gap-2">
          <a
            href={`tel:${contact}`}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#FFFFFF] border border-[#D6D3CD] hover:border-[#18191B] text-[#18191B] text-xs font-semibold rounded-xs transition-colors"
            title="Direct Phone Call"
          >
            <Phone className="w-3.5 h-3.5 text-[#C26E2D] flex-shrink-0" />
            <span>Call: {contact}</span>
          </a>

          <button
            type="button"
            onClick={() => onOpenCompare(vendor)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#FFFFFF] border border-[#D6D3CD] hover:border-[#18191B] text-[#18191B] text-xs font-semibold rounded-xs transition-colors"
            title="Compare depot rates"
          >
            <GitCompare className="w-3.5 h-3.5 text-[#5C5E62] flex-shrink-0" />
            <span>Compare</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenRfq(vendor)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] text-xs font-bold uppercase tracking-wider rounded-xs transition-colors"
        >
          <span>Dispatch Site RFQ</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </footer>
    </article>
  );
};

export default VendorCard;
