import React from 'react';
import { TrendingUp, TrendingDown, Minus, Clock, ShieldCheck } from 'lucide-react';
import { useLang } from '../context/LangContext';

export const MANDI_BENCHMARKS = [
  {
    hub: 'Bhilai',
    material: 'TMT Rebar (Fe-550D)',
    category: 'Steel/Saria',
    price: '₹52,400',
    unit: 'MT',
    trend: 'up',
    change: '+0.8%',
    spec: 'SAIL / Primary Mills',
  },
  {
    hub: 'Raipur',
    material: 'PPC 53G Cement',
    category: 'Cement',
    price: '₹315',
    unit: 'Bag (50kg)',
    trend: 'down',
    change: '-0.3%',
    spec: 'UltraTech / ACC Grade',
  },
  {
    hub: 'Bilaspur',
    material: 'Zone-II M-Sand',
    category: 'Sand',
    price: '₹42',
    unit: 'cu.ft',
    trend: 'flat',
    change: '0.0%',
    spec: 'Triple-Washed Sand',
  },
  {
    hub: 'Korba',
    material: 'Blue Granite (20mm)',
    category: 'Aggregate',
    price: '₹34',
    unit: 'cu.ft',
    trend: 'up',
    change: '+0.4%',
    spec: 'Machine-Crushed Gitti',
  },
  {
    hub: 'Raigarh',
    material: 'Fly-Ash Bricks',
    category: 'Bricks',
    price: '₹6.50',
    unit: 'piece',
    trend: 'up',
    change: '+1.2%',
    spec: 'Class-1 Modular',
  },
];

export const MandiSpotGrid = ({ onSelectMaterial, activeCategory }) => {
  const { t, lang } = useLang();

  return (
    <section aria-label="Daily Mandi Benchmarks" className="bg-white border-b border-slate-200 py-3.5 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800">
              {t('mandi.title')}
            </span>
            <span className="text-slate-400 hidden sm:inline">•</span>
            <span className="text-xs text-slate-500 hidden sm:inline">
              {t('mandi.subtitle')}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full self-start sm:self-auto font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t('mandi.synced')}</span>
          </div>
        </div>

        {/* Clean, interactive benchmark tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {MANDI_BENCHMARKS.map((item, idx) => {
            const isSelected = activeCategory === item.category;

            return (
              <button
                type="button"
                key={item.category}
                onClick={() => onSelectMaterial && onSelectMaterial(item.category)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  idx === MANDI_BENCHMARKS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isSelected
                    ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500/50 shadow-xs'
                    : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500 font-medium">
                  <span className="font-semibold text-slate-700">{item.hub}</span>
                  {item.trend === 'up' && (
                    <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                      <TrendingUp className="w-3 h-3 text-emerald-600" />
                      {item.change}
                    </span>
                  )}
                  {item.trend === 'down' && (
                    <span className="text-rose-700 font-semibold flex items-center gap-0.5">
                      <TrendingDown className="w-3 h-3 text-rose-600" />
                      {item.change}
                    </span>
                  )}
                  {item.trend === 'flat' && (
                    <span className="text-slate-500 font-semibold flex items-center gap-0.5">
                      <Minus className="w-3 h-3 text-slate-400" />
                      {item.change}
                    </span>
                  )}
                </div>

                <div className="mt-1">
                  <div className="font-bold text-sm text-slate-900 leading-tight">
                    {item.price}
                    <span className="text-xs font-normal text-slate-500 ml-1">/ {item.unit}</span>
                  </div>
                  <div className="text-[11px] text-slate-600 truncate mt-0.5">
                    {item.material}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MandiSpotGrid;
