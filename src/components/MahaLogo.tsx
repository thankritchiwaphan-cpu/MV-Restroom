/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface MahaLogoProps {
  className?: string;
  size?: number;
}

export default function MahaLogo({ className = "", size = 80 }: MahaLogoProps) {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`} id="school_logo_container">
      <img 
        src="https://upload.wikimedia.org/wikipedia/th/a/ad/%E0%B8%95%E0%B8%A3%E0%B8%B2%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%82%E0%B8%B3%E0%B9%82%E0%B8%A3%E0%B8%82%E0%B9%80%E0%B8%A3%E0%B8%B5%E0%B8%A2%E0%B8%92%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%A7%E0%B8%82%E0%B8%B4%E0%B8%A3%E0%B8%B2%E0%B8%A7%E0%B8%B8%E0%B8%98.png"
        alt="ตราประจำโรงเรียนมหาวชิราวุธ จังหวัดสงขลา"
        style={{ width: size, height: size, objectFit: 'contain' }}
        className="filter drop-shadow-[0_4px_16px_rgba(197,160,89,0.35)] transition-transform duration-300 hover:scale-105"
        referrerPolicy="no-referrer"
        id="mw_img_logo"
      />
    </div>
  );
}

