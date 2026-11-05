import React from 'react';
import { TrendingUp, TrendingDown, Minus, Clock, ShieldCheck } from 'lucide-react';

export const MANDI_BENCHMARKS = [
  {
    hub: 'Bhilai Steel Corridor',
    material: 'TMT Rebar (Fe-550D)',
    category: 'Steel/Saria',
    price: '₹52,400',
    unit: 'MT',
    trend: 'up',
    change: '+0.8%',
    spec: 'SAIL / Primary Mills',
  },
  {
    hub: 'Raipur Capital Mandi',
    material: 'PPC 53G Cement',
    category: 'Cement',
    price: '₹315',
    unit: 'Bag (50kg)',
    trend: 'down',
    change: '-0.3%',
    spec: 'UltraTech / ACC Grade',
  },
  {
    hub: 'Bilaspur Yard',
    material: 'Zone-II M-Sand',
    category: 'Sand',
    price: '₹42',
    unit: 'cu.ft',
    trend: 'flat',
    change: '0.0%',
    spec: 'Triple-Washed Sand',
  },
  {
    hub: 'Korba Heavy Works',
    material: 'Blue Granite (20mm)',
    category: 'Aggregate',
    price: '₹34',
    unit: 'cu.ft',
    trend: 'up',
    change: '+0.4%',
    spec: 'Machine-Crushed Gitti',
  },
  {
    hub: 'Raigarh Works',
    material: 'Fly-Ash Bricks',
    category: 'Bricks',
    price: '₹6.50',
    unit: 'piece',
    trend: 'up',
    change: '+1.2%',
    spec: 'Standard Class-1 Modular',
  },
];

export const MandiSpotGrid = ({ onSelectMaterial, activeCategory }) => {
  return (
    <section aria-label="Chhattisgarh Daily Mandi Benchmarks" className="bg-white border-b border-slate-200 py-3 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              Daily Mandi Benchmarks
            </span>
            <span className="text-[11px] text-slate-400 hidden sm:inline">•</span>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Regional Ex-Yard Spot Rates (Bhilai, Raipur, Bilaspur, Korba, Raigarh)
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md self-start sm:self-auto">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Synced &lt; 24h</span>
          </div>
        </div>

        {/* High-density interactive tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {MANDI_BENCHMARKS.map((item) => {
            const isSelected = activeCategory === item.category;

            return (
              <button
                type="button"
                key={item.category}
                onClick={() => onSelectMaterial && onSelectMaterial(item.category)}
                className={`p-2.5 rounded-lg border text-left transition-all group ${
                  isSelected
                    ? 'bg-amber-50/60 border-amber-500 ring-1 ring-amber-500 shadow-xs'
                    : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] text-slate-500 font-medium">
                  <span className="truncate">{item.hub.split(' ')[0]}</span>
                  {item.trend === 'up' && (
                    <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                      <TrendingUp className="w-3 h-3 text-emerald-600" />
                      {item.change}
                    </span>
                  )}
                  {item.trend === 'down' && (
                    <span className="text-rose-700 font-bold flex items-center gap-0.5">
                      <TrendingDown className="w-3 h-3 text-rose-600" />
                      {item.change}
                    </span>
                  )}
                  {item.trend === 'flat' && (
                    <span className="text-slate-500 font-semibold flex items-center gap-0.5">
                      <Minus className="w-3 h-3" />
                      {item.change}
                    </span>
                  )}
                </div>

                <div className="font-bold text-xs text-slate-800 truncate mt-1">
                  {item.material}
                </div>

                <div className="flex items-baseline justify-between gap-1 mt-1">
                  <span className="font-headline font-extrabold text-sm text-slate-900 tabular-nums">
                    {item.price}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    /{item.unit.split(' ')[0]}
                  </span>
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
