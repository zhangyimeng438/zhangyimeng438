const fmt=(v,d=0)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const money=(v,d=0)=>(v<0?'−':'')+'¥'+fmt(Math.abs(v),d)
const pct=v=>fmt(v*100,1)+'%'
const tone=(v,s)=>'<b class="'+(v>=0?'good':'bad')+'">'+s+'</b>'
const table=(h,rows)=>'<div class="wrap"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const panel=(h,s)=>'<section><h2>'+h+'</h2>'+s+'</section>'
const cards=a=>'<div class="grid">'+a.map(([k,v,t])=>'<div class="box"><small>'+k+'</small><strong>'+v+'</strong>'+t+'</div>').join('')+'</div>'
const hero=(a,b)=>'<div class="hero"><div class="tag">DECISION NOTE</div><h2>'+a+'</h2><p>'+b+'</p></div>'
const tabs=[
 ['delivery','Delivery','When does automation pay off?',[
 ['Cases per day',240,241,120,160,200,280,320,360,400,480],['Service window · h',6,4,8,10],['Handoff / trip · ¥',20,0,10,15,25,30,40],['Annual hurdle · %',10,6,8,12,15]],delivery],
 ['warehouse','Warehouse','Which site can support the peak?',[
 ['Orders / month',52000,18000,26000,36000,45000,65000,80000,100000],['Return rate · %',20,5,10,15,25,35],['Peak multiplier',1.8,1.2,1.5,2,2.5],['Items per order',1.5,1,1.2,2,3]],storage],
 ['pipeline','Opportunities','Where should the sales team spend time?',[
 ['Region','All','East','North','South'],['Stale after · days',30,15,45,60],['Probability cut · %',50,0,25,75,100]],opportunities],
 ['audit','Inventory','How many locations should we check?',[
 ['Location records',5000,100,500,1000,10000],['Error threshold · %',1,.5,2,3,5],['Confidence · %',95,90,99],['Minutes / count',3,1,2,5]],inventory]
]
function delivery(q,h,fee,r){
 const {options,saving,npv,payback,maxFee}=route(q,h,fee,r/100)
 const [a,b]=options
 return hero(npv>0?'Test a limited route before committing capital.':'Keep the staffed baseline at these assumptions.',
 'The next staffed vehicle is needed at '+fmt(a.capacity+1)+' cases/day. The automated option adds a vehicle at '+fmt(b.capacity+1)+'. Validate actual loading, queue and handoff times during peak deliveries.')+
 cards([['36-month NPV',tone(npv,money(npv)),'Relative to staffed vans'],['Monthly savings',money(saving),'Before setup'],['Simple payback',isFinite(payback)?fmt(payback,1)+' mo':'None','Undiscounted'],['Handoff ceiling',maxFee<0?'Infeasible':money(maxFee,2),maxFee<0?'Negative NPV even at zero fee':'Per trip at zero NPV']])+
 panel('Capacity and cost comparison',table(['Mode','Trips/day','Fleet','Spare cases/day','Setup','Monthly','Per case'],options.map(v=>[v.name,v.trips,v.units,v.capacity-q,money(v.capital),money(v.monthly),money(v.perCase,2)])))+
 panel('Demand sensitivity · fleet changes',table(['Cases/day','Staffed fleet','Automated fleet','Savings/mo','36-month NPV'],[...new Set([q-1,q,q+1,a.capacity,a.capacity+1,b.capacity,b.capacity+1])].sort((x,y)=>x-y).map(n=>{
 const x=route(n,h,fee,r/100)
 return [n===q?n+' ← selected':n,...x.options.map(v=>v.units),money(x.saving),tone(x.npv,money(x.npv))]})))+
 panel('Operating assumptions',table(['Mode','Cases/trip','Minutes/trip','Fixed/unit/mo','Base/trip','Setup/unit'],fleet.map(v=>[v.name,v.load,v.cycle,money(v.fixed),money(v.trip),money(v.setup)]))+'<p>26 operating days per month. Trips round up, feasible cycles round down. Handoff applies only to automated trips. Setup is paid today. Monthly savings are discounted at the effective monthly rate for three years with zero residual value. Route approval, site access and service reliability require separate validation.</p>')
}
function storage(n,ret,peak,items){
 const s=warehouse(n,ret/100,peak,items)
 const win=s.filter(x=>x.headroom>=0).sort((a,b)=>a.cost-b.cost)[0]
 return hero(win?win.name+' meets peak demand at the lowest feasible cost.':'Neither site clears peak demand.',
 'Plan for '+fmt(s[0].need)+' outbound orders on the busiest day. '+(win?'Verify carrier pickup capacity and returns handling before signing.':'Price overflow space or stagger dispatch waves before quoting.'))+
 cards(s.flatMap(v=>[[v.name+' · cost/order',money(v.unit,2),money(v.cost)+' monthly'],[v.name+' · spare slots',tone(v.headroom,fmt(v.headroom)),fmt(v.cap)+' daily capacity']]))+
 panel('Monthly cost build',table(['Cost driver',...s.map(v=>v.name)],['Facility','First pick incl. minimum','Additional items','Returns inspection','Outbound transport','Packaging'].map((k,i)=>[k,...s.map(v=>money(v.lines[i]))]).concat([['Quote / order at 18% margin',...s.map(v=>v.headroom<0?'Capacity gap':money(Math.ceil(v.floor*100)/100,2))]])))+
 panel('Capacity stress test · daily surplus or shortfall',table(['Peak factor',...s.map(v=>v.name)],[1.2,1.5,1.8,2,2.5].map(p=>[p+'×',...warehouse(n,ret/100,p,items).map(v=>tone(v.headroom,fmt(v.headroom)))])))+
 panel('Comparable quote assumptions',table(['Site','Min orders','First pick','Extra item','Return','Trip'],s.map(v=>[v.name,fmt(v.min),money(v.pick,2),money(v.extra,2),money(v.reverse,2),money(v.trip)]))+'<p>26 days. Transport assumes 950 orders per trip at average daily volume. Peak stress tests outbound handling only. Packaging costs ¥0.52 per order. Both bids exclude taxes, storage overflow and peak carrier surcharges. Quote = unit cost ÷ 0.82, rounded up to cents.</p>')
}
function opportunities(region,age,cut){
 const a=pipeline(region,age,cut/100),sum=(arr,k)=>total(arr.map(r=>r[k]))
 const stale=a.filter(r=>r.age>age),best=a[0]
 return hero('Validate '+best.id+' first.','This '+best.sector.toLowerCase()+' opportunity ranks first on expected first-year contribution. Check service scope, available capacity and contract timing before reserving resources.')+
 cards([['Open value',money(sum(a,'revenue')),a.length+' opportunities'],['Weighted sales',money(sum(a,'weighted')),'Annualized'],['Expected contribution',money(sum(a,'expected')),'After launch cost'],['Stale exposure',pct(sum(stale,'revenue')/sum(a,'revenue')),stale.length+' overdue records']])+
 panel('Segment economics',table(['Segment','Count','Open','Weighted','Expected contribution','Stale'],sectors.map(k=>{
 let v=a.filter(r=>r.sector===k)
 return [k,v.length,money(sum(v,'revenue')),money(sum(v,'weighted')),money(sum(v,'expected')),v.filter(r=>r.age>age).length]})))+
 panel('Scoring assumptions','<p>Discovery 10%, qualified 30%, design 50%, negotiation 75%. A stale record receives the selected relative probability cut. Expected contribution = adjusted probability × (annual revenue × contribution margin − one-time launch cost). Costs occur on wins only. Probabilities are illustrative. Calibrate them on closed cohorts before forecasting.</p>')+
 panel('Account review queue',table(['ID','Segment','Stage','Idle days','Win %','Annual value','Margin','Launch','Expected CM'],a.map(r=>[r.id,r.sector,stages[r.stage],r.age>age?tone(-1,r.age+' !'):r.age,pct(r.p),money(r.revenue),pct(r.margin),money(r.setup),tone(r.expected,money(r.expected))])))
}
function inventory(n,p,c,m){
 const a=audit(n,p/100,c/100,m)
 return hero(a.sample===n?'Use a full count for this small population.':'Randomly select '+fmt(a.sample)+' location records.',
 'Freeze the inventory snapshot, count blind and reconcile differences against movements. Investigate any mismatch before accepting the batch.')+
 cards([['Records',fmt(a.sample),pct(a.coverage)+' coverage'],['Labor hours',fmt(a.hours,1),'Excludes recounts'],['Hours avoided',fmt((n-a.sample)*m/60,1),'Versus full count'],['Zero-error upper bound',fmt(a.upper*100,2)+'%',c+'% one-sided confidence']])+
 panel('How confidence changes workload',table(['Error threshold','90%','95%','99%'],[.5,1,2,3,5].map(x=>[x+'%',...[.9,.95,.99].map(y=>fmt(audit(n,x/100,y,m).sample))])))+
 panel('Sampling protocol','<p>For independent errors, the chance of missing every mismatch is (1 − p)ⁿ. Choose the smallest n with that probability at most 1 − confidence, capped at the full population. A full count removes sampling uncertainty for this snapshot if counts are correct.</p><p>Use a separate targeted check for high-value or unstable locations. Keep that targeted sample out of the random error estimate. Clustered errors, inconsistent scans and late postings can invalidate the model. Any discrepancy triggers a blind recount and a review of the affected zone.</p>')
}
function renderLab(){
 const t=tabs.find(t=>t[0]===location.hash.slice(1))||tabs[0]
 document.querySelector('nav').innerHTML=tabs.map(v=>'<a class="'+(v===t?'on':'')+'" href="#'+v[0]+'">'+v[1]+'</a>').join('')
 document.querySelector('main').innerHTML='<h1>'+t[2]+'</h1><div class="tools">'+t[3].map(([k,...a])=>'<label>'+k+'<select>'+a.map(x=>'<option>'+x+'</option>').join('')+'</select></label>').join('')+'</div><div id="view"></div>'
 const selectors=[...document.querySelectorAll('select')]
 const run=()=>document.querySelector('#view').innerHTML=t[4](...selectors.map(s=>Number(s.value)||s.value==='0'?Number(s.value):s.value))
 selectors.forEach(s=>s.onchange=run)
 run()
}
window.onhashchange=renderLab
renderLab()
