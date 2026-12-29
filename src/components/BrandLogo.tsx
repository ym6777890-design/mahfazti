import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-10 h-10' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 512 512"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="feloosak-ui-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0b132b" />
        <stop offset="55%" stopColor="#111d3a" />
        <stop offset="100%" stopColor="#064e3b" />
      </linearGradient>
      <linearGradient id="feloosak-ui-accent" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
      <linearGradient id="feloosak-ui-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fcd34d" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>
    <rect width="512" height="512" rx="116" fill="url(#feloosak-ui-bg)" />
    <circle cx="256" cy="256" r="158" fill="none" stroke="#34d399" strokeOpacity="0.22" strokeWidth="10" />
    <path
      d="M172 308 L322 158 M234 158 H322 V246"
      fill="none"
      stroke="url(#feloosak-ui-accent)"
      strokeWidth="34"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M340 286 L236 390 M236 318 V390 H308"
      fill="none"
      stroke="url(#feloosak-ui-gold)"
      strokeWidth="30"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="170" cy="186" r="24" fill="url(#feloosak-ui-gold)" />
  </svg>
);
