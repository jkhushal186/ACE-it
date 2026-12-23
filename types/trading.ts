export type AppScreen = 'splash' | 'assets' | 'categories' | 'dashboard';

export type AssetClass = 'Crypto' | 'Stocks' | 'MF/ETF' | 'US Stocks';

export type DrawerType =
  | null
  | 'menu'
  | 'watchlist'
  | 'events'
  | 'positions'
  | 'orders'
  | 'funds'
  | 'profile'
  | 'search'
  | 'options'
  | 'ipo'
  | 'portfolio'
  | 'commodities'
  | 'screener'
  | 'quicktrade'
  | 'allstocks'
  | 'sector';

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT';
export type ProductType = 'CNC' | 'MIS';
export type OrderStatus = 'EXECUTED' | 'OPEN' | 'CANCELLED';

export interface CandlePoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Instrument {
  id: string;
  symbol: string;
  name: string;
  shortName: string;
  exchange: string;
  assetClass: AssetClass | 'Index' | 'Commodity';
  price: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  change: number;
  changePercent: number;
  weight?: string;
  sector?: string;
  volume: string;
  currency: '₹' | '$';
  badgeKey: string;
  ringColor?: 'mauve' | 'gold';
  lotSize: number;
  history: CandlePoint[];
  lastTick?: 'up' | 'down' | null;
  yahooSymbol?: string;
  isLive?: boolean;
}

export interface SectorInfo {
  id: string;
  name: string;
  changePercent: number;
  advances: number;
  declines: number;
  topStockId: string;
  sparkline: number[];
}

export interface Position {
  id: string;
  instrumentId: string;
  symbol: string;
  name: string;
  exchange: string;
  currency: '₹' | '$';
  qty: number; // positive = long, negative = short
  avgPrice: number;
  product: ProductType;
}

export interface TradeOrder {
  id: string;
  instrumentId: string;
  symbol: string;
  exchange: string;
  side: OrderSide;
  type: OrderType;
  product: ProductType;
  qty: number;
  price: number;
  currency: '₹' | '$';
  status: OrderStatus;
  timestamp: string;
}

export interface MarketEvent {
  id: string;
  title: string;
  date: string;
  isoDate: string; // YYYY-MM-DD for calendar view
  time: string;
  category: 'Earnings' | 'Policy' | 'Dividend' | 'Economic';
  impact: 'High' | 'Medium' | 'Low';
  symbol?: string;
}

export interface UserProfile {
  authMethod: 'google' | 'phone' | 'guest';
  fullName: string;
  email: string;
  phone: string;
  pan: string;
  dob: string;
  bankAccount: string;
  ifsc: string;
  incomeRange: string;
  experience: string;
  nominee: string;
  kycComplete: boolean;
}

export interface IpoListing {
  id: string;
  name: string;
  priceBand: string;
  minInvest: string;
  lotSize: number;
  status: 'Open' | 'Upcoming' | 'Listed';
  subscription: string;
  gmp: string;
  closes: string;
  applied?: boolean;
}

export interface OptionStrike {
  strike: number;
  callLtp: number;
  callChange: number;
  callOi: string;
  callIv: string;
  putLtp: number;
  putChange: number;
  putOi: string;
  putIv: string;
}
