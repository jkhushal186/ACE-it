import RealEstateDesk from './components/RealEstateDesk';
import React, { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';

type Asset = 'Stocks' | 'MF/ETF' | 'Crypto' | 'US Stocks' | 'Real Estate';
type Tab = 'Market' | 'Watchlist' | 'Portfolio' | 'Orders';
type Item = { id: string; symbol: string; name: string; price: number; change: number; currency: string; asset: Asset; exchange: string };
type Order = { id: string; side: 'BUY' | 'SELL'; qty: number; item: Item; total: number; time: string };

const assets: { id: Asset; label: string; sub: string; icon: string; color: string; bg: string }[] = [
  { id: 'Stocks', label: 'Stocks', sub: 'NSE · BSE · Equity & F&O', icon: '↗', color: '#15803D', bg: '#EAF4E8' },
  { id: 'MF/ETF', label: "MFs, ETFs & Bonds", sub: 'SIPs · Funds · Sovereign & Corporate Bonds', icon: '▤', color: '#0F766E', bg: '#E2F2EC' },
  { id: 'Crypto', label: 'Crypto', sub: 'Spot · Perpetuals · Options', icon: '₿', color: '#F7931A', bg: '#FFF0DC' },
  { id: 'US Stocks', label: 'US Stocks', sub: 'NASDAQ · NYSE · US ETFs', icon: '$', color: '#2563EB', bg: '#E6EEFF' },
  { id: 'Real Estate', label: 'Real Estate', sub: 'REITs · Commercial · Homes · Plots', icon: '⌂', color: '#A16207', bg: '#F6EBDD' },
];

// Seed/reference values copied from the supplied ACE IT ZIP. They are not live quotes.
const data: Item[] = [
  { id: 'stk-hdfcbank', symbol: 'HDFCBANK', name: 'HDFC Bank Limited', price: 1742.65, change: 1.21, currency: '₹', asset: 'Stocks', exchange: 'NSE' },
  { id: 'stk-reliance', symbol: 'RELIANCE', name: 'Reliance Industries Ltd', price: 2984.30, change: 0.88, currency: '₹', asset: 'Stocks', exchange: 'NSE' },
  { id: 'stk-hdfc', symbol: 'HDFC', name: 'HDFC Life Insurance Co', price: 724.80, change: 0.65, currency: '₹', asset: 'Stocks', exchange: 'NSE' },
  { id: 'stk-infy', symbol: 'INFY', name: 'Infosys Limited', price: 1889.40, change: 2.01, currency: '₹', asset: 'Stocks', exchange: 'NSE' },
  { id: 'stk-icici', symbol: 'ICICIBANK', name: 'ICICI Bank Limited', price: 1296.50, change: 0.80, currency: '₹', asset: 'Stocks', exchange: 'NSE' },
  { id: 'cry-btc', symbol: 'BTC/USDT', name: 'Bitcoin', price: 96420.50, change: 2.35, currency: '$', asset: 'Crypto', exchange: 'CRYPTO' },
  { id: 'cry-eth', symbol: 'ETH/USDT', name: 'Ethereum', price: 3482.75, change: 2.27, currency: '$', asset: 'Crypto', exchange: 'CRYPTO' },
  { id: 'cry-sol', symbol: 'SOL/USDT', name: 'Solana', price: 214.60, change: -2.85, currency: '$', asset: 'Crypto', exchange: 'CRYPTO' },
  { id: 'us-nvda', symbol: 'NVDA', name: 'NVIDIA Corporation', price: 142.84, change: 2.73, currency: '$', asset: 'US Stocks', exchange: 'NASDAQ' },
  { id: 'us-aapl', symbol: 'AAPL', name: 'Apple Inc.', price: 248.32, change: 0.87, currency: '$', asset: 'US Stocks', exchange: 'NASDAQ' },
  { id: 'us-tsla', symbol: 'TSLA', name: 'Tesla, Inc.', price: 412.60, change: -1.72, currency: '$', asset: 'US Stocks', exchange: 'NASDAQ' },
  { id: 'mf-niftybees', symbol: 'NIFTYBEES', name: 'Nippon India ETF Nifty 50', price: 274.82, change: 0.39, currency: '₹', asset: 'MF/ETF', exchange: 'NSE' },
  { id: 'mf-goldbees', symbol: 'GOLDBEES', name: 'Nippon India ETF Gold BeES', price: 64.92, change: 1.00, currency: '₹', asset: 'MF/ETF', exchange: 'NSE' },
];
const fmt = (n: number, c: string) => c + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
const nowLabel = () => new Date().toLocaleString();

function Brand() {
  return <View style={{ flexDirection: 'row', alignItems: 'center' }}><View style={s.mark}><Text style={s.markA}>A</Text></View><Text style={s.brand}>ACE <Text style={{ color: '#71834A' }}>IT</Text></Text></View>;
}
function SectionLabel({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <Text style={[s.microDark, dark && { color: '#AAB5C4' }]}>{children}</Text>;
}

export default function App() {
  const [screen, setScreen] = useState<'splash' | 'assets' | 'desk'>('splash');
  const [asset, setAsset] = useState<Asset>('Stocks');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('Market');
  const [selected, setSelected] = useState<Item | null>(null);
  const [qty, setQty] = useState('1');
  const [watch, setWatch] = useState<string[]>(['stk-hdfcbank', 'stk-reliance', 'stk-infy']);
  const [orders, setOrders] = useState<Order[]>([]);
  const dark = asset === 'Crypto';

  const list = useMemo(() => data.filter(x =>
    x.asset === asset &&
    (tab !== 'Watchlist' || watch.includes(x.id)) &&
    (x.symbol + ' ' + x.name).toLowerCase().includes(query.toLowerCase())
  ), [asset, tab, watch, query]);

  const positions = useMemo(() => {
    const map = new Map<string, { item: Item; qty: number; invested: number }>();
    orders.forEach(o => {
      const prev = map.get(o.item.id) || { item: o.item, qty: 0, invested: 0 };
      const signed = o.side === 'BUY' ? o.qty : -o.qty;
      map.set(o.item.id, { item: o.item, qty: Math.max(0, prev.qty + signed), invested: Math.max(0, prev.invested + signed * o.item.price) });
    });
    return [...map.values()].filter(p => p.qty > 0);
  }, [orders]);

  const placePaperOrder = (side: 'BUY' | 'SELL') => {
    if (!selected) return;
    const amount = Number(qty);
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Check quantity', 'Enter a quantity greater than zero.');
      return;
    }
    if (side === 'SELL') {
      const held = positions.find(p => p.item.id === selected.id)?.qty || 0;
      if (amount > held) {
        Alert.alert('Insufficient paper quantity', 'Your simulated position does not contain enough units to sell.');
        return;
      }
    }
    setOrders(old => [{ id: String(Date.now()), side, qty: amount, item: selected, total: amount * selected.price, time: nowLabel() }, ...old]);
    Alert.alert('Paper order recorded', side + ' ' + amount + ' ' + selected.symbol + ' · simulated only');
    setSelected(null);
    setQty('1');
  };

  const changeAsset = (next: Asset) => { setAsset(next); setTab('Market'); setQuery(''); setScreen('desk'); };

  if (screen === 'splash') return (
    <SafeAreaView style={s.splash}>
      <StatusBar barStyle="light-content" backgroundColor="#0D1711" />
      <View style={s.top}><Brand /><Text style={s.micro}>MARKETS · MADE CLEAR</Text></View>
      <View>
        <View style={s.crest}><Text style={{ fontSize: 40, fontWeight: '900', color: '#152116' }}>A</Text></View>
        <Text style={s.hero}>Own your{'\n'}next move.</Text>
        <Text style={s.sub}>One place for the markets you follow.{'\n'}A clearer way to explore and trade.</Text>
        <View style={s.rule} /><Text style={s.micro}>INVEST · TRACK · LEARN</Text>
      </View>
      <View><Pressable style={s.cta} onPress={() => setScreen('assets')}><Text style={s.ctaText}>Continue  →</Text></Pressable><Text style={s.disclaimer}>Illustrative reference values · Paper trading prototype</Text></View>
    </SafeAreaView>
  );

  if (screen === 'assets') return (
    <SafeAreaView style={s.assets}>
      <StatusBar barStyle="dark-content" backgroundColor="#EDEFD9" />
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 15 }}>
        <View style={s.top}><Brand /><SectionLabel>YOUR MARKETS</SectionLabel></View>
        <Text style={s.kicker}>CHOOSE YOUR SPACE</Text>
        <Text style={s.title}>What would you like{'\n'}to explore?</Text>
        <Text style={s.subDark}>Select an asset class to open its dedicated market desk.</Text>
        <View style={{ borderTopWidth: 1, borderColor: '#D2D8C5', marginTop: 24 }}>
          {assets.map(a => <Pressable key={a.id} onPress={() => changeAsset(a.id)} style={s.assetRow}>
            <View style={[s.assetIcon, { backgroundColor: a.bg }]}><Text style={{ fontSize: 24, fontWeight: '900', color: a.color }}>{a.icon}</Text></View>
            <View style={{ flex: 1 }}><Text style={s.assetLabel}>{a.label}</Text><Text style={s.assetSub}>{a.sub}</Text></View>
            <Text style={{ fontSize: 26, color: '#596253' }}>›</Text>
          </Pressable>)}
        </View>
        <View style={s.liability}><SectionLabel>YOUR FINANCIAL OVERVIEW</SectionLabel><Text style={s.assetSub}>Account-level assets and liabilities will appear here when account services are connected.</Text></View>
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={[s.desk, { backgroundColor: dark ? '#0B0E14' : '#EDEFD9' }]}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} backgroundColor={dark ? '#0B0E14' : '#EDEFD9'} />
      <View style={[s.deskTop, { borderBottomColor: dark ? '#26303C' : '#D9DECF' }]}>
        <Pressable onPress={() => setScreen('assets')}><Text style={{ fontSize: 30, color: dark ? 'white' : '#18221A' }}>‹</Text></Pressable>
        <Brand /><View style={{ flex: 1 }} /><SectionLabel dark={dark}>{asset.toUpperCase()}</SectionLabel>
      </View>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 28 }}>
        <Text style={[s.kicker, dark && { color: '#9BA8B8' }]}>YOUR MARKET DESK</Text>
        <Text style={[s.title, dark && { color: '#F4F6F8' }]}>{asset === 'MF/ETF' ? 'Funds & ETFs' : asset}</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search instruments…" placeholderTextColor="#879084" style={[s.search, { backgroundColor: dark ? '#151C27' : '#F8F9F1', color: dark ? 'white' : '#18221A' }]} />
        <View style={s.tabs}>{(['Market', 'Watchlist', 'Portfolio', 'Orders'] as Tab[]).map(t =>
          <Pressable key={t} onPress={() => { setTab(t); setQuery(''); }}><Text style={[s.tab, t === tab && s.tabOn, dark && { color: t === tab ? '#D8ED8B' : '#8591A0' }]}>{t}</Text></Pressable>
        )}</View>

        {asset === 'Real Estate' ? <RealEstateDesk query={query} /> : tab === 'Portfolio' ? (
          <View>
            <View style={s.summaryCard}><SectionLabel>SIMULATED HOLDINGS</SectionLabel><Text style={s.summaryValue}>{positions.length} positions</Text><Text style={s.assetSub}>Paper positions only · No broker account connected</Text></View>
            {positions.length === 0 ? <Text style={s.empty}>No paper holdings yet. Open an instrument and place a simulated BUY order.</Text> : positions.map(p =>
              <View key={p.item.id} style={s.instrument}>
                <View style={s.coin}><Text style={{ fontWeight: '900', color: '#526646' }}>{p.item.symbol[0]}</Text></View>
                <View style={{ flex: 1 }}><Text style={[s.symbol, dark && { color: 'white' }]}>{p.item.symbol}</Text><Text style={s.assetSub}>{p.qty} units · Avg. entry {fmt(p.invested / p.qty, p.item.currency)}</Text></View>
                <Text style={[s.price, dark && { color: 'white' }]}>{fmt(p.item.price * p.qty, p.item.currency)}</Text>
              </View>
            )}
          </View>
        ) : tab === 'Orders' ? (
          orders.length === 0 ? <Text style={s.empty}>No paper orders yet. Your simulated order history will appear here.</Text> :
          orders.map(o => <View key={o.id} style={s.orderRow}>
            <View style={[s.sidePill, { backgroundColor: o.side === 'BUY' ? '#DDF3E7' : '#FBE4E1' }]}><Text style={{ color: o.side === 'BUY' ? '#16845B' : '#C84B4B', fontWeight: '900', fontSize: 10 }}>{o.side}</Text></View>
            <View style={{ flex: 1 }}><Text style={s.symbol}>{o.item.symbol}</Text><Text style={s.assetSub}>{o.qty} units · {o.time}</Text></View>
            <Text style={s.price}>{fmt(o.total, o.item.currency)}</Text>
          </View>)
        ) : list.length === 0 ? <Text style={s.empty}>{tab === 'Watchlist' ? 'No saved instruments in this asset class.' : 'No matching instruments found.'}</Text> :
          list.map(i => <Pressable key={i.id} onPress={() => setSelected(i)} style={[s.instrument, { borderBottomColor: dark ? '#26303C' : '#DDE2D3' }]}>
            <View style={s.coin}><Text style={{ fontWeight: '900', color: '#526646' }}>{i.symbol[0]}</Text></View>
            <View style={{ flex: 1 }}><Text style={[s.symbol, dark && { color: 'white' }]}>{i.symbol}</Text><Text style={s.assetSub}>{i.name} · {i.exchange}</Text></View>
            <View style={{ alignItems: 'flex-end' }}><Text style={[s.price, dark && { color: 'white' }]}>{fmt(i.price, i.currency)}</Text><Text style={{ fontSize: 10, fontWeight: '800', color: i.change >= 0 ? '#16845B' : '#C84B4B' }}>{i.change > 0 ? '+' : ''}{i.change.toFixed(2)}%</Text></View>
            <Pressable onPress={() => setWatch(old => old.includes(i.id) ? old.filter(x => x !== i.id) : [...old, i.id])} hitSlop={10}><Text style={{ fontSize: 23, color: watch.includes(i.id) ? '#D49B34' : '#92998D', paddingLeft: 12 }}>{watch.includes(i.id) ? '★' : '☆'}</Text></Pressable>
          </Pressable>)
        }
      </ScrollView>
      <View style={s.bottom}>{(['Market', 'Watchlist', 'Portfolio', 'Orders'] as Tab[]).map(t =>
        <Pressable key={t} onPress={() => setTab(t)}><Text style={[s.tab, t === tab && s.tabOn]}>{t}</Text></Pressable>
      )}</View>
      <Modal visible={!!selected} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={s.modal}><Pressable style={s.scrim} onPress={() => setSelected(null)} />
          <View style={s.sheet}><View style={s.handle} /><Text style={s.symbol}>{selected?.symbol}</Text><Text style={s.assetSub}>{selected?.name} · {selected?.exchange}</Text>
            <Text style={s.sheetPrice}>{selected && fmt(selected.price, selected.currency)}</Text>
            <SectionLabel>QUANTITY</SectionLabel><TextInput keyboardType="number-pad" value={qty} onChangeText={setQty} style={s.qty} />
            <Text style={s.assetSub}>Reference value only. Paper trading simulation — no real order is sent.</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
              <Pressable style={[s.orderBtn, { backgroundColor: '#16845B' }]} onPress={() => placePaperOrder('BUY')}><Text style={s.orderBtnText}>BUY</Text></Pressable>
              <Pressable style={[s.orderBtn, { backgroundColor: '#C84B4B' }]} onPress={() => placePaperOrder('SELL')}><Text style={s.orderBtnText}>SELL</Text></Pressable>
            </View>
            <Pressable onPress={() => setSelected(null)} style={{ padding: 14, alignItems: 'center' }}><Text style={{ color: '#7C8677' }}>Close</Text></Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  splash: { flex: 1, backgroundColor: '#0D1711', padding: 24, justifyContent: 'space-between' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mark: { width: 31, height: 31, borderRadius: 9, backgroundColor: '#D8ED8B', alignItems: 'center', justifyContent: 'center' },
  markA: { fontSize: 20, fontWeight: '900', color: '#152116' },
  brand: { marginLeft: 9, fontSize: 17, fontWeight: '900', letterSpacing: 2, color: '#F4F5ED' },
  micro: { fontSize: 8, fontWeight: '900', letterSpacing: 1.5, color: '#A9B79F' },
  microDark: { fontSize: 8, fontWeight: '900', letterSpacing: 1.5, color: '#74806E' },
  crest: { width: 62, height: 62, borderRadius: 18, backgroundColor: '#D8ED8B', alignItems: 'center', justifyContent: 'center', marginBottom: 25 },
  hero: { fontSize: 51, lineHeight: 55, fontWeight: '800', letterSpacing: -2, color: '#F5F6EF' },
  sub: { fontSize: 13, lineHeight: 21, color: '#B9C4B6', marginTop: 15 },
  rule: { width: 50, height: 2, backgroundColor: '#D8ED8B', marginTop: 27, marginBottom: 12 },
  cta: { height: 55, borderRadius: 14, backgroundColor: '#D8ED8B', alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontSize: 14, fontWeight: '900', color: '#1A281B' },
  disclaimer: { fontSize: 9, color: '#78877A', textAlign: 'center', marginTop: 12 },
  assets: { flex: 1, backgroundColor: '#EDEFD9' },
  kicker: { fontSize: 9, fontWeight: '900', letterSpacing: 2, color: '#78816D', marginTop: 35, marginBottom: 10 },
  title: { fontSize: 32, lineHeight: 37, fontWeight: '800', letterSpacing: -1, color: '#111A13' },
  subDark: { fontSize: 12, lineHeight: 18, color: '#737C6D', marginTop: 10 },
  assetRow: { minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: 13, borderBottomWidth: 1, borderBottomColor: '#D2D8C5', paddingVertical: 12 },
  assetIcon: { width: 43, height: 43, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  assetLabel: { fontSize: 16, fontWeight: '700', color: '#121A14' },
  assetSub: { fontSize: 10, color: '#7A8475', marginTop: 4 },
  liability: { marginTop: 25, padding: 15, backgroundColor: '#E3E8D7', borderRadius: 14 },
  desk: { flex: 1 },
  deskTop: { height: 55, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 15, borderBottomWidth: 1 },
  search: { height: 44, borderRadius: 12, paddingHorizontal: 13, marginTop: 17, marginBottom: 13 },
  tabs: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  tab: { fontSize: 11, fontWeight: '700', color: '#92998C' },
  tabOn: { color: '#4F693D', textDecorationLine: 'underline' },
  instrument: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, paddingVertical: 8 },
  coin: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#E3EAD9', alignItems: 'center', justifyContent: 'center' },
  symbol: { fontSize: 12, fontWeight: '900', color: '#18221A' },
  price: { fontSize: 12, fontWeight: '800', color: '#18221A' },
  empty: { fontSize: 12, color: '#818A7B', paddingVertical: 20, lineHeight: 19 },
  summaryCard: { backgroundColor: '#E3E8D7', borderRadius: 15, padding: 16, marginVertical: 12 },
  summaryValue: { fontSize: 25, fontWeight: '900', color: '#18251B', marginVertical: 8 },
  orderRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 14, borderBottomWidth: 1, borderColor: '#DDE2D3' },
  sidePill: { borderRadius: 7, paddingHorizontal: 9, paddingVertical: 6 },
  bottom: { height: 53, backgroundColor: '#F8F9F1', borderTopWidth: 1, borderColor: '#DDE2D3', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  modal: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,.45)' },
  sheet: { backgroundColor: '#F7F8EF', borderTopLeftRadius: 23, borderTopRightRadius: 23, padding: 22, paddingBottom: 28 },
  handle: { width: 40, height: 4, borderRadius: 4, backgroundColor: '#D4D8CC', alignSelf: 'center', marginBottom: 20 },
  sheetPrice: { fontSize: 29, fontWeight: '800', color: '#18251B', marginTop: 20, marginBottom: 20 },
  qty: { height: 45, borderWidth: 1, borderColor: '#DDE2D5', borderRadius: 10, paddingHorizontal: 12, marginTop: 8, fontSize: 16 },
  orderBtn: { height: 48, flex: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  orderBtnText: { fontSize: 13, fontWeight: '900', color: 'white' },
});
