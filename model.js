const evidence=[["R1","Store review · Size · 4/5","I like the oat latte but wish it came in a smaller cup."],["R2","Pickup review · Wait · 2/5","I waited twelve minutes after the app said ready."],["R3","Store review · Price · 2/5","The extra charge for oat milk adds up."],["R4","Pickup review · Wait · 1/5","My train arrived before my order did."],["R5","Store review · Taste · 5/5","The oat milk and espresso balance beautifully."],["R6","Pickup review · Size · 5/5","The large latte lasts my whole commute."],["R7","Pickup review · Price · 3/5","I order the latte when there is a coupon."],["R8","Store review · Size · 3/5","A smaller afternoon coffee would suit me."],["R9","Pickup review · Wait · 2/5","The pickup shelf was empty at the promised time."],["R10","Store review · Taste · 2/5","Too sweet for me even with less syrup."],["R11","Store review · Wait · 4/5","The line moved quickly today."],["R12","Pickup review · Taste · 5/5","My americano still tasted fresh at the office."],["P1","Mallow menu · Listed","Oat latte 300 ml moved from ¥24 to ¥22."],["P2","Clover menu · Coupon","Oat latte 360 ml moved from ¥26 to ¥23."],["P3","Peach menu · Listed","Oat latte 240 ml moved from ¥19 to ¥19."],["P4","Mallow menu · Listed","Americano 300 ml moved from ¥16 to ¥15."],["P5","Clover menu · Listed","Americano 360 ml moved from ¥18 to ¥18."],["P6","Peach menu · Coupon","Americano 240 ml moved from ¥13 to ¥11."]]
// All monetary inputs in CNY. Week 1 starts Monday 2024-01-01.
const cities=['Shanghai','Hangzhou','Suzhou'],channels=['Store','Pickup','Delivery'],
products=['Americano','Oat latte','Flat white','Matcha','Mocha'],list=[16,25,22,26,24],
stores=Array.from({length:12},(_,i)=>cities[i>>2]+' '+(i%4+1))
let seed=9841
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const sum=(a,f=x=>x)=>a.reduce((s,r)=>s+f(r),0), mean=(a,f)=>sum(a,f)/a.length
const date=w=>new Date(Date.UTC(2024,0,1+7*w)).toISOString().slice(0,10)
const facts=[]
for(let w=0;w<104;w++)stores.forEach((store,i)=>channels.forEach((channel,j)=>products.forEach((sku,k)=>{
 const shock=w>=96&&j===2, peak=w>=100&&j===2&&i<4
 const price=list[k]+(w>=76&&k===1?1:0)
 const disc=+(price*([.025,.06,.11][j]+(shock?.10:0)+(peak?.045:0)+rand()*.02)).toFixed(2)
 const cost=+(([4.3,9,7.5,10,8][k])*(w>=91&&k===1?1.16:1)+(j===2?1.3:.55)+rand()*.25).toFixed(2)
 const fee=+((price-disc)*[.006,.01,.19][j]).toFixed(2)
 const q=Math.round([155,132,111,70,52][k]*[1,.68,.48][j]*(1+.0016*w)*(1+.095*Math.sin((w-10)*Math.PI/26))*(1+(i%4)*.09-(i>>2)*.12)*(.91+.18*rand())*(shock?1.28:1)*(peak?1.19:1)*(w>=96&&k===1?.88:1))
 facts.push({w,city:cities[i>>2],store,channel,sku,q,price,disc,cost,fee})
})))
const keys=['price','disc','cost','fee'],sign=[1,-1,-1,-1]
function agg(rows){
 const q=sum(rows,r=>r.q),m=keys.map(k=>sum(rows,r=>r.q*r[k])),rev=m[0]-m[1],cm=rev-m[2]-m[3]
 return {q,rev,cm,rate:cm/rev,asp:rev/q,unit:cm/q,m}
}
function group(rows,key){
 const out=new Map()
 for(const r of rows){let k=key(r);if(!out.has(k))out.set(k,[]);out.get(k).push(r)}
 return out
}
// Sequential bridge. Value current cell volumes at prior cell economics before updating rates.
function bridge(before,after){
 const b=agg(before),a=agg(after),id=r=>[r.store,r.channel,r.sku].join('|')
 const old=group(before,id),now=group(after,id),rates=[0,0,0,0]
 let mix=0
 for(const [k,v] of now){
  const x=agg(old.get(k)),y=agg(v)
  mix+=(y.q-x.q*a.q/b.q)*x.unit
  rates.forEach((_,i)=>rates[i]+=sign[i]*(y.m[i]-x.m[i]*y.q/x.q))
 }
 return [(a.q-b.q)*b.unit,mix,...rates]
}
const brands=['Mallow','Clover','Peach','Bloom','Fern','Bean']
const menus=[]
for(let w=78;w<104;w++)brands.forEach((brand,i)=>products.forEach((sku,k)=>{
 let ml=[300,360,240,330,310,280][i],base=Math.round(list[k]*ml/320+[1,-1,2,0,-1,1][i])
 let ticket=base-(i===2&&w>=100?2:0)+(i===0&&w>=94?1:0)
 let coupon=((w+i+k)%5===0?3:0)+(i===1&&w>=101?2:0)
 menus.push({w,brand,sku,ml,ticket,coupon})
}))
// Separate fully observed randomized synthetic trial. One record per customer.
const trial=[]
for(let i=0;i<4800;i++){
 const site=stores[i%12],test=rand()<.5,delay=rand()<(test?.13:.28)
 const repeat=rand()<( .36+(test?.028:0)-(delay?.12:0) )
 const value=+(repeat?(8+rand()*16):0).toFixed(2)-(test?.45:0)
 trial.push({id:i+1,site,test,delay,repeat,value})
}
function estimate(rows,field){
 const arms=[true,false].map(test=>{
 const a=rows.filter(r=>r.test===test),avg=mean(a,r=>+r[field])
 return {n:a.length,avg,v:sum(a,r=>(r[field]-avg)**2)/(a.length-1)/a.length}
 })
 const d=arms[0].avg-arms[1].avg,h=1.96*Math.sqrt(sum(arms,r=>r.v))
 return {arms,d,lo:d-h,hi:d+h}
}
