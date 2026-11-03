import React, { useState } from 'react';
import {
  Building2,
  MapPin,
  Phone,
  ShieldCheck,
  Edit3,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PriceUpdateEngine from './PriceUpdateEngine';

export const OwnerInventoryView = ({ onSwitchToMarketplace }) => {
  const { owner } = useAuth();
  const [activeTab, setActiveTab] = useState('engine');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  if (!owner) return null;

  return (
    <section aria-label="Supplier Profile Dashboard" className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Supplier Profile Header Card */}
      <header className="bg-[#FFFFFF] border border-[#D6D3CD] rounded-xs p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-mono shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap text-[10px]">
            <span className="uppercase tracking-wider px-2 py-0.5 bg-[#18191B] text-[#FAF9F5] rounded-xs font-bold">
              VERIFIED YARD DEPOT
            </span>
            {owner.gstNumber && (
              <span className="text-[#5C5E62] px-2 py-0.5 border border-[#D6D3CD] bg-[#FAF9F5] rounded-xs">
                GSTIN: {owner.gstNumber}
              </span>
            )}
            <span className="text-[#C26E2D] px-2 py-0.5 border border-[#D6D3CD] bg-[#FAF9F5] rounded-xs font-bold">
              PERIMETER: {owner.operationalRadiusKm || 35} KM
            </span>
          </div>

          <h1 className="font-headline font-bold text-xl sm:text-2xl text-[#18191B] tracking-tight">
            {owner.storeName}
          </h1>

          <address className="not-italic flex flex-wrap items-center gap-3 text-xs text-[#5C5E62] pt-1">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#C26E2D]" />
              {owner.physicalAddress}, {owner.city} ({owner.pincode})
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-[#C26E2D]" />
              {owner.contact} ({owner.contactPerson})
            </span>
          </address>
        </div>

        {/* Action Buttons */}
        <nav aria-label="Supplier Actions" className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('engine')}
            className={`px-3.5 py-1.5 text-xs uppercase tracking-wider font-semibold border flex items-center gap-1.5 transition-colors rounded-xs ${
              activeTab === 'engine'
                ? 'bg-[#18191B] text-[#FAF9F5] border-[#18191B] font-bold'
                : 'bg-[#FFFFFF] text-[#18191B] border-[#D6D3CD] hover:bg-[#FAF9F5]'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Rate Board</span>
          </button>

          <button
            type="button"
            onClick={onSwitchToMarketplace}
            className="px-3.5 py-1.5 bg-[#FFFFFF] text-[#18191B] border border-[#D6D3CD] text-xs uppercase tracking-wider hover:border-[#18191B] hover:bg-[#FAF9F5] transition-colors flex items-center gap-1.5 rounded-xs font-semibold"
          >
            <span>Live Marketplace</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </nav>
      </header>

      {/* Main Tab View */}
      {activeTab === 'engine' && (
        <PriceUpdateEngine onPricesUpdated={() => setRefreshTrigger((prev) => prev + 1)} />
      )}
    </section>
  );
};

export default OwnerInventoryView;
