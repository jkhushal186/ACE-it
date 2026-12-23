import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Pressable, RefreshControl, ScrollView, StatusBar,
  StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type Tab = 'Home' | 'Watchlist' | 'Portfolio' | 'Orders' | 'Profile';
type Quote = { symbol: string; price: number; change: number; changePercent: number; currency: string; marketState?: string };
type QuoteMap = Record<string, Quote>;

const API_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');
const SYMBOLS = ['^NSEI', '^BSESN', '^NSEBANK', 'RELIANCE.NS', 'HDFCBANK.NS', 'TCS.NS'];
const INDICES = [
  { name: 'NIFTY 50', symbol: '^NSEI' },
  { name: 'SENSEX', symbol: '^BSESN' },
  { name: 'BANK NIFTY', symbol: '^NSEBANK' },
];
const STARTER_WATCHLIST = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', yahoo: 'RELIANCE.NS' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', yahoo: 'HDFCBANK.NS' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', yahoo: 'TCS.NS' },
];

const money = (value?: number, currency = '₹') =>
  typeof value === 'number' && Number.isFinite(value)
    ? currency + value.toLocaleString('en-IN', { maximumFractionDigits: 2 })
    : '—';

function Change({ value }: { value?: number }) {
  const positive = (value ?? 0) >= 0;
  return <Text style={[styles.change, { color: positive ? '#087A55' : '#C34444' }]}>
    {typeof value === 'number' ? (positive ? '+' : '') + value.toFixed(2) + '%' : '—'}
  </Text>;
}

function NavItem({ label, active, onPress }: { label: Tab; active: boolean; onPress: () => void }) {
  const icons: Record<Tab, string> = { Home: '⌂', Watchlist: '☆', Portfolio: '◫', Orders: '⇄', Profile: '◎' };
  return <Pressable onPress={onPress} style={styles.navItem}>
    <Text style={[styles.navIcon, active && styles.navActive]}>{icons[label]}</Text>
    <Text style={[styles.navLabel, active && styles.navActive]}>{label}</Text>
  </Pressable>;
}

export default function App() {
  const { width: screenWidth } = useWindowDimensions();
  const compact = screenWidth < 380;
  const wide = screenWidth >= 700;
  const [tab, setTab] = useState<Tab>('Home');
  const [quotes, setQuotes] = useState<QuoteMap>({});
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [query, setQuery] = useState('');
  const [watchlist, setWatchlist] = useState(STARTER_WATCHLIST);
  const [refreshing, setRefreshing] = useState(false);

  const loadQuotes = async () => {
    if (!API_URL) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/quotes?symbols=${encodeURIComponent(SYMBOLS.join(','))}`);
      if (!response.ok) throw new Error('Quote service unavailable');
      const payload = await response.json();
      setQuotes(payload.quotes ?? {});
      setLastUpdated(new Date());
    } catch {
      // Keep the last successful quote snapshot; never invent market prices.
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadQuotes();
    if (!API_URL) return;
    const timer = setInterval(loadQuotes, 30000);
    return () => clearInterval(timer);
  }, []);

  const filteredWatchlist = useMemo(
    () => watchlist.filter(item => (item.symbol + ' ' + item.name).toLowerCase().includes(query.toLowerCase())),
    [watchlist, query],
  );

  const quoteCard = (name: string, symbol: string) => {
    const q = quotes[symbol];
    return <View key={symbol} style={[styles.indexCard, compact && styles.compactIndexCard]}>
      <Text style={styles.mutedSmall}>{name}</Text>
      <Text style={styles.indexValue}>{q ? money(q.price, q.currency) : '—'}</Text>
      <Change value={q?.changePercent} />
    </View>;
  };

  const renderHome = () => <ScrollView
    contentContainerStyle={[styles.scrollContent, wide && styles.wideContent, compact && styles.compactContent]}
    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadQuotes(); }} />}
    showsVerticalScrollIndicator={false}
  >
    <View style={styles.greetingRow}>
      <View><Text style={styles.eyebrow}>TUESDAY, MARKET OVERVIEW</Text><Text style={styles.heading}>Good evening</Text></View>
      <View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View>
    </View>
    <View style={styles.heroCard}>
      <View style={styles.heroTop}><Text style={styles.heroLabel}>YOUR TRADING SPACE</Text><View style={styles.demoPill}><Text style={styles.demoText}>PAPER MODE</Text></View></View>
      <Text style={styles.heroTitle}>Make every move{ '\n' }with clarity.</Text>
      <Text style={styles.heroSub}>Track markets. Build conviction. Trade responsibly.</Text>
      <View style={styles.heroRule} />
      <View style={styles.heroFoot}><Text style={styles.heroFootLabel}>ACCOUNT VALUE</Text><Text style={styles.heroFootValue}>Demo account · Not real funds</Text></View>
    </View>
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Market indices</Text><Text style={styles.mutedSmall}>{loading ? 'Updating…' : 'Indicative quotes'}</Text></View>
    <View style={[styles.indexGrid, compact && styles.compactIndexGrid]}>{INDICES.map(item => quoteCard(item.name, item.symbol))}</View>
    {!API_URL && <View style={styles.notice}><Text style={styles.noticeTitle}>Market feed not connected</Text><Text style={styles.noticeBody}>Set EXPO_PUBLIC_API_URL to your secured market-data API to show quotes. No sample prices are shown as live data.</Text></View>}
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Your watchlist</Text><Pressable onPress={() => setTab('Watchlist')}><Text style={styles.link}>View all</Text></Pressable></View>
    {STARTER_WATCHLIST.map(item => {
      const q = quotes[item.yahoo];
      return <View style={styles.stockRow} key={item.symbol}>
        <View style={styles.stockMark}><Text style={styles.stockMarkText}>{item.symbol.slice(0,1)}</Text></View>
        <View style={styles.stockInfo}><Text style={styles.stockSymbol}>{item.symbol}</Text><Text style={styles.mutedSmall}>{item.name}</Text></View>
        <View style={styles.stockPrice}><Text style={styles.stockValue}>{q ? money(q.price, q.currency) : '—'}</Text><Change value={q?.changePercent} /></View>
      </View>;
    })}
    <Text style={styles.disclaimer}>Market information is indicative and may be delayed. This app is currently a paper-trading prototype, not a live brokerage account.</Text>
  </ScrollView>;

  const renderWatchlist = () => <ScrollView contentContainerStyle={[styles.scrollContent, wide && styles.wideContent, compact && styles.compactContent]} showsVerticalScrollIndicator={false}>
    <Text style={styles.eyebrow}>YOUR MARKET RADAR</Text><Text style={styles.heading}>Watchlist</Text>
    <TextInput value={query} onChangeText={setQuery} placeholder="Search your watchlist" placeholderTextColor="#8A8F98" style={styles.search} />
    {filteredWatchlist.map(item => {
      const q = quotes[item.yahoo];
      return <View style={styles.stockRow} key={item.symbol}>
        <View style={styles.stockMark}><Text style={styles.stockMarkText}>{item.symbol.slice(0,1)}</Text></View>
        <View style={styles.stockInfo}><Text style={styles.stockSymbol}>{item.symbol}</Text><Text style={styles.mutedSmall}>{item.name}</Text></View>
        <View style={styles.stockPrice}><Text style={styles.stockValue}>{q ? money(q.price, q.currency) : '—'}</Text><Change value={q?.changePercent} /></View>
        <Pressable onPress={() => setWatchlist(prev => prev.filter(x => x.symbol !== item.symbol))} style={styles.remove}><Text style={styles.removeText}>×</Text></Pressable>
      </View>;
    })}
    <Text style={styles.disclaimer}>Quotes appear only when a market-data API is configured.</Text>
  </ScrollView>;

  const renderPortfolio = () => <ScrollView contentContainerStyle={[styles.scrollContent, wide && styles.wideContent, compact && styles.compactContent]}>
    <Text style={styles.eyebrow}>YOUR INVESTMENTS</Text><Text style={styles.heading}>Portfolio</Text>
    <View style={styles.emptyCard}><Text style={styles.emptyIcon}>◫</Text><Text style={styles.emptyTitle}>Your portfolio starts here</Text><Text style={styles.emptyBody}>Holdings, positions and P&amp;L will appear here after the paper-trading ledger is enabled.</Text></View>
    <View style={styles.notice}><Text style={styles.noticeTitle}>Demo environment</Text><Text style={styles.noticeBody}>No real orders, funds or holdings are connected yet.</Text></View>
  </ScrollView>;

  const renderOrders = () => <ScrollView contentContainerStyle={[styles.scrollContent, wide && styles.wideContent, compact && styles.compactContent]}>
    <Text style={styles.eyebrow}>ACTIVITY</Text><Text style={styles.heading}>Orders</Text>
    <View style={styles.emptyCard}><Text style={styles.emptyIcon}>⇄</Text><Text style={styles.emptyTitle}>No orders yet</Text><Text style={styles.emptyBody}>Order history will be available here. Live order placement is disabled until a broker integration is approved and secured.</Text></View>
  </ScrollView>;

  const renderProfile = () => <ScrollView contentContainerStyle={[styles.scrollContent, wide && styles.wideContent, compact && styles.compactContent]}>
    <Text style={styles.eyebrow}>ACCOUNT</Text><Text style={styles.heading}>Profile</Text>
    <View style={styles.profileCard}><View style={styles.avatarLarge}><Text style={styles.avatarText}>A</Text></View><Text style={styles.profileName}>ACE IT Member</Text><Text style={styles.mutedSmall}>Demo profile</Text></View>
    {['Personal details', 'Security & devices', 'Notifications', 'Help & support', 'Legal & disclosures'].map(label =>
      <View style={styles.menuRow} key={label}><Text style={styles.menuText}>{label}</Text><Text style={styles.menuArrow}>›</Text></View>
    )}
  </ScrollView>;

  return <SafeAreaProvider><SafeAreaView style={styles.safe}>
    <StatusBar barStyle="dark-content" backgroundColor="#F4F5F2" />
    <View style={styles.topBar}><View style={styles.brandMark}><Text style={styles.brandA}>A</Text></View><Text style={styles.brandName}>ACE <Text style={styles.brandAccent}>IT</Text></Text><View style={styles.topSpacer} /><View style={styles.marketStatus}><View style={styles.statusDot} /><Text style={styles.statusText}>{API_URL ? 'FEED STATUS' : 'DEMO MODE'}</Text></View></View>
    <View style={styles.main}>{tab === 'Home' ? renderHome() : tab === 'Watchlist' ? renderWatchlist() : tab === 'Portfolio' ? renderPortfolio() : tab === 'Orders' ? renderOrders() : renderProfile()}</View>
    <View style={styles.bottomNav}>{(['Home','Watchlist','Portfolio','Orders','Profile'] as Tab[]).map(label =>
      <NavItem key={label} label={label} active={tab === label} onPress={() => setTab(label)} />
    )}</View>
  </SafeAreaView></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#F4F5F2'},
  topBar:{minHeight:58,flexDirection:'row',alignItems:'center',paddingHorizontal:20,borderBottomWidth:1,borderBottomColor:'#E6E8E2',backgroundColor:'#F4F5F2'},
  brandMark:{width:30,height:30,borderRadius:10,backgroundColor:'#18251F',alignItems:'center',justifyContent:'center'},
  brandA:{color:'#D5F36A',fontSize:18,fontWeight:'900'},
  brandName:{marginLeft:9,fontSize:17,fontWeight:'900',letterSpacing:1.5,color:'#18251F'},
  brandAccent:{color:'#7A8E45'},
  topSpacer:{flex:1},
  marketStatus:{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:'#E9EDE4',paddingHorizontal:10,paddingVertical:7,borderRadius:20},
  statusDot:{width:6,height:6,borderRadius:4,backgroundColor:'#B18B36'},
  statusText:{fontSize:9,fontWeight:'800',letterSpacing:1,color:'#5C6656'},
  main:{flex:1},
  scrollContent:{padding:20,paddingBottom:30},
  compactContent:{paddingHorizontal:15,paddingTop:16},
  wideContent:{width:'100%',maxWidth:1080,alignSelf:'center',paddingHorizontal:32},
  greetingRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:20},
  eyebrow:{fontSize:9,fontWeight:'800',letterSpacing:1.8,color:'#81877E',marginBottom:7},
  heading:{fontSize:29,fontWeight:'800',letterSpacing:-0.8,color:'#18251F'},
  avatar:{width:38,height:38,borderRadius:19,backgroundColor:'#DCE5D2',alignItems:'center',justifyContent:'center'},
  avatarText:{fontSize:16,fontWeight:'800',color:'#263A2D'},
  heroCard:{backgroundColor:'#1C2A23',borderRadius:22,padding:20,marginBottom:25,overflow:'hidden'},
  heroTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  heroLabel:{color:'#B8C5B5',fontSize:9,fontWeight:'800',letterSpacing:1.6},
  demoPill:{backgroundColor:'#D8EE8C',paddingHorizontal:9,paddingVertical:5,borderRadius:20},
  demoText:{fontSize:8,fontWeight:'900',letterSpacing:1,color:'#273425'},
  heroTitle:{fontSize:31,lineHeight:36,fontWeight:'800',color:'#F5F6EF',letterSpacing:-0.8,marginTop:19},
  heroSub:{fontSize:12,lineHeight:18,color:'#C2CCBF',marginTop:8},
  heroRule:{height:1,backgroundColor:'#526056',marginTop:21,marginBottom:14},
  heroFoot:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  heroFootLabel:{fontSize:9,fontWeight:'800',letterSpacing:1.2,color:'#A8B5A7'},
  heroFootValue:{fontSize:10,color:'#D8E3D2'},
  sectionHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:12,marginTop:4},
  sectionTitle:{fontSize:17,fontWeight:'800',color:'#1C2A23'},
  mutedSmall:{fontSize:10,color:'#8A9087'},
  indexGrid:{flexDirection:'row',gap:9,marginBottom:20},
  compactIndexGrid:{flexWrap:'wrap'},
  compactIndexCard:{width:'47%',flexGrow:1,flexBasis:'46%'},
  indexCard:{flex:1,backgroundColor:'#FFFFFF',borderRadius:15,padding:12,borderWidth:1,borderColor:'#EAEBE6'},
  indexValue:{fontSize:15,fontWeight:'800',color:'#1C2A23',marginTop:9,marginBottom:3},
  change:{fontSize:10,fontWeight:'800'},
  stockRow:{minHeight:67,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:'#E8EAE4',gap:11},
  stockMark:{width:36,height:36,borderRadius:12,backgroundColor:'#E6EBDD',alignItems:'center',justifyContent:'center'},
  stockMarkText:{fontSize:14,fontWeight:'900',color:'#45583F'},
  stockInfo:{flex:1},
  stockSymbol:{fontSize:13,fontWeight:'800',color:'#202B24',marginBottom:4},
  stockPrice:{alignItems:'flex-end',gap:4},
  stockValue:{fontSize:12,fontWeight:'800',color:'#202B24'},
  notice:{backgroundColor:'#F0F1E9',borderRadius:15,padding:14,marginBottom:22,borderWidth:1,borderColor:'#E0E4D7'},
  noticeTitle:{fontSize:12,fontWeight:'800',color:'#354331',marginBottom:5},
  noticeBody:{fontSize:11,lineHeight:17,color:'#687264'},
  link:{fontSize:11,fontWeight:'800',color:'#647D42'},
  disclaimer:{fontSize:9,lineHeight:15,color:'#92978F',marginTop:20},
  search:{height:46,borderRadius:13,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E7E9E3',paddingHorizontal:14,marginTop:18,marginBottom:12,fontSize:13,color:'#1C2A23'},
  remove:{width:28,height:28,alignItems:'center',justifyContent:'center'},
  removeText:{fontSize:22,color:'#92978F'},
  emptyCard:{backgroundColor:'#FFFFFF',borderRadius:20,padding:24,alignItems:'center',marginTop:24,borderWidth:1,borderColor:'#EAEBE6'},
  emptyIcon:{fontSize:30,color:'#71845C',marginBottom:12},
  emptyTitle:{fontSize:16,fontWeight:'800',color:'#1C2A23',marginBottom:8},
  emptyBody:{fontSize:12,lineHeight:18,color:'#81877E',textAlign:'center'},
  profileCard:{alignItems:'center',backgroundColor:'#FFFFFF',padding:25,borderRadius:18,marginTop:20,marginBottom:14},
  avatarLarge:{width:58,height:58,borderRadius:29,backgroundColor:'#DCE5D2',alignItems:'center',justifyContent:'center',marginBottom:10},
  profileName:{fontSize:16,fontWeight:'800',color:'#1C2A23',marginBottom:4},
  menuRow:{height:54,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:'#E7E9E3'},
  menuText:{fontSize:13,fontWeight:'600',color:'#384238'},
  menuArrow:{fontSize:23,color:'#9BA196'},
  bottomNav:{height:66,flexDirection:'row',alignItems:'center',justifyContent:'space-around',borderTopWidth:1,borderTopColor:'#E5E7E0',backgroundColor:'#FFFFFF',paddingBottom:3},
  navItem:{flex:1,alignItems:'center',justifyContent:'center',gap:3},
  navIcon:{fontSize:20,color:'#A1A79D'},
  navLabel:{fontSize:9,fontWeight:'700',color:'#A1A79D'},
  navActive:{color:'#354B32'},
});
