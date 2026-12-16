const assert=require('node:assert/strict')
require('node:vm').runInThisContext(require('node:fs').readFileSync(__dirname+'/supply.js','utf8'))
for(const h of [4,6,8,10])for(let q=1;q<=600;q++){
  const r=route(q,h,20,.1)
  for(const v of r.options){
    assert(v.capacity>=q)
    assert(v.capacity-v.slots*v.load<q)
  }
  assert(Math.abs(route(q,h,r.maxFee,.1).npv)<1e-5)
}
for(let n=10000;n<=120000;n+=1000){
 for(const s of warehouse(n,.2,1.6,1.5))assert(Math.abs((s.floor*n-s.cost)/(s.floor*n)-.18)<1e-8)
}
assert.equal(audit(10000,.01,.95,2).sample,299)
assert.equal(audit(100,.01,.95,2).upper,0)
assert.equal(new Set(accounts.map(r=>r.id)).size,48)
assert(pipeline('All',30,.5).every(r=>r.weighted<=r.revenue))
console.log('Supply chain checks passed')
