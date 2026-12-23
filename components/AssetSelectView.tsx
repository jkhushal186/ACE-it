import React from 'react';
import {
  Bitcoin,
  ChartNoAxesCombined,
  ChevronRight,
  Globe2,
  Landmark,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AssetClass } from '../types/trading';
import { AceCrest, AceWordmark } from './AceLogo';

interface AssetSelectViewProps {
  selectedAsset: AssetClass;
  onSelectAsset: (asset: AssetClass) => void;
}

const ASSET_ITEMS: {
  label: AssetClass;
  eyebrow: string;
  title: string;
  description: string;
  icon: React.ElementType;
  tone: 'rose' | 'violet' | 'gold' | 'blue';
  metric: string;
}[] = [
  { label: 'Stocks', eyebrow: 'INDIA · NSE / BSE', title: 'Own a piece of India.', description: 'Explore equities, market leaders and watchlists.', icon: ChartNoAxesCombined, tone: 'rose', metric: '01' },
  { label: 'Crypto', eyebrow: 'DIGITAL ASSETS · 24/7', title: 'Move with the market.', description: 'Discover digital assets and market movements.', icon: Bitcoin, tone: 'violet', metric: '02' },
  { label: 'MF/ETF', eyebrow: 'FUNDS · DIVERSIFIED', title: 'Invest beyond one stock.', description: 'Explore funds and exchange-traded opportunities.', icon: Landmark, tone: 'gold', metric: '03' },
  { label: 'US Stocks', eyebrow: 'GLOBAL · NASDAQ / NYSE', title: 'Think beyond borders.', description: 'Explore leading global companies and markets.', icon: Globe2, tone: 'blue', metric: '04' },
];

const TONE_STYLES = {
  rose: { glow: 'from-[#D64D68]/35 via-[#8E2E42]/10 to-transparent', tag: 'text-[#FFB1BE]', line: 'from-[#E87991] to-[#8E2E42]' },
  violet: { glow: 'from-[#8B6DDB]/35 via-[#59418E]/10 to-transparent', tag: 'text-[#CBB9FF]', line: 'from-[#B39AFF] to-[#7052B8]' },
  gold: { glow: 'from-[#B99B49]/35 via-[#79602B]/10 to-transparent', tag: 'text-[#F1D58B]', line: 'from-[#F1D58B] to-[#9D7D34]' },
  blue: { glow: 'from-[#4D83CE]/35 via-[#31558C]/10 to-transparent', tag: 'text-[#A9CBFF]', line: 'from-[#A9CBFF] to-[#31558C]' },
};

export const AssetSelectView: React.FC<AssetSelectViewProps> = ({ selectedAsset, onSelectAsset }) => (
  <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0B0C10] text-white animate-screen-enter">
    {/* Keep the original ACE artwork as the branded backdrop, not a new stock photo. */}
    <img
      src="/assets/aistudio/image_d58afaf8.png"
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center opacity-55"
    />
    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(9,10,14,0.66)_0%,rgba(9,10,14,0.78)_42%,rgba(9,10,14,0.96)_100%)]" />
    <div className="pointer-events-none absolute -left-24 top-24 h-64 w-64 rounded-full bg-[#8E2E42]/20 blur-[90px]" />
    <div className="pointer-events-none absolute -right-24 bottom-16 h-64 w-64 rounded-full bg-[#5E4B9D]/20 blur-[90px]" />

    <div className="relative z-10 flex min-h-0 flex-1 flex-col px-5 pb-5 pt-7 sm:px-6">
      <header className="flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-2.5">
          <AceCrest className="h-10 w-9" leftRayColor="#D65A70" rightRayColor="#E8E6E1" />
          <div>
            <AceWordmark size="sm" />
            <p className="mt-0.5 text-[7px] font-bold tracking-[0.24em] text-white/45">TRADE YOUR EDGE</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-2.5 py-1.5 text-[8px] font-bold tracking-[0.12em] text-white/65 backdrop-blur-xl">
          <ShieldCheck className="h-3 w-3 text-emerald-300" /> YOUR MARKETS
        </span>
      </header>

      <section className="mt-7 shrink-0">
        <div className="mb-2 inline-flex items-center gap-1.5 text-[8px] font-extrabold tracking-[0.22em] text-[#E99AA8]">
          <Sparkles className="h-3 w-3" /> ONE PLATFORM. MANY POSSIBILITIES.
        </div>
        <h1 className="max-w-[310px] text-[30px] font-black leading-[0.98] tracking-[-0.065em] text-white">
          Where do you
          <span className="block bg-gradient-to-r from-[#F3C4CC] via-white to-[#B8C8FF] bg-clip-text text-transparent">want to invest?</span>
        </h1>
        <p className="mt-2 max-w-[290px] text-[10px] leading-[1.55] text-white/55">
          Choose your market to enter your ACE trading workspace.
        </p>
      </section>

      <section className="mt-5 flex min-h-0 flex-1 flex-col gap-2.5">
        {ASSET_ITEMS.map((item) => {
          const Icon = item.icon;
          const tone = TONE_STYLES[item.tone];
          const isSelected = selectedAsset === item.label;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectAsset(item.label)}
              className={`group relative flex min-h-[105px] flex-1 items-center overflow-hidden rounded-[21px] border px-3.5 py-3 text-left backdrop-blur-2xl transition-all duration-300 active:scale-[0.985] ${isSelected ? 'border-white/45 bg-white/[0.15] shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_12px_32px_rgba(0,0,0,0.22)]' : 'border-white/[0.14] bg-[#171820]/75 shadow-[0_8px_24px_rgba(0,0,0,0.18)] hover:border-white/30 hover:bg-white/[0.11]'}`}
              aria-label={`Enter ${item.label} market`}
            >
              <span className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${tone.glow} opacity-80`} />
              <span className={`pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-gradient-to-br ${tone.glow} blur-2xl transition-transform duration-500 group-hover:scale-125`} />
              <span className="relative z-10 mr-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-white/10 bg-white/[0.06] shadow-inner">
                <Icon className={`h-[23px] w-[23px] ${tone.tag}`} strokeWidth={1.8} />
              </span>
              <span className="relative z-10 min-w-0 flex-1">
                <span className={`block text-[7px] font-extrabold tracking-[0.18em] ${tone.tag}`}>{item.eyebrow}</span>
                <span className="mt-1 block text-[15px] font-extrabold leading-tight tracking-[-0.035em] text-white">{item.label}</span>
                <span className="mt-0.5 block truncate text-[9px] font-medium text-white/55">{item.description}</span>
                <span className="mt-1.5 block text-[9px] font-bold tracking-[-0.01em] text-white/80">{item.title}</span>
              </span>
              <span className="relative z-10 ml-1 flex shrink-0 flex-col items-end justify-center gap-2">
                <span className="font-mono text-[8px] font-bold tracking-[0.14em] text-white/25">{item.metric}</span>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-white/35 ${isSelected ? 'bg-white text-[#111216]' : 'text-white'}`}>
                  <ChevronRight className="h-4 w-4" />
                </span>
              </span>
              <span className={`absolute bottom-0 left-4 right-4 h-px bg-gradient-to-r ${tone.line} opacity-50`} />
              {isSelected && <span className="absolute right-3 top-3 h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#6EE7B7]" />}
            </button>
          );
        })}
      </section>

      <footer className="mt-4 flex shrink-0 items-center justify-between border-t border-white/10 pt-3">
        <div className="flex items-center gap-1.5 text-[8px] font-medium text-white/40">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          Select a market to continue
        </div>
        <span className="text-[8px] font-bold tracking-[0.12em] text-white/35">POWERED BY ACE</span>
      </footer>
    </div>
  </div>
);
