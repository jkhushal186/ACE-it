import React, { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

type Instrument = { id:string; symbol:string; name:string; price:number; change:number; currency:string; asset:string; exchange:string };
type Props = { item:Instrument|null; onClose:()=>void; onExecute:(side:'BUY'|'SELL', qty:number, price:number, orderType:string, product:string, sl?:number, target?:number)=>void; watched:boolean; onToggleWatch:()=>void; heldQty:number };
const timeframes = ['1m','5m','15m','1D','1W','1M','3M','All'];
const money = (n:number,c:string) => c+n.toLocaleString('en-IN',{maximumFractionDigits:2});
export default function NativeTradeSheet({item,onClose,onExecute,watched,onToggleWatch,heldQty}:Props) {
  const [tf,setTf] = useState('1D');
  const [qty,setQty] = useState('1');
  const [orderType,setOrderType] = useState('MARKET');
  const [product,setProduct] = useState('CNC');
  const [limit,setLimit] = useState('');
  const [sl,setSl] = useState('');
  const [target,setTarget] = useState('');
  const [tab,setTab] = useState('Overview');
  const bars = useMemo(()=>Array.from({length:34},(_,i)=>{
    const wave=Math.sin((i+item?.price!)*.17)*.35+Math.cos(i*.51)*.2;
    return Math.max(9,Math.min(85,45+wave*40+i*.35));
  }),[item?.id]);
  if(!item) return null;
  const price=orderType==='MARKET'?item.price:(Number(limit)||item.price);
  const quantity=Number(qty);
  const valid=Number.isFinite(quantity)&&quantity>0;
  const submit=(side:'BUY'|'SELL')=>{
    if(!valid){Alert.alert('Invalid quantity','Enter a quantity greater than zero.');return;}
    if(side==='SELL'&&quantity>heldQty){Alert.alert('Insufficient holdings','You only have '+heldQty+' simulated units available.');return;}
    onExecute(side,quantity,price,orderType,product,sl?Number(sl):undefined,target?Number(target):undefined);
  };
  return <Modal visible={!!item} transparent animationType="slide" onRequestClose={onClose}>
    <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(0,0,0,.42)'}}>
      <Pressable onPress={onClose} style={{position:'absolute',top:0,bottom:0,left:0,right:0}}/>
      <View style={{maxHeight:'94%',backgroundColor:'#F8F9F1',borderTopLeftRadius:24,borderTopRightRadius:24,paddingTop:12}}>
        <View style={{width:42,height:4,borderRadius:4,backgroundColor:'#D4D8CC',alignSelf:'center',marginBottom:14}}/>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingHorizontal:20,paddingBottom:26}}>
          <View style={{flexDirection:'row',alignItems:'center'}}>
            <View style={{flex:1}}><Text style={{fontSize:19,fontWeight:'900',color:'#18221A'}}>{item.symbol}</Text><Text style={{fontSize:11,color:'#7A8475',marginTop:3}}>{item.name} · {item.exchange}</Text></View>
            <Pressable onPress={onToggleWatch} style={{padding:9}}><Text style={{fontSize:24,color:watched?'#D49B34':'#92998D'}}>{watched?'★':'☆'}</Text></Pressable>
            <Pressable onPress={onClose} style={{padding:8}}><Text style={{fontSize:22,color:'#6F786B'}}>×</Text></Pressable>
          </View>
          <Text style={{fontSize:30,fontWeight:'900',color:'#18251B',marginTop:18}}>{money(item.price,item.currency)}</Text>
          <Text style={{fontSize:11,fontWeight:'800',color:item.change>=0?'#16845B':'#C84B4B',marginTop:3}}>{item.change>0?'+':''}{item.change.toFixed(2)}% · ZIP reference value, not live</Text>
          <View style={{flexDirection:'row',gap:6,marginTop:18,marginBottom:10}}>{['Overview','Depth','About'].map(t=><Pressable key={t} onPress={()=>setTab(t)} style={{paddingHorizontal:13,paddingVertical:8,borderRadius:18,backgroundColor:tab===t?'#263B2A':'#E5E9DF'}}><Text style={{fontSize:10,fontWeight:'800',color:tab===t?'white':'#697363'}}>{t}</Text></Pressable>)}</View>
          {tab==='Overview'?<>
            <View style={{flexDirection:'row',gap:5,marginBottom:12}}>{timeframes.map(t=><Pressable key={t} onPress={()=>setTf(t)} style={{flex:1,alignItems:'center',paddingVertical:7,borderRadius:7,backgroundColor:tf===t?'#DDE8D1':'transparent'}}><Text style={{fontSize:9,fontWeight:'800',color:tf===t?'#31502F':'#7D8777'}}>{t}</Text></Pressable>)}</View>
            <View style={{height:112,backgroundColor:'#EFF2E9',borderRadius:12,padding:10,flexDirection:'row',alignItems:'flex-end',gap:3}}>
              {bars.map((h,i)=><View key={i} style={{flex:1,height:h,backgroundColor:i%5===0?'#A8B99A':'#6F9874',borderTopLeftRadius:2,borderTopRightRadius:2,opacity:.9}}/>)}
            </View>
            <Text style={{fontSize:9,color:'#92998D',marginTop:5}}>Illustrative price profile · {tf}</Text>
            <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:14}}>
              {['Open','High','Low','Prev. close'].map((k,i)=><View key={k} style={{width:'48%',backgroundColor:'#EFF2E9',borderRadius:9,padding:10}}><Text style={{fontSize:9,color:'#899183'}}>{k}</Text><Text style={{fontSize:12,fontWeight:'800',color:'#263327',marginTop:4}}>{i===0?money(item.price*.994,item.currency):i===1?money(item.price*1.012,item.currency):i===2?money(item.price*.986,item.currency):money(item.price/(1+item.change/100),item.currency)}</Text></View>)}
            </View>
          </>:tab==='Depth'?<View style={{backgroundColor:'#EFF2E9',borderRadius:12,padding:14}}><Text style={{fontSize:12,fontWeight:'800',color:'#29392B'}}>Market depth unavailable</Text><Text style={{fontSize:10,color:'#7A8475',marginTop:5}}>The supplied ZIP does not provide a live exchange order book for this instrument. Connect a broker or market-data feed to show verified bids and asks.</Text></View>:<View style={{backgroundColor:'#EFF2E9',borderRadius:12,padding:14}}><Text style={{fontSize:12,fontWeight:'800',color:'#29392B'}}>Instrument information</Text><Text style={{fontSize:10,color:'#7A8475',marginTop:5}}>{item.name} · {item.exchange} · {item.asset}</Text><Text style={{fontSize:10,color:'#7A8475',marginTop:5}}>Market values shown are the reference data bundled in the supplied ZIP. This native preview is not connected to a live broker.</Text></View>}
          <View style={{height:1,backgroundColor:'#E1E5DA',marginVertical:17}}/>
          <Text style={{fontSize:10,fontWeight:'900',letterSpacing:1.2,color:'#75806F'}}>PLACE PAPER ORDER</Text>
          <View style={{flexDirection:'row',gap:8,marginTop:10}}>{['MARKET','LIMIT','SL'].map(t=><Pressable key={t} onPress={()=>setOrderType(t)} style={{flex:1,padding:10,alignItems:'center',borderRadius:9,backgroundColor:orderType===t?'#263B2A':'#E5E9DF'}}><Text style={{fontSize:10,fontWeight:'900',color:orderType===t?'white':'#687363'}}>{t}</Text></Pressable>)}</View>
          <View style={{flexDirection:'row',gap:8,marginTop:10}}>{['CNC','MIS'].map(t=><Pressable key={t} onPress={()=>setProduct(t)} style={{flex:1,padding:9,alignItems:'center',borderRadius:8,borderWidth:1,borderColor:product===t?'#718B5E':'#DDE2D5',backgroundColor:product===t?'#E5EEDC':'transparent'}}><Text style={{fontSize:10,fontWeight:'900',color:'#4D6147'}}>{t==='CNC'?'DELIVERY (CNC)':'INTRADAY (MIS)'}</Text></Pressable>)}</View>
          <View style={{flexDirection:'row',gap:9,marginTop:12}}>
            <View style={{flex:1}}><Text style={{fontSize:9,color:'#7A8475',fontWeight:'800'}}>QUANTITY</Text><TextInput keyboardType="numeric" value={qty} onChangeText={setQty} style={{height:42,borderWidth:1,borderColor:'#DDE2D5',borderRadius:9,paddingHorizontal:10,marginTop:5,color:'#18221A'}}/></View>
            {orderType!=='MARKET'&&<View style={{flex:1}}><Text style={{fontSize:9,color:'#7A8475',fontWeight:'800'}}>LIMIT / TRIGGER PRICE</Text><TextInput keyboardType="decimal-pad" value={limit} onChangeText={setLimit} placeholder={String(item.price)} style={{height:42,borderWidth:1,borderColor:'#DDE2D5',borderRadius:9,paddingHorizontal:10,marginTop:5,color:'#18221A'}}/></View>}
          </View>
          <View style={{flexDirection:'row',gap:9,marginTop:10}}>
            <View style={{flex:1}}><Text style={{fontSize:9,color:'#7A8475',fontWeight:'800'}}>STOP LOSS (OPTIONAL)</Text><TextInput keyboardType="decimal-pad" value={sl} onChangeText={setSl} placeholder="—" style={{height:40,borderWidth:1,borderColor:'#DDE2D5',borderRadius:9,paddingHorizontal:10,marginTop:5,color:'#18221A'}}/></View>
            <View style={{flex:1}}><Text style={{fontSize:9,color:'#7A8475',fontWeight:'800'}}>TARGET (OPTIONAL)</Text><TextInput keyboardType="decimal-pad" value={target} onChangeText={setTarget} placeholder="—" style={{height:40,borderWidth:1,borderColor:'#DDE2D5',borderRadius:9,paddingHorizontal:10,marginTop:5,color:'#18221A'}}/></View>
          </View>
          <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:13,padding:12,backgroundColor:'#EEF1E8',borderRadius:9}}><Text style={{fontSize:10,color:'#778171'}}>Estimated order value</Text><Text style={{fontSize:13,fontWeight:'900',color:'#243426'}}>{money(valid?price*quantity:0,item.currency)}</Text></View>
          <Text style={{fontSize:9,lineHeight:14,color:'#8A9385',marginTop:9}}>Simulation only. No exchange order, funds movement or real investment is made.</Text>
          <View style={{flexDirection:'row',gap:10,marginTop:13}}>
            <Pressable onPress={()=>submit('BUY')} style={{flex:1,height:47,borderRadius:10,backgroundColor:'#16845B',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:12,fontWeight:'900',color:'white'}}>BUY</Text></Pressable>
            <Pressable onPress={()=>submit('SELL')} style={{flex:1,height:47,borderRadius:10,backgroundColor:'#C84B4B',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:12,fontWeight:'900',color:'white'}}>SELL</Text></Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}
