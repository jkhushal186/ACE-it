import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { REAL_ESTATE_LISTINGS } from '../data/realEstate';

const filters = ['All', 'REITs', 'Commercial', 'Residential', 'Plots', 'Fractional'];
export default function RealEstateDesk({ query }: { query: string }) {
  const [category, setCategory] = useState('All');
  const rows = useMemo(() => REAL_ESTATE_LISTINGS.filter(x =>
    (category === 'All' || x.category === category) &&
    (x.name + ' ' + x.city + ' ' + x.location + ' ' + x.developer).toLowerCase().includes(query.toLowerCase())
  ), [category, query]);
  return <View>
    <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 1.4, color: '#78816D', marginTop: 12, marginBottom: 10 }}>PROPERTY & REAL-ASSET MARKET</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 14 }}>
      {filters.map(f => <Pressable key={f} onPress={() => setCategory(f)} style={{ paddingHorizontal: 11, paddingVertical: 8, borderRadius: 20, backgroundColor: category === f ? '#253B2A' : '#E1E6D8' }}>
        <Text style={{ fontSize: 10, fontWeight: '800', color: category === f ? '#F4F5ED' : '#5F6B58' }}>{f}</Text>
      </Pressable>)}
    </View>
    {rows.map(p => <View key={p.id} style={{ backgroundColor: '#F8F9F1', borderRadius: 15, padding: 15, marginBottom: 11, borderWidth: 1, borderColor: '#DDE2D3' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 9, fontWeight: '900', color: '#53704A', letterSpacing: 1 }}>{p.category.toUpperCase()}</Text>
        <Text style={{ fontSize: 9, fontWeight: '800', color: '#8A7651' }}>{p.status}</Text>
      </View>
      <Text style={{ fontSize: 15, lineHeight: 20, fontWeight: '900', color: '#18221A', marginTop: 7 }}>{p.name}</Text>
      <Text style={{ fontSize: 10, color: '#7A8475', marginTop: 4 }}>{p.location} · {p.city}</Text>
      <Text style={{ fontSize: 19, fontWeight: '900', color: '#18251B', marginTop: 13 }}>{p.priceLabel}</Text>
      <View style={{ flexDirection: 'row', gap: 20, marginTop: 12, paddingTop: 11, borderTopWidth: 1, borderTopColor: '#E2E6DC' }}>
        <View><Text style={{ fontSize: 8, color: '#879080', fontWeight: '800' }}>INDICATIVE YIELD</Text><Text style={{ fontSize: 13, color: '#16845B', fontWeight: '900', marginTop: 3 }}>{p.yieldPercent.toFixed(1)}%</Text></View>
        <View><Text style={{ fontSize: 8, color: '#879080', fontWeight: '800' }}>PROJECTED ROI*</Text><Text style={{ fontSize: 13, color: '#18221A', fontWeight: '900', marginTop: 3 }}>{p.expectedRoi.toFixed(1)}%</Text></View>
        <View style={{ flex: 1 }}><Text style={{ fontSize: 8, color: '#879080', fontWeight: '800' }}>MIN. INVESTMENT</Text><Text style={{ fontSize: 13, color: '#18221A', fontWeight: '900', marginTop: 3 }}>{p.minInvest}</Text></View>
      </View>
      <Text style={{ fontSize: 9, color: '#879080', marginTop: 10 }}>{p.developer} · {p.reraOrTicker}</Text>
    </View>)}
    {rows.length === 0 && <Text style={{ fontSize: 12, color: '#818A7B', paddingVertical: 18 }}>No matching properties.</Text>}
    <Text style={{ fontSize: 9, lineHeight: 15, color: '#879080', marginTop: 4 }}>*Projected figures and listing details are illustrative source data from the supplied ZIP, not verified offers or investment advice.</Text>
  </View>;
}
