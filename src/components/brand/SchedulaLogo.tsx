import React, { useId } from 'react';

export interface SchedulaLogoProps {
  variant?: 'horizontal' | 'stacked' | 'mark';
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: {
    mark: 'h-7 w-7',
    wordmark: 'text-[15px]',
    dot: 'h-1.5 w-1.5 -mt-2',
    gap: 'gap-2',
  },
  md: {
    mark: 'h-9 w-9',
    wordmark: 'text-lg',
    dot: 'h-2 w-2 -mt-2.5',
    gap: 'gap-2.5',
  },
  lg: {
    mark: 'h-11 w-11',
    wordmark: 'text-xl',
    dot: 'h-2 w-2 -mt-3',
    gap: 'gap-3',
  },
} as const;

export const SchedulaLogo: React.FC<SchedulaLogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  subtitle,
  className = '',
}) => {
  const gradId = useId();
  const s = SIZE_MAP[size];

  const mark = (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-xl border border-[#0F1117]/10 bg-white shadow-[0_6px_18px_-6px_rgba(255,107,26,0.26),0_2px_6px_-2px_rgba(15,17,23,0.06)] ${s.mark}`}
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className="h-full w-full p-1"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF8C3B" />
            <stop offset="100%" stopColor="#FF6B1A" />
          </linearGradient>
        </defs>
        <rect x="4" y="4.5" width="12.5" height="12.5" rx="3.5" fill="#0F1117" />
        <rect
          x="19.5"
          y="4.5"
          width="12.5"
          height="12.5"
          rx="3.5"
          fill={`url(#${gradId})`}
        />
        <rect x="4" y="19.5" width="12.5" height="12" rx="3.5" fill="#E5E7EB" />
        <rect
          x="19.5"
          y="19.5"
          width="12.5"
          height="12"
          rx="3.5"
          fill="#0F1117"
          fillOpacity="0.82"
        />
      </svg>
    </span>
  );

  if (variant === 'mark') {
    return <span className={`inline-flex ${className}`}>{mark}</span>;
  }

  const wordmark = (
    <span className="inline-flex items-center">
      <span
        className={`font-extrabold tracking-tight text-[#0F1117] leading-none ${s.wordmark}`}
      >
        SCHEDULA
      </span>
      <span
        aria-hidden="true"
        className={`ml-1 rounded-full bg-[#FF6B1A] shadow-[0_0_8px_rgba(255,107,26,0.75)] ${s.dot}`}
      />
    </span>
  );

  if (variant === 'stacked') {
    return (
      <div
        className={`flex flex-col items-center justify-center text-center ${className}`}
      >
        <div className="mb-2">{mark}</div>
        {wordmark}
        {subtitle && (
          <span className="mt-1 text-[11px] font-semibold tracking-wide text-[#5B6270]">
            {subtitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center ${s.gap} ${className}`}>
      {mark}
      <span className="flex flex-col items-start">
        {wordmark}
        {subtitle && (
          <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-[#5B6270]">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};

export default SchedulaLogo;
