import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export const MANDI_SPOT_RATES = [
  {
    hub: 'Bhilai Steel Corridor',
    material: 'Steel / TMT Fe-550D',
    materialKey: 'Steel/Saria',
    spotPrice: '₹52,400',
    unit: 'MT',
    change: '+0.8%',
    trend: 'up',
  },
  {
    hub: 'Raipur Capital Mandi',
    material: 'PPC 53G Cement',
    materialKey: 'Cement',
    spotPrice: '₹315',
    unit: 'Bag',
    change: '-0.3%',
    trend: 'down',
  },
  {
    hub: 'Bilaspur Yard',
    material: 'Zone II M-Sand',
    materialKey: 'Sand',
    spotPrice: '₹42',
    unit: 'cu.ft',
    change: '0.0%',
    trend: 'flat',
  },
  {
    hub: 'Korba Industrial Hub',
    material: 'Blue Granite (20mm)',
    materialKey: 'Aggregate',
    spotPrice: '₹34',
    unit: 'cu.ft',
    change: '+0.4%',
    trend: 'up',
  },
  {
    hub: 'Raigarh Works',
    material: 'Fly-Ash / Red Clay Bricks',
    materialKey: 'Bricks',
    spotPrice: '₹6.50',
    unit: 'pc',
    change: '+1.2%',
    trend: 'up',
  },
];

export const MandiTicker = ({ onSelectMaterial }) => {
  // Seamless loop by chaining twice
  const tickerItems = [...MANDI_SPOT_RATES, ...MANDI_SPOT_RATES];

  return (
    <aside
      aria-label="Chhattisgarh Industrial Mandi Spot Rates Ticker"
      className="w-full max-w-full bg-[#1A1A1A] text-[#F9F8F6] border-b border-[#2D2D2D] py-1 px-2 sm:px-4 font-mono text-[11px] overflow-hidden"
    >
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3 min-w-0">
        {/* Market Status Flag */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0 z-10 bg-[#1A1A1A] pr-2 sm:pr-3 border-r border-[#333333]">
          <span className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 bg-[#242526] border border-[#3A3A3A] rounded text-[9px] sm:text-[10px] text-raw-umber-light font-bold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-verified-green inline-block animate-pulse"></span>
            <span className="hidden xs:inline">Live Spot Feed</span>
            <span className="xs:hidden">SPOT</span>
          </span>
          <span className="hidden lg:inline text-white/50 text-[10px]">
            IS 456 Benchmark
          </span>
        </div>

        {/* Continuous Marquee Ribbon */}
        <div className="relative flex-1 min-w-0 overflow-hidden">
          <div className="animate-marquee items-center gap-4">
            {tickerItems.map((item, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => onSelectMaterial && onSelectMaterial(item.materialKey)}
                className="flex items-center gap-1.5 px-2.5 py-0.5 rounded transition-all hover:bg-[#2A2A2A] whitespace-nowrap text-left group"
                title={`Filter for ${item.material} in ${item.hub}`}
              >
                <span className="text-white/60 text-[10px] group-hover:text-white transition-colors">
                  {item.hub}:
                </span>
                <span className="font-bold text-white tracking-tight">
                  {item.spotPrice}
                </span>
                <span className="text-white/50 text-[10px]">/{item.unit}</span>

                {item.trend === 'up' && (
                  <span className="text-verified-green flex items-center text-[10px] font-semibold">
                    <TrendingUp className="w-3 h-3 mr-0.5" />
                    {item.change}
                  </span>
                )}
                {item.trend === 'down' && (
                  <span className="text-alert-stale flex items-center text-[10px] font-semibold">
                    <TrendingDown className="w-3 h-3 mr-0.5" />
                    {item.change}
                  </span>
                )}
                {item.trend === 'flat' && (
                  <span className="text-white/40 flex items-center text-[10px]">
                    <Minus className="w-3 h-3 mr-0.5" />
                    {item.change}
                  </span>
                )}
                <span className="text-white/20 ml-2">•</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default MandiTicker;
