/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';

interface MahaLogoProps {
  className?: string;
  size?: number;
}

export default function MahaLogo({ className = "", size = 80 }: MahaLogoProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className={`flex flex-col items-center justify-center ${className}`} id="school_logo_container">
      {!imageError ? (
        <img 
          src="https://upload.wikimedia.org/wikipedia/th/a/ad/%E0%B8%95%E0%B8%A3%E0%B8%B2%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%82%E0%B8%B3%E0%B9%82%E0%B8%A3%E0%B8%82%E0%B9%80%E0%B8%A3%E0%B8%B5%E0%B8%A2%E0%B8%92%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%A7%E0%B8%82%E0%B8%B4%E0%B8%A3%E0%B8%B2%E0%B8%A7%E0%B8%B8%E0%B8%98.png"
          alt="ตราประจำโรงเรียนมหาวชิราวุธ จังหวัดสงขลา"
          style={{ width: size, height: size, objectFit: 'contain' }}
          className="filter drop-shadow-[0_4px_16px_rgba(197,160,89,0.35)] transition-transform duration-300 hover:scale-[1.05]"
          referrerPolicy="no-referrer"
          onError={() => {
            console.warn("Wikipedia Logo hotlink blocked/failed. Activating high-performance vector SVG fallback medallion.");
            setImageError(true);
          }}
          id="mw_img_logo"
        />
      ) : (
        <svg 
          width={size} 
          height={size} 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="filter drop-shadow-[0_6px_20px_rgba(197,160,89,0.45)] transition-transform duration-300 hover:scale-[1.05]"
          id="mw_logo_svg_fallback"
        >
          {/* Double outer high-contrast rings */}
          <circle cx="50" cy="50" r="46" fill="#06101F" stroke="#C5A059" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="41" fill="#0B1E3B" stroke="#E5C079" strokeWidth="1" strokeDasharray="3 2" />
          
          {/* Main Shield Backdrop */}
          <path 
            d="M50 18 L68 34 V60 C68 72 50 82 50 82 C50 82 32 72 32 60 V34 L50 18 Z" 
            fill="linear-gradient(135deg, #1E3A8A 0%, #0B1E3B 100%)" 
            className="fill-navy-900"
            stroke="#C5A059" 
            strokeWidth="1.5" 
          />
          
          {/* Styled Thai Crown at Top */}
          <path d="M42 28 L50 20 L58 28 L54 36 H46 L42 28 Z" fill="#E5C079" stroke="#C5A059" strokeWidth="1" />
          <circle cx="50" cy="20" r="1.5" fill="#FFFFFF" />
          
          {/* Stars & Ray sparkles */}
          <path d="M50 36 L52 40 L57 40 L53 43 L55 48 L50 45 L45 48 L47 43 L43 40 L48 40 Z" fill="#E5C079" />
          
          {/* Royal Vajra (วชิระ) Central Motif */}
          <path 
            d="M50 43 V63 M50 48 H44 L50 53.5 H56 L50 48 Z M50 58 H45 L50 53.5 H55 L50 58 Z M45 53.5 L50 46 L55 53.5 L50 61 Z" 
            stroke="#E5C079" 
            strokeWidth="1.5" 
            fill="#C5A059" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />

          {/* School Initials abbreviation "ม.ว." in Gold typography */}
          <text 
            x="50" 
            y="74" 
            fill="#E5C079" 
            fontSize="10" 
            fontWeight="950" 
            fontFamily="sans-serif" 
            textAnchor="middle" 
            letterSpacing="0.5"
            className="font-sans"
          >
            ม.ว.
          </text>
        </svg>
      )}
    </div>
  );
}

