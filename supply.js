// Independent illustrative inputs. All costs exclude taxes.
const total = a => a.reduce((x,y)=>x+y,0)
const fleet = [
  {name:'Staffed van', load:80, cycle:100, fixed:18200, trip:87, setup:0},
  {name:'Autonomous + handoff', load:32, cycle:65, fixed:6100, trip:42, setup:24000}
]
function route(cases, hours, handoff, hurdle) {
  const options=fleet.map((v,i)=>{
    const trips=Math.ceil(cases/v.load)
    const slots=Math.floor(hours*60/v.cycle)
    const units=Math.ceil(trips/slots)
    const monthly=units*v.fixed+26*trips*(v.trip+i*handoff)
    return {...v,trips,slots,units,monthly,capacity:slots*units*v.load,
      perCase:monthly/(cases*26),capital:units*v.setup}
  })
  const [base,alt]=options, saving=base.monthly-alt.monthly
  const pv=total(Array.from({length:36},(_,i)=>(1+hurdle)**(-(i+1)/12)))
  return {options,saving,npv:saving*pv-alt.capital,
    payback:saving>0?alt.capital/saving:Infinity,
    maxFee:handoff+(saving-alt.capital/pv)/(26*alt.trips)}
}
const sites=[
  {name:'Shared hub',rent:32000,min:30000,pick:1.85,extra:.64,reverse:2.85,trip:380,cap:3200},
  {name:'Dedicated site',rent:71000,min:0,pick:1.04,extra:.41,reverse:2.1,trip:320,cap:5300}
]
function warehouse(orders, returns, peak, items) {
  const daily=orders/26, need=Math.ceil(daily*peak)
  return sites.map(s=>{
    const lines=[s.rent,Math.max(orders,s.min)*s.pick,orders*(items-1)*s.extra,
      orders*returns*s.reverse,26*Math.ceil(daily/950)*s.trip,orders*.52]
    const cost=total(lines)
    return {...s,lines,cost,unit:cost/orders,need,headroom:s.cap-need,
      floor:cost/orders/.82}
  })
}
const sectors=['Apparel','Outdoor','Beauty','Home']
const stages=['Discovery','Qualified','Design','Negotiation']
const accounts=Array.from({length:48},(_,i)=>({
  id:'A'+String(i+1).padStart(2,'0'),sector:sectors[i%4],
  stage:Math.floor(i/4)%4,region:['East','North','South'][(i*7+Math.floor(i/4))%3],
  revenue:120000+((i*19)%37)*23000,margin:(9+(i*13)%18)/100,
  age:(i*29+3)%61,setup:12000+(i*31%15)*3200
}))
function pipeline(region,stale,haircut) {
  const rows=accounts.filter(r=>region==='All'||r.region===region).map(r=>{
    const p=[.1,.3,.5,.75][r.stage]*(r.age>stale?1-haircut:1)
    return {...r,p,weighted:p*r.revenue,expected:p*(r.revenue*r.margin-r.setup)}
  })
  return rows.sort((a,b)=>b.expected-a.expected)
}
// Bernoulli planning approximation. Assumes independent, equally likely record errors.
function audit(n,risk,confidence,minutes) {
  const target=Math.ceil(Math.log(1-confidence)/Math.log(1-risk))
  const sample=Math.min(n,target)
  return {target,sample,hours:sample*minutes/60,coverage:sample/n,
    upper:sample===n?0:1-(1-confidence)**(1/sample)}
}
