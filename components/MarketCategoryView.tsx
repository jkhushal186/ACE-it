import React from 'react';
import {
  ArrowLeft, Bitcoin, Blocks, ChartNoAxesCombined, Coins, Gem,
  Layers3, Landmark, Network, Pickaxe, ShieldCheck, Sparkles,
} from 'lucide-react';
import type { AssetClass, Instrument } from '../types/trading';

interface MarketCategoryViewProps {
  activeAsset: AssetClass;
  instruments: Instrument[];
  onBack: () => void;
  onSelectCategory: (category: string) => void;
}

type Category = { name: string; subtitle: string; icon: React.ElementType; tone: string; symbols?: string[] };

const CRYPTO_CATEGORIES: Category[] = [
  { name: 'Bitcoin Network', subtitle: 'BTC ecosystem', icon: Bitcoin, tone: 'amber' },
  { name: 'Ethereum Chain', subtitle: 'ETH ecosystem', icon: Blocks, tone: 'violet' },
  { name: 'Solana Chain', subtitle: 'SOL ecosystem', icon: Network, tone: 'cyan' },
  { name: 'Other Networks', subtitle: 'More blockchain ecosystems', icon: Layers3, tone: 'slate' },
];
const FUND_CATEGORIES: Category[] = [
  { name: 'Stocks', subtitle: 'Equity index & stock ETFs', icon: ChartNoAxesCombined, tone: 'blue' },
  { name: 'Metals', subtitle: 'Diversified metal funds & ETFs', icon: Pickaxe, tone: 'violet' },
  { name: 'Gold', subtitle: 'Gold-backed funds & ETFs', icon: Gem, tone: 'amber' },
  { name: 'Silver', subtitle: 'Silver-backed funds & ETFs', icon: Coins, tone: 'slate' },
];
const US_CATEGORIES: Category[] = [
  { name: 'Technology', subtitle: 'Semiconductors, software & platforms', icon: Blocks, tone: 'blue' },
  { name: 'EV & Auto', subtitle: 'Electric vehicles & mobility', icon: ChartNoAxesCombined, tone: 'cyan' },
];

const TONES: Record<string, string> = {
  amber: 'text-amber-300 bg-amber-300/10 border-amber-300/25',
  violet: 'text-violet-300 bg-violet-300/10 border-violet-300/25',
  cyan: 'text-cyan-300 bg-cyan-300/10 border-cyan-300/25',
  blue: 'text-sky-300 bg-sky-300/10 border-sky-300/25',
  slate: 'text-slate-300 bg-slate-300/10 border-slate-300/20',
};

function categoryOf(asset: AssetClass, item: Instrument): string {
  if (asset === 'Crypto') {
    if (item.symbol.startsWith('BTC')) return 'Bitcoin Network';
    if (item.symbol.startsWith('ETH')) return 'Ethereum Chain';
    if (item.symbol.startsWith('SOL')) return 'Solana Chain';
    return 'Other Networks';
  }
  if (asset === 'MF/ETF') {
    const label = item.symbol + ' ' + item.name;
    if (/GOLD/i.test(label)) return 'Gold';
    if (/SILVER/i.test(label)) return 'Silver';
    if (/METAL/i.test(label)) return 'Metals';
    return 'Stocks';
  }
  if (asset === 'US Stocks') return item.symbol === 'TSLA' ? 'EV & Auto' : 'Technology';
  return item.sector || 'Other';
}

export const MarketCategoryView: React.FC<MarketCategoryViewProps> = ({
  activeAsset, instruments, onBack, onSelectCategory,
}) => {
  const items = instruments.filter((item) => item.assetClass === activeAsset);
  const categories: Category[] = activeAsset === 'Crypto'
    ? CRYPTO_CATEGORIES
    : activeAsset === 'MF/ETF'
    ? FUND_CATEGORIES
    : activeAsset === 'US Stocks'
    ? US_CATEGORIES
    : [...new Set(items.map((item) => item.sector || 'Other'))]
        .sort()
        .map((name) => ({ name, subtitle: 'Indian equity sector', icon: ChartNoAxesCombined, tone: 'blue' }));
  const heading = activeAsset === 'Crypto' ? 'Explore by blockchain'
    : activeAsset === 'MF/ETF' ? 'Choose an asset class'
    : activeAsset === 'US Stocks' ? 'Explore US sectors'
    : 'Explore Indian sectors';
  const total = items.length;

  return (
    <main className="relative flex h-full w-full flex-col overflow-hidden bg-[#090B12] px-5 pb-5 pt-5 text-white animate-screen-enter">
      <div className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-violet-500/15 blur-[100px]" />
      <div className="pointer-events-none absolute -left-24 bottom-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-[90px]" />
      <header className="relative z-10 flex items-center justify-between">
        <button onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06]" aria-label="Back to markets">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[9px] font-bold tracking-[0.18em] text-white/60">ACE MARKETS</span>
      </header>
      <section className="relative z-10 mt-7">
        <div className="mb-2 flex items-center gap-2 text-[9px] font-extrabold tracking-[0.2em] text-cyan-200/75">
          <Sparkles className="h-3.5 w-3.5" /> {activeAsset.toUpperCase()} UNIVERSE
        </div>
        <h1 className="max-w-[330px] text-[30px] font-black leading-[1.02] tracking-[-0.055em]">{heading}</h1>
        <p className="mt-2 text-[11px] text-white/50">Only {activeAsset} instruments are shown in this section.</p>
        <div className="mt-4 flex items-center gap-2 text-[9px] font-semibold text-white/45">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> {total} instruments currently in this market
        </div>
      </section>
      <section className={`relative z-10 mt-6 grid min-h-0 flex-1 grid-cols-2 gap-3 ${activeAsset === 'Crypto' ? 'content-center' : 'auto-rows-fr'}`}>
        {categories.map((category, index) => {
          const count = items.filter((item) => categoryOf(activeAsset, item) === category.name).length;
          const Icon = category.icon;
          return (
            <button
              key={category.name}
              onClick={() => onSelectCategory(category.name)}
              className={`group relative flex min-h-[132px] flex-col items-start justify-between overflow-hidden rounded-[22px] border border-white/10 bg-white/[0.055] p-4 text-left shadow-[0_12px_35px_rgba(0,0,0,0.18)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.09] active:scale-[0.98] ${activeAsset === 'Crypto' && index === 2 ? 'col-span-2 mx-[24%]' : ''}`}
            >
              <span className={`absolute -right-7 -top-8 h-28 w-28 rounded-full blur-2xl opacity-40 ${category.tone === 'amber' ? 'bg-amber-400' : category.tone === 'violet' ? 'bg-violet-400' : category.tone === 'cyan' ? 'bg-cyan-400' : 'bg-sky-400'}`} />
              <span className={`relative flex h-11 w-11 items-center justify-center rounded-2xl border ${TONES[category.tone] || TONES.blue}`}>
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <span className="relative mt-4 block w-full">
                <span className="block text-[13px] font-extrabold tracking-[-0.025em]">{category.name}</span>
                <span className="mt-1 block text-[9px] leading-snug text-white/45">{category.subtitle}</span>
                <span className="mt-3 flex items-center justify-between text-[9px] font-bold text-white/65">
                  <span>{count ? `${count} instruments` : 'No listings yet'}</span>
                  <span className="text-white/80">↗</span>
                </span>
              </span>
            </button>
          );
        })}
      </section>
      <footer className="relative z-10 mt-4 border-t border-white/10 pt-3 text-center text-[8px] font-bold tracking-[0.16em] text-white/30">POWERED BY ACE IT</footer>
    </main>
  );
};
