import React from 'react';

export interface SolarHorizonProps {
  className?: string;
  intensity?: 'hero' | 'subtle';
}

/**
 * Pure-white-adapted luminous curved solar-orange arc SVG + soft radial corona
 * radiating warm amber light upward behind an architectural preview edge.
 */
export const SolarHorizon: React.FC<SolarHorizonProps> = ({
  className = '',
  intensity = 'hero',
}) => {
  const glowOpacity = intensity === 'hero' ? 'opacity-100' : 'opacity-70';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none relative w-full overflow-visible ${glowOpacity} ${className}`}
    >
      {/* Upward atmospheric warm amber corona diffusion over pure white */}
      <div
        className="animate-solar-horizon absolute -inset-x-8 -top-28 h-44"
        style={{
          background:
            'radial-gradient(58% 82% at 50% 100%, rgba(255, 107, 26, 0.18) 0%, rgba(255, 140, 59, 0.08) 44%, rgba(255, 212, 184, 0.03) 66%, rgba(255, 255, 255, 0) 82%)',
        }}
      />

      {/* Precision SVG curved horizon arc */}
      <svg
        viewBox="0 0 1200 116"
        fill="none"
        preserveAspectRatio="none"
        className="relative block w-full h-14 sm:h-20"
      >
        <defs>
          <linearGradient id="solarHorizonStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF6B1A" stopOpacity="0" />
            <stop offset="12%" stopColor="#FF8C3B" stopOpacity="0.42" />
            <stop offset="50%" stopColor="#FF6B1A" stopOpacity="1" />
            <stop offset="88%" stopColor="#FF8C3B" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#FF6B1A" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="solarHorizonSpecular" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="28%" stopColor="#FFD4B8" stopOpacity="0.75" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.98" />
            <stop offset="72%" stopColor="#FFD4B8" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="solarHorizonFill" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FF6B1A" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#FF8C3B" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <filter id="solarCoronaBlur" x="-12%" y="-90%" width="124%" height="280%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>

        {/* Soft under-arc warm wash fading onto pure white */}
        <path
          d="M 24 102 Q 600 6 1176 102 L 1176 116 L 24 116 Z"
          fill="url(#solarHorizonFill)"
        />

        {/* Blurred solar corona */}
        <path
          d="M 36 102 Q 600 6 1164 102"
          stroke="url(#solarHorizonStroke)"
          strokeWidth="12"
          strokeLinecap="round"
          filter="url(#solarCoronaBlur)"
          className="animate-solar-horizon"
        />

        {/* Primary luminous solar-orange rim arc */}
        <path
          d="M 24 102 Q 600 6 1176 102"
          stroke="url(#solarHorizonStroke)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Crisp luminous amber-white crest */}
        <path
          d="M 160 80 Q 600 10 1040 80"
          stroke="url(#solarHorizonSpecular)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export default SolarHorizon;
