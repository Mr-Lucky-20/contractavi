import React from 'react';

export const BuildPlusLogo = ({ size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-7' : size === 'lg' ? 'h-10' : 'h-8';
  const wordmarkClass = size === 'sm' ? 'h-5' : size === 'lg' ? 'h-7' : 'h-6';

  return (
    <span className="inline-flex items-center gap-2 select-none shrink-0">
      <img
        src="/buildplus-logo.jpg"
        alt="BUILDPLUS"
        className={`${iconSize} w-auto object-contain rounded shrink-0`}
      />

      {/* Construction-Styled BUILDPLUS Wordmark (I-Beam / Stencil / Brick Accent) */}
      <svg
        viewBox="0 0 212 36"
        className={`${wordmarkClass} w-auto`}
        aria-label="BUILDPLUS"
      >
        {/* B — Brick-Accented Block */}
        <g transform="translate(0,4)">
          <path d="M0,0 H15 C19,0 21,2.5 21,6.5 C21,9.5 19.5,11.5 17,12.5 C20,13.5 22,16 22,19.5 C22,24 19.5,27 15,27 H0 Z M6.5,5.5 V10.5 H13.5 C15,10.5 15.8,9.5 15.8,8 C15.8,6.5 15,5.5 13.5,5.5 Z M6.5,15.5 V21.5 H14 C15.8,21.5 16.8,20.5 16.8,18.5 C16.8,16.5 15.8,15.5 14,15.5 Z" fill="#0F172A" />
          <rect x="1.5" y="1.5" width="3.5" height="24" fill="#EA580C" />
        </g>

        {/* U — Steel Channel */}
        <g transform="translate(26,4)">
          <path d="M0,0 H6.5 V17 C6.5,20 8,21.5 10.5,21.5 C13,21.5 14.5,20 14.5,17 V0 H21 V17.5 C21,23.5 17,27.5 10.5,27.5 C4,27.5 0,23.5 0,17.5 Z" fill="#0F172A" />
          <line x1="2" y1="6" x2="5" y2="6" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="16" y1="6" x2="19" y2="6" stroke="#94A3B8" strokeWidth="1.5" />
        </g>

        {/* I — Structural I-Beam */}
        <g transform="translate(52,4)">
          <rect x="0" y="0" width="13" height="5" fill="#163A5F" />
          <rect x="3.8" y="5" width="5.4" height="17" fill="#475569" />
          <rect x="0" y="22" width="13" height="5" fill="#163A5F" />
          <circle cx="3" cy="2.5" r="1" fill="#FAF9F7" />
          <circle cx="10" cy="2.5" r="1" fill="#FAF9F7" />
        </g>

        {/* L — Crane Truss */}
        <g transform="translate(70,4)">
          <rect x="0" y="0" width="6.5" height="27" fill="#0F172A" />
          <rect x="0" y="21" width="18" height="6" fill="#EA580C" />
          <line x1="1" y1="5" x2="5.5" y2="11" stroke="#FAF9F7" strokeWidth="1.2" />
          <line x1="1" y1="13" x2="5.5" y2="19" stroke="#FAF9F7" strokeWidth="1.2" />
        </g>

        {/* D — Concrete Slab */}
        <g transform="translate(92,4)">
          <path d="M0,0 H12 C19.5,0 23.5,5 23.5,13.5 C23.5,22 19.5,27 12,27 H0 Z M6.5,5.5 V21.5 H11.5 C15.2,21.5 17,18.5 17,13.5 C17,8.5 15.2,5.5 11.5,5.5 Z" fill="#163A5F" />
        </g>

        {/* PLUS — Construction Orange Industrial Plate */}
        <g transform="translate(121,3)">
          <rect x="0" y="0" width="88" height="29" rx="3" fill="#EA580C" />
          <circle cx="4.5" cy="4.5" r="1.2" fill="#FED7AA" />
          <circle cx="83.5" cy="4.5" r="1.2" fill="#FED7AA" />
          <circle cx="4.5" cy="24.5" r="1.2" fill="#FED7AA" />
          <circle cx="83.5" cy="24.5" r="1.2" fill="#FED7AA" />
          <text
            x="44"
            y="21.5"
            textAnchor="middle"
            fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
            fontWeight="900"
            fontSize="19"
            letterSpacing="2"
            fill="#FFFFFF"
          >
            PLUS
          </text>
        </g>
      </svg>
    </span>
  );
};

export default BuildPlusLogo;
