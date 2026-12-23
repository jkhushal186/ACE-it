import React from 'react';
import type { AssetClass } from '../types/trading';
import { AceCrest, AceWordmark } from './AceLogo';

interface AssetSelectViewProps {
  selectedAsset: AssetClass;
  onSelectAsset: (asset: AssetClass) => void;
}

const ASSET_ITEMS: { label: AssetClass; variant: 'mauve' | 'sand' }[] = [
  { label: 'Crypto', variant: 'mauve' },
  { label: 'Stocks', variant: 'mauve' },
  { label: 'MF/ETF', variant: 'mauve' },
  { label: 'US Stocks', variant: 'sand' },
];

/**
 * Exact match to Frame 5 (Asset Class Selection) with symmetrical tapered crimson shards,
 * central Ace crest, Ace it wordmark, and 4 sculpted recessed pill buttons.
 */
export const AssetSelectView: React.FC<AssetSelectViewProps> = ({
  selectedAsset,
  onSelectAsset,
}) => {
  return (
    <div className="relative w-full h-full bg-[#EDEFD9] overflow-hidden flex flex-col items-center animate-screen-enter">
      {/* Flanking slender crimson rocket-fin shards flaring at bottom corners */}
      <svg
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* Left deep burgundy blade + bottom flare */}
        <polygon points="49,224 70,560 80,750 105,844 0,844 82,750 49,560" fill="#8C3346" />
        {/* Right softer rose-burgundy blade + bottom flare */}
        <polygon points="335,212 335,550 310,750 390,844 285,844 310,750 314,550" fill="#A15664" />
      </svg>

      {/* Top Crest + Wordmark */}
      <div className="relative z-10 flex flex-col items-center mt-16 sm:mt-20">
        <AceCrest
          className="w-[144px] h-[196px]"
          leftRayColor="#9C223B"
          rightRayColor="#0B0C0F"
        />
        <div className="mt-2">
          <AceWordmark size="lg" />
        </div>
      </div>

      {/* Vertical Stack of 4 Tactile Recessed Pill Buttons */}
      <div className="relative z-10 flex flex-col items-center gap-[18px] mt-12 w-full px-12">
        {ASSET_ITEMS.map(({ label, variant }) => {
          const isSelected = selectedAsset === label;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelectAsset(label)}
              className={`w-[126px] h-[52px] rounded-full text-[13px] font-medium text-[#111216] flex items-center justify-center transition-all duration-150 cursor-pointer ${
                variant === 'sand' ? 'ace-pill-sand' : 'ace-pill-mauve'
              } ${isSelected ? 'ring-2 ring-[#0D0E12]/25' : ''}`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
