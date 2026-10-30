import React from 'react';
import {
  Calculator,
  GitCompare,
  ArrowRight,
  Building,
  Clock,
  Sparkles,
} from 'lucide-react';

export const ExchangeHero = ({
  onOpenEstimator,
  onOpenCompare,
  onScrollToRegistry,
}) => {
  return (
    <section
      aria-label="Chhattisgarh Industrial Material Exchange Overview"
      className="border-b border-cement bg-[#FDFBF7] pt-5 pb-6 px-3 sm:px-6 blueprint-grid-subtle relative overflow-hidden w-full max-w-full"
    >
      <div className="max-w-7xl mx-auto space-y-5 relative z-10 animate-fade-slide-up w-full min-w-0">
        {/* Terminal Header & Value Proposition */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#F2EFE9] border border-cement text-charcoal rounded shadow-xs">
                B2B Trade Terminal
              </span>
              <span className="font-mono text-[9px] sm:text-[10px] text-raw-umber font-semibold px-2 py-0.5 bg-[#F7F2EB] border border-[#B48A63]/30 rounded flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-raw-umber" />
                <span>Chhattisgarh Industrial Exchange</span>
              </span>
              <span className="font-mono text-[9px] sm:text-[10px] text-charcoal-muted">
                IS 456 / CPWD Standard
              </span>
            </div>

            <h1 className="font-headline font-extrabold text-xl sm:text-3xl lg:text-4xl text-charcoal tracking-tight leading-tight">
              Industrial Construction Materials Exchange
            </h1>

            <p className="font-body text-xs sm:text-sm text-charcoal-muted max-w-2xl leading-relaxed">
              Connect directly with verified primary steel mills, cement depots, and aggregate quarries across Bhilai, Raipur, Bilaspur, and Korba. Pure rule-based BOQ calculations, transparent mandi spot rates, and direct contractor RFQs.
            </p>
          </div>

          {/* Quick Metrics Badge Strip with hover glow */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs w-full lg:w-auto">
            <div className="p-2 sm:p-2.5 bg-white border border-cement rounded shadow-xs industrial-card">
              <div className="text-[9px] sm:text-[10px] text-charcoal-muted uppercase">Bhilai Steel TMT</div>
              <div className="font-headline font-bold text-xs sm:text-base text-charcoal">
                ₹52,400 <span className="text-[9px] sm:text-[10px] font-normal text-charcoal-muted">/ MT</span>
              </div>
            </div>

            <div className="p-2 sm:p-2.5 bg-white border border-cement rounded shadow-xs industrial-card">
              <div className="text-[9px] sm:text-[10px] text-charcoal-muted uppercase">Raipur Cement</div>
              <div className="font-headline font-bold text-xs sm:text-base text-charcoal">
                ₹315 <span className="text-[9px] sm:text-[10px] font-normal text-charcoal-muted">/ Bag</span>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-2 sm:p-2.5 bg-white border border-cement rounded shadow-xs flex sm:flex-col justify-between sm:justify-start items-center sm:items-start industrial-card">
              <div className="text-[9px] sm:text-[10px] text-charcoal-muted uppercase">Rate Refresh</div>
              <div className="font-headline font-bold text-xs sm:text-sm text-verified-green flex items-center gap-1">
                <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Daily &lt; 24h</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Core B2B Command Pillars with industrial card hover */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {/* Card 1: Material Estimator */}
          <article className="p-4 bg-white border border-cement rounded shadow-card flex flex-col justify-between space-y-3 industrial-card group">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded bg-[#F2EFE9] border border-cement flex items-center justify-center text-raw-umber group-hover:bg-charcoal group-hover:text-white transition-colors">
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-raw-umber uppercase tracking-wider block">
                  Deterministic Math
                </span>
                <h2 className="font-headline font-bold text-base text-charcoal">
                  IS 456 Civil Estimator
                </h2>
              </div>
              <p className="text-xs text-charcoal-muted leading-relaxed font-sans">
                Don't know exact quantities? Calculate required cement bags, steel tonnage, sand, and aggregate using Indian Standard thumb rules.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenEstimator}
              className="w-full py-2 bg-charcoal hover:bg-raw-umber text-white rounded font-mono text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all shadow-xs interactive-button"
            >
              <span>Calculate Material BOQ</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </article>

          {/* Card 2: Compare Depot Rates */}
          <article className="p-4 bg-white border border-cement rounded shadow-card flex flex-col justify-between space-y-3 industrial-card group">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded bg-[#F2EFE9] border border-cement flex items-center justify-center text-raw-umber group-hover:bg-charcoal group-hover:text-white transition-colors">
                <GitCompare className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-raw-umber uppercase tracking-wider block">
                  Rate Transparency
                </span>
                <h2 className="font-headline font-bold text-base text-charcoal">
                  Mandi Rate Comparison
                </h2>
              </div>
              <p className="text-xs text-charcoal-muted leading-relaxed font-sans">
                Compare direct spot quotes across verified suppliers in Raipur, Bhilai, Bilaspur, and Korba to lock in the lowest dispatch rate.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenCompare}
              className="w-full py-2 bg-white border border-cement hover:border-charcoal hover:bg-[#F2EFE9] text-charcoal rounded font-mono text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all shadow-xs interactive-button"
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Compare Depot Rates</span>
            </button>
          </article>

          {/* Card 3: Direct Site Procurement */}
          <article className="p-4 bg-white border border-cement rounded shadow-card flex flex-col justify-between space-y-3 industrial-card group">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded bg-[#F2EFE9] border border-cement flex items-center justify-center text-raw-umber group-hover:bg-charcoal group-hover:text-white transition-colors">
                <Building className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-raw-umber uppercase tracking-wider block">
                  Wholesale Procurement
                </span>
                <h2 className="font-headline font-bold text-base text-charcoal">
                  Direct Site RFQs
                </h2>
              </div>
              <p className="text-xs text-charcoal-muted leading-relaxed font-sans">
                Dispatch structured Request-for-Quotes (RFQs) directly to licensed yard managers. Zero commissions, zero agent markups.
              </p>
            </div>

            <button
              type="button"
              onClick={onScrollToRegistry}
              className="w-full py-2 bg-[#F2EFE9] border border-cement hover:border-charcoal text-charcoal rounded font-mono text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all shadow-xs interactive-button"
            >
              <span>Explore Verified Depots</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </article>
        </div>
      </div>
    </section>
  );
};

export default ExchangeHero;
