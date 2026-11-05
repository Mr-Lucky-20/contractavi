import React, { useState } from 'react';
import { X, GitCompare, MapPin, Star, ShieldCheck } from 'lucide-react';
import { useLang } from '../context/LangContext';

export const CompareModal = ({ isOpen, onClose, vendors = [] }) => {
  const { t, lang } = useLang();
  const [selectedType, setSelectedType] = useState('Cement');

  if (!isOpen) return null;

  const materialsList = [
    { id: 'Cement', label: t('cat.cement') },
    { id: 'Steel/Saria', label: t('cat.steel') },
    { id: 'Bricks', label: t('cat.bricks') },
    { id: 'Sand', label: t('cat.sand') },
    { id: 'Aggregate', label: t('cat.aggregate') },
  ];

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

  // Sort lowest price first
  comparisonRows.sort((a, b) => a.unitPrice - b.unitPrice);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: price < 100 ? 2 : 0,
    }).format(price);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden text-slate-900">
        
        {/* Header */}
        <header className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg text-slate-900 leading-tight">
                {t('cmp.title')}
              </h2>
              <p className="text-xs text-slate-500">
                {t('cmp.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Material Selection Tabs */}
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2 overflow-x-auto text-xs font-semibold">
          <span className="text-xs text-slate-500 mr-1">
            {lang === 'hi' ? 'सामग्री:' : 'Material:'}
          </span>
          {materialsList.map((m) => (
            <button
              type="button"
              key={m.id}
              onClick={() => setSelectedType(m.id)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                selectedType === m.id
                  ? 'bg-orange-600 text-white shadow-xs font-bold'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Content Table */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 text-xs">
          {comparisonRows.length === 0 ? (
            <p className="text-center py-10 text-slate-400">
              {t('cmp.noData')}
            </p>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 font-semibold">
                  <tr>
                    <th scope="col" className="py-2.5 px-3"># & {t('cmp.depot')}</th>
                    <th scope="col" className="py-2.5 px-3">{t('cmp.brand')}</th>
                    <th scope="col" className="py-2.5 px-3">{t('cmp.distance')}</th>
                    <th scope="col" className="py-2.5 px-3">{t('cmp.price')}</th>
                    <th scope="col" className="py-2.5 px-3 text-right">{t('cmp.stock')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {comparisonRows.map((row, idx) => (
                    <tr
                      key={idx}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        idx === 0 ? 'bg-orange-50/40 font-medium' : ''
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-5 h-5 flex items-center justify-center text-[10px] font-bold rounded-md ${
                              idx === 0
                                ? 'bg-orange-600 text-white'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <div>
                            <div className="font-bold text-slate-900">{row.vendorName}</div>
                            <div className="text-[11px] text-slate-400">{row.contact}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">{row.brand}</div>
                        <div className="text-[11px] text-slate-400">{row.spec}</div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-orange-700 font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-orange-600" />
                          <span>{row.distanceKm} km</span>
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="font-bold text-sm text-slate-900 block">
                          {formatPrice(row.unitPrice)}
                        </span>
                        <span className="text-[11px] text-slate-400 block">/ {row.unit}</span>
                      </td>

                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                            row.stockStatus === 'In Stock'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {row.stockStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>{lang === 'hi' ? '*थोक यार्ड भाव' : '*Ex-depot spot rates'}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors"
          >
            {lang === 'hi' ? 'बंद करें' : 'Close'}
          </button>
        </footer>

      </div>
    </div>
  );
};

export default CompareModal;
