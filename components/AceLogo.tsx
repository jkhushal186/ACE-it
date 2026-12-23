import React from 'react';

interface AceCrestProps {
  className?: string;
  leftRayColor?: string;
  rightRayColor?: string;
}

/**
 * Exact geometric Ace it diamond-rocket crest from the shared frames.
 */
export const AceCrest: React.FC<AceCrestProps> = ({
  className = 'w-20 h-28',
  leftRayColor = '#9E263D',
  rightRayColor = '#0D0E12',
}) => {
  return (
    <svg
      viewBox="0 0 120 164"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Ace it emblem"
    >
      {/* Top 3 left sunburst dashes */}
      <ellipse
        cx="26"
        cy="34"
        rx="2.3"
        ry="9.5"
        transform="rotate(-58 26 34)"
        fill={leftRayColor}
      />
      <ellipse
        cx="38"
        cy="20"
        rx="2.3"
        ry="9.5"
        transform="rotate(-38 38 20)"
        fill={leftRayColor}
      />
      <ellipse
        cx="51"
        cy="12"
        rx="2.1"
        ry="9.5"
        transform="rotate(-18 51 12)"
        fill={leftRayColor}
      />

      {/* Top 3 right sunburst dashes */}
      <ellipse
        cx="69"
        cy="12"
        rx="2.1"
        ry="9.5"
        transform="rotate(18 69 12)"
        fill={rightRayColor}
      />
      <ellipse
        cx="82"
        cy="20"
        rx="2.3"
        ry="9.5"
        transform="rotate(38 82 20)"
        fill={rightRayColor}
      />
      <ellipse
        cx="94"
        cy="34"
        rx="2.3"
        ry="9.5"
        transform="rotate(58 94 34)"
        fill={rightRayColor}
      />

      {/* Outer black diamond body */}
      <polygon points="60,26 92,77 60,118 28,77" fill="#0B0C0F" />

      {/* Upper silver-white chevron highlight */}
      <polygon points="60,35 85,74 60,55 35,74" fill="#DCDEE0" />

      {/* Inner deep black core diamond */}
      <polygon points="60,52 82,75 60,101 38,75" fill="#040507" />

      {/* Lower olive-gold V chevron */}
      <polygon points="34,76 60,101 86,76 60,115" fill="#AD9C12" />

      {/* Subtle inner black cutout to create clean V ribbon */}
      <polygon points="36,75 60,99 84,75 60,52" fill="#040507" />

      {/* Crisp thin outer diamond highlight edges */}
      <path
        d="M60 27 L91 77 L60 116 L29 77 Z"
        stroke="#0B0C0F"
        strokeWidth="2.4"
        strokeLinejoin="miter"
      />

      {/* Lower sweeping wing fins */}
      <polygon points="58,113 10,130 40,135 58,119" fill="#0B0C0F" />
      <polygon points="62,113 110,130 80,135 62,119" fill="#0B0C0F" />

      {/* Center vertical tail needle */}
      <polygon points="57.2,115 62.8,115 60,159" fill="#0B0C0F" />
    </svg>
  );
};

interface AceWordmarkProps {
  className?: string;
  size?: 'sm' | 'lg';
}

/**
 * Clean, modern, catchy geometric wordmark for "Ace it" using Outfit.
 */
export const AceWordmark: React.FC<AceWordmarkProps> = ({
  className = '',
  size = 'sm',
}) => {
  const sizeClasses =
    size === 'lg'
      ? 'text-[54px] tracking-[-0.045em]'
      : 'text-[26px] tracking-[-0.04em]';

  return (
    <span
      className={`inline-flex items-baseline leading-none whitespace-nowrap select-none text-[#0B0C0F] ${sizeClasses} ${className}`}
      style={{ fontFamily: 'var(--font-logo)' }}
      aria-label="Ace it"
    >
      <span className="font-extrabold">Ace</span>
      <span className="font-medium italic ml-[0.12em] tracking-[-0.025em] text-[#16A34A]">it</span>
    </span>
  );
};
