import React, { useState } from 'react';
import {
  Calculator,
  GitCompare,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  HardHat,
  ShieldCheck,
  Building2,
  Layers,
  Sparkles,
} from 'lucide-react';

export const CG_MANDI_BENCHMARKS = [
  {
    hub: 'Bhilai Steel Corridor',
    material: 'Steel / TMT Fe-550D',
    materialKey: 'Steel/Saria',
    spec: 'Primary Rebar (8mm-25mm)',
    spotPrice: 52400,
    unit: 'MT',
    change: '+0.8%',
    trend: 'up',
    updated: 'Today, 09:30 AM',
  },
  {
    hub: 'Raipur Capital Mandi',
    material: 'PPC 53G Cement',
    materialKey: 'Cement',
    spec: 'UltraTech / ACC Grade 53',
    spotPrice: 315,
    unit: 'Bag (50kg)',
    change: '-0.3%',
    trend: 'down',
    updated: 'Today, 08:45 AM',
  },
  {
    hub: 'Bilaspur Yard',
    material: 'Zone-II M-Sand',
    materialKey: 'Sand',
    spec: 'Washed Plaster/Concrete Sand',
    spotPrice: 42,
    unit: 'cu.ft',
    change: '0.0%',
    trend: 'flat',
    updated: 'Yesterday, 06:00 PM',
  },
  {
    hub: 'Korba Heavy Works',
    material: 'Blue Granite (20mm)',
    materialKey: 'Aggregate',
    spec: 'Machine-Crushed Gitti',
    spotPrice: 34,
    unit: 'cu.ft',
    change: '+0.4%',
    trend: 'up',
    updated: 'Today, 10:15 AM',
  },
  {
    hub: 'Raigarh Works',
    material: 'Fly-Ash / Red Bricks',
    materialKey: 'Bricks',
    spec: 'Standard 9x4x3 Modular',
    spotPrice: 6.5,
    unit: 'piece',
    change: '+1.2%',
    trend: 'up',
    updated: 'Today, 07:30 AM',
  },
];

const PRESET_CALC_SIZES = [
  { label: '800 sq.ft', area: 800, cement: 320, steel: 2.8, budget: 6.8 },
  { label: '1,000 sq.ft', area: 1000, cement: 400, steel: 3.5, budget: 8.5 },
  { label: '1,200 sq.ft', area: 1200, cement: 480, steel: 4.2, budget: 10.2 },
  { label: '1,500 sq.ft', area: 1500, cement: 600, steel: 5.25, budget: 12.8 },
];

export const IndustrialTerminalHub = ({
  onOpenEstimator,
  onOpenCompare,
  onSelectMaterial,
  onScrollToRegistry,
}) => {
  const [selectedQuickPreset, setSelectedQuickPreset] = useState(PRESET_CALC_SIZES[2]);

  return (
    <section
      aria-label="Chhattisgarh Civil Procurement Command Terminal"
      className="w-full max-w-full bg-[#FAF9F5] border-b border-[#D6D3CD] px-3 sm:px-6 py-5 sm:py-6"
    >
      <div className="max-w-7xl mx-auto space-y-4 w-full min-w-0">
        
        {/* Top Operational Status Strip */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#D6D3CD]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#18191B] text-[#FAF9F5] rounded-xs">
              CG-MANDI // TERMINAL
            </span>
            <span className="font-mono text-[11px] text-[#18191B] font-semibold">
              Chhattisgarh Civil Materials Spot Exchange
            </span>
            <span className="hidden sm:inline font-mono text-[10px] text-[#5C5E62]">
              • IS 456:2000 Benchmark Feed
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-[#5C5E62]">
            <span className="flex items-center gap-1.5 text-[#1E7B45] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#1E7B45] inline-block animate-pulse" />
              Verified Rates &lt; 24h
            </span>
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline text-[11px]">
              Bhilai • Raipur • Bilaspur • Korba • Raigarh
            </span>
          </div>
        </header>

        {/* Asymmetric Split Command Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full min-w-0">
          
          {/* LEFT COLUMN (7 COLS): Mandi Spot Rates Ledger */}
          <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#D6D3CD] rounded-sm p-4 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#E5E2DC]">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#C26E2D] font-bold block">
                    LIVE DISTRICT QUOTES
                  </span>
                  <h2 className="font-headline font-bold text-base sm:text-lg text-[#18191B]">
                    Mandi Benchmark Rates Ledger
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onOpenCompare}
                  className="px-2.5 py-1 bg-[#F5F4F0] hover:bg-[#EAE7E0] border border-[#D6D3CD] text-[#18191B] font-mono text-xs font-semibold rounded-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <GitCompare className="w-3.5 h-3.5 text-[#C26E2D]" />
                  <span>Compare Spreads</span>
                </button>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E2DC] text-[10px] uppercase text-[#5C5E62] bg-[#FAF9F5]">
                      <th className="py-1.5 px-2 font-semibold">Material / Grade</th>
                      <th className="py-1.5 px-2 font-semibold">District Hub</th>
                      <th className="py-1.5 px-2 font-semibold text-right">Spot Rate</th>
                      <th className="py-1.5 px-2 font-semibold text-right">24h Shift</th>
                      <th className="py-1.5 px-2 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DC]">
                    {CG_MANDI_BENCHMARKS.map((item) => (
                      <tr key={item.materialKey} className="hover:bg-[#FAF9F5] transition-colors">
                        <td className="py-2.5 px-2">
                          <strong className="font-bold text-[#18191B] block">{item.material}</strong>
                          <span className="text-[10px] text-[#5C5E62] block">{item.spec}</span>
                        </td>
                        <td className="py-2.5 px-2 text-[11px] text-[#5C5E62]">
                          {item.hub}
                        </td>
                        <td className="py-2.5 px-2 text-right whitespace-nowrap">
                          <span className="font-bold text-sm text-[#18191B] tabular-nums">
                            {item.spotPrice.toLocaleString('en-IN', {
                              style: 'currency',
                              currency: 'INR',
                              maximumFractionDigits: item.spotPrice < 100 ? 2 : 0,
                            })}
                          </span>
                          <span className="text-[10px] text-[#5C5E62] block">per {item.unit}</span>
                        </td>
                        <td className="py-2.5 px-2 text-right whitespace-nowrap">
                          {item.trend === 'up' && (
                            <span className="inline-flex items-center gap-0.5 text-[#1E7B45] font-semibold text-[11px]">
                              <TrendingUp className="w-3 h-3" />
                              {item.change}
                            </span>
                          )}
                          {item.trend === 'down' && (
                            <span className="inline-flex items-center gap-0.5 text-[#BA2525] font-semibold text-[11px]">
                              <TrendingDown className="w-3 h-3" />
                              {item.change}
                            </span>
                          )}
                          {item.trend === 'flat' && (
                            <span className="inline-flex items-center gap-0.5 text-[#5C5E62] text-[11px]">
                              <Minus className="w-3 h-3" />
                              {item.change}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectMaterial(item.materialKey)}
                            className="px-2 py-0.5 bg-[#FAF9F5] hover:bg-[#18191B] hover:text-[#FAF9F5] text-[#18191B] border border-[#D6D3CD] rounded-xs text-[10px] font-semibold uppercase tracking-wider transition-colors"
                          >
                            Filter
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom info note */}
            <div className="pt-3 mt-3 border-t border-[#E5E2DC] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] font-mono text-[#5C5E62]">
              <span>Direct mill & quarry ex-depot rates. Taxes & transport calculated at RFQ.</span>
              <span className="font-semibold text-[#18191B]">Updated at active yards hourly</span>
            </div>
          </div>

          {/* RIGHT COLUMN (5 COLS): Civil Engineering Quick Terminal */}
          <div className="lg:col-span-5 bg-[#FAF9F5] border border-[#D6D3CD] rounded-sm p-4 flex flex-col justify-between space-y-3 shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D6D3CD]">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#C26E2D] font-bold block">
                    CIVIL ESTIMATION ENGINE
                  </span>
                  <h3 className="font-headline font-bold text-base text-[#18191B]">
                    IS 456 Quick Material Planner
                  </h3>
                </div>
                <div className="w-8 h-8 rounded-xs bg-[#18191B] text-[#FAF9F5] flex items-center justify-center">
                  <Calculator className="w-4 h-4 text-[#C26E2D]" />
                </div>
              </div>

              <p className="text-xs text-[#5C5E62] font-mono mt-2 leading-relaxed">
                Estimate structural material requirements for your residential or commercial site using CPWD thumb rules:
              </p>

              {/* Quick Area Preset Buttons */}
              <div className="mt-3 space-y-1.5 font-mono">
                <span className="text-[10px] uppercase font-bold text-[#5C5E62] block">
                  Select Plot Size:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {PRESET_CALC_SIZES.map((preset) => (
                    <button
                      type="button"
                      key={preset.area}
                      onClick={() => setSelectedQuickPreset(preset)}
                      className={`px-2 py-1 text-xs border rounded-xs transition-all text-center ${
                        selectedQuickPreset.area === preset.area
                          ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold'
                          : 'bg-[#FFFFFF] text-[#18191B] border-[#D6D3CD] hover:border-[#C26E2D]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Output Preview Ledger */}
              <div className="mt-3 p-3 bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs font-mono text-xs space-y-2">
                <div className="flex items-center justify-between pb-1.5 border-b border-[#E5E2DC]">
                  <span className="text-[#5C5E62] text-[11px]">Built-up Footprint:</span>
                  <strong className="text-[#18191B]">{selectedQuickPreset.area} sq.ft</strong>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#5C5E62] block">Cement Required:</span>
                    <strong className="text-[#18191B]">{selectedQuickPreset.cement} Bags</strong>
                  </div>
                  <div>
                    <span className="text-[#5C5E62] block">Steel (Fe-550D):</span>
                    <strong className="text-[#18191B]">{selectedQuickPreset.steel} MT</strong>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-[#E5E2DC] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#5C5E62] block uppercase">Est. Material Budget:</span>
                    <strong className="text-sm font-headline font-extrabold text-[#C26E2D]">
                      ~₹{selectedQuickPreset.budget} Lakhs
                    </strong>
                  </div>
                  <span className="text-[10px] text-[#5C5E62]">
                    (₹{Math.round((selectedQuickPreset.budget * 100000) / selectedQuickPreset.area)}/sq.ft)
                  </span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-2 space-y-2 font-mono">
              <button
                type="button"
                onClick={onOpenEstimator}
                className="w-full py-2 bg-[#18191B] hover:bg-[#C26E2D] text-[#FAF9F5] text-xs font-bold uppercase tracking-wider rounded-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Full BOQ & Calculation Sheet</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onScrollToRegistry}
                className="w-full py-1.5 bg-[#FFFFFF] hover:bg-[#EAE7E0] text-[#18191B] border border-[#D6D3CD] text-xs font-semibold rounded-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Browse Verified Yards Below</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default IndustrialTerminalHub;
