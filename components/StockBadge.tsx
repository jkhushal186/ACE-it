import React from 'react';
import type { Instrument } from '../types/trading';

interface IndexBadgeProps {
  instrument: Instrument;
}

export const IndexBadge: React.FC<IndexBadgeProps> = ({ instrument }) => {
  const isUp = instrument.change >= 0;
  const sign = isUp ? '+' : '';
  const deltaColor = isUp ? 'text-[#15803D]' : 'text-[#DC2626]';

  const formattedPrice = instrument.price.toLocaleString('en-IN', {
    minimumFractionDigits: instrument.badgeKey === 'midcap' ? 1 : 2,
    maximumFractionDigits: instrument.badgeKey === 'midcap' ? 1 : 2,
  });

  const renderBrandHeader = () => {
    switch (instrument.badgeKey) {
      case 'nifty50':
        return (
          <span className="text-[10px] font-extrabold leading-none tracking-tight text-[#25105B]">
            Nifty<span className="text-[#E11D48]">50</span>
          </span>
        );
      case 'sensex':
        return (
          <div className="flex items-baseline gap-0.5 leading-none">
            <span className="text-[10px] font-black tracking-tighter text-[#1E4B8F]">
              BSE
            </span>
            <span className="text-[7px] font-bold tracking-wider text-[#F97316] uppercase">
              SENSEX
            </span>
          </div>
        );
      case 'banknifty':
        return (
          <div className="flex items-center gap-0.5 leading-none">
            <svg viewBox="0 0 36 28" className="w-4 h-3 shrink-0" fill="none">
              <rect x="3" y="13" width="5" height="11" rx="1" fill="#F97316" />
              <rect x="10" y="8" width="5" height="16" rx="1" fill="#EA580C" />
              <rect x="17" y="4" width="5" height="20" rx="1" fill="#F97316" />
              <path d="M2 24 Q16 18 30 7" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <span className="text-[9px] font-black tracking-tight text-[#1F2937]">
              BankNifty
            </span>
          </div>
        );
      case 'finnifty':
        return (
          <div className="flex items-center gap-1 leading-none">
            <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[4px] bg-[#463063] text-white text-[8px] font-black">
              N
            </span>
            <span className="text-[9.5px] font-extrabold tracking-tight text-[#463063]">
              FIN Nifty
            </span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-0.5 leading-none">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E]" />
            <span className="text-[9px] font-extrabold tracking-tight text-[#0F766E]">
              MIDCAP
            </span>
          </div>
        );
    }
  };

  return (
    <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center px-1 text-center overflow-hidden relative">
      {/* Subtle glossy top arc highlight on white dial */}
      <span className="pointer-events-none absolute top-[2px] left-[16%] right-[16%] h-[34%] rounded-full bg-gradient-to-b from-black/[0.03] to-transparent" />
      <div className="relative z-10 flex flex-col items-center justify-center">
        {renderBrandHeader()}
        <span className="text-[10.5px] font-extrabold font-mono tabular-nums text-[#0D0E12] tracking-tight leading-none mt-1">
          {formattedPrice}
        </span>
        <span
          className={`text-[7.8px] font-bold font-mono tabular-nums whitespace-nowrap mt-0.5 leading-none ${deltaColor}`}
        >
          {sign}
          {instrument.change.toFixed(instrument.badgeKey === 'sensex' ? 2 : 1)}
        </span>
        <span
          className={`text-[7.2px] font-bold font-mono tabular-nums whitespace-nowrap mt-0.5 leading-none ${deltaColor}`}
        >
          ({sign}
          {instrument.changePercent.toFixed(2)}%)
        </span>
      </div>
    </div>
  );
};

interface StockCircleBadgeProps {
  badgeKey: string;
  symbol: string;
  weight?: string;
  size?: 'sm' | 'md';
  isPositive?: boolean;
}

export const StockCircleBadge: React.FC<StockCircleBadgeProps> = ({
  badgeKey,
  symbol,
  weight,
  size = 'md',
  isPositive,
}) => {
  const dim = size === 'sm' ? 'w-10 h-10' : 'w-[48px] h-[48px]';
  const outlineClass =
    isPositive === true
      ? 'ring-[2.2px] ring-[#16A34A] shadow-[0_3px_10px_rgba(22,163,74,0.24)]'
      : isPositive === false
      ? 'ring-[2.2px] ring-[#DC2626] shadow-[0_3px_10px_rgba(220,38,38,0.24)]'
      : 'ring-1 ring-black/10 shadow-sm';

  const renderMark = () => {
    switch (badgeKey) {
      case 'hdfcbank':
        return (
          <div className="flex flex-col items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-6 h-6">
              <rect x="3" y="3" width="30" height="30" fill="#ED232A" />
              <rect x="9" y="9" width="18" height="18" fill="#FFFFFF" />
              <rect x="14" y="14" width="8" height="8" fill="#004C8F" />
              <rect x="16.5" y="3" width="3" height="6" fill="#FFFFFF" />
              <rect x="16.5" y="27" width="3" height="6" fill="#FFFFFF" />
              <rect x="3" y="16.5" width="6" height="3" fill="#FFFFFF" />
              <rect x="27" y="16.5" width="6" height="3" fill="#FFFFFF" />
            </svg>
            <span className="text-[4.5px] font-black tracking-tight text-[#004C8F] mt-0.5">
              HDFC BANK
            </span>
          </div>
        );
      case 'reliance':
        return (
          <div className="flex flex-col items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-7 h-7">
              <circle cx="18" cy="18" r="14" fill="#B8913D" />
              <path
                d="M18 11 C13 11, 10 15, 10 20 C10 24, 13 27, 18 27 C23 27, 26 24, 26 20 C26 15, 23 11, 18 11 Z M18 23 C16 23, 15 21, 15 19 C15 17, 16 15, 18 15 C20 15, 21 17, 21 19 C21 21, 20 23, 18 23 Z"
                fill="#FFFFFF"
                opacity="0.92"
              />
              <path d="M13 28 L18 22 L23 28 Z" fill="#FFFFFF" />
            </svg>
          </div>
        );
      case 'hdfc':
        return (
          <div className="flex items-center justify-center bg-[#ED232A] px-1.5 py-0.5 rounded-[2px]">
            <span className="text-[7px] font-black tracking-tighter text-white">
              HDFC
            </span>
          </div>
        );
      case 'infosys':
        return (
          <span className="text-[10.5px] font-bold tracking-tight text-[#007CC3]">
            Infosys
          </span>
        );
      case 'icici':
        return (
          <div className="flex flex-col items-center justify-center">
            <svg viewBox="0 0 32 32" className="w-5 h-5">
              <path
                d="M16 4 C10 9, 8 15, 10 21 C12 26, 17 28, 21 24 C24 20, 23 13, 16 4 Z"
                fill="#D9531E"
              />
              <path
                d="M17 11 C15 14, 14 17, 16 21 C17 22, 19 20, 19 17 C19 14, 18 12, 17 11 Z"
                fill="#FDE68A"
              />
            </svg>
            <span className="text-[4.8px] font-extrabold text-[#9A3412] tracking-tight">
              ICICI Bank
            </span>
          </div>
        );
      case 'tcs':
        return (
          <div className="flex flex-col items-center leading-none text-[#1D4ED8]">
            <span className="text-[6.5px] font-extrabold tracking-tight">
              TATA
            </span>
            <span className="text-[4.2px] font-bold tracking-tighter mt-0.5">
              CONSULTANCY
            </span>
            <span className="text-[4.2px] font-bold tracking-tighter">
              SERVICES
            </span>
          </div>
        );
      case 'btc':
        return (
          <span className="text-[18px] font-black text-[#F7931A]">₿</span>
        );
      case 'eth':
        return (
          <span className="text-[18px] font-black text-[#4F46E5]">Ξ</span>
        );
      case 'gold':
        return (
          <span className="text-[10px] font-black text-[#B45309]">Au</span>
        );
      case 'crude':
        return (
          <span className="text-[9px] font-black text-[#1E293B]">OIL</span>
        );
      default:
        return (
          <span className="text-[10px] font-extrabold text-[#0D0E12] tracking-tight">
            {symbol.slice(0, 4)}
          </span>
        );
    }
  };

  return (
    <div
      className={`${dim} rounded-full bg-white ${outlineClass} flex flex-col items-center justify-center shrink-0 overflow-hidden relative transition-shadow duration-300`}
    >
      <div className={weight ? '-mt-2 scale-[0.86] flex items-center justify-center' : 'flex items-center justify-center'}>
        {renderMark()}
      </div>
      {weight && (
        <span className="absolute bottom-[4px] text-[6.8px] font-mono tabular-nums font-extrabold text-[#111827] leading-none">
          {weight}
        </span>
      )}
    </div>
  );
};

/* 5 Custom Circular Icons for the Radial Fan Drawer (exact match to Frame 6) */

export const CallPutIcon: React.FC = () => (
  <svg viewBox="0 0 44 44" className="w-10 h-10">
    <circle cx="22" cy="22" r="21" fill="#FFFFFF" />
    {/* Green Up CALL arrow */}
    <path d="M14 9 L21 19 H17.5 V34 H10.5 V19 H7 L14 9 Z" fill="#16A34A" />
    <text
      x="14"
      y="26"
      textAnchor="middle"
      fill="white"
      fontSize="5"
      fontWeight="800"
      transform="rotate(-90 14 24)"
    >
      CALL
    </text>
    {/* Red Down PUT arrow */}
    <path d="M30 35 L23 25 H26.5 V10 H33.5 V25 H37 L30 35 Z" fill="#DC2626" />
    <text
      x="30"
      y="19"
      textAnchor="middle"
      fill="white"
      fontSize="5"
      fontWeight="800"
      transform="rotate(90 30 19)"
    >
      PUT
    </text>
  </svg>
);

export const IpoIcon: React.FC = () => (
  <svg viewBox="0 0 44 44" className="w-10 h-10">
    <defs>
      <radialGradient id="ipoGrad" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#3B62C4" />
        <stop offset="65%" stopColor="#142C6E" />
        <stop offset="100%" stopColor="#08163A" />
      </radialGradient>
    </defs>
    <circle cx="22" cy="22" r="21" fill="url(#ipoGrad)" />
    <path d="M11 33 L35 12" stroke="white" strokeWidth="1.2" opacity="0.55" />
    <text
      x="22"
      y="26.5"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize="12.5"
      fontWeight="800"
      letterSpacing="-0.5"
    >
      IPO
    </text>
  </svg>
);

export const PortfolioFanIcon: React.FC = () => (
  <svg viewBox="0 0 44 44" className="w-10 h-10">
    <circle cx="22" cy="22" r="21" fill="#FFFFFF" />
    {/* Blue bar chart behind */}
    <rect x="24" y="16" width="4" height="14" rx="0.8" fill="#3B82F6" />
    <rect x="29" y="12" width="4" height="18" rx="0.8" fill="#2563EB" />
    {/* Green rising line */}
    <path
      d="M10 18 L17 12 L23 15 L31 8"
      stroke="#16A34A"
      strokeWidth="2.2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Briefcase */}
    <rect x="11" y="18" width="18" height="13" rx="2.5" fill="#92400E" />
    <path
      d="M16 18 V15 C16 14 17 13 18 13 H22 C23 13 24 14 24 15 V18"
      stroke="#78350F"
      strokeWidth="2"
      fill="none"
    />
    <circle cx="15" cy="24" r="4" fill="#F59E0B" />
    <text
      x="15"
      y="26"
      textAnchor="middle"
      fill="#78350F"
      fontSize="5.5"
      fontWeight="900"
    >
      ₹
    </text>
    <text
      x="22"
      y="37"
      textAnchor="middle"
      fill="#374151"
      fontSize="4.2"
      fontWeight="700"
    >
      PORTFOLIO
    </text>
  </svg>
);

export const CommoditiesFanIcon: React.FC = () => (
  <svg viewBox="0 0 44 44" className="w-10 h-10">
    <circle cx="22" cy="22" r="21" fill="#FFFFFF" />
    {/* Oil barrel */}
    <rect x="17" y="10" width="12" height="19" rx="2" fill="#1F2937" />
    <rect x="17" y="15" width="12" height="2" fill="#4B5563" />
    <rect x="17" y="22" width="12" height="2" fill="#4B5563" />
    <circle cx="23" cy="19.5" r="2" fill="#E5E7EB" />
    {/* Gold bars */}
    <polygon points="8,30 14,30 16,25 10,25" fill="#FBBF24" />
    <polygon points="15,30 21,30 23,25 17,25" fill="#F59E0B" />
    <polygon points="11.5,25 17.5,25 19.5,20 13.5,20" fill="#FDE047" />
    {/* Oil/gold drop */}
    <path
      d="M31 20 C31 20 35 25.5 35 28 C35 30.2 33.2 32 31 32 C28.8 32 27 30.2 27 28 C27 25.5 31 20 31 20 Z"
      fill="#F59E0B"
    />
  </svg>
);

export const ScreenerFanIcon: React.FC = () => (
  <svg viewBox="0 0 44 44" className="w-10 h-10">
    <circle cx="22" cy="22" r="21" fill="#FFFFFF" />
    <circle
      cx="22"
      cy="20"
      r="11"
      fill="#E2E8F0"
      stroke="#334155"
      strokeWidth="2.5"
    />
    <rect x="15" y="19" width="2.8" height="7" rx="0.8" fill="#475569" />
    <rect x="19" y="15" width="2.8" height="11" rx="0.8" fill="#334155" />
    <rect x="23" y="13" width="2.8" height="13" rx="0.8" fill="#1E293B" />
    <rect x="27" y="16" width="2.8" height="10" rx="0.8" fill="#475569" />
    <text
      x="22"
      y="35"
      textAnchor="middle"
      fill="#15803D"
      fontSize="3.8"
      fontWeight="800"
    >
      SCREENER
    </text>
  </svg>
);
