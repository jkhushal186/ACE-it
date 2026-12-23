import React, { useEffect, useState } from 'react';
import { Bookmark, Briefcase, ChevronRight, ClipboardList, User, X, Wallet, Rocket, Newspaper, Sparkles } from 'lucide-react';
import type {
  AssetClass,
  DrawerType,
  Instrument,
  SectorInfo,
  UserProfile,
} from '../types/trading';
import { AceCrest, AceWordmark } from './AceLogo';
import { RocketPanel } from './RocketPanel';
import {
  CallPutIcon,
  CommoditiesFanIcon,
  IpoIcon,
  PortfolioFanIcon,
  ScreenerFanIcon,
  StockCircleBadge,
} from './StockBadge';

interface DashboardViewProps {
  activeAsset: AssetClass;
  activeCategory: string | null;
  onChangeCategory: () => void;
  indices: Instrument[];
  instruments: Instrument[];
  recentlyViewed: Instrument[];
  topSectors: SectorInfo[];
  underperformingSectors: SectorInfo[];
  fanOpen: boolean;
  onToggleFan: (open: boolean) => void;
  onOpenInstrument: (instrumentId: string) => void;
  onOpenDrawer: (drawer: DrawerType) => void;
  onGoToAssets: () => void;
  boostFire: boolean;
  fundsBalance: number;
  positionsCount: number;
  openOrdersCount: number;
  watchlistCount: number;
  totalGain: number;
  totalGainPercent: number;
  onOpenSector: (sector: SectorInfo) => void;
  onboardingMode: boolean;
  onSetOnboardingMode: (open: boolean) => void;
  onCompleteOnboarding: (profile: UserProfile) => void;
  onGuestLogin: () => void;
  userProfile: UserProfile | null;
}

const FAN_ITEMS: {
  id: Exclude<DrawerType, null>;
  label: string;
  shortLabel: string;
  angle: number;
  delayMs: number;
  tint: string;
  accentRing: string;
  Icon: React.FC;
}[] = [
  {
    id: 'options',
    label: 'Options Chain',
    shortLabel: 'Options',
    angle: -74,
    delayMs: 0,
    tint: 'from-[#DCFCE7] via-[#E5E7EB] to-[#FEE2E2]',
    accentRing: 'ring-[#16A34A]/65',
    Icon: CallPutIcon,
  },
  {
    id: 'ipo',
    label: 'IPO Hub',
    shortLabel: 'IPO',
    angle: -37,
    delayMs: 45,
    tint: 'from-[#DBEAFE] via-[#E2E4EC] to-[#D6D8E4]',
    accentRing: 'ring-[#2563EB]/65',
    Icon: IpoIcon,
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    shortLabel: 'Portfolio',
    angle: 0,
    delayMs: 85,
    tint: 'from-[#FEF3C7] via-[#E5E6EB] to-[#DCFCE7]',
    accentRing: 'ring-[#D97706]/65',
    Icon: PortfolioFanIcon,
  },
  {
    id: 'commodities',
    label: 'Commodities',
    shortLabel: 'Commodities',
    angle: 37,
    delayMs: 45,
    tint: 'from-[#FEF9C3] via-[#E5E5EA] to-[#FFEDD5]',
    accentRing: 'ring-[#EA580C]/65',
    Icon: CommoditiesFanIcon,
  },
  {
    id: 'screener',
    label: 'Intraday Screener',
    shortLabel: 'Screener',
    angle: 74,
    delayMs: 0,
    tint: 'from-[#E2E8F0] via-[#E4E4EA] to-[#DCFCE7]',
    accentRing: 'ring-[#0F766E]/65',
    Icon: ScreenerFanIcon,
  },
];

/**
 * Exact match to Frames 4 & 6 with inline stacked rocket onboarding,
 * hamburger menu icon left of the search bar, and symmetrical animated 5-petal fan.
 */
export const DashboardView: React.FC<DashboardViewProps> = ({
  activeAsset,
  activeCategory,
  onChangeCategory,
  indices,
  instruments,
  recentlyViewed,
  topSectors,
  underperformingSectors,
  fanOpen,
  onToggleFan,
  onOpenInstrument,
  onOpenDrawer,
  onGoToAssets,
  boostFire,
  positionsCount,
  openOrdersCount,
  watchlistCount,
  totalGain,
  totalGainPercent,
  onOpenSector,
  onboardingMode,
  onSetOnboardingMode,
  onCompleteOnboarding,
  onGuestLogin,
  userProfile,
}) => {
  const [selectedFanId, setSelectedFanId] = useState<Exclude<DrawerType, null> | null>(null);
  const [cryptoSection, setCryptoSection] = useState<'upcoming' | 'news' | null>(null);

  useEffect(() => {
    if (!fanOpen) setSelectedFanId(null);
  }, [fanOpen]);

  const activeFanItem = FAN_ITEMS.find((item) => item.id === selectedFanId) ?? null;
  const assetItems = activeAsset === 'Stocks'
    ? instruments.filter((item) => item.assetClass === 'Stocks')
    : instruments.filter((item) => item.assetClass === activeAsset);
  const categoryForInstrument = (item: Instrument): string => {
    if (activeAsset === 'Crypto') {
      if (item.symbol.startsWith('BTC')) return 'Bitcoin Network';
      if (item.symbol.startsWith('ETH')) return 'Ethereum Chain';
      if (item.symbol.startsWith('SOL')) return 'Solana Chain';
      return 'Other Networks';
    }
    if (activeAsset === 'MF/ETF') {
      if (/GOLD/i.test(item.symbol + ' ' + item.name)) return 'Gold';
      if (/SILVER/i.test(item.symbol + ' ' + item.name)) return 'Silver';
      if (/METAL/i.test(item.symbol + ' ' + item.name)) return 'Metals';
      return 'Stocks';
    }
    if (activeAsset === 'US Stocks') {
      if (['TSLA'].includes(item.symbol)) return 'EV & Auto';
      return 'Technology';
    }
    return item.sector || 'Other';
  };
  const marketItems = (activeAsset === 'Stocks' && !activeCategory ? indices : assetItems)
    .filter((item) => !activeCategory || categoryForInstrument(item) === activeCategory);
  const marketHeading = activeCategory || (activeAsset === 'Stocks'
    ? 'Indian market'
    : activeAsset === 'Crypto'
    ? 'Crypto market'
    : activeAsset === 'MF/ETF'
    ? 'Funds & ETFs'
    : 'US market');
  const marketDescriptor = activeAsset === 'Stocks'
    ? 'INDICES · NSE / BSE'
    : activeAsset === 'Crypto'
    ? 'DIGITAL ASSETS'
    : activeAsset === 'MF/ETF'
    ? 'EXCHANGE TRADED FUNDS'
    : 'US EQUITIES';


  if (activeAsset === 'Crypto') {
    const cryptoRecentlyViewed = recentlyViewed.filter((item) => item.assetClass === 'Crypto');
    return (
      <div className="crypto-terminal relative flex h-full w-full flex-col overflow-hidden bg-[#070B14] text-white animate-screen-enter">
        <div className="pointer-events-none absolute -right-24 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-[90px]" />
        <div className="pointer-events-none absolute -left-24 bottom-20 h-64 w-64 rounded-full bg-violet-500/10 blur-[90px]" />
        <header className="relative z-10 flex items-center justify-between border-b border-white/10 px-4 pb-3 pt-4">
          <button type="button" onClick={onGoToAssets} className="flex items-center gap-2.5 rounded-xl text-left" aria-label="Change market">
            <AceCrest className="crypto-crest h-9 w-8" leftRayColor="#22D3EE" rightRayColor="#F8FAFC" />
            <span><AceWordmark size="sm" className="!text-white" /><span className="mt-0.5 block text-[8px] font-bold tracking-[0.2em] text-cyan-300">CRYPTO MARKET</span></span>
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => onOpenDrawer('watchlist')} className="rounded-xl border border-white/10 bg-white/[0.06] p-2.5 text-cyan-200" aria-label="Crypto watchlist"><Bookmark className="h-4 w-4" /></button>
            <button type="button" onClick={() => onOpenDrawer('profile')} className="rounded-xl border border-white/10 bg-white/[0.06] p-2.5 text-white" aria-label="Profile"><User className="h-4 w-4" /></button>
          </div>
        </header>
        <main className="relative z-10 min-h-0 flex-1 overflow-y-auto px-3.5 pb-24 pt-4 no-scrollbar">
          <div className="mb-3 flex items-end justify-between">
            <div><p className="text-[9px] font-bold tracking-[0.2em] text-cyan-300">24/7 DIGITAL ASSETS</p><h1 className="mt-1 text-[22px] font-extrabold tracking-tight text-white">Crypto overview</h1></div>
            <span className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[8px] font-bold text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> MARKET OPEN</span>
          </div>
          <section className="mb-4">
            <div className="mb-2 flex items-center justify-between px-0.5"><h2 className="text-[12px] font-bold text-white">Market watch</h2><span className="text-[9px] text-slate-400">{assetItems.length} assets</span></div>
            {assetItems.length ? <div className="grid grid-cols-2 gap-2">
              {assetItems.map((item) => {
                const positive = item.changePercent >= 0;
                return <button key={item.id} type="button" onClick={() => onOpenInstrument(item.id)} className="rounded-[17px] border border-white/10 bg-[#111A2A]/90 p-3 text-left shadow-[0_8px_20px_rgba(0,0,0,0.2)] transition hover:border-cyan-300/30 active:scale-[0.98]">
                  <div className="flex items-center justify-between gap-1"><span className="truncate text-[12px] font-extrabold text-white">{item.shortName}</span><span className="rounded-md bg-white/[0.06] px-1.5 py-1 text-[8px] font-bold text-cyan-200">{item.symbol}</span></div>
                  <div className="mt-3 font-mono text-[15px] font-bold text-white">{item.currency}{item.price.toLocaleString('en-IN',{maximumFractionDigits:4})}</div>
                  <div className={`mt-1 text-[10px] font-bold ${positive ? 'text-emerald-400' : 'text-rose-400'}`}>{positive ? '+' : ''}{item.changePercent.toFixed(2)}%</div>
                </button>;
              })}
            </div> : <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center text-[11px] text-slate-400">No crypto instruments are available yet.</div>}
          </section>
          <section className="mb-3">
            <div className="mb-2 flex items-center justify-between px-0.5"><h2 className="text-[12px] font-bold text-white">Recently viewed</h2><span className="text-[9px] text-slate-500">Crypto only</span></div>
            {cryptoRecentlyViewed.length ? <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">{cryptoRecentlyViewed.map((item) => <button key={item.id} type="button" onClick={() => onOpenInstrument(item.id)} className="min-w-[112px] rounded-xl border border-white/10 bg-[#111A2A] px-3 py-2.5 text-left"><span className="block text-[11px] font-bold text-white">{item.symbol}</span><span className="mt-1 block text-[10px] text-slate-400">{item.currency}{item.price.toLocaleString('en-IN',{maximumFractionDigits:4})}</span></button>)}</div> : <p className="rounded-xl border border-dashed border-white/10 px-3 py-3 text-[10px] text-slate-500">Your recently viewed crypto assets will appear here.</p>}
          </section>
          {cryptoSection && <section className="mt-4 rounded-2xl border border-cyan-300/20 bg-[#101A2B] p-4">
            <div className="mb-2 flex items-center justify-between"><h2 className="text-[13px] font-bold text-white">{cryptoSection === 'upcoming' ? 'Upcoming Altcoins' : 'Crypto News'}</h2><button type="button" onClick={() => setCryptoSection(null)} className="rounded-lg p-1 text-slate-400 hover:bg-white/10" aria-label="Close"><X className="h-4 w-4" /></button></div>
            <p className="text-[10px] leading-relaxed text-slate-400">{cryptoSection === 'upcoming' ? 'No verified upcoming listings are available yet. Only confirmed announcements will be shown here.' : 'A verified crypto news feed is not connected yet. News headlines will appear here when a trusted source is connected.'}</p>
          </section>}
        </main>
        <nav className="absolute inset-x-3 bottom-3 z-20 grid grid-cols-4 gap-1 rounded-[18px] border border-white/10 bg-[#111A2A]/95 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          <button type="button" onClick={() => onOpenDrawer('funds')} className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-cyan-200 hover:bg-white/[0.07]"><Wallet className="h-4 w-4" /><span className="text-[10px] font-bold">Wallet</span></button>
          <button type="button" onClick={() => setCryptoSection('upcoming')} className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-slate-200 hover:bg-white/[0.07]"><Sparkles className="h-4 w-4" /><span className="text-[10px] font-bold">Upcoming</span></button>
          <button type="button" onClick={() => onOpenDrawer('quicktrade')} className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-slate-200 hover:bg-white/[0.07]"><Rocket className="h-4 w-4" /><span className="text-[10px] font-bold">Futures</span></button>
          <button type="button" onClick={() => setCryptoSection('news')} className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-slate-200 hover:bg-white/[0.07]"><Newspaper className="h-4 w-4" /><span className="text-[10px] font-bold">News</span></button>
        </nav>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full ${activeAsset === "Crypto" ? "crypto-dashboard bg-[#070A12]" : "bg-[#EDEFD9]"} flex flex-col justify-between overflow-hidden animate-screen-enter`}>
      {/* Subtle Smooth Background Artwork (kept low, soft, and seamlessly blended into cream) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src="/assets/aistudio/image_d58afaf8.png"
          alt=""
          className="w-full h-full object-cover object-[50%_78%] scale-[1.18] translate-y-[6%] opacity-[0.22] mix-blend-multiply blur-[0.4px]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(237,239,217,0.96)_0%,rgba(237,239,217,0.58)_24%,rgba(237,239,217,0.14)_54%,rgba(237,239,217,0.34)_84%,rgba(237,239,217,0.88)_100%)]" />
      </div>

      {/* Top Zone: Header + Live Green/Red Indices Story Rings */}
      <div className="relative z-10 shrink-0">
        {/* Header Bar */}
        <header className="relative flex items-center justify-between px-4 pt-2 pb-0.5 min-h-[52px]">
          <button
            type="button"
            onClick={onGoToAssets}
            className="flex items-center min-h-[40px] cursor-pointer active:opacity-75 transition-opacity"
            aria-label="Switch asset class"
          >
            <AceWordmark size="sm" />
          </button>

          <button
            type="button"
            onClick={onChangeCategory}
            className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center min-h-[40px] min-w-[40px] cursor-pointer active:scale-95 transition-transform"
            aria-label="Change market category"
          >
            <AceCrest
              className="w-[36px] h-[46px]"
              leftRayColor="#9C223B"
              rightRayColor="#0D0E12"
            />
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            {/* Money Bag ₹ Icon */}
            <button
              type="button"
              onClick={() => onOpenDrawer('funds')}
              className="w-[36px] h-[40px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              aria-label="Funds and wallet"
            >
              <svg viewBox="0 0 28 32" className="w-[22px] h-[25px]" fill="none">
                <path d="M10 6 L12 2 L16 2 L18 6 Z" fill="#0D0E12" />
                <path
                  d="M10 6 C12 7.5, 16 7.5, 18 6 C23 11, 26 17, 25 24 C24.3 28.2, 19.8 30, 14 30 C8.2 30, 3.7 28.2, 3 24 C2 17, 5 11, 10 6 Z"
                  fill="#0D0E12"
                />
                <text
                  x="14"
                  y="23"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="12"
                  fontWeight="700"
                >
                  ₹
                </text>
              </svg>
            </button>

            {/* User Profile Silhouette Icon */}
            <button
              type="button"
              onClick={() => onOpenDrawer('profile')}
              className="w-[34px] h-[40px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              aria-label="Account profile"
            >
              <div className="w-[25px] h-[25px] rounded-full bg-white flex items-center justify-center overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)]">
                <User className="w-[18px] h-[18px] text-[#0D0E12] fill-[#0D0E12] translate-y-[2px]" />
              </div>
            </button>
          </div>
        </header>

        {/* Asset-specific market pulse cards — glass surfaces over the original ACE artwork */}
        <section className="px-3 pt-1 pb-2">
          <div className="flex items-end justify-between px-1">
            <div>
              <p className="text-[15px] font-extrabold tracking-[-0.04em] text-[#101116] leading-tight">{marketHeading}</p>
              <p className="mt-0.5 text-[8px] font-bold tracking-[0.16em] text-[#686A68]">{marketDescriptor}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-2.5 py-1 text-[8px] font-extrabold tracking-[0.12em] text-[#41434A] shadow-[0_3px_10px_rgba(13,14,18,0.06)] backdrop-blur-xl">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#16A34A] opacity-50" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
              </span>
              MARKET PULSE
            </span>
          </div>
          <div className="w-full overflow-x-auto no-scrollbar pt-2 pb-1">
            <div className="flex items-center gap-2.5 px-1 w-max">
              {marketItems.map((item) => {
                const isUp = item.changePercent >= 0;
                const values = item.history.slice(-18).map((point) => point.close);
                const low = Math.min(...values, item.price);
                const high = Math.max(...values, item.price);
                const spread = high - low || 1;
                const points = values.map((value, index) =>
                  `${(index / Math.max(1, values.length - 1)) * 100},${34 - ((value - low) / spread) * 27}`,
                ).join(' ');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenInstrument(item.id)}
                    className="group relative w-[154px] h-[94px] shrink-0 overflow-hidden rounded-[20px] border border-white/80 bg-white/62 px-3 py-2.5 text-left shadow-[0_7px_20px_rgba(13,14,18,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/78 active:scale-[0.97]"
                    aria-label={`Open ${item.shortName} chart`}
                  >
                    <span className={`pointer-events-none absolute -right-5 -top-7 h-20 w-20 rounded-full blur-2xl ${isUp ? 'bg-emerald-400/20' : 'bg-rose-400/20'}`} />
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-extrabold tracking-[-0.02em] text-[#202127]">{item.shortName}</span>
                      <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-extrabold tabular-nums ${isUp ? 'bg-[#DCFCE7]/90 text-[#166534]' : 'bg-[#FEE2E2]/90 text-[#991B1B]'}`}>
                        {isUp ? '+' : ''}{item.changePercent.toFixed(2)}%
                      </span>
                    </div>
                    <div className="relative z-10 mt-1 flex items-end justify-between gap-1">
                      <span className="font-mono text-[14px] font-bold tracking-[-0.06em] text-[#111216] tabular-nums">
                        {item.currency}{item.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </span>
                      <svg viewBox="0 0 100 38" className="h-[30px] w-[58px] overflow-visible" aria-hidden="true">
                        <polyline points={points} fill="none" stroke={isUp ? '#16A34A' : '#DC2626'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div className="relative z-10 mt-0.5 flex items-center justify-between">
                      <span className="text-[7px] font-bold tracking-[0.12em] text-[#85868B]">{item.symbol}</span>
                      <span className="text-[7px] font-semibold text-[#777980]">{item.isLive ? 'LIVE' : 'TRACKING'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Middle Zone: Events Pill (left) + Neutral White Watchlist Pill (right) + Rotating Rocket */}
      <div className="relative z-10 flex-1 flex flex-col justify-end min-h-[236px] pt-1 pb-0">
        {/* Enhanced Glossy Events Edge Pill (left) with miniature live calendar date */}
        <button
          type="button"
          onClick={() => onOpenDrawer('events')}
          className="absolute left-0 top-[10px] z-20 flex flex-col items-center justify-center bg-gradient-to-b from-white via-[#FEFEFB] to-[#F3F3EC] border border-white border-l-0 rounded-r-[26px] pl-3 pr-3.5 py-1.5 min-h-[54px] w-[90px] shadow-[0_6px_16px_rgba(13,14,18,0.12),inset_0_1.5px_0_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(0,0,0,0.04)] hover:translate-x-0.5 active:scale-95 transition-all cursor-pointer overflow-hidden group"
          aria-label="Open market events calendar"
        >
          <span className="pointer-events-none absolute top-0 left-0 right-2 h-[42%] rounded-r-full bg-gradient-to-b from-white/80 to-transparent" />
          <div className="relative z-10 w-[30px] h-[24px] rounded-[6px] bg-white border border-black/10 shadow-[0_2px_4px_rgba(0,0,0,0.08)] overflow-hidden flex flex-col items-center group-hover:scale-105 transition-transform">
            <div className="w-full h-[7px] bg-gradient-to-r from-[#E11D48] to-[#F43F5E] flex items-center justify-around px-1">
              <span className="w-[3px] h-[3px] rounded-full bg-white/90" />
              <span className="w-[3px] h-[3px] rounded-full bg-white/90" />
            </div>
            <span className="text-[10px] font-black leading-none text-[#0D0E12] mt-[2px] font-mono tabular-nums">
              23
            </span>
          </div>
          <span className="relative z-10 text-[11px] font-bold text-[#111216] tracking-tight mt-1 leading-none">
            Events
          </span>
        </button>

        {/* Modern Frosted-Glass Watchlist Edge Pill (right) — clean neutral white, zero purple */}
        <button
          type="button"
          onClick={() => onOpenDrawer('watchlist')}
          className="absolute right-0 top-[14px] z-20 h-[44px] flex items-center gap-2 rounded-l-full pl-2 pr-3 bg-white/86 backdrop-blur-md border border-white/95 border-r-0 shadow-[0_8px_22px_rgba(13,14,18,0.11),0_2px_6px_rgba(13,14,18,0.05),inset_0_1px_0_rgba(255,255,255,1)] hover:bg-white hover:-translate-x-1 active:scale-96 transition-all duration-200 cursor-pointer overflow-hidden group"
          aria-label="Open watchlist"
        >
          <span className="pointer-events-none absolute inset-x-0 top-0 h-[46%] bg-gradient-to-b from-white/90 to-transparent" />
          <span className="relative z-10 w-[28px] h-[28px] rounded-full bg-[#0D0E12] text-white flex items-center justify-center shadow-[0_3px_8px_rgba(13,14,18,0.22)] group-hover:scale-106 transition-transform shrink-0">
            <Bookmark className="w-3.5 h-3.5 fill-white" />
            {watchlistCount > 0 && (
              <span className="w-[7px] h-[7px] rounded-full bg-[#22C55E] ring-[1.5px] ring-white absolute -top-0.5 -right-0.5" />
            )}
          </span>
          <div className="relative z-10 flex flex-col items-start leading-none">
            <span className="text-[11px] font-extrabold text-[#0D0E12] tracking-[-0.015em] whitespace-nowrap">
              Watchlist
            </span>
            <span className="text-[8.5px] font-semibold text-[#6B7280] font-mono tabular-nums mt-[2px] whitespace-nowrap">
              {watchlistCount} saved
            </span>
          </div>
        </button>

        {/* Rotating 3D Paper-Plane Rocket Hero with Live Gain & Tappable Sectors */}
        <div className="flex items-end justify-center flex-1 w-full px-1 pt-1 pb-0.5 min-h-0">
          <RocketPanel
            topSectors={topSectors}
            underperformingSectors={underperformingSectors}
            showArrows={fanOpen}
            onSelectSectorStock={onOpenInstrument}
            onOpenSector={onOpenSector}
            onOpenPositions={() => onOpenDrawer('positions')}
            totalGain={totalGain}
            totalGainPercent={totalGainPercent}
            positionsCount={positionsCount}
            boostFire={boostFire}
            compact={fanOpen}
            onboardingMode={onboardingMode}
            onSetOnboardingMode={onSetOnboardingMode}
            onCompleteOnboarding={onCompleteOnboarding}
            onGuestLogin={onGuestLogin}
            userProfile={userProfile}
          />
        </div>
      </div>

      {/* Bottom Zone: Recently viewed + Dead-Center Glossy Grid Button + Search Bar (zero clipping) */}
      <div className="relative z-10 shrink-0 pb-2.5 pt-0">
        {!fanOpen ? (
          <div className="flex flex-col animate-fade-in">
            {/* Recently viewed header */}
            <div className="flex items-center justify-between px-4 pb-1">
              <button
                type="button"
                onClick={() => onOpenDrawer('allstocks')}
                className="text-[11.5px] font-semibold text-[#111216] underline underline-offset-2 cursor-pointer"
              >
                Recently viewed
              </button>
              <button
                type="button"
                onClick={() => onOpenDrawer('allstocks')}
                className="text-[11px] font-medium text-[#111216] hover:text-[#8E2E42] cursor-pointer"
              >
                Show all
              </button>
            </div>

            {/* Clean transparent Recently viewed stock circles — Green/Red outlines match live price */}
            <div className="px-3.5 py-1.5 overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-3 w-max">
                {recentlyViewed.map((stk) => (
                  <button
                    key={stk.id}
                    type="button"
                    onClick={() => onOpenInstrument(stk.id)}
                    className="group relative rounded-full active:scale-90 transition-transform cursor-pointer shrink-0"
                    aria-label={`${stk.shortName} ${stk.weight || ''}`}
                  >
                    <StockCircleBadge
                      badgeKey={stk.badgeKey}
                      symbol={stk.symbol}
                      weight={stk.weight}
                      isPositive={stk.change >= 0}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Enhanced Glossy Positions Pill | DEAD-CENTER Glossy 4-Dot Nav | Enhanced Glossy Orders Pill */}
            <div className="grid grid-cols-3 items-center px-3.5 pt-3 pb-2 gap-2">
              <button
                type="button"
                onClick={() => onOpenDrawer('positions')}
                className={`justify-self-start relative h-[34px] px-2.5 rounded-full bg-gradient-to-b from-white via-[#FAFBF6] to-[#EBECE1] flex items-center gap-1.5 text-[11px] font-bold hover:brightness-99 active:scale-95 transition-all cursor-pointer overflow-hidden whitespace-nowrap ${
                  positionsCount === 0
                    ? 'border border-white text-[#111216] shadow-[0_4px_12px_rgba(13,14,18,0.1),inset_0_1.5px_0.5px_rgba(255,255,255,0.95),inset_0_-1.5px_3px_rgba(0,0,0,0.05)]'
                    : totalGain >= 0
                    ? 'border-[2px] border-[#16A34A] text-[#14532D] shadow-[0_4px_12px_rgba(22,163,74,0.22),inset_0_1.5px_0.5px_rgba(255,255,255,0.95),inset_0_-1.5px_3px_rgba(22,163,74,0.08)]'
                    : 'border-[2px] border-[#DC2626] text-[#7F1D1D] shadow-[0_4px_12px_rgba(220,38,38,0.24),inset_0_1.5px_0.5px_rgba(255,255,255,0.95),inset_0_-1.5px_3px_rgba(220,38,38,0.08)]'
                }`}
              >
                {/* Animated 30% Fluid Fill (Green when in profit, Red when in loss) */}
                {positionsCount > 0 && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] overflow-hidden">
                    <svg
                      viewBox="0 0 200 28"
                      preserveAspectRatio="none"
                      className="animate-fluid-wave-slow absolute bottom-0 left-0 w-[200%] h-full opacity-45"
                    >
                      <path
                        d="M0,12 C25,4 75,20 100,12 C125,4 175,20 200,12 L200,28 L0,28 Z"
                        fill={totalGain >= 0 ? '#4ADE80' : '#FB7185'}
                      />
                    </svg>
                    <svg
                      viewBox="0 0 200 28"
                      preserveAspectRatio="none"
                      className="animate-fluid-wave absolute bottom-0 left-0 w-[200%] h-full opacity-65"
                    >
                      <path
                        d="M0,14 C25,21 75,7 100,14 C125,21 175,7 200,14 L200,28 L0,28 Z"
                        fill={totalGain >= 0 ? '#16A34A' : '#DC2626'}
                      />
                    </svg>
                  </div>
                )}
                <span className="pointer-events-none absolute top-0 left-2 right-2 h-[44%] rounded-full bg-gradient-to-b from-white/85 to-transparent" />
                <Briefcase
                  className={`relative z-10 w-3.5 h-3.5 shrink-0 ${
                    positionsCount === 0
                      ? 'text-[#3F3F46]'
                      : totalGain >= 0
                      ? 'text-[#15803D]'
                      : 'text-[#DC2626]'
                  }`}
                />
                <span className="relative z-10">Positions</span>
                {positionsCount > 0 && (
                  <span
                    className={`relative z-10 min-w-[16px] h-[16px] px-1 rounded-full text-white text-[8.5px] font-extrabold font-mono flex items-center justify-center shrink-0 ${
                      totalGain >= 0 ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                    }`}
                  >
                    {positionsCount}
                  </span>
                )}
              </button>

              {/* Smooth Glossy Sculpted 4-Dot Clover Navigation Button (Mathematically Centered) */}
              <button
                type="button"
                onClick={() => onToggleFan(true)}
                className="justify-self-center relative w-[46px] h-[46px] rounded-[16px] bg-gradient-to-b from-[#F4F2E4] via-[#DAD6BD] to-[#BEB999] hover:from-[#F8F6EA] hover:to-[#B5B08F] active:scale-92 border border-white/65 shadow-[0_7px_16px_rgba(13,14,18,0.18),0_2px_4px_rgba(13,14,18,0.08),inset_0_2px_1px_rgba(255,255,255,0.92),inset_0_-2px_4px_rgba(70,65,45,0.16)] flex items-center justify-center transition-all duration-200 cursor-pointer overflow-hidden group"
                aria-label="Open trading tools fan menu"
              >
                <span className="pointer-events-none absolute top-[2px] left-[6px] right-[6px] h-[42%] rounded-full bg-gradient-to-b from-white/75 to-white/0" />
                <svg viewBox="0 0 28 28" className="relative z-10 w-[22px] h-[22px] drop-shadow-[0_1px_0.5px_rgba(255,255,255,0.65)] group-hover:scale-105 transition-transform" fill="#111216">
                  <rect x="4.5" y="4.5" width="7.8" height="7.8" rx="3.2" />
                  <rect x="15.7" y="4.5" width="7.8" height="7.8" rx="3.2" />
                  <rect x="4.5" y="15.7" width="7.8" height="7.8" rx="3.2" />
                  <rect x="15.7" y="15.7" width="7.8" height="7.8" rx="3.2" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => onOpenDrawer('orders')}
                className="justify-self-end relative h-[34px] px-2.5 rounded-full bg-gradient-to-b from-white via-[#FAFBF6] to-[#EBECE1] border border-white shadow-[0_4px_12px_rgba(13,14,18,0.1),inset_0_1.5px_0.5px_rgba(255,255,255,0.95),inset_0_-1.5px_3px_rgba(0,0,0,0.05)] flex items-center gap-1.5 text-[11px] font-bold text-[#111216] hover:brightness-99 active:scale-95 transition-all cursor-pointer overflow-hidden whitespace-nowrap"
              >
                <span className="pointer-events-none absolute top-0 left-2 right-2 h-[44%] rounded-full bg-gradient-to-b from-white/85 to-transparent" />
                <ClipboardList className="relative z-10 w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                <span className="relative z-10">Orders</span>
                {openOrdersCount > 0 && (
                  <span className="relative z-10 min-w-[16px] h-[16px] px-1 rounded-full bg-[#2563EB] text-white text-[8.5px] font-extrabold font-mono flex items-center justify-center shrink-0">
                    {openOrdersCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Enhanced Interactive 5-Petal Radial Fan with Non-Overlapping Labels & Strong Stretch-on-Select */
          <div className="relative h-[160px] w-full flex flex-col items-center justify-end pb-0.5 select-none">
            {/* Floating Selected Tool Pill (does NOT push rocket up or squeeze it) */}
            {activeFanItem && (
              <button
                type="button"
                onClick={() => onOpenDrawer(activeFanItem.id)}
                className="animate-fade-in absolute -top-[18px] left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-black/10 shadow-[0_6px_16px_rgba(13,14,18,0.16)] text-[11px] font-extrabold text-[#111216] hover:bg-[#FAFBF6] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>{activeFanItem.label}</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#16A34A]" />
              </button>
            )}

            <div
              className="relative w-[348px] h-[156px]"
              onMouseLeave={() => setSelectedFanId(null)}
            >
              {FAN_ITEMS.map(({ id, label, shortLabel, angle, delayMs, tint, accentRing, Icon }) => {
                const isSelected = selectedFanId === id;
                const hasSelection = selectedFanId !== null;
                return (
                  <button
                    key={id}
                    type="button"
                    onMouseEnter={() => setSelectedFanId(id)}
                    onFocus={() => setSelectedFanId(id)}
                    onBlur={() => setSelectedFanId((curr) => (curr === id ? null : curr))}
                    onClick={() => onOpenDrawer(id)}
                    style={
                      {
                        '--petal-deg': `${angle}deg`,
                        transform: `rotate(${angle}deg) ${
                          isSelected ? 'scale(1.12)' : hasSelection ? 'scale(0.84)' : 'scale(1)'
                        }`,
                        animationDelay: `${delayMs}ms`,
                        left: '50%',
                        bottom: '22px',
                        marginLeft: isSelected ? '-38px' : hasSelection ? '-23px' : '-26px',
                        transformOrigin: '50% 100%',
                      } as React.CSSProperties
                    }
                    className={`fan-petal-item group absolute flex flex-col items-center justify-start cursor-pointer focus:outline-none transition-all duration-300 ease-[cubic-bezier(0.22,1.3,0.36,1)] ${
                      isSelected
                        ? 'z-30 w-[76px] h-[156px] pt-2 opacity-100'
                        : hasSelection
                        ? 'z-10 w-[46px] h-[106px] pt-1 opacity-55 hover:opacity-85'
                        : 'z-10 w-[52px] h-[126px] pt-1.5 opacity-100 hover:h-[136px]'
                    }`}
                    aria-label={label}
                    title={label}
                  >
                    <span
                      className={`absolute inset-0 bg-gradient-to-b ${tint} transition-all duration-300 ${
                        isSelected
                          ? 'opacity-100 shadow-[0_12px_28px_rgba(13,14,18,0.22)]'
                          : 'opacity-95 shadow-[0_3px_10px_rgba(13,14,18,0.08)] group-hover:brightness-95'
                      }`}
                      style={{
                        clipPath: 'polygon(50% 100%, 4% 22%, 18% 4%, 50% 0%, 82% 4%, 96% 22%)',
                        borderRadius: isSelected ? '38px 38px 8px 8px' : '26px 26px 6px 6px',
                      }}
                    />
                    <span
                      className={`absolute top-0 left-0 rounded-full bg-gradient-to-b ${tint} transition-all duration-300 ${
                        isSelected
                          ? `w-[76px] h-[76px] opacity-100 ring-[3px] ${accentRing} shadow-[0_8px_20px_rgba(13,14,18,0.18)]`
                          : hasSelection
                          ? 'w-[46px] h-[46px] opacity-90 shadow-xs'
                          : 'w-[52px] h-[52px] opacity-95 shadow-xs'
                      }`}
                    />
                    <span
                      style={{ transform: `rotate(${-angle}deg)` }}
                      className={`relative z-10 rounded-full shadow-sm ring-1 ring-black/6 bg-white flex items-center justify-center transition-all duration-300 ${
                        isSelected
                          ? 'w-[60px] h-[60px] scale-105 shadow-lg'
                          : hasSelection
                          ? 'w-[34px] h-[34px]'
                          : 'w-[38px] h-[38px] group-hover:scale-108 group-active:scale-95'
                      }`}
                    >
                      <Icon />
                    </span>
                    <span
                      style={{ transform: `rotate(${-angle}deg)` }}
                      className={`relative z-20 mt-1 rounded-full whitespace-nowrap leading-none transition-all duration-200 ${
                        isSelected
                          ? 'bg-[#111216] text-white text-[9.5px] font-extrabold px-2 py-[3px] shadow-md'
                          : hasSelection
                          ? 'opacity-0 pointer-events-none'
                          : 'bg-white/92 text-[#111216] text-[7.5px] font-bold px-1.5 py-[2px] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                      }`}
                    >
                      {shortLabel}
                    </span>
                  </button>
                );
              })}

              {/* Center Glossy White Circle X Close Button */}
              <button
                type="button"
                onClick={() => onToggleFan(false)}
                className="absolute left-1/2 -translate-x-1/2 bottom-[2px] z-40 w-[46px] h-[46px] rounded-full bg-gradient-to-b from-white to-[#F1F1EB] border border-white shadow-[0_6px_14px_rgba(0,0,0,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-[#0D0E12] hover:brightness-98 active:scale-90 transition-all cursor-pointer"
                aria-label="Close tools menu"
              >
                <X className="w-5.5 h-5.5 stroke-[2.2]" />
              </button>
            </div>
          </div>
        )}

        {/* Bottom Bar: Hamburger Menu (≡) + Search Capsule + Glowing Cobalt Ring Orb */}
        <div className="flex items-center justify-between gap-2.5 px-3.5 pt-1 pb-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenDrawer('menu')}
            className="w-[36px] h-[38px] rounded-xl flex items-center justify-center shrink-0 hover:bg-black/5 active:scale-90 transition-all cursor-pointer"
            aria-label="Open menu"
          >
            <svg viewBox="0 0 28 20" className="w-[24px] h-[17px]" fill="none">
              <line x1="2" y1="3" x2="26" y2="3" stroke="#18181B" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="2" y1="10" x2="26" y2="10" stroke="#18181B" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="2" y1="17" x2="26" y2="17" stroke="#18181B" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onOpenDrawer('search')}
            className="flex-1 h-[38px] rounded-full bg-[#F9F9F4] border border-[#9E9F93] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] px-3.5 flex items-center justify-center hover:bg-white transition-colors cursor-pointer min-w-0"
            aria-label="Search for stocks, IPOs and more"
          >
            <span className="text-[14.5px] font-normal text-[#0D0E12] tracking-[-0.01em] truncate">
              Search For stocks,ipo &amp;
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDrawer('quicktrade')}
            className="ace-blue-orb w-[34px] h-[34px] rounded-full flex items-center justify-center shrink-0 relative active:scale-90 transition-transform cursor-pointer"
            aria-label="Instant quick trade pad"
          >
            <span className="animate-orb-ring w-[22px] h-[22px] rounded-full border-[2px] border-[#3B82F6] shadow-[0_0_8px_#2563EB,inset_0_0_6px_#60A5FA] block" />
          </button>
        </div>

        <div className="h-[env(safe-area-inset-bottom,2px)]" />
      </div>

    </div>
  );
};
