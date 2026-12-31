import React from 'react';

/**
 * Custom BUILDPLUS Reward Coin ("BP Coin") vector emblem.
 * Steel-rimmed industrial orange & gold coin with "BP" mark.
 */
export const BuildCoinIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={`shrink-0 ${className}`}
    aria-label="BP Coin"
  >
    {/* Outer steel-gold bezel */}
    <circle cx="32" cy="32" r="30" fill="#B45309" />
    <circle cx="32" cy="32" r="26.5" fill="url(#bpCoinGrad)" stroke="#FDE68A" strokeWidth="1.5" />
    {/* Milled gear notches around inner rim */}
    <circle
      cx="32"
      cy="32"
      r="22"
      stroke="#92400E"
      strokeWidth="2"
      strokeDasharray="3 3.2"
      fill="none"
    />
    {/* Deep navy core disc */}
    <circle cx="32" cy="32" r="18" fill="#163A5F" stroke="#FBBF24" strokeWidth="1.5" />
    {/* Crisp BP monogram */}
    <text
      x="32"
      y="37.5"
      textAnchor="middle"
      fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
      fontWeight="900"
      fontSize="16"
      letterSpacing="0.5"
      fill="#FDE68A"
    >
      BP
    </text>
    {/* Subtle shine highlight */}
    <path
      d="M16 18 A20 20 0 0 1 32 10"
      stroke="rgba(255,255,255,0.55)"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />
    <defs>
      <linearGradient id="bpCoinGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBBF24" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
    </defs>
  </svg>
);

export default BuildCoinIcon;
