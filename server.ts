import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const SYMBOL_REGEX = /^[A-Za-z0-9.^=_-]{1,24}$/;
const YAHOO_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'application/json',
};

interface CachedEntry<T> {
  expiresAt: number;
  data: T;
}

interface QuotePayload {
  symbol: string;
  price: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  change: number;
  changePercent: number;
  volume: number;
  currency: string;
  exchange: string;
  marketState: string;
  timestamp: number;
}

interface CandlePayload {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface SearchItemPayload {
  yahooSymbol: string;
  symbol: string;
  name: string;
  exchange: string;
  quoteType: string;
}

const quoteCache = new Map<string, CachedEntry<QuotePayload>>();
const chartCache = new Map<string, CachedEntry<CandlePayload[]>>();
const searchCache = new Map<string, CachedEntry<SearchItemPayload[]>>();

const QUOTE_TTL_MS = 10_000;
const CHART_TTL_MS = 15_000;
const SEARCH_TTL_MS = 60_000;

function formatCandleTime(unixSeconds: number, range: string): string {
  const d = new Date(unixSeconds * 1000);
  if (range === '1d' || range === '5d') {
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${monthNames[d.getMonth()]}`;
}

function getTimeframeParams(tf: string): { range: string; interval: string } {
  switch (tf) {
    case '1m':
      return { range: '1d', interval: '1m' };
    case '5m':
      return { range: '1d', interval: '5m' };
    case '15m':
      return { range: '5d', interval: '15m' };
    case '1D':
      return { range: '1d', interval: '5m' };
    case '1W':
      return { range: '5d', interval: '30m' };
    case '1M':
      return { range: '1mo', interval: '1d' };
    case '3M':
      return { range: '3mo', interval: '1d' };
    case 'All':
      return { range: '1y', interval: '1wk' };
    default:
      return { range: '1d', interval: '5m' };
  }
}

async function fetchYahooQuote(yahooSymbol: string): Promise<QuotePayload | null> {
  const cached = quoteCache.get(yahooSymbol);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      yahooSymbol,
    )}?interval=5m&range=1d`;
    const resp = await fetch(url, {
      headers: YAHOO_HEADERS,
      signal: AbortSignal.timeout(6500),
    });
    if (!resp.ok) return null;

    const json = (await resp.json()) as {
      chart?: {
        result?: Array<{
          meta?: {
            symbol?: string;
            currency?: string;
            exchangeName?: string;
            regularMarketPrice?: number;
            regularMarketOpen?: number;
            regularMarketDayHigh?: number;
            regularMarketDayLow?: number;
            regularMarketVolume?: number;
            chartPreviousClose?: number;
            previousClose?: number;
            regularMarketTime?: number;
          };
          indicators?: {
            quote?: Array<{
              open?: Array<number | null>;
              high?: Array<number | null>;
              low?: Array<number | null>;
              close?: Array<number | null>;
              volume?: Array<number | null>;
            }>;
          };
        }>;
      };
    };

    const result = json.chart?.result?.[0];
    const meta = result?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number' || !Number.isFinite(meta.regularMarketPrice)) {
      return null;
    }

    const q = result?.indicators?.quote?.[0];
    const validOpens = (q?.open ?? []).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    const validHighs = (q?.high ?? []).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    const validLows = (q?.low ?? []).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));

    const price = Number(meta.regularMarketPrice.toFixed(2));
    const prevCloseRaw =
      typeof meta.previousClose === 'number' && meta.previousClose > 0
        ? meta.previousClose
        : typeof meta.chartPreviousClose === 'number' && meta.chartPreviousClose > 0
        ? meta.chartPreviousClose
        : price;
    const prevClose = Number(prevCloseRaw.toFixed(2));
    const openRaw =
      typeof meta.regularMarketOpen === 'number' && meta.regularMarketOpen > 0
        ? meta.regularMarketOpen
        : validOpens[0] ?? prevClose;
    const highRaw =
      typeof meta.regularMarketDayHigh === 'number' && meta.regularMarketDayHigh > 0
        ? meta.regularMarketDayHigh
        : validHighs.length > 0
        ? Math.max(...validHighs, price)
        : price;
    const lowRaw =
      typeof meta.regularMarketDayLow === 'number' && meta.regularMarketDayLow > 0
        ? meta.regularMarketDayLow
        : validLows.length > 0
        ? Math.min(...validLows, price)
        : price;

    const change = Number((price - prevClose).toFixed(2));
    const changePercent = prevClose > 0 ? Number(((change / prevClose) * 100).toFixed(2)) : 0;

    const data: QuotePayload = {
      symbol: yahooSymbol,
      price,
      open: Number(openRaw.toFixed(2)),
      high: Number(Math.max(highRaw, price).toFixed(2)),
      low: Number(Math.min(lowRaw, price).toFixed(2)),
      prevClose,
      change,
      changePercent,
      volume: typeof meta.regularMarketVolume === 'number' ? meta.regularMarketVolume : 0,
      currency: meta.currency === 'USD' ? '$' : '₹',
      exchange: meta.exchangeName ?? (yahooSymbol.endsWith('.NS') ? 'NSE' : yahooSymbol.endsWith('.BO') ? 'BSE' : 'NASDAQ'),
      marketState: 'LIVE',
      timestamp: typeof meta.regularMarketTime === 'number' ? meta.regularMarketTime : Math.floor(Date.now() / 1000),
    };

    quoteCache.set(yahooSymbol, { data, expiresAt: Date.now() + QUOTE_TTL_MS });
    return data;
  } catch {
    return null;
  }
}

async function fetchYahooChart(yahooSymbol: string, tf: string): Promise<CandlePayload[]> {
  const cacheKey = `${yahooSymbol}:${tf}`;
  const cached = chartCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const { range, interval } = getTimeframeParams(tf);
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      yahooSymbol,
    )}?interval=${interval}&range=${range}`;
    const resp = await fetch(url, {
      headers: YAHOO_HEADERS,
      signal: AbortSignal.timeout(7000),
    });
    if (!resp.ok) return [];

    const json = (await resp.json()) as {
      chart?: {
        result?: Array<{
          timestamp?: number[];
          indicators?: {
            quote?: Array<{
              open?: Array<number | null>;
              high?: Array<number | null>;
              low?: Array<number | null>;
              close?: Array<number | null>;
              volume?: Array<number | null>;
            }>;
          };
        }>;
      };
    };

    const result = json.chart?.result?.[0];
    const ts = result?.timestamp ?? [];
    const q = result?.indicators?.quote?.[0];
    if (!ts.length || !q) return [];

    const rawCandles: CandlePayload[] = [];
    for (let i = 0; i < ts.length; i++) {
      const o = q.open?.[i];
      const h = q.high?.[i];
      const l = q.low?.[i];
      const c = q.close?.[i];
      if (
        typeof o !== 'number' ||
        typeof h !== 'number' ||
        typeof l !== 'number' ||
        typeof c !== 'number' ||
        !Number.isFinite(c)
      ) {
        continue;
      }
      rawCandles.push({
        time: formatCandleTime(ts[i], range),
        open: Number(o.toFixed(2)),
        high: Number(h.toFixed(2)),
        low: Number(l.toFixed(2)),
        close: Number(c.toFixed(2)),
        volume: Math.max(0, Math.round(q.volume?.[i] ?? 0)),
      });
    }

    // Keep max ~60 points for ultra-crisp rendering
    let sampled = rawCandles;
    if (rawCandles.length > 60) {
      const step = rawCandles.length / 60;
      sampled = Array.from({ length: 60 }, (_, idx) => rawCandles[Math.min(rawCandles.length - 1, Math.floor(idx * step))]);
      sampled[sampled.length - 1] = rawCandles[rawCandles.length - 1];
    }

    if (sampled.length > 0) {
      chartCache.set(cacheKey, { data: sampled, expiresAt: Date.now() + CHART_TTL_MS });
    }
    return sampled;
  } catch {
    return [];
  }
}

async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const i = cursor++;
      results[i] = await fn(items[i]);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

const app = express();
app.disable('x-powered-by');

app.get('/api/quotes', async (req, res) => {
  const rawSymbols = typeof req.query.symbols === 'string' ? req.query.symbols : '';
  const symbols = rawSymbols
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && SYMBOL_REGEX.test(s))
    .slice(0, 100);

  if (symbols.length === 0) {
    res.json({ quotes: {}, updatedAt: Date.now() });
    return;
  }

  const fetched = await runWithConcurrency(symbols, 8, (sym) => fetchYahooQuote(sym));
  const quotes: Record<string, QuotePayload> = {};
  for (let i = 0; i < symbols.length; i++) {
    const q = fetched[i];
    if (q) quotes[symbols[i]] = q;
  }

  res.json({
    quotes,
    count: Object.keys(quotes).length,
    updatedAt: Date.now(),
  });
});

app.get('/api/chart', async (req, res) => {
  const symbol = typeof req.query.symbol === 'string' ? req.query.symbol.trim() : '';
  const tf = typeof req.query.tf === 'string' ? req.query.tf.trim() : '1D';

  if (!symbol || !SYMBOL_REGEX.test(symbol)) {
    res.status(400).json({ error: 'Invalid symbol', candles: [] });
    return;
  }

  const candles = await fetchYahooChart(symbol, tf);
  res.json({ symbol, tf, candles, updatedAt: Date.now() });
});

app.get('/api/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (q.length < 2 || q.length > 48) {
    res.json({ results: [] });
    return;
  }

  const cacheKey = q.toLowerCase();
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.json({ results: cached.data });
    return;
  }

  try {
    const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
      q,
    )}&quotesCount=14&newsCount=0`;
    const resp = await fetch(url, {
      headers: YAHOO_HEADERS,
      signal: AbortSignal.timeout(5500),
    });
    if (!resp.ok) {
      res.json({ results: [] });
      return;
    }
    const json = (await resp.json()) as {
      quotes?: Array<{
        symbol?: string;
        shortname?: string;
        longname?: string;
        exchange?: string;
        exchDisp?: string;
        quoteType?: string;
      }>;
    };

    const allowedTypes = new Set(['EQUITY', 'ETF', 'INDEX', 'CRYPTOCURRENCY', 'FUTURE']);
    const results: SearchItemPayload[] = (json.quotes ?? [])
      .filter((item) => item.symbol && allowedTypes.has(item.quoteType ?? ''))
      .slice(0, 12)
      .map((item) => {
        const ySym = item.symbol ?? '';
        const cleanSym = ySym.replace(/\.(NS|BO)$/i, '').replace(/-USD$/i, '/USDT');
        const exch =
          ySym.endsWith('.NS')
            ? 'NSE'
            : ySym.endsWith('.BO')
            ? 'BSE'
            : item.exchDisp || item.exchange || 'MARKET';
        return {
          yahooSymbol: ySym,
          symbol: cleanSym,
          name: item.shortname || item.longname || cleanSym,
          exchange: exch,
          quoteType: item.quoteType || 'EQUITY',
        };
      });

    searchCache.set(cacheKey, { data: results, expiresAt: Date.now() + SEARCH_TTL_MS });
    res.json({ results });
  } catch {
    res.json({ results: [] });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ace it server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
