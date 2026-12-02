import React from 'react';

/**
 * Custom Construction-Themed SVG Display Lettering ("BUILD")
 * Each letter is crafted from construction elements:
 *  - B: Brick Masonry with mortar joints
 *  - U: Bent Fe-550D TMT Steel Rebar Stirrup
 *  - I: Structural Steel I-Beam with rivet bolts
 *  - L: Tower Crane Mast & Boom with suspended hook
 *  - D: Concrete Formwork & Crushed Aggregate fill
 */
export default function ConstructionHeroTitle() {
  return (
    <div>
      {/* Custom SVG Lettering Made From Construction Elements */}
      <svg
        viewBox="0 0 640 138"
        className="w-full max-w-[560px] h-auto drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)] select-none"
        role="img"
        aria-label="BUILD - Construction Materials Supply"
      >
        <defs>
          {/* Brick Masonry Pattern for 'B' */}
          <pattern id="brickPattern" width="24" height="14" patternUnits="userSpaceOnUse">
            <rect width="24" height="14" fill="#C2410C" />
            <rect x="0" y="0" width="22" height="5.5" fill="#EA580C" rx="0.5" />
            <rect x="-11" y="7" width="22" height="5.5" fill="#DC2626" rx="0.5" />
            <rect x="13" y="7" width="22" height="5.5" fill="#EA580C" rx="0.5" />
            <line x1="0" y1="6.2" x2="24" y2="6.2" stroke="#FED7AA" strokeWidth="1.2" opacity="0.6" />
            <line x1="0" y1="13.2" x2="24" y2="13.2" stroke="#FED7AA" strokeWidth="1.2" opacity="0.6" />
          </pattern>

          {/* Ribbed TMT Steel Pattern for 'U' */}
          <linearGradient id="steelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="35%" stopColor="#CBD5E1" />
            <stop offset="65%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          <pattern id="rebarRibs" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="10" height="10" fill="url(#steelGrad)" />
            <line x1="0" y1="3" x2="10" y2="3" stroke="#334155" strokeWidth="2" opacity="0.55" />
          </pattern>

          {/* Structural Steel I-Beam Gradient */}
          <linearGradient id="beamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          {/* Crane Truss Orange Gradient */}
          <linearGradient id="craneGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>

          {/* Concrete + Aggregate Pattern for 'D' */}
          <pattern id="concreteAgg" width="22" height="22" patternUnits="userSpaceOnUse">
            <rect width="22" height="22" fill="#E2E8F0" />
            <polygon points="4,4 9,2 10,8 5,9" fill="#94A3B8" opacity="0.7" />
            <polygon points="14,6 19,5 18,11 13,10" fill="#64748B" opacity="0.55" />
            <polygon points="6,14 12,13 11,19 5,18" fill="#475569" opacity="0.45" />
            <circle cx="17" cy="17" r="2" fill="#94A3B8" opacity="0.65" />
          </pattern>
        </defs>

        {/* Subtle Blueprint Dimension Guide Line at Top */}
        <g opacity="0.55">
          <line x1="10" y1="10" x2="625" y2="10" stroke="#FDBA74" strokeWidth="1" strokeDasharray="4 3" />
          <line x1="10" y1="5" x2="10" y2="15" stroke="#FDBA74" strokeWidth="1.2" />
          <line x1="625" y1="5" x2="625" y2="15" stroke="#FDBA74" strokeWidth="1.2" />
          <rect x="255" y="2" width="128" height="14" fill="#0F172A" opacity="0.75" />
          <text x="319" y="12" textAnchor="middle" fill="#FDBA74" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
            IS 456 // STRUCTURAL
          </text>
        </g>

        {/* LETTER 1: 'B' — Brick Masonry Block */}
        <g transform="translate(12, 22)">
          <path
            d="M0,0 H68 C86,0 96,10 96,24 C96,35 89,43 79,47 C92,51 100,61 100,75 C100,92 88,104 68,104 H0 Z M24,20 V40 H62 C70,40 74,36 74,30 C74,24 70,20 62,20 Z M24,58 V84 H64 C73,84 78,79 78,71 C78,63 73,58 64,58 Z"
            fill="url(#brickPattern)"
            stroke="#FFF7ED"
            strokeWidth="2.5"
          />
          {/* Trowel / Mortar highlight edge */}
          <line x1="4" y1="4" x2="4" y2="100" stroke="#FFEDD5" strokeWidth="2" opacity="0.5" />
        </g>

        {/* LETTER 2: 'U' — Bent Fe-550D TMT Steel Rebar */}
        <g transform="translate(132, 22)">
          <path
            d="M14,0 V66 C14,88 30,104 52,104 C74,104 90,88 90,66 V0"
            fill="none"
            stroke="#0F172A"
            strokeWidth="28"
            strokeLinecap="butt"
          />
          <path
            d="M14,0 V66 C14,88 30,104 52,104 C74,104 90,88 90,66 V0"
            fill="none"
            stroke="url(#rebarRibs)"
            strokeWidth="23"
            strokeLinecap="butt"
          />
          {/* End caps */}
          <rect x="2" y="0" width="24" height="5" fill="#F8FAFC" />
          <rect x="78" y="0" width="24" height="5" fill="#F8FAFC" />
        </g>

        {/* LETTER 3: 'I' — Structural Steel I-Beam with Rivets */}
        <g transform="translate(258, 22)">
          {/* Top Flange */}
          <rect x="0" y="0" width="66" height="18" fill="url(#beamGrad)" stroke="#FFFFFF" strokeWidth="1.5" />
          {/* Vertical Web */}
          <rect x="22" y="18" width="22" height="68" fill="url(#beamGrad)" stroke="#FFFFFF" strokeWidth="1.5" />
          {/* Bottom Flange */}
          <rect x="0" y="86" width="66" height="18" fill="url(#beamGrad)" stroke="#FFFFFF" strokeWidth="1.5" />
          {/* Steel Rivet Bolts */}
          <circle cx="10" cy="9" r="3" fill="#EA580C" stroke="#FFF" strokeWidth="1" />
          <circle cx="56" cy="9" r="3" fill="#EA580C" stroke="#FFF" strokeWidth="1" />
          <circle cx="10" cy="95" r="3" fill="#EA580C" stroke="#FFF" strokeWidth="1" />
          <circle cx="56" cy="95" r="3" fill="#EA580C" stroke="#FFF" strokeWidth="1" />
        </g>

        {/* LETTER 4: 'L' — Tower Crane Mast & Boom with Hook */}
        <g transform="translate(348, 22)">
          {/* Vertical Lattice Mast */}
          <rect x="0" y="0" width="24" height="104" fill="url(#craneGrad)" stroke="#FFF" strokeWidth="1.5" />
          {/* Lattice Cross-Bracing inside mast */}
          <path d="M2,10 L22,28 M22,10 L2,28 M2,34 L22,52 M22,34 L2,52 M2,58 L22,76 M22,58 L2,76 M2,82 L22,100 M22,82 L2,100" stroke="#FFF7ED" strokeWidth="1.5" opacity="0.85" />
          {/* Bottom Concrete Base / Boom Arm */}
          <rect x="24" y="82" width="68" height="22" fill="url(#craneGrad)" stroke="#FFF" strokeWidth="1.5" />
          {/* Crane Top Cable & Suspended Hook */}
          <line x1="24" y1="6" x2="80" y2="6" stroke="#FDBA74" strokeWidth="2" />
          <line x1="74" y1="6" x2="74" y2="54" stroke="#E2E8F0" strokeWidth="1.8" strokeDasharray="3 2" />
          <path d="M74,54 V60 C74,65 80,67 80,62" fill="none" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* LETTER 5: 'D' — Concrete Formwork & Aggregate Block */}
        <g transform="translate(460, 22)">
          <path
            d="M0,0 H52 C84,0 104,21 104,52 C104,83 84,104 52,104 H0 Z M24,21 V83 H50 C70,83 80,71 80,52 C80,33 70,21 50,21 Z"
            fill="url(#concreteAgg)"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          {/* Corner Formwork Clamps */}
          <rect x="-3" y="-3" width="10" height="10" fill="#EA580C" stroke="#FFF" strokeWidth="1" />
          <rect x="-3" y="97" width="10" height="10" fill="#EA580C" stroke="#FFF" strokeWidth="1" />
        </g>

        {/* "PLUS." Tag beside BUILD */}
        <g transform="translate(576, 86)">
          <rect x="0" y="0" width="54" height="28" fill="#EA580C" />
          <text x="27" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900" fontFamily="Outfit, sans-serif" letterSpacing="1">
            PLUS
          </text>
        </g>
      </svg>
    </div>
  );
}
