import React from 'react';

interface SteeringWheel3DProps {
  className?: string;
}

export const SteeringWheel3D: React.FC<SteeringWheel3DProps> = ({ className = 'w-7 h-7' }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} shrink-0 drop-shadow-[0_2px_3px_rgba(15,23,42,0.45)]`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="swOuterRim" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="45%" stopColor="#1e293b" />
          <stop offset="85%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <linearGradient id="swChrome" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="45%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <radialGradient id="swCenterHub" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="55%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <radialGradient id="swEmblem" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="60%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
      </defs>

      {/* Subtle 3D bevel shadow ring */}
      <circle cx="32" cy="33.5" r="27" fill="none" stroke="rgba(2,6,23,0.35)" strokeWidth="7" />

      {/* Main 3D steering wheel outer grip */}
      <circle cx="32" cy="32" r="26.5" fill="none" stroke="url(#swOuterRim)" strokeWidth="7.5" />

      {/* Glossy top-left 3D highlight arc */}
      <path
        d="M 12 22 A 23 23 0 0 1 43 11.5"
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Inner metallic trim ring */}
      <circle cx="32" cy="32" r="22.5" fill="none" stroke="url(#swChrome)" strokeWidth="1.2" opacity="0.7" />

      {/* 3D Sculpted Metallic Spokes (Left, Right, Bottom) */}
      <path
        d="M 10 28 L 26 29.5 L 26 35 L 10 35.5 Z"
        fill="url(#swChrome)"
        stroke="#334155"
        strokeWidth="0.8"
      />
      <path
        d="M 54 28 L 38 29.5 L 38 35 L 54 35.5 Z"
        fill="url(#swChrome)"
        stroke="#334155"
        strokeWidth="0.8"
      />
      <path
        d="M 28.5 38 L 35.5 38 L 34.5 55 L 29.5 55 Z"
        fill="url(#swChrome)"
        stroke="#334155"
        strokeWidth="0.8"
      />

      {/* Center 3D Airbag / Horn Hub */}
      <circle cx="32" cy="32" r="9.5" fill="url(#swCenterHub)" stroke="#94a3b8" strokeWidth="1.2" />

      {/* Center Blue 3D Badge */}
      <circle cx="32" cy="32" r="4.2" fill="url(#swEmblem)" stroke="#bfdbfe" strokeWidth="0.7" />
      <circle cx="30.8" cy="30.8" r="1.2" fill="#ffffff" opacity="0.7" />
    </svg>
  );
};
