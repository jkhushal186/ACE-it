import React, { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, Text, View } from 'react-native';
import { REAL_ESTATE_LISTINGS } from '../data/realEstate';

const filters = ['All', 'REITs', 'Commercial', 'Residential', 'Plots', 'Fractional'];
export default function RealEstateDesk({ query }: { query: string }) {
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('yield');
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [selected, setSelected] = useState<(typeof REAL_ESTATE_LISTINGS)[number] | null>(null);
  const [interested, setInterested] = useState<string[]>([]);
  const rows = useMemo(() => {
    const list = REAL_ESTATE_LISTINGS.filter(x =>
      (!savedOnly || saved.includes(x.id)) &&
      (category === 'All' || x.category === category) &&
      (x.name + ' ' + x.city + ' ' + x.location + ' ' + x.developer).toLowerCase().includes(query.toLowerCase())
    );
    return list.sort((a,b)=>sort==='roi'?b.expectedRoi-a.expectedRoi:sort==='priceLow'?a.minInvest.localeCompare(b.minInvest):b.yieldPercent-a.yieldPercent);
  }, [category, query, savedOnly, saved, sort]);
  const toggleSave = (id:string) => setSaved(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  return <View>
    <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 1.4, color: '#78816D', marginTop: 12, marginBottom: 10 }}>PROPERTY & REAL-ASSET MARKET</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
      {filters.map(f => <Pressable key={f} onPress={() => setCategory(f)} style={{ paddingHorizontal: 11, paddingVertical: 8, borderRadius: 20, backgroundColor: category === f ? '#253B2A' : '#E1E6D8' }}><Text style={{ fontSize: 10, fontWeight: '800', color: category === f ? '#F4F5ED' : '#5F6B58' }}>{f}</Text></Pressable>)}
    </View>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
      <Text style={{fontSize:10,color:'#7A8475',fontWeight:'700'}}>{rows.length} properties</Text>
      <View style={{flexDirection:'row',gap:6}}>
        <Pressable onPress={()=>setSavedOnly(!savedOnly)} style={{paddingHorizontal:10,paddingVertical:7,borderRadius:8,backgroundColor:savedOnly?'#DCE8D3':'#F8F9F1',borderWidth:1,borderColor:'#DDE2D3'}}><Text style={{fontSize:9,fontWeight:'800',color:'#526646'}}>{savedOnly?'★ Saved':'☆ Saved'}</Text></Pressable>
        <Pressable onPress={()=>setSort(old=>old==='yield'?'roi':old==='roi'?'priceLow':'yield')} style={{paddingHorizontal:10,paddingVertical:7,borderRadius:8,backgroundColor:'#F8F9F1',borderWidth:1,borderColor:'#DDE2D3'}}><Text style={{fontSize:9,fontWeight:'800',color:'#526646'}}>Sort: {sort==='yield'?'Yield':sort==='roi'?'ROI':'Investment'}</Text></Pressable>
      </View>
    </View>
    {rows.map(p => <Pressable key={p.id} onPress={()=>setSelected(p)} style={{ backgroundColor: '#F8F9F1', borderRadius: 15, padding: 15, marginBottom: 11, borderWidth: 1, borderColor: '#DDE2D3' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 9, fontWeight: '900', color: '#53704A', letterSpacing: 1 }}>{p.category.toUpperCase()}</Text>
        <View style={{flexDirection:'row',alignItems:'center',gap:9}}><Text style={{ fontSize: 9, fontWeight: '800', color: '#8A7651' }}>{p.status}</Text><Pressable onPress={()=>toggleSave(p.id)} hitSlop={8}><Text style={{fontSize:19,color:saved.includes(p.id)?'#D49B34':'#92998D'}}>{saved.includes(p.id)?'★':'☆'}</Text></Pressable></View>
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
    </Pressable>)}
    {rows.length === 0 && <Text style={{ fontSize: 12, color: '#818A7B', paddingVertical: 18 }}>No matching properties. Try another category or clear Saved filter.</Text>}
    <Text style={{ fontSize: 9, lineHeight: 15, color: '#879080', marginTop: 4 }}>*Projected figures and listing details are illustrative reference data from the supplied ZIP, not verified offers or investment advice.</Text>
    <Modal visible={!!selected} transparent animationType="slide" onRequestClose={()=>setSelected(null)}>
      <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(0,0,0,.42)'}}><Pressable onPress={()=>setSelected(null)} style={{position:'absolute',top:0,bottom:0,left:0,right:0}}/>
        {selected&&<View style={{backgroundColor:'#F8F9F1',borderTopLeftRadius:22,borderTopRightRadius:22,padding:21}}>
          <View style={{width:40,height:4,borderRadius:4,backgroundColor:'#D4D8CC',alignSelf:'center',marginBottom:18}}/>
          <Text style={{fontSize:9,fontWeight:'900',letterSpacing:1.3,color:'#53704A'}}>{selected.category.toUpperCase()} · {selected.status.toUpperCase()}</Text>
          <Text style={{fontSize:20,lineHeight:25,fontWeight:'900',color:'#18221A',marginTop:8}}>{selected.name}</Text>
          <Text style={{fontSize:11,color:'#7A8475',marginTop:5}}>{selected.location} · {selected.city}</Text>
          <Text style={{fontSize:23,fontWeight:'900',color:'#18251B',marginTop:17}}>{selected.priceLabel}</Text>
          <Text style={{fontSize:10,color:'#7A8475',marginTop:3}}>Minimum investment: {selected.minInvest}</Text>
          {['Developer: '+selected.developer,'Registration / ticker: '+selected.reraOrTicker].map(t=><Text key={t} style={{fontSize:10,color:'#687363',marginTop:9}}>{t}</Text>)}
          <View style={{flexDirection:'row',gap:12,marginTop:15}}><View style={{flex:1,backgroundColor:'#EAF1E5',padding:12,borderRadius:10}}><Text style={{fontSize:8,color:'#7A8475'}}>INDICATIVE YIELD</Text><Text style={{fontSize:16,fontWeight:'900',color:'#16845B',marginTop:4}}>{selected.yieldPercent}%</Text></View><View style={{flex:1,backgroundColor:'#EAF1E5',padding:12,borderRadius:10}}><Text style={{fontSize:8,color:'#7A8475'}}>PROJECTED ROI*</Text><Text style={{fontSize:16,fontWeight:'900',color:'#243426',marginTop:4}}>{selected.expectedRoi}%</Text></View></View>
          <Pressable onPress={()=>{if(!interested.includes(selected.id))setInterested(old=>[...old,selected.id]);Alert.alert('Interest noted','This is a local demo only; no enquiry has been sent.')}} style={{height:47,backgroundColor:'#263B2A',borderRadius:11,alignItems:'center',justifyContent:'center',marginTop:17}}><Text style={{fontSize:11,fontWeight:'900',color:'white'}}>{interested.includes(selected.id)?'INTEREST SAVED':'I’M INTERESTED'}</Text></Pressable>
          <Pressable onPress={()=>setSelected(null)} style={{padding:13,alignItems:'center'}}><Text style={{fontSize:10,color:'#7A8475'}}>Close</Text></Pressable>
        </View>}
      </View>
    </Modal>
  </View>;
}
