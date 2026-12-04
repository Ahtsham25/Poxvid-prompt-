import React from 'react';
import { APP_ICON_URL } from '../data/defaultConfig';

interface PixvidLogoMarkProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export const PixvidLogoMark: React.FC<PixvidLogoMarkProps> = ({
  size = 36,
  animated = true,
  className = '',
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-xl overflow-hidden shrink-0 bg-[#0A0B0F] border border-[#E8C589]/25 ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={APP_ICON_URL}
        alt="Pixvid Prompt icon"
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover ${animated ? 'animate-aperture' : ''}`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"
      />
    </div>
  );
};
