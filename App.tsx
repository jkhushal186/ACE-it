import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AssetSelectView } from './components/AssetSelectView';
import { DashboardView } from './components/DashboardView';
import { Drawers } from './components/Drawers';
import { SplashView } from './components/SplashView';
import { TradeSheet } from './components/TradeSheet';
import {
  DEFAULT_WATCHLIST,
  INITIAL_INDICES,
  INITIAL_INSTRUMENTS,
  INITIAL_IPOS,
  INITIAL_ORDERS,
  INITIAL_POSITIONS,
  MARKET_EVENTS,
  RECENTLY_VIEWED_DEFAULT,
  SECTOR_ID_TO_TAG,
  TOP_SECTORS,
  UNDERPERFORMING_SECTORS,
} from './data/marketData';
import {
  fetchLiveQuotes,
  formatCompactVolume,
  getYahooSymbol,
  type LiveQuote,
} from './lib/liveMarket';
import type {
  AppScreen,
  AssetClass,
  DrawerType,
  Instrument,
  IpoListing,
  OrderSide,
  OrderType,
  Position,
  ProductType,
  SectorInfo,
  TradeOrder,
  UserProfile,
} from './types/trading';

const STORAGE_KEY = 'ace_it_trading_state_v1';

interface SavedState {
  screen: AppScreen;
  activeAsset: AssetClass;
  fundsBalance: number;
  watchlistIds: string[];
  recentlyViewedIds: string[];
  positions: Position[];
  orders: TradeOrder[];
  appliedIpoIds: string[];
  userProfile: UserProfile | null;
}

function loadSavedState(): Partial<SavedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<SavedState>) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [screen, setScreen] = useState<AppScreen>(
    saved.screen === 'splash' || saved.screen === 'assets' || saved.screen === 'dashboard'
      ? saved.screen
      : 'splash',
  );
  const [activeAsset, setActiveAsset] = useState<AssetClass>(
    saved.activeAsset ?? 'Stocks',
  );
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [fanOpen, setFanOpen] = useState(false);
  const [onboardingMode, setOnboardingMode] = useState(false);

  const [indices, setIndices] = useState<Instrument[]>(INITIAL_INDICES);
  const [instruments, setInstruments] = useState<Instrument[]>(INITIAL_INSTRUMENTS);
  const [topSectors, setTopSectors] = useState(TOP_SECTORS);
  const [underSectors, setUnderSectors] = useState(UNDERPERFORMING_SECTORS);

  const [fundsBalance, setFundsBalance] = useState<number>(
    saved.fundsBalance ?? 250000,
  );
  const [watchlistIds, setWatchlistIds] = useState<string[]>(
    saved.watchlistIds ?? DEFAULT_WATCHLIST,
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(
    saved.recentlyViewedIds ?? RECENTLY_VIEWED_DEFAULT,
  );
  const [positions, setPositions] = useState<Position[]>(
    saved.positions ?? INITIAL_POSITIONS,
  );
  const [orders, setOrders] = useState<TradeOrder[]>(
    saved.orders ?? INITIAL_ORDERS,
  );
  const [ipos, setIpos] = useState<IpoListing[]>(() =>
    INITIAL_IPOS.map((ipo) => ({
      ...ipo,
      applied: saved.appliedIpoIds?.includes(ipo.id) ?? false,
    })),
  );

  const [selectedInstrumentId, setSelectedInstrumentId] = useState<string | null>(
    null,
  );
  const [userProfile, setUserProfile] = useState<UserProfile | null>(
    saved.userProfile ?? null,
  );
  const [activeDrawer, setActiveDrawer] = useState<DrawerType>(null);
  const [selectedSector, setSelectedSector] = useState<SectorInfo | null>(null);
  const [boostFire, setBoostFire] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  // Persist user portfolio, orders, watchlist & screen state cleanly
  useEffect(() => {
    try {
      const payload: SavedState = {
        screen,
        activeAsset,
        fundsBalance,
        watchlistIds,
        recentlyViewedIds,
        positions,
        orders,
        appliedIpoIds: ipos.filter((i) => i.applied).map((i) => i.id),
        userProfile,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [screen, activeAsset, fundsBalance, watchlistIds, recentlyViewedIds, positions, orders, ipos, userProfile]);

  // Real-time live market data sync (polls /api/quotes every 15s for all indices & stocks)
  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    const applyQuote = (item: Instrument, quote?: LiveQuote): Instrument => {
      if (!quote) return item;
      const lastTick: 'up' | 'down' | null =
        quote.price > item.price
          ? 'up'
          : quote.price < item.price
          ? 'down'
          : item.lastTick ?? null;

      const lastCandle = item.history[item.history.length - 1];
      const nextHistory = lastCandle
        ? [
            ...item.history.slice(0, -1),
            {
              ...lastCandle,
              close: quote.price,
              high: Math.max(lastCandle.high, quote.high),
              low: Math.min(lastCandle.low, quote.low),
              volume: quote.volume || lastCandle.volume,
            },
          ]
        : item.history;

      return {
        ...item,
        price: quote.price,
        open: quote.open,
        high: quote.high,
        low: quote.low,
        prevClose: quote.prevClose,
        change: quote.change,
        changePercent: quote.changePercent,
        volume: formatCompactVolume(quote.volume, item.volume),
        history: nextHistory,
        lastTick,
        isLive: true,
      };
    };

    const syncSectorsFromLive = (liveInstruments: Instrument[]) => {
      const computeAvg = (sectorId: string, fallback: number): number => {
        const tag = SECTOR_ID_TO_TAG[sectorId];
        if (!tag) return fallback;
        const members = liveInstruments.filter((s) => s.sector === tag && s.isLive);
        if (members.length === 0) return fallback;
        const avg = members.reduce((sum, m) => sum + m.changePercent, 0) / members.length;
        return Number(avg.toFixed(2));
      };

      setTopSectors((prev) =>
        prev.map((s) => ({
          ...s,
          changePercent: computeAvg(s.id, s.changePercent),
        })),
      );
      setUnderSectors((prev) =>
        prev.map((s) => ({
          ...s,
          changePercent: computeAvg(s.id, s.changePercent),
        })),
      );
    };

    const syncQuotes = async () => {
      const symbolList = [
        ...INITIAL_INDICES.map(getYahooSymbol),
        ...INITIAL_INSTRUMENTS.map(getYahooSymbol),
      ];
      const quotes = await fetchLiveQuotes(symbolList, controller.signal);
      if (!mounted || Object.keys(quotes).length === 0) return;

      setIndices((prev) => prev.map((idx) => applyQuote(idx, quotes[getYahooSymbol(idx)])));
      setInstruments((prev) => {
        const updated = prev.map((stk) => applyQuote(stk, quotes[getYahooSymbol(stk)]));
        syncSectorsFromLive(updated);
        return updated;
      });
    };

    syncQuotes();
    const pollInterval = window.setInterval(syncQuotes, 15_000);

    // Light fallback tick ONLY for any symbol that hasn't received a live quote yet
    const tickFallback = (item: Instrument): Instrument => {
      if (item.isLive) return item;
      const drift = (Math.random() - 0.495) * (item.assetClass === 'Crypto' ? 0.003 : 0.0014);
      const nextPrice = Math.max(1, Number((item.price * (1 + drift)).toFixed(2)));
      const change = Number((nextPrice - item.prevClose).toFixed(2));
      const changePercent = Number(((change / item.prevClose) * 100).toFixed(2));
      return {
        ...item,
        price: nextPrice,
        high: Math.max(item.high, nextPrice),
        low: Math.min(item.low, nextPrice),
        change,
        changePercent,
        lastTick: drift >= 0 ? 'up' : 'down',
      };
    };

    const fallbackInterval = window.setInterval(() => {
      setIndices((prev) => prev.map((idx) => (idx.isLive ? idx : tickFallback(idx))));
      setInstruments((prev) => prev.map((stk) => (!stk.isLive && Math.random() < 0.25 ? tickFallback(stk) : stk)));
    }, 2200);

    return () => {
      mounted = false;
      controller.abort();
      window.clearInterval(pollInterval);
      window.clearInterval(fallbackInterval);
    };
  }, []);

  const triggerRocketBoost = useCallback(() => {
    setBoostFire(true);
    window.setTimeout(() => setBoostFire(false), 750);
  }, []);

  const handleOpenInstrument = useCallback((id: string) => {
    setSelectedInstrumentId(id);
    if (!id.startsWith('idx-')) {
      setRecentlyViewedIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 8));
    }
  }, []);

  const handleOpenRemoteInstrument = useCallback((inst: Instrument) => {
    setInstruments((prev) => {
      const existing = prev.find(
        (item) =>
          item.id === inst.id ||
          (inst.yahooSymbol && getYahooSymbol(item).toUpperCase() === inst.yahooSymbol.toUpperCase()),
      );
      if (existing) return prev;
      return [inst, ...prev];
    });
    setSelectedInstrumentId(inst.id);
    if (inst.assetClass !== 'Index') {
      setRecentlyViewedIds((prev) => [inst.id, ...prev.filter((x) => x !== inst.id)].slice(0, 8));
    }
  }, []);

  const handleToggleWatch = useCallback(
    (id: string) => {
      setWatchlistIds((prev) => {
        const exists = prev.includes(id);
        showToast(exists ? 'Removed from Watchlist' : 'Added to Watchlist');
        return exists ? prev.filter((x) => x !== id) : [id, ...prev];
      });
    },
    [showToast],
  );

  const handleExecuteOrder = useCallback(
    ({
      instrument,
      side,
      type,
      product,
      qty,
      limitPrice,
    }: {
      instrument: Instrument;
      side: OrderSide;
      type: OrderType;
      product: ProductType;
      qty: number;
      limitPrice?: number;
    }) => {
      const execPrice = type === 'LIMIT' && limitPrice ? limitPrice : instrument.price;
      const totalValue = execPrice * qty;
      const now = new Date();
      const timestamp = now.toTimeString().slice(0, 8);
      const orderId = `ORD-${Math.floor(10000 + Math.random() * 89999)}`;

      const isInstant = type === 'MARKET';

      const newOrder: TradeOrder = {
        id: orderId,
        instrumentId: instrument.id,
        symbol: instrument.symbol,
        exchange: instrument.exchange,
        side,
        type,
        product,
        qty,
        price: execPrice,
        currency: instrument.currency,
        status: isInstant ? 'EXECUTED' : 'OPEN',
        timestamp,
      };

      setOrders((prev) => [newOrder, ...prev]);

      if (isInstant) {
        setFundsBalance((bal) =>
          side === 'BUY' ? Math.max(0, bal - totalValue) : bal + totalValue,
        );

        setPositions((prev) => {
          const existing = prev.find(
            (p) => p.instrumentId === instrument.id && p.product === product,
          );
          const signedQty = side === 'BUY' ? qty : -qty;

          if (!existing) {
            return [
              {
                id: `pos-${Date.now()}`,
                instrumentId: instrument.id,
                symbol: instrument.symbol,
                name: instrument.name,
                exchange: instrument.exchange,
                currency: instrument.currency,
                qty: signedQty,
                avgPrice: execPrice,
                product,
              },
              ...prev,
            ];
          }

          const newQty = existing.qty + signedQty;
          if (newQty === 0) {
            return prev.filter((p) => p.id !== existing.id);
          }

          const newAvg =
            (existing.avgPrice * Math.abs(existing.qty) + execPrice * qty) /
            (Math.abs(existing.qty) + qty);

          return prev.map((p) =>
            p.id === existing.id
              ? { ...p, qty: newQty, avgPrice: Number(newAvg.toFixed(2)) }
              : p,
          );
        });

        triggerRocketBoost();
      }

      setSelectedInstrumentId(null);
      showToast(
        isInstant
          ? `${side} ${qty} ${instrument.symbol} @ ${instrument.currency}${execPrice.toFixed(2)}`
          : `Limit order placed: ${side} ${qty} ${instrument.symbol}`,
      );
    },
    [showToast, triggerRocketBoost],
  );

  const handleQuickTrade = useCallback(
    (instrumentId: string, side: OrderSide, qty: number) => {
      const target = [...indices, ...instruments].find((i) => i.id === instrumentId);
      if (!target) return;
      handleExecuteOrder({
        instrument: target,
        side,
        type: 'MARKET',
        product: 'MIS',
        qty,
      });
    },
    [indices, instruments, handleExecuteOrder],
  );

  const handleSquareOff = useCallback(
    (positionId: string) => {
      const pos = positions.find((p) => p.id === positionId);
      if (!pos) return;
      const live =
        [...indices, ...instruments].find((i) => i.id === pos.instrumentId)?.price ??
        pos.avgPrice;

      setFundsBalance((b) => b + live * Math.abs(pos.qty));
      setPositions((prev) => prev.filter((p) => p.id !== positionId));
      setOrders((prev) => [
        {
          id: `ORD-${Math.floor(10000 + Math.random() * 89999)}`,
          instrumentId: pos.instrumentId,
          symbol: pos.symbol,
          exchange: pos.exchange,
          side: pos.qty > 0 ? 'SELL' : 'BUY',
          type: 'MARKET',
          product: pos.product,
          qty: Math.abs(pos.qty),
          price: live,
          currency: pos.currency,
          status: 'EXECUTED',
          timestamp: new Date().toTimeString().slice(0, 8),
        },
        ...prev,
      ]);
      triggerRocketBoost();
      showToast(`Squared off ${pos.symbol} @ ${pos.currency}${live.toFixed(2)}`);
    },
    [positions, indices, instruments, showToast, triggerRocketBoost],
  );

  const handleSquareOffAll = useCallback(() => {
    const recovered = positions.reduce((sum, pos) => {
      const live =
        [...indices, ...instruments].find((i) => i.id === pos.instrumentId)?.price ??
        pos.avgPrice;
      return sum + live * Math.abs(pos.qty);
    }, 0);
    setFundsBalance((b) => b + recovered);
    setPositions([]);
    triggerRocketBoost();
    showToast('All open positions squared off');
  }, [positions, indices, instruments, showToast, triggerRocketBoost]);

  const handleCancelOrder = useCallback(
    (orderId: string) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'CANCELLED' } : o)),
      );
      showToast('Order cancelled');
    },
    [showToast],
  );

  const handleApplyIpo = useCallback(
    (ipoId: string) => {
      setIpos((prev) =>
        prev.map((ipo) => (ipo.id === ipoId ? { ...ipo, applied: true } : ipo)),
      );
      triggerRocketBoost();
      showToast('IPO mandate request submitted');
    },
    [showToast, triggerRocketBoost],
  );

  const recentlyViewedInstruments = useMemo(() => {
    const map = new Map(instruments.map((i) => [i.id, i]));
    return recentlyViewedIds
      .map((id) => map.get(id))
      .filter(Boolean) as Instrument[];
  }, [instruments, recentlyViewedIds]);

  const selectedInstrument = useMemo(
    () =>
      selectedInstrumentId
        ? [...indices, ...instruments].find((i) => i.id === selectedInstrumentId) ?? null
        : null,
    [selectedInstrumentId, indices, instruments],
  );

  const portfolioGainStats = useMemo(() => {
    const priceMap = new Map(instruments.map((i) => [i.id, i.price]));
    let invested = 0;
    let pnl = 0;
    for (const pos of positions) {
      const live = priceMap.get(pos.instrumentId) ?? pos.avgPrice;
      invested += Math.abs(pos.qty) * pos.avgPrice;
      pnl += (live - pos.avgPrice) * pos.qty;
    }
    const pct = invested > 0 ? (pnl / invested) * 100 : 0;
    return {
      totalGain: pnl,
      totalGainPercent: pct,
      holdingsCount: positions.length,
    };
  }, [positions, instruments]);

  const openOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'OPEN').length,
    [orders],
  );

  const frameActiveKey =
    screen === 'splash'
      ? 'splash'
      : screen === 'assets'
      ? 'assets'
      : onboardingMode
      ? 'onboarding'
      : fanOpen
      ? 'fan'
      : 'home';

  const handleCompleteOnboarding = useCallback(
    (profile: UserProfile) => {
      setUserProfile(profile);
      setOnboardingMode(false);
      triggerRocketBoost();
      showToast(`Welcome ${profile.fullName} — Ready to trade!`);
    },
    [showToast, triggerRocketBoost],
  );

  const handleGuestLogin = useCallback(() => {
    setUserProfile({
      authMethod: 'guest',
      fullName: 'Guest Trader',
      email: '',
      phone: '',
      pan: '',
      dob: '',
      bankAccount: '',
      ifsc: '',
      incomeRange: '',
      experience: '',
      nominee: '',
      kycComplete: false,
    });
    setOnboardingMode(false);
    triggerRocketBoost();
    showToast('Logged in as Guest');
  }, [showToast, triggerRocketBoost]);

  return (
    <div className="min-h-[100dvh] w-full bg-[#1C1A18] md:bg-gradient-to-br md:from-[#211E1D] md:via-[#181617] md:to-[#24191D] flex items-center justify-center md:p-6">
      <div className="w-full md:max-w-[820px] flex items-center justify-center gap-10">
        {/* Authentic Mobile App Stage (fills 100% viewport on phones, crisp iPhone-proportioned frame on desktop) */}
        <main className="relative w-full h-[100dvh] md:w-[392px] md:h-[844px] md:max-h-[92dvh] bg-[#EDEFD9] md:rounded-[44px] md:shadow-[0_30px_80px_rgba(0,0,0,0.55),0_0_0_8px_#0E0E10,0_0_0_10px_rgba(255,255,255,0.12)] overflow-hidden shrink-0">
          {screen === 'splash' && (
            <SplashView
              onEmailSignIn={(email) => {
                const namePart = email.split('@')[0]?.replace(/[._-]+/g, ' ').trim();
                const displayName = namePart
                  ? namePart.replace(/\b\w/g, (c) => c.toUpperCase())
                  : 'Ace Trader';
                setUserProfile((prev) => ({
                  authMethod: 'google',
                  fullName: prev?.fullName && prev.fullName !== 'Guest Trader' ? prev.fullName : displayName,
                  email,
                  phone: prev?.phone || '',
                  pan: prev?.pan || '',
                  dob: prev?.dob || '',
                  bankAccount: prev?.bankAccount || '',
                  ifsc: prev?.ifsc || '',
                  incomeRange: prev?.incomeRange || '',
                  experience: prev?.experience || '',
                  nominee: prev?.nominee || '',
                  kycComplete: prev?.kycComplete ?? false,
                }));
                setScreen('assets');
                setFanOpen(false);
                setOnboardingMode(false);
                triggerRocketBoost();
                showToast(`Signed in as ${email}`);
              }}
              onPhoneSignIn={(digits) => {
                setUserProfile((prev) => ({
                  authMethod: 'phone',
                  fullName: prev?.fullName && prev.fullName !== 'Guest Trader' ? prev.fullName : 'Ace Trader',
                  email: prev?.email || '',
                  phone: `+91 ${digits}`,
                  pan: prev?.pan || '',
                  dob: prev?.dob || '',
                  bankAccount: prev?.bankAccount || '',
                  ifsc: prev?.ifsc || '',
                  incomeRange: prev?.incomeRange || '',
                  experience: prev?.experience || '',
                  nominee: prev?.nominee || '',
                  kycComplete: prev?.kycComplete ?? false,
                }));
                setScreen('assets');
                setFanOpen(false);
                setOnboardingMode(false);
                triggerRocketBoost();
                showToast(`Signed in with +91 ${digits}`);
              }}
              onGuestLogin={() => {
                handleGuestLogin();
                setScreen('assets');
                setFanOpen(false);
              }}
            />
          )}

          {screen === 'assets' && (
            <AssetSelectView
              selectedAsset={activeAsset}
              onSelectAsset={(asset) => {
                setActiveAsset(asset);
                setActiveCategory(null);
                setFanOpen(false);
                setScreen('dashboard');
              }}
            />
          )}

          {screen === 'dashboard' && (
            <DashboardView
              activeAsset={activeAsset}
              activeCategory={activeAsset === 'Crypto' ? null : activeCategory}
              onChangeCategory={() => setScreen('assets')}
              indices={activeAsset === 'Stocks' ? indices : []}
              instruments={instruments.filter((item) => item.assetClass === activeAsset)}
              recentlyViewed={recentlyViewedInstruments.filter((item) => item.assetClass === activeAsset)}
              topSectors={topSectors}
              underperformingSectors={underSectors}
              fanOpen={fanOpen}
              onToggleFan={setFanOpen}
              onOpenInstrument={handleOpenInstrument}
              onOpenDrawer={(drawer) => setActiveDrawer(drawer)}
              onGoToAssets={() => setScreen('assets')}
              boostFire={boostFire}
              fundsBalance={fundsBalance}
              positionsCount={positions.length}
              openOrdersCount={openOrdersCount}
              watchlistCount={watchlistIds.length}
              totalGain={portfolioGainStats.totalGain}
              totalGainPercent={portfolioGainStats.totalGainPercent}
              onOpenSector={(sector) => {
                setSelectedSector(sector);
                setActiveDrawer('sector');
              }}
              onboardingMode={onboardingMode}
              onSetOnboardingMode={setOnboardingMode}
              onCompleteOnboarding={handleCompleteOnboarding}
              onGuestLogin={handleGuestLogin}
              userProfile={userProfile}
            />
          )}

          {/* Subtle Instant Trade / Action Confirmation Toast */}
          {toast && (
            <div className="pointer-events-none fixed md:absolute top-4 left-1/2 -translate-x-1/2 z-[70] px-4 py-2.5 rounded-full bg-[#0D0E12] text-white text-[12px] font-semibold shadow-xl flex items-center gap-2 whitespace-nowrap animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
              <span>{toast}</span>
            </div>
          )}
        </main>

        {/* Quiet Desktop Companion Frame Switcher (visible only on wide screens) */}
        <aside className="hidden lg:flex flex-col gap-4 w-[240px] text-[#EDEFD9] shrink-0">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-white">
              Ace it
            </h1>
            <p className="text-[13px] text-[#EDEFD9]/65 mt-1 leading-relaxed">
              Interactive mobile preview preserving your exact frames with live indices, inline stacked rocket onboarding, animated thruster fire, and instant trades.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="text-[11px] font-medium text-[#EDEFD9]/55">
              Jump to View
            </div>
            {(
              [
                ['splash', '1. Welcome Splash'],
                ['assets', '2. Asset Selector'],
                ['onboarding', '3. Sign Up (Inside Rocket)'],
                ['home', '4. Home Dashboard'],
                ['fan', '5. Tools Fan Menu'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  if (key === 'splash') setScreen('splash');
                  if (key === 'assets') setScreen('assets');
                  if (key === 'onboarding') {
                    setScreen('dashboard');
                    setFanOpen(false);
                    setOnboardingMode(true);
                  }
                  if (key === 'home') {
                    setScreen('dashboard');
                    setOnboardingMode(false);
                    setFanOpen(false);
                  }
                  if (key === 'fan') {
                    setScreen('dashboard');
                    setOnboardingMode(false);
                    setFanOpen(true);
                  }
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                  frameActiveKey === key
                    ? 'bg-[#8E2E42] text-white'
                    : 'bg-white/6 text-[#EDEFD9]/80 hover:bg-white/12'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-white/10 text-[12px] text-[#EDEFD9]/60 space-y-1">
            <div>Tip: Drag or tap the center rocket triangle to rotate sector panels.</div>
            <div className="font-mono tabular-nums text-[#EDEFD9]/85 pt-1">
              Margin: ₹{fundsBalance.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
          </div>
        </aside>
      </div>

      {/* Real-Time Chart & Instant Trade Sheet */}
      {selectedInstrument && (
        <TradeSheet
          key={selectedInstrument.id}
          instrument={selectedInstrument}
          allInstruments={activeAsset === "Crypto" ? instruments.filter((item) => item.assetClass === "Crypto") : instruments}
          allSectors={[...topSectors, ...underSectors]}
          isWatched={watchlistIds.includes(selectedInstrument.id)}
          onToggleWatch={handleToggleWatch}
          fundsBalance={fundsBalance}
          onSelectInstrument={(inst) => handleOpenInstrument(inst.id)}
          onExecuteOrder={handleExecuteOrder}
          onClose={() => setSelectedInstrumentId(null)}
        />
      )}

      {/* Interactive Tool & Menu Drawers */}
      <Drawers
        activeDrawer={activeDrawer}
        onClose={() => setActiveDrawer(null)}
        instruments={activeAsset === "Crypto" ? instruments.filter((item) => item.assetClass === "Crypto") : instruments}
        indices={activeAsset === "Crypto" ? [] : indices}
        watchlistIds={watchlistIds.filter((id) => activeAsset !== "Crypto" || instruments.some((item) => item.id === id && item.assetClass === "Crypto"))}
        onToggleWatch={handleToggleWatch}
        onOpenInstrument={handleOpenInstrument}
        onOpenRemoteInstrument={handleOpenRemoteInstrument}
        positions={activeAsset === "Crypto" ? positions.filter((position) => instruments.some((item) => item.id === position.instrumentId && item.assetClass === "Crypto")) : positions}
        onSquareOff={handleSquareOff}
        onSquareOffAll={handleSquareOffAll}
        orders={activeAsset === "Crypto" ? orders.filter((order) => instruments.some((item) => item.id === order.instrumentId && item.assetClass === "Crypto")) : orders}
        onCancelOrder={handleCancelOrder}
        events={MARKET_EVENTS}
        ipos={ipos}
        onApplyIpo={handleApplyIpo}
        fundsBalance={fundsBalance}
        onUpdateFunds={(delta) => {
          setFundsBalance((prev) => Math.max(0, prev + delta));
          showToast(
            delta >= 0
              ? `Added ₹${delta.toLocaleString('en-IN')} to margin`
              : `Withdrew ₹${Math.abs(delta).toLocaleString('en-IN')}`,
          );
        }}
        activeAsset={activeAsset}
        onSwitchAsset={(asset) => setActiveAsset(asset)}
        onSignOut={() => {
          setActiveDrawer(null);
          setFanOpen(false);
          setOnboardingMode(false);
          setScreen('splash');
        }}
        onStartOnboarding={() => {
          setScreen('dashboard');
          setFanOpen(false);
          setOnboardingMode(true);
        }}
        userProfile={userProfile}
        onQuickTrade={handleQuickTrade}
        onSwitchDrawer={(drawer) => setActiveDrawer(drawer)}
        selectedSector={selectedSector}
      />
    </div>
  );
}
