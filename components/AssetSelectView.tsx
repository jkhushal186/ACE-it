import React from 'react';
import {
  Bitcoin,
  ChevronRight,
  Globe2,
  ChartNoAxesCombined,
  Landmark,
} from 'lucide-react';
import type { AssetClass } from '../types/trading';
import { AceCrest, AceWordmark } from './AceLogo';

interface AssetSelectViewProps {
  selectedAsset: AssetClass;
  onSelectAsset: (asset: AssetClass) => void;
}

const ASSET_ITEMS: {
  label: AssetClass;
  subtitle: string;
  icon: React.ElementType;
  tone: 'green' | 'purple' | 'amber' | 'blue';
}[] = [
  { label: 'Stocks', subtitle: 'India · NSE / BSE', icon: ChartNoAxesCombined, tone: 'green' },
  { label: 'Crypto', subtitle: 'Digital assets · 24/7', icon: Bitcoin, tone: 'purple' },
  { label: 'MF/ETF', subtitle: 'Mutual funds · ETFs', icon: Landmark, tone: 'amber' },
  { label: 'US Stocks', subtitle: 'NASDAQ / NYSE', icon: Globe2, tone: 'blue' },
];

const TONE_STYLES = {
  green: { icon: 'text-emerald-300', chip: 'bg-emerald-400/10', border: 'hover:border-emerald-300/35' },
  purple: { icon: 'text-violet-300', chip: 'bg-violet-400/10', border: 'hover:border-violet-300/35' },
  amber: { icon: 'text-amber-300', chip: 'bg-amber-400/10', border: 'hover:border-amber-300/35' },
  blue: { icon: 'text-sky-300', chip: 'bg-sky-400/10', border: 'hover:border-sky-300/35' },
};

export const AssetSelectView: React.FC<AssetSelectViewProps> = ({ selectedAsset, onSelectAsset }) => (
  <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0D1016] text-white animate-screen-enter">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(53,91,76,0.16),transparent_42%),radial-gradient(ellipse_at_bottom_right,rgba(75,78,132,0.15),transparent_42%)]" />
    <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-4 pb-5 pt-6 sm:px-8 sm:pt-10">
      <header className="flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-2.5">
          <AceCrest className="h-9 w-8" leftRayColor="#D65A70" rightRayColor="#E8E6E1" />
          <div>
            <AceWordmark size="sm" />
            <p className="mt-0.5 text-[8px] font-semibold tracking-[0.2em] text-white/40">TRADE YOUR EDGE</p>
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[9px] font-semibold tracking-[0.12em] text-white/55">MARKETS</span>
      </header>

      <section className="mt-7 shrink-0 sm:mt-12">
        <p className="text-[10px] font-bold tracking-[0.18em] text-emerald-300/85">YOUR ACE WORKSPACE</p>
        <h1 className="mt-3 max-w-full break-words text-[clamp(25px,6vw,38px)] font-semibold leading-[1.08] tracking-[-0.045em] text-white">
          Choose your market<span className="text-white/35">.</span>
        </h1>
        <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-white/50 sm:text-[13px]">
          One place to follow the markets you care about.
        </p>
      </section>

      <section className="mt-6 grid min-h-0 w-full flex-1 content-start grid-cols-1 gap-3 sm:mt-8 min-[520px]:grid-cols-2 sm:gap-4">
        {ASSET_ITEMS.map((item) => {
          const Icon = item.icon;
          const tone = TONE_STYLES[item.tone];
          const isSelected = selectedAsset === item.label;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectAsset(item.label)}
              aria-label={`Enter ${item.label} market`}
              className={`group flex min-h-[76px] w-full min-w-0 items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-all duration-200 active:scale-[0.99] sm:min-h-[84px] sm:gap-3.5 sm:px-4 ${isSelected ? 'border-white/30 bg-white/[0.10]' : 'border-white/[0.10] bg-[#171B23]/75 hover:border-white/20 hover:bg-white/[0.07]'} ${tone.border}`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone.chip}`}>
                <Icon className={`h-[19px] w-[19px] ${tone.icon}`} strokeWidth={1.9} />
              </span>
              <span className="min-w-0 flex-1 overflow-hidden">
                <span className="block max-w-full break-words text-[14px] font-semibold leading-tight tracking-[-0.02em] text-white sm:text-[15px]">{item.label}</span>
                <span className="mt-1 block max-w-full break-words text-[10px] leading-snug text-white/45 sm:text-[11px]">{item.subtitle}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-white/30 transition-transform group-hover:translate-x-0.5 group-hover:text-white/70" />
            </button>
          );
        })}
      </section>

      <footer className="mt-6 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
        <span className="text-[10px] text-white/40">Select a market to continue</span>
        <span className="text-[9px] font-semibold tracking-[0.14em] text-white/30">POWERED BY ACE</span>
      </footer>
    </div>
  </div>
);
