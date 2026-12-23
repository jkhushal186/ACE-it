import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileBarChart2,
  Gift,
  Headphones,
  Landmark,
  LogOut,
  Search,
  Smartphone,
  Star,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import type {
  AssetClass,
  DrawerType,
  Instrument,
  IpoListing,
  MarketEvent,
  OrderStatus,
  Position,
  SectorInfo,
  TradeOrder,
  UserProfile,
} from '../types/trading';
import { buildOptionChain, SECTOR_ID_TO_TAG } from '../data/marketData';
import {
  buildInstrumentFromSearch,
  fetchLiveQuotes,
  getYahooSymbol,
  searchRemoteInstruments,
  type RemoteSearchResult,
} from '../lib/liveMarket';
import { StockCircleBadge } from './StockBadge';

interface DrawersProps {
  activeDrawer: DrawerType;
  onClose: () => void;
  instruments: Instrument[];
  indices: Instrument[];
  watchlistIds: string[];
  onToggleWatch: (id: string) => void;
  onOpenInstrument: (id: string) => void;
  onOpenRemoteInstrument?: (inst: Instrument) => void;
  positions: Position[];
  onSquareOff: (positionId: string) => void;
  onSquareOffAll: () => void;
  orders: TradeOrder[];
  onCancelOrder: (orderId: string) => void;
  events: MarketEvent[];
  ipos: IpoListing[];
  onApplyIpo: (ipoId: string) => void;
  fundsBalance: number;
  onUpdateFunds: (delta: number) => void;
  activeAsset: AssetClass;
  onSwitchAsset: (asset: AssetClass) => void;
  onSignOut: () => void;
  onStartOnboarding: () => void;
  userProfile: UserProfile | null;
  onQuickTrade: (instrumentId: string, side: 'BUY' | 'SELL', qty: number) => void;
  onSwitchDrawer: (drawer: Exclude<DrawerType, null>) => void;
  selectedSector: SectorInfo | null;
}

const TITLES: Record<Exclude<DrawerType, null>, string> = {
  menu: 'Ace it Menu',
  watchlist: 'Watchlist',
  events: 'Market Events',
  positions: 'Positions',
  orders: 'Orders',
  funds: 'Funds & Margin',
  profile: 'Account',
  search: 'Search Markets',
  options: 'Options Chain (CALL / PUT)',
  ipo: 'IPO Hub',
  portfolio: 'Portfolio Holdings',
  commodities: 'MCX Commodities',
  screener: 'Intraday Screener',
  quicktrade: 'Instant Quick Trade',
  allstocks: 'All Markets',
  sector: 'Sector Stocks',
};

export const Drawers: React.FC<DrawersProps> = ({
  activeDrawer,
  onClose,
  instruments,
  indices,
  watchlistIds,
  onToggleWatch,
  onOpenInstrument,
  onOpenRemoteInstrument,
  positions,
  onSquareOff,
  onSquareOffAll,
  orders,
  onCancelOrder,
  events,
  ipos,
  onApplyIpo,
  fundsBalance,
  onUpdateFunds,
  activeAsset,
  onSwitchAsset,
  onSignOut,
  onStartOnboarding,
  userProfile,
  onQuickTrade,
  onSwitchDrawer,
  selectedSector,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<RemoteSearchResult[]>([]);
  const [remoteSearching, setRemoteSearching] = useState(false);
  const [openingRemoteSymbol, setOpeningRemoteSymbol] = useState<string | null>(null);
  const [orderFilter, setOrderFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [screenerTab, setScreenerTab] = useState<'gainers' | 'losers' | 'all'>('gainers');
  const [sectorSort, setSectorSort] = useState<'gainers' | 'losers' | 'name'>('gainers');
  const [activeMenuItem, setActiveMenuItem] = useState<'reports' | 'upi' | 'autopay' | 'refer' | 'support' | null>(null);
  const [showAccountDetails, setShowAccountDetails] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [fundAmount, setFundAmount] = useState('10000');
  const [quickQty, setQuickQty] = useState(5);
  const [calMonth, setCalMonth] = useState<{ year: number; month: number }>({
    year: 2026,
    month: 11, // December (0-indexed)
  });

  useEffect(() => {
    if (activeDrawer !== 'search') {
      setRemoteResults([]);
      setRemoteSearching(false);
      return;
    }
    const q = searchQuery.trim();
    if (q.length < 2) {
      setRemoteResults([]);
      setRemoteSearching(false);
      return;
    }

    const controller = new AbortController();
    setRemoteSearching(true);
    const timer = window.setTimeout(async () => {
      const results = await searchRemoteInstruments(q, controller.signal);
      if (!controller.signal.aborted) {
        setRemoteResults(results);
        setRemoteSearching(false);
      }
    }, 280);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [activeDrawer, searchQuery]);
  const [selectedIsoDate, setSelectedIsoDate] = useState<string | null>('2026-12-23');

  const allMap = useMemo(() => {
    const map = new Map<string, Instrument>();
    [...indices, ...instruments].forEach((i) => map.set(i.id, i));
    return map;
  }, [indices, instruments]);

  const spotNifty = indices[0]?.price || 24986.4;
  const optionChain = useMemo(() => buildOptionChain(spotNifty), [spotNifty]);

  if (!activeDrawer) return null;

  const renderInstrumentRow = (item: Instrument, showStar = true) => {
    const isUp = item.change >= 0;
    const isWatched = watchlistIds.includes(item.id);

    return (
      <div
        key={item.id}
        className="flex items-center justify-between gap-2 py-2.5 px-3 rounded-xl bg-white/90 border border-black/5 hover:bg-white transition-colors"
      >
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenInstrument(item.id);
          }}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
        >
          <StockCircleBadge badgeKey={item.badgeKey} symbol={item.symbol} size="sm" isPositive={item.change >= 0} />
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-[#0D0E12] truncate">
              {item.symbol}
            </div>
            <div className="text-[10.5px] text-[#6B7280] truncate">
              {item.exchange} · {item.shortName}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenInstrument(item.id);
            }}
            className="text-right cursor-pointer"
          >
            <div className="text-[12.5px] font-bold font-mono tabular-nums text-[#0D0E12]">
              {item.currency}
              {item.price.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
            <div
              className={`text-[10.5px] font-mono tabular-nums font-semibold ${
                isUp ? 'text-[#15803D]' : 'text-[#DC2626]'
              }`}
            >
              {isUp ? '+' : ''}
              {item.changePercent.toFixed(2)}%
            </div>
          </button>

          {showStar && (
            <button
              type="button"
              onClick={() => onToggleWatch(item.id)}
              className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer"
              aria-label="Toggle watchlist"
            >
              <Star
                className={`w-4 h-4 ${
                  isWatched ? 'fill-[#B0A024] text-[#B0A024]' : 'text-[#9CA3AF]'
                }`}
              />
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeDrawer) {
      case 'menu': {
        const menuItems = [
          {
            id: 'reports' as const,
            label: 'Reports',
            sub: 'P&L, Tax & Contract Notes',
            icon: FileBarChart2,
            iconBg: 'bg-[#EEF2FF] text-[#4338CA]',
          },
          {
            id: 'upi' as const,
            label: 'UPI',
            sub: 'Manage linked UPI handles',
            icon: Smartphone,
            iconBg: 'bg-[#ECFDF5] text-[#059669]',
          },
          {
            id: 'autopay' as const,
            label: 'Bank Autopay',
            sub: 'SIP & e-Mandate limits',
            icon: Landmark,
            iconBg: 'bg-[#FFFBEB] text-[#B45309]',
          },
          {
            id: 'refer' as const,
            label: 'Refer & Earn',
            sub: 'Earn ₹500 per active friend',
            icon: Gift,
            iconBg: 'bg-[#FDF2F8] text-[#BE185D]',
          },
          {
            id: 'support' as const,
            label: 'Customer Support',
            sub: '24×7 help desk & call support',
            icon: Headphones,
            iconBg: 'bg-[#F0F9FF] text-[#0369A1]',
          },
        ];

        if (activeMenuItem) {
          const detailMap = {
            reports: {
              title: 'Reports',
              rows: [
                { k: 'P&L Statement (FY 26–27)', v: 'Ready' },
                { k: 'Tax Loss & STCG Summary', v: 'Download PDF' },
                { k: 'Contract Notes', v: `${orders.length} Orders` },
                { k: 'Ledger Balance', v: `₹${fundsBalance.toLocaleString('en-IN', { maximumFractionDigits: 0 })}` },
              ],
            },
            upi: {
              title: 'UPI',
              rows: [
                { k: 'Primary UPI ID', v: userProfile?.email ? `${userProfile.email.split('@')[0]}@okhdfcbank` : 'aceit.trader@okhdfcbank' },
                { k: 'Instant Deposit Limit', v: '₹1,00,000 / txn' },
                { k: 'Last Deposit Status', v: 'Verified ✓' },
              ],
            },
            autopay: {
              title: 'Bank Autopay',
              rows: [
                { k: 'Bank e-Mandate', v: userProfile?.ifsc ? `${userProfile.ifsc} Active` : 'HDFC0001234 Active' },
                { k: 'Daily Autopay Limit', v: '₹50,000' },
                { k: 'Active SIP Mandates', v: '2 Scheduled' },
              ],
            },
            refer: {
              title: 'Refer & Earn',
              rows: [
                { k: 'Referral Reward', v: '₹500 / invite' },
                { k: 'Total Earned', v: '₹1,500' },
                { k: 'Pending Rewards', v: '₹500' },
              ],
            },
            support: {
              title: 'Customer Support',
              rows: [
                { k: 'Trade Desk Phone', v: '1800-102-8840' },
                { k: 'Support Email', v: 'help@aceit.app' },
                { k: 'Live Chat Hours', v: 'Mon–Fri, 8:30 AM – 8 PM' },
              ],
            },
          }[activeMenuItem];

          return (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setActiveMenuItem(null)}
                className="inline-flex items-center gap-1 text-[12px] font-bold text-[#8E2E42] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back to Menu</span>
              </button>
              <div className="bg-white rounded-2xl border border-black/6 divide-y divide-black/6 overflow-hidden">
                {detailMap.rows.map((r) => (
                  <div key={r.k} className="flex items-center justify-between px-3.5 py-2.5 gap-2">
                    <span className="text-[12px] text-[#4B5563]">{r.k}</span>
                    <span className="text-[12px] font-bold text-[#0D0E12] font-mono tabular-nums text-right">{r.v}</span>
                  </div>
                ))}
              </div>
              {activeMenuItem === 'refer' && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText('ACEIT500').catch(() => {});
                    setCopiedRef(true);
                    window.setTimeout(() => setCopiedRef(false), 1800);
                  }}
                  className="w-full h-10 rounded-xl bg-[#0D0E12] text-white text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedRef ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedRef ? 'Code ACEIT500 Copied' : 'Copy Code: ACEIT500'}</span>
                </button>
              )}
            </div>
          );
        }

        return (
          <div className="bg-white rounded-2xl border border-black/6 divide-y divide-black/6 overflow-hidden shadow-xs">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveMenuItem(item.id)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 hover:bg-[#FAFBF2] active:bg-[#F2F3E6] transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold text-[#0D0E12] leading-tight">
                        {item.label}
                      </div>
                      <div className="text-[10.5px] text-[#6B7280] leading-tight truncate mt-0.5">
                        {item.sub}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                </button>
              );
            })}
          </div>
        );
      }

      case 'watchlist': {
        const items = watchlistIds
          .map((id) => allMap.get(id))
          .filter(Boolean) as Instrument[];
        return (
          <div className="space-y-2">
            {items.length === 0 ? (
              <p className="text-[13px] text-[#6B7280] text-center py-10">
                Your watchlist is empty. Tap the star icon on any stock to track it here.
              </p>
            ) : (
              items.map((item) => renderInstrumentRow(item, true))
            )}
          </div>
        );
      }

      case 'events': {
        const monthStart = new Date(calMonth.year, calMonth.month, 1);
        const daysInMonth = new Date(calMonth.year, calMonth.month + 1, 0).getDate();
        // Monday-first offset (0 = Mon ... 6 = Sun)
        const startOffset = (monthStart.getDay() + 6) % 7;
        const monthLabel = monthStart.toLocaleString('en-US', {
          month: 'long',
          year: 'numeric',
        });

        const eventsByDate = new Map<string, MarketEvent[]>();
        events.forEach((evt) => {
          const arr = eventsByDate.get(evt.isoDate) ?? [];
          arr.push(evt);
          eventsByDate.set(evt.isoDate, arr);
        });

        const cells: (number | null)[] = [
          ...Array.from({ length: startOffset }, () => null),
          ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
        ];
        while (cells.length % 7 !== 0) cells.push(null);

        const formatIso = (day: number) =>
          `${calMonth.year}-${String(calMonth.month + 1).padStart(2, '0')}-${String(
            day,
          ).padStart(2, '0')}`;

        const visibleEvents = selectedIsoDate
          ? events.filter((e) => e.isoDate === selectedIsoDate)
          : events;

        const changeMonth = (delta: number) => {
          setCalMonth((prev) => {
            const d = new Date(prev.year, prev.month + delta, 1);
            return { year: d.getFullYear(), month: d.getMonth() };
          });
        };

        return (
          <div className="space-y-3">
            {/* Monthly Calendar Card */}
            <div className="bg-white rounded-2xl p-3 border border-black/8 shadow-xs">
              <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-black/6">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  className="w-8 h-8 rounded-lg hover:bg-black/5 flex items-center justify-center cursor-pointer"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4 text-[#0D0E12]" />
                </button>
                <span className="text-[13.5px] font-bold text-[#0D0E12]">
                  {monthLabel}
                </span>
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  className="w-8 h-8 rounded-lg hover:bg-black/5 flex items-center justify-center cursor-pointer"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4 text-[#0D0E12]" />
                </button>
              </div>

              {/* Weekday Header */}
              <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[#6B7280] mb-1">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Calendar Day Grid */}
              <div className="grid grid-cols-7 gap-y-1 text-center">
                {cells.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} className="h-9" />;
                  }
                  const iso = formatIso(day);
                  const dayEvents = eventsByDate.get(iso) ?? [];
                  const isToday = iso === '2026-12-23';
                  const isSelected = iso === selectedIsoDate;
                  const hasHigh = dayEvents.some((e) => e.impact === 'High');

                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() =>
                        setSelectedIsoDate((prev) => (prev === iso ? null : iso))
                      }
                      className={`h-9 w-9 mx-auto rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                        isSelected
                          ? 'bg-[#8E2E42] text-white font-bold shadow-xs'
                          : isToday
                          ? 'bg-[#EDEFD9] text-[#0D0E12] font-bold ring-1 ring-[#B0A024]'
                          : 'hover:bg-black/5 text-[#0D0E12]'
                      }`}
                    >
                      <span className="text-[11.5px] font-mono tabular-nums leading-none">
                        {day}
                      </span>
                      {dayEvents.length > 0 && (
                        <div className="flex items-center gap-0.5 mt-1">
                          {dayEvents.slice(0, 3).map((ev) => (
                            <span
                              key={ev.id}
                              className={`w-1.5 h-1.5 rounded-full ${
                                isSelected
                                  ? 'bg-[#FDE047]'
                                  : hasHigh && ev.impact === 'High'
                                  ? 'bg-[#DC2626]'
                                  : ev.category === 'Dividend'
                                  ? 'bg-[#15803D]'
                                  : 'bg-[#B0A024]'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-black/6 text-[10px] text-[#6B7280]">
                <div className="flex items-center gap-2.5">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" /> High
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B0A024]" /> Medium
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" /> Dividend
                  </span>
                </div>
                {selectedIsoDate && (
                  <button
                    type="button"
                    onClick={() => setSelectedIsoDate(null)}
                    className="font-semibold text-[#8E2E42] cursor-pointer"
                  >
                    Show all
                  </button>
                )}
              </div>
            </div>

            {/* Selected Date / Upcoming Events Agenda */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#6B7280] px-1">
                {selectedIsoDate
                  ? `Events on ${selectedIsoDate}`
                  : 'All Upcoming Market Events'}
              </div>

              {visibleEvents.length === 0 ? (
                <div className="bg-white/80 rounded-2xl p-4 text-center text-[12px] text-[#6B7280] border border-black/5">
                  No major market events scheduled for this date.
                </div>
              ) : (
                visibleEvents.map((evt) => {
                  const linked = evt.symbol ? allMap.get(evt.symbol) : undefined;
                  return (
                    <div
                      key={evt.id}
                      className="bg-white/95 rounded-2xl p-3 border border-black/6 flex items-start justify-between gap-2.5"
                    >
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-medium text-[#6B7280]">
                          {evt.category} · {evt.date} · {evt.time}
                        </div>
                        <div className="text-[13px] font-bold text-[#0D0E12] mt-0.5">
                          {evt.title}
                        </div>
                        {linked && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenInstrument(linked.id);
                            }}
                            className="mt-1 text-[11px] font-semibold text-[#8E2E42] flex items-center gap-0.5 hover:underline cursor-pointer"
                          >
                            View {linked.symbol} chart
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <span
                        className={`text-[10.5px] font-bold shrink-0 ${
                          evt.impact === 'High'
                            ? 'text-[#B91C1C]'
                            : evt.impact === 'Medium'
                            ? 'text-[#B45309]'
                            : 'text-[#4B5563]'
                        }`}
                      >
                        {evt.impact}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      }

      case 'positions': {
        const totalPnl = positions.reduce((sum, pos) => {
          const live = allMap.get(pos.instrumentId)?.price ?? pos.avgPrice;
          return sum + (live - pos.avgPrice) * pos.qty;
        }, 0);
        const pnlPos = totalPnl >= 0;

        return (
          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-3.5 border border-black/6 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#6B7280]">Total Open P&amp;L</div>
                <div
                  className={`text-[22px] font-bold font-mono tabular-nums ${
                    pnlPos ? 'text-[#15803D]' : 'text-[#DC2626]'
                  }`}
                >
                  {pnlPos ? '+' : ''}₹{totalPnl.toFixed(2)}
                </div>
              </div>
              {positions.length > 0 && (
                <button
                  type="button"
                  onClick={onSquareOffAll}
                  className="px-3.5 py-2 rounded-xl bg-[#8E2E42] text-white text-[11.5px] font-semibold cursor-pointer hover:bg-[#7A2537]"
                >
                  Exit All
                </button>
              )}
            </div>

            {positions.length === 0 ? (
              <p className="text-[13px] text-[#6B7280] text-center py-8">
                No active positions. Execute a trade to see live P&amp;L here.
              </p>
            ) : (
              positions.map((pos) => {
                const live = allMap.get(pos.instrumentId)?.price ?? pos.avgPrice;
                const pnl = (live - pos.avgPrice) * pos.qty;
                const up = pnl >= 0;
                return (
                  <div
                    key={pos.id}
                    className="bg-white/95 rounded-2xl p-3.5 border border-black/6 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[13.5px] font-bold text-[#0D0E12]">
                          {pos.symbol}
                        </span>
                        <span className="text-[10.5px] text-[#6B7280] ml-2">
                          {pos.qty} Qty · {pos.product}
                        </span>
                      </div>
                      <span
                        className={`text-[13px] font-bold font-mono tabular-nums ${
                          up ? 'text-[#15803D]' : 'text-[#DC2626]'
                        }`}
                      >
                        {up ? '+' : ''}
                        {pos.currency}
                        {pnl.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#6B7280] font-mono tabular-nums">
                      <span>
                        Avg {pos.currency}
                        {pos.avgPrice.toFixed(2)} · LTP {pos.currency}
                        {live.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSquareOff(pos.id)}
                        className="font-sans font-semibold text-[#8E2E42] hover:underline cursor-pointer"
                      >
                        Square Off
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        );
      }

      case 'orders': {
        const filtered = orders.filter((o) =>
          orderFilter === 'ALL' ? true : o.status === orderFilter,
        );
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-1 bg-black/5 p-1 rounded-xl">
              {(['ALL', 'OPEN', 'EXECUTED', 'CANCELLED'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setOrderFilter(tab)}
                  className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                    orderFilter === tab
                      ? 'bg-white text-[#0D0E12] shadow-sm'
                      : 'text-[#6B7280]'
                  }`}
                >
                  {tab === 'ALL' ? 'All' : tab[0] + tab.slice(1).toLowerCase()}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <p className="text-[13px] text-[#6B7280] text-center py-8">
                No {orderFilter.toLowerCase()} orders yet.
              </p>
            ) : (
              <div className="space-y-2">
                {filtered.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white/95 rounded-2xl p-3 border border-black/6 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10.5px] font-extrabold ${
                            ord.side === 'BUY' ? 'text-[#15803D]' : 'text-[#DC2626]'
                          }`}
                        >
                          {ord.side}
                        </span>
                        <span className="text-[13px] font-bold text-[#0D0E12]">
                          {ord.symbol}
                        </span>
                        <span className="text-[10px] text-[#6B7280]">
                          {ord.qty} · {ord.type}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-[#6B7280] font-mono mt-0.5">
                        {ord.id} · {ord.timestamp} · {ord.currency}
                        {ord.price.toFixed(2)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10.5px] font-bold ${
                          ord.status === 'EXECUTED'
                            ? 'text-[#15803D]'
                            : ord.status === 'OPEN'
                            ? 'text-[#B45309]'
                            : 'text-[#6B7280]'
                        }`}
                      >
                        {ord.status}
                      </span>
                      {ord.status === 'OPEN' && (
                        <button
                          type="button"
                          onClick={() => onCancelOrder(ord.id)}
                          className="p-1 rounded-lg hover:bg-red-50 text-[#DC2626] cursor-pointer"
                          aria-label="Cancel order"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'funds': {
        const amt = Math.max(100, Number(fundAmount) || 0);
        return (
          <div className="space-y-4">
            <div className="bg-[#6B0F33] text-white rounded-2xl p-4 shadow-sm">
              <div className="text-[11.5px] text-white/75">Available Trading Margin</div>
              <div className="text-[28px] font-bold font-mono tabular-nums mt-1">
                ₹{fundsBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-white/70 mt-1">
                Instant UPI &amp; NetBanking simulation enabled
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-black/6 space-y-3">
              <label className="text-[12px] font-semibold text-[#0D0E12] block">
                Transfer Amount (₹)
              </label>
              <input
                type="number"
                min={100}
                value={fundAmount}
                onChange={(e) => setFundAmount(e.target.value)}
                className="w-full h-11 rounded-xl border border-black/15 px-3 font-mono tabular-nums font-bold text-[15px] outline-none focus:border-[#8E2E42]"
              />
              <div className="flex gap-2">
                {['5000', '10000', '25000', '50000'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFundAmount(preset)}
                    className="flex-1 py-1.5 rounded-lg bg-black/5 hover:bg-black/10 text-[11px] font-mono font-semibold cursor-pointer"
                  >
                    +₹{Number(preset) / 1000}k
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onUpdateFunds(amt)}
                  className="h-11 rounded-xl bg-[#15803D] text-white font-bold text-[13px] cursor-pointer hover:bg-[#166534]"
                >
                  Add Funds
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateFunds(-Math.min(amt, fundsBalance))}
                  className="h-11 rounded-xl bg-black/8 text-[#0D0E12] font-bold text-[13px] cursor-pointer hover:bg-black/15"
                >
                  Withdraw
                </button>
              </div>
            </div>
          </div>
        );
      }

      case 'profile': {
        const isGuest = !userProfile || userProfile.authMethod === 'guest';
        const initials = isGuest
          ? 'GU'
          : (userProfile.fullName || 'AT')
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
        const maskedAcct = userProfile?.bankAccount
          ? `•••• ${userProfile.bankAccount.slice(-4)}`
          : '•••• 0324';

        return (
          <div className="space-y-3.5">
            {/* Profile Identity Card */}
            <div className="bg-white rounded-2xl p-4 border border-black/6 flex items-center gap-3 shadow-xs">
              <div className="w-12 h-12 rounded-full bg-[#6B0F33] text-white flex items-center justify-center font-bold text-[17px] shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <div className="text-[15px] font-bold text-[#0D0E12] truncate">
                    {isGuest ? 'Guest Trader' : userProfile.fullName}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold shrink-0 ${
                      isGuest
                        ? 'bg-[#FEF3C7] text-[#B45309]'
                        : 'bg-[#DCFCE7] text-[#15803D]'
                    }`}
                  >
                    {isGuest ? 'Guest' : 'KYC Active'}
                  </span>
                </div>
                <div className="text-[11px] text-[#6B7280] truncate mt-0.5">
                  {isGuest
                    ? 'Complete PAN & KYC to activate full investing'
                    : userProfile.email || `+91 ${userProfile.phone}`}
                </div>
              </div>
            </div>

            {isGuest && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartOnboarding();
                }}
                className="w-full h-11 rounded-xl bg-[#8E2E42] hover:bg-[#7A2537] text-white font-bold text-[13px] cursor-pointer transition-colors"
              >
                Complete Sign Up &amp; KYC
              </button>
            )}

            {showAccountDetails ? (
              <div className="space-y-3 animate-fade-in">
                <button
                  type="button"
                  onClick={() => setShowAccountDetails(false)}
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#6B7280] hover:text-[#0D0E12] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back to Account</span>
                </button>

                {/* Account & Demat Details */}
                <div className="bg-white rounded-2xl border border-black/6 overflow-hidden shadow-xs">
                  <div className="px-3.5 py-2 bg-[#FAFBF2] border-b border-black/6 text-[10.5px] font-extrabold uppercase tracking-wider text-[#6B7280]">
                    Account Details
                  </div>
                  <div className="divide-y divide-black/5">
                    {[
                      { label: 'Client ID', value: isGuest ? 'DEMO-001' : 'ACE-849210' },
                      { label: 'Demat BO ID', value: isGuest ? 'Not Linked' : '1208160049182734' },
                      { label: 'PAN', value: isGuest ? 'Not Verified' : userProfile.pan || 'ABCDE1234F' },
                      { label: 'Date of Birth', value: isGuest ? '—' : userProfile.dob || '14/08/1996' },
                      { label: 'Mobile', value: userProfile?.phone ? `+91 ${userProfile.phone}` : 'Not Linked' },
                      { label: 'Email', value: userProfile?.email || 'Not Linked' },
                      { label: 'Segments', value: 'NSE · BSE · F&O · MCX' },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between px-3.5 py-2 gap-2">
                        <span className="text-[11.5px] text-[#6B7280]">{row.label}</span>
                        <span className="text-[11.5px] font-bold text-[#0D0E12] font-mono tabular-nums truncate">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Linked Bank & Profile */}
                <div className="bg-white rounded-2xl border border-black/6 overflow-hidden shadow-xs">
                  <div className="px-3.5 py-2 bg-[#FAFBF2] border-b border-black/6 text-[10.5px] font-extrabold uppercase tracking-wider text-[#6B7280]">
                    Bank &amp; Nominee
                  </div>
                  <div className="divide-y divide-black/5">
                    {[
                      { label: 'Primary Bank', value: isGuest ? 'Not Linked' : `A/C ${maskedAcct}` },
                      { label: 'IFSC Code', value: isGuest ? '—' : userProfile.ifsc || 'HDFC0001234' },
                      { label: 'Income Range', value: userProfile?.incomeRange || '₹5–10L' },
                      { label: 'Experience', value: userProfile?.experience || '1–3 yrs' },
                      { label: 'Nominee', value: userProfile?.nominee || 'Not Added' },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between px-3.5 py-2 gap-2">
                        <span className="text-[11.5px] text-[#6B7280]">{row.label}</span>
                        <span className="text-[11.5px] font-bold text-[#0D0E12] font-mono tabular-nums truncate">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAccountDetails(true)}
                className="w-full bg-white rounded-2xl px-3.5 py-3 border border-black/6 shadow-xs flex items-center gap-3 hover:bg-[#FAFBF2] active:scale-[0.99] transition-all cursor-pointer text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-[#EDEFD9] text-[#0D0E12] flex items-center justify-center shrink-0">
                  <UserRound className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-bold text-[#0D0E12] leading-tight">
                    Account Details
                  </div>
                  <div className="text-[10.5px] text-[#6B7280] mt-0.5 truncate">
                    Personal · Demat · PAN · Bank &amp; Nominee
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
              </button>
            )}

            {/* Market Workspace Selector */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#6B7280] px-1">
                Active Market Workspace
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['Stocks', 'Crypto', 'MF/ETF', 'US Stocks'] as AssetClass[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => {
                      onSwitchAsset(cls);
                      onClose();
                    }}
                    className={`h-10 rounded-xl text-[12px] font-semibold border cursor-pointer transition-colors ${
                      activeAsset === cls
                        ? 'bg-[#0D0E12] text-white border-[#0D0E12]'
                        : 'bg-white text-[#0D0E12] border-black/10 hover:bg-black/5'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="w-full h-11 rounded-xl border border-[#8E2E42]/30 text-[#8E2E42] font-bold text-[13px] flex items-center justify-center gap-2 hover:bg-[#8E2E42]/5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Return to Welcome Screen</span>
            </button>
          </div>
        );
      }

      case 'search': {
        const q = searchQuery.trim().toLowerCase();
        const combined = [...indices, ...instruments];
        const results = q
          ? combined.filter(
              (item) =>
                item.symbol.toLowerCase().includes(q) ||
                item.name.toLowerCase().includes(q) ||
                item.assetClass.toLowerCase().includes(q) ||
                (item.sector?.toLowerCase().includes(q) ?? false),
            )
          : combined.slice(0, 14);

        const existingYahoo = new Set(combined.map((item) => getYahooSymbol(item).toUpperCase()));
        const extraRemote = remoteResults.filter(
          (r) => !existingYahoo.has(r.yahooSymbol.toUpperCase()),
        );

        const handlePickRemote = async (item: RemoteSearchResult) => {
          if (!onOpenRemoteInstrument || openingRemoteSymbol) return;
          setOpeningRemoteSymbol(item.yahooSymbol);
          const quotes = await fetchLiveQuotes([item.yahooSymbol]);
          const inst = buildInstrumentFromSearch(item, quotes[item.yahooSymbol]);
          setOpeningRemoteSymbol(null);
          onClose();
          onOpenRemoteInstrument(inst);
        };

        return (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any NSE, BSE, US stock, ETF, Crypto..."
                className="w-full h-11 rounded-full bg-white border border-black/15 pl-10 pr-4 text-[13.5px] outline-none focus:border-[#8E2E42]"
              />
            </div>

            <div className="space-y-2">
              {results.map((item) => renderInstrumentRow(item, true))}

              {q.length >= 2 && (remoteSearching || extraRemote.length > 0) && (
                <div className="pt-2 space-y-2">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#6B7280] px-1">
                    {remoteSearching ? 'Searching global markets…' : 'Live Market Results'}
                  </div>
                  {extraRemote.map((item) => {
                    const isOpening = openingRemoteSymbol === item.yahooSymbol;
                    return (
                      <button
                        key={item.yahooSymbol}
                        type="button"
                        disabled={Boolean(openingRemoteSymbol)}
                        onClick={() => handlePickRemote(item)}
                        className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white border border-black/8 hover:bg-[#FAFBF4] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 text-left"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[13px] font-bold text-[#0D0E12] truncate">
                              {item.symbol}
                            </span>
                            <span className="text-[9.5px] font-semibold px-1.5 py-[1px] rounded-full bg-[#EEF2FF] text-[#3730A3]">
                              {item.exchange}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#6B7280] truncate">{item.name}</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#15803D] shrink-0">
                          {isOpening ? 'Loading…' : 'Open Live →'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {results.length === 0 && !remoteSearching && extraRemote.length === 0 && (
                <p className="text-[12.5px] text-[#6B7280] text-center py-6">
                  No matching instruments found.
                </p>
              )}
            </div>
          </div>
        );
      }

      case 'options':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11.5px] bg-white rounded-xl p-2.5 border border-black/6">
              <span className="font-bold text-[#0D0E12]">NIFTY 50 Spot</span>
              <span className="font-mono tabular-nums font-bold text-[#15803D]">
                ₹{spotNifty.toFixed(2)}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-black/6 overflow-hidden">
              <div className="grid grid-cols-5 text-[10px] font-bold text-[#6B7280] bg-black/[0.03] px-2 py-2 text-center">
                <span>Call OI</span>
                <span className="text-[#15803D]">CALL</span>
                <span>Strike</span>
                <span className="text-[#DC2626]">PUT</span>
                <span>Put OI</span>
              </div>
              {optionChain.map((row) => (
                <div
                  key={row.strike}
                  className="grid grid-cols-5 items-center text-[11px] font-mono tabular-nums px-2 py-2.5 border-t border-black/5 text-center"
                >
                  <span className="text-[#6B7280] text-[10px]">{row.callOi}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickTrade('idx-nifty50', 'BUY', 25);
                      onClose();
                    }}
                    className="font-bold text-[#15803D] hover:bg-green-50 rounded py-0.5 cursor-pointer"
                  >
                    ₹{row.callLtp.toFixed(1)}
                  </button>
                  <span className="font-bold text-[#0D0E12] bg-[#EDEFD9]/70 rounded py-0.5">
                    {row.strike}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickTrade('idx-nifty50', 'SELL', 25);
                      onClose();
                    }}
                    className="font-bold text-[#DC2626] hover:bg-red-50 rounded py-0.5 cursor-pointer"
                  >
                    ₹{row.putLtp.toFixed(1)}
                  </button>
                  <span className="text-[#6B7280] text-[10px]">{row.putOi}</span>
                </div>
              ))}
            </div>
            <p className="text-[10.5px] text-[#6B7280] text-center">
              Tap any CALL or PUT premium to execute an instant 1-lot market order.
            </p>
          </div>
        );

      case 'ipo':
        return (
          <div className="space-y-2.5">
            {ipos.map((ipo) => (
              <div
                key={ipo.id}
                className="bg-white rounded-2xl p-3.5 border border-black/6 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[13.5px] font-bold text-[#0D0E12]">
                      {ipo.name}
                    </div>
                    <div className="text-[11px] text-[#6B7280] mt-0.5">
                      {ipo.status} · Band {ipo.priceBand} · Min {ipo.minInvest}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold font-mono text-[#15803D] shrink-0">
                    {ipo.gmp}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-black/6 text-[11px]">
                  <span className="text-[#6B7280] font-mono">
                    Sub: {ipo.subscription} · Closes {ipo.closes}
                  </span>
                  {ipo.status === 'Open' && (
                    <button
                      type="button"
                      disabled={ipo.applied}
                      onClick={() => onApplyIpo(ipo.id)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                        ipo.applied
                          ? 'bg-green-100 text-[#15803D]'
                          : 'bg-[#142C6E] text-white hover:bg-[#0E2054]'
                      }`}
                    >
                      {ipo.applied ? (
                        <>
                          <Check className="w-3 h-3" /> Applied
                        </>
                      ) : (
                        'Apply Now'
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        );

      case 'portfolio': {
        const invested = positions.reduce((s, p) => s + p.avgPrice * p.qty, 0);
        const current = positions.reduce(
          (s, p) => s + (allMap.get(p.instrumentId)?.price ?? p.avgPrice) * p.qty,
          0,
        );
        const gain = current - invested;
        const pct = invested > 0 ? (gain / invested) * 100 : 0;

        return (
          <div className="space-y-3">
            <div className="bg-[#0D0E12] text-white rounded-2xl p-4 space-y-2">
              <div className="text-[11px] text-white/65">Current Portfolio Value</div>
              <div className="text-[26px] font-bold font-mono tabular-nums">
                ₹{current.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="flex items-center justify-between text-[11.5px] pt-2 border-t border-white/15 font-mono tabular-nums">
                <span className="text-white/70">Invested ₹{invested.toFixed(0)}</span>
                <span className={gain >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'}>
                  {gain >= 0 ? '+' : ''}₹{gain.toFixed(2)} ({pct.toFixed(2)}%)
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {positions.map((pos) => {
                const live = allMap.get(pos.instrumentId)?.price ?? pos.avgPrice;
                const val = live * pos.qty;
                const pnl = val - pos.avgPrice * pos.qty;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenInstrument(pos.instrumentId);
                    }}
                    className="w-full bg-white rounded-2xl p-3 border border-black/6 flex items-center justify-between text-left cursor-pointer hover:bg-neutral-50"
                  >
                    <div>
                      <div className="text-[13px] font-bold text-[#0D0E12]">
                        {pos.symbol}
                      </div>
                      <div className="text-[11px] text-[#6B7280] font-mono">
                        {pos.qty} shares · Avg ₹{pos.avgPrice.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-[12.5px] font-bold">₹{val.toFixed(0)}</div>
                      <div
                        className={`text-[10.5px] font-semibold ${
                          pnl >= 0 ? 'text-[#15803D]' : 'text-[#DC2626]'
                        }`}
                      >
                        {pnl >= 0 ? '+' : ''}₹{pnl.toFixed(2)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'commodities': {
        const commodities = instruments.filter((i) => i.assetClass === 'Commodity');
        return (
          <div className="space-y-2">
            {commodities.map((item) => renderInstrumentRow(item, true))}
          </div>
        );
      }

      case 'screener': {
        const stocks = instruments.filter((i) => i.assetClass === 'Stocks');
        const list =
          screenerTab === 'gainers'
            ? [...stocks].sort((a, b) => b.changePercent - a.changePercent)
            : screenerTab === 'losers'
            ? [...stocks].sort((a, b) => a.changePercent - b.changePercent)
            : stocks;

        return (
          <div className="space-y-3">
            <div className="flex items-center gap-1 bg-black/5 p-1 rounded-xl">
              {([
                ['gainers', 'Top Gainers'],
                ['losers', 'Top Losers'],
                ['all', 'All Stocks'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setScreenerTab(id)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                    screenerTab === id
                      ? 'bg-white text-[#0D0E12] shadow-sm'
                      : 'text-[#6B7280]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {list.map((item) => renderInstrumentRow(item, true))}
            </div>
          </div>
        );
      }

      case 'quicktrade': {
        const featured = instruments.slice(0, 6);
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-white rounded-xl p-2.5 border border-black/6">
              <span className="text-[12px] font-semibold text-[#0D0E12]">
                Default Quick Qty
              </span>
              <div className="flex items-center gap-1">
                {[1, 5, 10, 25].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuickQty(q)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${
                      quickQty === q
                        ? 'bg-[#0D0E12] text-white'
                        : 'bg-black/5 text-[#4B5563]'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {featured.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-2.5 border border-black/6 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenInstrument(item.id);
                    }}
                    className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                  >
                    <StockCircleBadge badgeKey={item.badgeKey} symbol={item.symbol} size="sm" isPositive={item.change >= 0} />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-bold text-[#0D0E12] truncate flex items-center gap-1">
                        {item.symbol}
                        <ArrowUpRight className="w-3 h-3 text-[#6B7280]" />
                      </div>
                      <div className="text-[10.5px] font-mono tabular-nums text-[#4B5563]">
                        {item.currency}
                        {item.price.toFixed(2)}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onQuickTrade(item.id, 'BUY', quickQty)}
                      className="h-8 px-3 rounded-lg bg-[#15803D] text-white text-[11px] font-bold cursor-pointer hover:bg-[#166534] active:scale-95"
                    >
                      B {quickQty}
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickTrade(item.id, 'SELL', quickQty)}
                      className="h-8 px-3 rounded-lg bg-[#DC2626] text-white text-[11px] font-bold cursor-pointer hover:bg-[#B91C1C] active:scale-95"
                    >
                      S {quickQty}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'allstocks': {
        const filtered =
          activeAsset === 'Stocks'
            ? instruments.filter((i) => i.assetClass === 'Stocks')
            : instruments.filter((i) => i.assetClass === activeAsset);
        const movers = filtered.length > 0 ? filtered : instruments;
        const advances = movers.filter((item) => item.changePercent >= 0).length;
        const declines = movers.length - advances;
        const averageMove = movers.length
          ? movers.reduce((sum, item) => sum + item.changePercent, 0) / movers.length
          : 0;
        const workspaceTitle =
          activeAsset === 'Stocks'
            ? 'Indian equities'
            : activeAsset === 'Crypto'
            ? 'Crypto assets'
            : activeAsset === 'MF/ETF'
            ? 'Funds & ETFs'
            : 'US equities';
        const workspaceCaption =
          activeAsset === 'Stocks'
            ? 'NSE · BSE MARKET UNIVERSE'
            : activeAsset === 'Crypto'
            ? 'DIGITAL ASSET UNIVERSE'
            : activeAsset === 'MF/ETF'
            ? 'ETF MARKET UNIVERSE'
            : 'NASDAQ · NYSE MARKET UNIVERSE';
        const avgUp = averageMove >= 0;
        return (
          <div className="space-y-3">
            <section className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#111216] p-4 text-white shadow-[0_14px_32px_rgba(13,14,18,0.18)]">
              <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-[#8E2E42]/45 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 left-8 h-28 w-28 rounded-full bg-[#5475D8]/25 blur-3xl" />
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[8px] font-extrabold tracking-[0.2em] text-white/50">{workspaceCaption}</p>
                  <h2 className="mt-1 text-[20px] font-extrabold tracking-[-0.05em]">{workspaceTitle}</h2>
                  <p className="mt-0.5 text-[10px] font-medium text-white/55">{movers.length} instruments in this workspace</p>
                </div>
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[8px] font-extrabold tracking-[0.12em] text-white/80 backdrop-blur-md">
                  ACE MARKET
                </span>
              </div>
              <div className="relative z-10 mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-[15px] border border-white/10 bg-white/[0.07] px-2.5 py-2">
                  <p className="text-[8px] font-semibold text-white/45">Average move</p>
                  <p className={`mt-1 font-mono text-[13px] font-bold tabular-nums ${avgUp ? 'text-[#86EFAC]' : 'text-[#FDA4AF]'}`}>
                    {avgUp ? '+' : ''}{averageMove.toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-[15px] border border-white/10 bg-white/[0.07] px-2.5 py-2">
                  <p className="text-[8px] font-semibold text-white/45">Advancing</p>
                  <p className="mt-1 font-mono text-[13px] font-bold tabular-nums text-[#86EFAC]">{advances}</p>
                </div>
                <div className="rounded-[15px] border border-white/10 bg-white/[0.07] px-2.5 py-2">
                  <p className="text-[8px] font-semibold text-white/45">Declining</p>
                  <p className="mt-1 font-mono text-[13px] font-bold tabular-nums text-[#FDA4AF]">{declines}</p>
                </div>
              </div>
            </section>
            <div className="flex items-center justify-between px-1">
              <div>
                <p className="text-[12px] font-extrabold tracking-[-0.02em] text-[#17181D]">Explore market</p>
                <p className="text-[9px] font-medium text-[#85868B]">Tap any instrument to open its chart</p>
              </div>
              <span className="rounded-full bg-white/75 px-2.5 py-1 text-[9px] font-bold text-[#686A70] shadow-sm">{movers.length} assets</span>
            </div>
            <div className="space-y-2">
              {movers.map((item) => renderInstrumentRow(item, true))}
            </div>
          </div>
        );
      }

      case 'sector': {
        if (!selectedSector) {
          return (
            <div className="text-center py-8 text-[13px] text-[#6B7280]">
              Select a sector from the rocket panel to view its stocks.
            </div>
          );
        }
        const tag = SECTOR_ID_TO_TAG[selectedSector.id];
        const sectorStocks = instruments.filter(
          (i) => i.assetClass === 'Stocks' && (tag ? i.sector === tag : false),
        );
        const sorted = [...sectorStocks].sort((a, b) => {
          if (sectorSort === 'gainers') return b.changePercent - a.changePercent;
          if (sectorSort === 'losers') return a.changePercent - b.changePercent;
          return a.symbol.localeCompare(b.symbol);
        });
        const isUp = selectedSector.changePercent >= 0;
        const totalBreadth = selectedSector.advances + selectedSector.declines || 1;
        const advPct = Math.round((selectedSector.advances / totalBreadth) * 100);

        return (
          <div className="space-y-3">
            {/* Sector Summary Card */}
            <div className="rounded-2xl bg-white p-3.5 border border-black/6 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                    Sector Breadth
                  </div>
                  <div className="text-[13px] font-bold text-[#0D0E12] mt-0.5">
                    {selectedSector.advances} Advancing · {selectedSector.declines} Declining
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[13px] font-extrabold font-mono tabular-nums ${
                    isUp ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#DC2626]'
                  }`}
                >
                  {isUp ? '+' : ''}
                  {selectedSector.changePercent.toFixed(2)}%
                </span>
              </div>
              <div className="mt-2.5 h-2 rounded-full bg-[#FEE2E2] overflow-hidden flex">
                <div
                  className="h-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] transition-all duration-500"
                  style={{ width: `${advPct}%` }}
                />
              </div>
            </div>

            {/* Sort Toggle Chips */}
            <div className="flex items-center gap-2">
              {(
                [
                  ['gainers', 'Top Gainers ↓'],
                  ['losers', 'Top Losers ↑'],
                  ['name', 'Name A–Z'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSectorSort(key)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold transition-all cursor-pointer ${
                    sectorSort === key
                      ? 'bg-[#0D0E12] text-white shadow-sm'
                      : 'bg-white text-[#4B5563] border border-black/10 hover:bg-neutral-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Sorted Stock List */}
            <div className="space-y-2">
              {sorted.map((item) => renderInstrumentRow(item, true))}
              {sorted.length === 0 && (
                <div className="text-center py-6 text-[12.5px] text-[#6B7280]">
                  No constituents found for this sector.
                </div>
              )}
            </div>
          </div>
        );
      }
    }
  };

  const isMenuSheet = activeDrawer === 'menu';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setActiveMenuItem(null);
          setShowAccountDetails(false);
          onClose();
        }
      }}
    >
      <div
        className={`w-full max-w-[430px] bg-[#F5F6E8] rounded-t-[28px] shadow-2xl flex flex-col overflow-hidden animate-sheet-up border-t border-black/10 ${
          isMenuSheet ? 'h-[40dvh] min-h-[300px] max-h-[370px]' : 'max-h-[84dvh]'
        }`}
      >
        <div className="w-10 h-1 rounded-full bg-black/15 mx-auto mt-2.5 mb-1 shrink-0" />
        <div className="flex items-center justify-between px-4 py-2 border-b border-black/8 shrink-0">
          <h2 className="text-[15.5px] font-bold text-[#0D0E12]">
            {activeDrawer === 'sector' && selectedSector
              ? selectedSector.name
              : activeDrawer === 'profile' && showAccountDetails
              ? 'Account Details'
              : isMenuSheet && activeMenuItem
              ? {
                  reports: 'Reports',
                  upi: 'UPI',
                  autopay: 'Bank Autopay',
                  refer: 'Refer & Earn',
                  support: 'Customer Support',
                }[activeMenuItem]
              : TITLES[activeDrawer]}
          </h2>
          <button
            type="button"
            onClick={() => {
              setActiveMenuItem(null);
              setShowAccountDetails(false);
              onClose();
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 cursor-pointer"
            aria-label="Close panel"
          >
            <X className="w-5 h-5 text-[#0D0E12]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2.5 pb-5 no-scrollbar">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};
