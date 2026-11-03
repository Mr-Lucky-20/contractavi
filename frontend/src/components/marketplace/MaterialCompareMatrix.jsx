import React, { useState } from 'react';
import { X, GitCompare, MapPin } from 'lucide-react';
import VerificationBadge from '../common/VerificationBadge';

export const MaterialCompareMatrix = ({
  isOpen,
  onClose,
  vendors = [],
  initialVendor,
}) => {
  const [selectedType, setSelectedType] = useState('Cement');

  if (!isOpen) return null;

  const materialsList = ['Cement', 'Steel/Saria', 'Bricks', 'Sand', 'Aggregate'];

  const comparisonRows = [];
  for (const v of vendors) {
    const item = (v.inventory || []).find(
      (it) => it.materialType.toLowerCase() === selectedType.toLowerCase()
    );
    if (item) {
      comparisonRows.push({
        vendorName: v.storeName,
        contact: v.contact,
        distanceKm: v.distanceKm,
        verification: v.verification,
        rating: v.rating,
        brand: item.brand,
        spec: item.spec,
        unitPrice: item.unitPrice,
        unit: item.unit,
        stockStatus: item.stockStatus,
        flashDeal: item.flashDeal,
      });
    }
  }

  // Sort by lowest price first
  comparisonRows.sort((a, b) => a.unitPrice - b.unitPrice);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: price < 100 ? 2 : 0,
    }).format(price);
  };

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="matrix-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#18191B]/60"
    >
      <div className="relative w-full max-w-4xl bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs shadow-lg max-h-[90vh] flex flex-col overflow-hidden text-[#18191B]">
        {/* Header */}
        <header className="p-3.5 sm:p-4 border-b border-[#D6D3CD] bg-[#FAF9F5] flex items-center justify-between font-mono">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xs bg-[#18191B] text-[#FAF9F5] flex items-center justify-center">
              <GitCompare className="w-3.5 h-3.5 text-[#C26E2D]" />
            </div>
            <div>
              <h2 id="matrix-title" className="font-headline font-bold text-sm sm:text-base text-[#18191B]">
                Cross-Depot Rate Comparison Matrix
              </h2>
              <p className="text-[10px] text-[#5C5E62]">
                Ranked by lowest ex-yard spot rate across operational corridors
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 border border-[#D6D3CD] text-[#5C5E62] hover:text-[#18191B] hover:bg-[#FAF9F5] rounded-xs transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Commodity Filter Tabs */}
        <nav
          aria-label="Material Filter"
          className="px-3.5 sm:px-4 py-2 border-b border-[#D6D3CD] bg-[#FAF9F5] flex items-center gap-1.5 overflow-x-auto font-mono text-xs"
        >
          <span className="text-[10px] uppercase font-bold text-[#5C5E62] mr-1 whitespace-nowrap">
            Material:
          </span>
          {materialsList.map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => setSelectedType(m)}
              className={`px-2.5 py-1 text-xs border whitespace-nowrap transition-colors rounded-xs ${
                selectedType === m
                  ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold'
                  : 'bg-[#FFFFFF] text-[#18191B] border-[#D6D3CD] hover:bg-[#FAF9F5]'
              }`}
            >
              {m}
            </button>
          ))}
        </nav>

        {/* Data Workspace */}
        <div className="p-3.5 sm:p-4 overflow-y-auto flex-1 font-mono">
          {comparisonRows.length === 0 ? (
            <p className="text-center py-10 text-xs text-[#5C5E62]">
              No active suppliers currently stock {selectedType} in this operational zone.
            </p>
          ) : (
            <div className="border border-[#D6D3CD] rounded-xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F5] border-b border-[#D6D3CD] text-[10px] text-[#5C5E62] uppercase">
                  <tr>
                    <th scope="col" className="py-2 px-3 font-semibold">Rank & Yard Depot</th>
                    <th scope="col" className="py-2 px-3 font-semibold">Brand & Spec</th>
                    <th scope="col" className="py-2 px-3 font-semibold">Corridor Distance</th>
                    <th scope="col" className="py-2 px-3 font-semibold">Spot Unit Rate</th>
                    <th scope="col" className="py-2 px-3 font-semibold">Stock</th>
                    <th scope="col" className="py-2 px-3 font-semibold text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DC]">
                  {comparisonRows.map((row, idx) => (
                    <tr
                      key={idx}
                      className={`hover:bg-[#FAF9F5] transition-colors ${
                        idx === 0 ? 'bg-[#FAF9F5] font-semibold' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-4 h-4 flex items-center justify-center text-[9px] font-bold rounded-xs ${
                              idx === 0
                                ? 'bg-[#1E7B45] text-white'
                                : 'bg-[#E5E2DC] text-[#18191B]'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <div>
                            <div className="font-bold text-[#18191B]">{row.vendorName}</div>
                            <div className="text-[10px] text-[#5C5E62]">{row.contact}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#18191B]">{row.brand}</div>
                        <div className="text-[10px] text-[#5C5E62]">{row.spec}</div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-[#C26E2D] font-semibold">
                          <MapPin className="w-3 h-3" />
                          <span>{row.distanceKm} km</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <output className="font-bold text-sm text-[#18191B] tabular-nums block">
                          {formatPrice(row.unitPrice)}
                        </output>
                        <span className="text-[10px] text-[#5C5E62] block">per {row.unit}</span>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`px-1.5 py-0.5 text-[10px] uppercase font-semibold border rounded-xs ${
                            row.stockStatus === 'In Stock'
                              ? 'bg-[#E8F5E9] border-[#A5D6A7] text-[#1E7B45]'
                              : 'bg-[#FFF3E0] border-[#FFCC80] text-[#E65100]'
                          }`}
                        >
                          {row.stockStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <VerificationBadge verification={row.verification} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="p-3 sm:p-4 border-t border-[#D6D3CD] bg-[#FAF9F5] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono">
          <span className="text-[10px] text-[#5C5E62]">
            *Ex-depot wholesale mandi prices. Subject to GST & site transit.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-1.5 bg-[#18191B] text-[#FAF9F5] uppercase tracking-wider text-xs font-bold hover:bg-[#C26E2D] rounded-xs transition-colors"
          >
            Close Matrix
          </button>
        </footer>
      </div>
    </section>
  );
};

export default MaterialCompareMatrix;
