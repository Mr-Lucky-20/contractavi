import React from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

export const VerificationBadge = ({ verification, className = '' }) => {
  if (!verification) return null;

  const { badgeText, isStale, daysAgo } = verification;

  if (isStale) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 bg-[#FFEBEE] border border-[#EF9A9A] text-[#BA2525] text-[11px] font-mono font-medium rounded-xs ${className}`}
        title="Rates not updated in past 24 hours. Call depot manager to confirm spot quotes."
      >
        <AlertTriangle className="w-3 h-3 text-[#BA2525] flex-shrink-0" />
        <span className="tracking-tight">{badgeText || `Stale (${daysAgo || 1}d ago)`}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 bg-[#E8F5E9] border border-[#A5D6A7] text-[#1E7B45] text-[11px] font-mono font-medium rounded-xs ${className}`}
      title="Daily prices verified and synchronized by depot within past 24 hours."
    >
      <ShieldCheck className="w-3 h-3 text-[#1E7B45] flex-shrink-0" />
      <span className="tracking-tight">{badgeText}</span>
    </span>
  );
};

export default VerificationBadge;
