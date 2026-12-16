const $=s=>document.querySelector(s),val=id=>$('#'+id).value
const f=(v,d=0)=>v.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d}),sg=v=>v>0?'+':'',cash=v=>(v<0?'−':'')+'¥'+f(Math.abs(v)),pct=v=>f(v*100,1)+'%',pp=v=>sg(v)+f(100*v,1)+' pp'
const color=v=>v>=0?'good':'bad',delta=(v,t)=>'<b class="'+color(v)+'">'+t+'</b>',growth=(a,b)=>delta(a-b,sg(a-b)+pct(a/b-1))
const table=(head,rows)=>'<div class="wrap"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const cards=a=>'<div class="grid">'+a.map(([k,v,d])=>'<div class="box"><small>'+k+'</small><strong>'+v+'</strong>'+d+'</div>').join('')+'</div>'
const select=(k,t,a)=>'<label>'+t+'<select id="'+k+'">'+a.map(x=>'<option>'+x+'</option>').join('')+'</select></label>'
const panel=(t,body)=>'<section><h2>'+t+'</h2>'+body+'</section>'
const note=t=>'<aside>'+t+'</aside>',pair=(a,b)=>'<div class="duo">'+a+b+'</div>'
const details=(t,b)=>'<details><summary>'+t+'</summary>'+b+'</details>'
const palette=['#ad3866','#23837e','#8861ad','#c17a32','#467cb4','#6b5867','#29273f']
function lines(labels,series,fmt=cash){
 const vals=series.flatMap(s=>s[1]),min=Math.min(...vals),max=Math.max(...vals),span=max-min||1
 const x=i=>84+474*i/(labels.length-1),y=v=>190-155*(v-min)/span
 let svg='<svg viewBox="0 0 596 228" role="img" aria-label="Weekly trends">'
 for(let i=0;i<5;i++){const v=min+span*i/4;svg+='<path d="M80 '+y(v)+'H565" stroke="#eee4ea"/><text x="72" text-anchor="end" y="'+(y(v)+4)+'" fill="#776575" font-size="12">'+fmt(v)+'</text>'}
 labels.forEach((l,i)=>{if(i%Math.ceil(labels.length/5)===0||i===labels.length-1&&i%Math.ceil(labels.length/5)>1)svg+='<text x="'+x(i)+'" y="215" fill="#776575" font-size="12" text-anchor="middle">'+l+'</text>'})
 series.forEach(([name,a],j)=>{
 svg+='<polyline fill="none" stroke="'+palette[j]+'" stroke-width="2.7" points="'+a.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>'
 a.forEach((v,i)=>svg+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3.5" fill="'+palette[j]+'" stroke="white"><title>'+name+' · '+labels[i]+' · '+fmt(v)+'</title></circle>')})
 return series.map(([s],j)=>'<span class="dot" style="background:'+palette[j]+'"></span>'+s).join('　')+'<div class="plot">'+svg+'</svg></div>'
}
let download=[]
function exportCSV(){
 const cols=Object.keys(download[0]),blob=new Blob([[cols,...download.map(r=>cols.map(k=>r[k]))].map(a=>a.join(',')).join('\n')],{type:'text/csv'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='coffee-'+(location.hash.slice(1)||'sales')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const drivers=['Cup volume','Sales mix','List price','Discounts','Variable cost','Channel fees']
function bars(names,values){
 const m=Math.max(...values.map(Math.abs))||1
 return table(['Driver','Impact on contribution','CNY'],names.map((k,i)=>{
 let v=values[i],w=50*Math.abs(v)/m
 return [k,'<div class="rail"><span style="left:'+(v<0?50-w:50)+'%;width:'+w+'%;background:'+(v<0?'#d5527e':'#21847c')+'"></span></div>',delta(v,cash(v))]}))
}
function sales(){
 let end=104-$('#end').selectedIndex*4,n=+val('period'),base=end-(val('comp')==='Prior period'?n:52)
 const rows=facts.filter(r=>['city','channel','sku','store'].every(k=>val(k)==='All'||val(k)===r[k]))
 const period=e=>rows.filter(r=>r.w<e&&r.w>=e-n),current=period(end),prior=period(base)
 download=[...prior,...current].map(r=>({week:date(r.w),...r}))
 let a=agg(current),b=agg(prior),d=bridge(prior,current),neg=d.indexOf(Math.min(...d)),gap=a.cm-b.cm
 const by=val('split'),prev=group(prior,r=>r[by]),segments=[...group(current,r=>r[by])].map(([k,v])=>{
 let x=agg(v),y=agg(prev.get(k));return {k,x,y,diff:x.cm-y.cm}}).sort((a,b)=>a.diff-b.diff)
 const trend=Array.from({length:26},(_,i)=>end-26+i),weekly=group(rows,r=>r.w),metric=val('metric')
 const series=e=>trend.map(w=>agg(weekly.get(w-e))[metric])
 const dates=e=>date(e-n)+' – '+new Date(Date.parse(date(e))-86400000).toISOString().slice(0,10)
 $('#result').innerHTML='<p class="muted">'+dates(end)+' vs '+dates(base)+' · '+f(current.length)+' current rows</p>'+
 cards([['Net sales',cash(a.rev),growth(a.rev,b.rev)],['Contribution',cash(a.cm),growth(a.cm,b.cm)],['Contribution margin',pct(a.rate),delta(a.rate-b.rate,pp(a.rate-b.rate))],['Cups sold',f(a.q),growth(a.q,b.q)],['Net price / cup','¥'+f(a.asp,2),growth(a.asp,b.asp)],['Discount / list',pct(a.m[1]/a.m[0]),pp(a.m[1]/a.m[0]-b.m[1]/b.m[0])]])+
 note('<b>Decision brief　·　'+cash(gap)+' contribution change.</b> '+(d[neg]<-.005?drivers[neg]+' created the largest drag ('+cash(d[neg])+'). ':'No material negative bridge component. ')+(segments[0].diff<0?'Review '+segments[0].k+' first ('+cash(segments[0].diff)+'). ':'All visible segments held or improved contribution. ')+(d[3]<-1?'Use the promotion simulator to find how much volume a discount cut can lose.':'Check the breakdown before extrapolating this trend.'))+
 pair(panel('26-week trend',lines(trend.map(w=>date(w).slice(5)),[['Selected timeline',series(0)],['52 weeks earlier',series(52)]],metric==='rate'?pct:cash)+'<small>Same filters · year-over-year overlay regardless of comparison period. Hover points for values.</small>'),panel('Contribution bridge',bars(drivers,d)+'<p>'+cash(b.cm)+' → <b>'+cash(a.cm)+'</b> · residual ¥'+f(Math.abs(gap-sum(d)),2)+'</p>'))+
 panel('Where the change came from',table([by,'Cups','Net sales','Sales Δ','CM / cup','CM %','Δ margin','Contribution','Δ contribution'],segments.map(({k,x,y,diff})=>[k,f(x.q),cash(x.rev),growth(x.rev,y.rev),'¥'+f(x.unit,2),pct(x.rate),delta(x.rate-y.rate,pp(x.rate-y.rate)),cash(x.cm),delta(diff,cash(diff))])))+
 details('Metric dictionary & audit trail','<p>Net sales = cups × (list price − discount). Contribution deducts ingredients, packaging and channel fees. Fixed costs and taxes are excluded. Margin = contribution / net sales. Percentage point changes use unrounded ratios.</p><p>First scale prior volume holding mix fixed. Then shift volume across store × channel × product cells at prior unit economics. Revalue current cups at new list prices, discounts, variable costs and fees. Effects add to the contribution change before rounding. The order allocates interactions and does not establish causality.</p>') 
}
function scenario(){
 let rows=facts.filter(r=>r.w>=100&&r.channel==='Delivery'&&(val('city')==='All'||r.city===val('city'))&&(val('sku')==='All'||r.sku===val('sku')))
 let a=agg(rows),cut=+val('cut')/100,loss=+val('loss')/100,fixed=+val('fixed')
 let unit=r=>a.unit+.81*r*a.m[1]/a.q,impact=(r,l)=>unit(r)*a.q*(1-l)-a.cm-fixed,limit=r=>1-(a.cm+fixed)/(a.q*unit(r))
 download=rows
 let levels=[0,.05,.1,.15,.20,.25,.30],cuts=[.1,.2,.3,.4,.5,.6,.7]
 $('#result').innerHTML=cards([['Baseline CM',cash(a.cm),f(a.q)+' delivery cups'],['New CM / cup','¥'+f(unit(cut),2),'Was ¥'+f(a.unit,2)],['Break-even loss',pct(limit(cut)),'Before losing contribution'],['Net impact',cash(impact(cut,loss)),delta(impact(cut,loss),pct(impact(cut,loss)/a.cm))]])+
 note('<b>'+pct(cut)+' discount reduction · '+pct(loss)+' volume loss · '+cash(fixed)+' setup.</b> '+(impact(cut,loss)>0?'Pilot before rollout. Stop if observed loss exceeds '+pct(limit(cut))+'.':'Do not roll out at these assumptions. Reduce setup costs or test a smaller volume response.'))+
 panel('Sensitivity · change in four-week contribution',table(['Cut ↓ / loss →',...levels.map(pct),'Break-even'],cuts.map(r=>[pct(r),...levels.map(l=>delta(impact(r,l),cash(impact(r,l)))),pct(limit(r))]))+'<p>Read across a row to stress-test customer response. A negative break-even means the proposal needs volume growth.</p>')+
 panel('Test design','<p>Randomly assign eligible delivery customers to unchanged coupons or reduced coupons. Track 28-day contribution per assigned customer including zero purchases. Monitor repeat purchase and complaints. Decide only after full follow-up and check for spillover between accounts.</p><small>Final four weeks of 2025 simulation · constant mix and ingredient costs · 19% fee on incremental revenue · setup charged once. No demand elasticity is inferred.</small>')
}
function prices(){
 const all=menus.filter(r=>r.sku===val('sku')),cost=r=>(r.ticket-(val('basis')==='With coupons'?r.coupon:0))*100/r.ml
 let data=brands.map(brand=>all.filter(r=>r.brand===brand).map(cost)),last=data.map(a=>a[25]).sort((a,b)=>a-b),mid=(last[2]+last[3])/2
 let own=(list[products.indexOf(val('sku'))]+(val('sku')==='Oat latte'?1:0))*100/320
 let items=data.map((a,i)=>({brand:brands[i],u:a[25],d:a[25]/mean(a.slice(21,25))-1,raw:all.find(r=>r.brand===brands[i]&&r.w===103)})).sort((a,b)=>a.u-b.u)
 let alerts=items.filter(r=>r.d<=-val('limit')/100+1e-10)
 download=all.map(r=>({...r,price100:cost(r)}))
 $('#result').innerHTML=cards([['Median / 100 ml','¥'+f(mid,2),'Six peers'],['Our list / 100 ml','¥'+f(own,2),'320 ml reference'],['Our index',f(100*own/mid,1),'Peer median = 100'],['Drop alerts',alerts.length,'vs prior four-week mean']])+
 note((alerts.length?'Investigate '+alerts.map(r=>r.brand).join(', ')+'. ':'No drops crossed the threshold. ')+'Our index compares list price against '+(val('basis')==='With coupons'?'redeemable peer offers. Switch to list prices to isolate promotions.':'peer list prices. Check recipe and portion differences before matching a price.'))+
 panel('26-week peer prices · CNY per 100 ml',lines(data[0].map((_,i)=>date(i+78).slice(5)),data.map((a,i)=>[brands[i],a]),x=>'¥'+f(x,2)))+
 panel('Latest menu audit · '+date(103),table(['Brand','ml','List','Coupon','Per 100 ml','Index','Δ vs 4w','Review'],items.map(r=>[r.brand,r.raw.ml,cash(r.raw.ticket),cash(r.raw.coupon),f(r.u,2),f(r.u/mid*100,1),pct(r.d),alerts.includes(r)?'Flag':'—']))+'<small>Weekly simulated snapshots. Coupons assume full redemption when enabled. The median is unweighted by sales.</small>')
}
function voices(){
 const rows=trial.filter(r=>val('store')==='All'||r.site===val('store')),a=estimate(rows,'repeat'),b=estimate(rows,'delay'),c=estimate(rows,'value')
 download=rows
 const yen=x=>'¥'+f(x,2),ci=(r,fmt)=>fmt(r.lo)+' to '+fmt(r.hi)
 const reviews=evidence.filter(r=>r[0][0]==='R'&&(val('segment')==='All'||r[1].startsWith(val('segment')))),themes=group(reviews,r=>r[1].split(' · ')[1])
 $('#result').innerHTML='<p>Would a shelf-ready notification improve 28-day repeat purchase? Random assignment by pickup customer · all customers observed for 28 days.</p>'+
 cards([['Assigned customers',f(rows.length),a.arms[0].n+' treatment / '+a.arms[1].n+' control'],['Repeat lift',pp(a.d),'95% CI '+ci(a,pp)],['Late pickup Δ',pp(b.d),'95% CI '+ci(b,pp)],['Net CM lift / user',yen(c.d),'95% CI '+ci(c,yen)]])+
 note((val('store')!=='All'?'Exploratory store view. Use the pooled result for the rollout decision. ':'')+(a.lo>0?'Repeat purchase improved in this simulation. ':'A repeat lift is uncertain. ')+(c.lo<=0?'Hold rollout. The estimated contribution gain does not clear zero at the lower confidence bound.':'Validate cost assumptions before rollout.'))+
 panel('Intent-to-treat results',table(['Outcome','Control','Treatment','Difference','95% interval'],[[a,'Repeat · primary'],[b,'Late pickup'],[c,'Net contribution']].map(([r,n])=>[n,...[1,0].map(i=>r===c?yen(r.arms[i].avg):pct(r.arms[i].avg)),r===c?yen(r.d):pp(r.d),ci(r,r===c?yen:pp)])))+
 details('Design and limitations','<p>One independent customer per row. Treatment receives a shelf-ready notification. Control retains the existing notification. Net value includes repeat contribution, zero for no repeat, less ¥0.45 per treated customer. Intervals use the unpooled difference in means ± 1.96 standard errors. Secondary metrics and store cuts are exploratory without multiplicity adjustment. Simulated outcomes cannot validate a real policy.</p>')+
 panel('Qualitative evidence · independent sample',table(['Theme','Comments','Rated 1–2'],[...themes].map(([k,v])=>[k,v.length,v.filter(r=>/[12]\/5/.test(r[1])).length]))+'<p>Hand-coded reviews motivate the experiment. They are separate from the assigned customers.</p>'+reviews.map(r=>'<p><small>'+r[0]+' · '+r[1]+'</small>　'+r[2]+'</p>').join(''))
}
function research(){
 let q=val('question').toLowerCase(),words=[...new Set(q.match(/[a-z0-9]{3,}/g)||[])].filter(w=>!['the','and','for','how','what','should','our','does','can','with','are','from'].includes(w))
 let sources=evidence.map(([id,src,quote])=>({id,src,quote,score:sum(words,w=>Number((src+' '+quote).toLowerCase().includes(w)))})).filter(r=>r.score).sort((a,b)=>b.score-a.score).slice(0,6)
 let memos=[],tools=[]
 if(/promo|discount|delivery|margin|profit|contribution/.test(q)){
 const x=[96,100].map(w=>facts.filter(r=>r.w>=w&&r.w<w+4&&r.channel==='Delivery')),d=bridge(...x)
 memos.push('Delivery contribution changed by '+cash(agg(x[1]).cm-agg(x[0]).cm)+' across the last two four-week windows. The discount component was '+cash(d[3])+'. This accounting effect does not estimate incremental demand. <a href="#scenario">Stress-test coupon cuts →</a>');tools.push('Delivery bridge · '+sum(x,r=>r.length)+' rows')}
 if(/repeat|notification|pickup|wait|delay/.test(q)){
 const r=estimate(trial,'repeat'),v=estimate(trial,'value')
 memos.push('Notification experiment · 28-day repeat lift '+pp(r.d)+' (95% interval '+pp(r.lo)+' to '+pp(r.hi)+'). Lower bound on net contribution per user: ¥'+f(v.lo,2)+'. <a href="#voices">Review trial design →</a>');tools.push('Randomized trial · 4,800 customers')}
 if(/latte|smaller|size|cup/.test(q)){
 let r=menus.find(r=>r.w===103&&r.brand==='Peach'&&r.sku==='Oat latte')
 memos.push('Peach lists a '+r.ml+' ml oat latte at '+cash(r.ticket)+' in the final week. R1 requests a smaller size while R6 values a large portion. Test both sizes side by side and measure cannibalization. Two reviews cannot establish demand. <a href="#prices">Audit peers →</a>');tools.push('Final menu · Peach / oat latte')
 for(let id of ['R1','R6'])if(!sources.some(r=>r.id===id)){let [_,src,quote]=evidence.find(r=>r[0]===id);sources.push({id,src,quote,score:'Context'})}}
 $('#result').innerHTML=panel('Decision memo',memos.map(x=>note(x)).join('')||'No decision rule covers this question. Review any matching sources or try another topic.')+
 panel('Execution trace',tools.concat('Keyword retrieval · '+sources.length+' records').join('　/　')+'<p>Deterministic routing and calculations. No language model runs in the browser. Menu notes P1–P6 are a separate historical snapshot.</p>')+
 panel('Source register',sources.map(r=>'<p><b>'+r.id+' · '+r.src+'</b><br>'+r.quote+'</p>').join('')||'No matching quotes.')+details('Optional local AI synthesis','Run agent.py with a local Ollama model for review and menu synthesis. The local script only sees the evidence register. Verify citations against the original records.')
}
const pages=['sales','scenario','prices','voices','research'],titles=['Performance','Promotion lab','Competition','Customer trial','Research desk']
function render(){
 let i=Math.max(0,pages.indexOf(location.hash.slice(1))),run=[sales,scenario,prices,voices,research][i]
 $('nav').innerHTML=pages.map((p,j)=>'<a href="#'+p+'" class="'+(i===j?'on':'')+'">'+titles[j]+'</a>').join('')
 const city=select('city','City',['All',...cities]),store=select('store','Store',['All',...stores]),sku=select('sku','Drink',['All',...products])
 const controls=[select('end','End week starting',[103,99,95,91].map(date))+select('period','Weeks',[4,8,13,26])+select('comp','Compare',['Prior period','Prior year'])+city+store+select('channel','Channel',['All',...channels])+sku+select('split','Breakdown',['channel','city','store','sku'])+select('metric','Trend',['cm','rev','rate']),
 city+sku+select('cut','Discount cut (%)',[30,10,20,40,50,60,70])+select('loss','Volume loss (%)',[10,0,5,15,20,25,30])+select('fixed','Setup cost (¥)',[2000,0,5000,10000]),
 select('sku','Drink',['Oat latte',...products.filter(x=>x!=='Oat latte')])+select('basis','Pricing',['With coupons','List only'])+select('limit','Alert drop (%)',[5,10,15]),
 store+select('segment','Reviews only',['All','Pickup','Store']),
 '<form class="flex"><input aria-label="Question" size="48" id="question" value="Should we cut delivery discounts?"><button>Run analysis</button></form>']
 $('main').innerHTML='<div class="tag">THE COFFEE NOTEBOOK　/　0'+(i+1)+'</div><div class="between"><h1>'+['Growth & profitability','Delivery promotion economics','Competitive pricing','Customer experience lab','Research desk'][i]+'</h1>'+(i===4?'':'<button id="csv">Export CSV ↓</button>')+'</div>'+
 (i===0?'<p>12 stores　/　104 weeks　/　18,720 sales records　·　CM = contribution after variable costs and fees</p>':'')+
 '<div class="tools">'+controls[i]+'</div>'+(i===4?'<div class="flex">'+['Delivery discounts','Pickup wait and repeat','Smaller oat latte'].map(t=>'<button class="example">'+t+'</button>').join('')+'</div>':'')+'<div id="result"></div>'
 if(i!==4)$('#csv').onclick=exportCSV
 else{$('form').onsubmit=e=>{e.preventDefault();run()};document.querySelectorAll('.example').forEach(b=>b.onclick=()=>{$('#question').value=b.textContent;run()})}
 document.querySelectorAll('select').forEach(s=>s.onchange=()=>{
 if(i===0&&s.id==='city'){$('#store').innerHTML=['All',...stores.filter(k=>val('city')==='All'||k.startsWith(val('city')))].map(k=>'<option>'+k+'</option>').join('')}
 run()})
 run()
}
window.onhashchange=()=>{render();window.scrollTo(0,0)}
render()
