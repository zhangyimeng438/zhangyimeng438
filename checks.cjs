const fs=require("node:fs"); const vm=require("node:vm"); vm.runInThisContext(fs.readFileSync(__dirname+"/model.js","utf8"))
const assert=require('node:assert/strict')
assert.equal(facts.length,18720)
let count=0
for(let end of [104,100,96,92])for(let n of [4,8,13,26])for(let step of [52,n]){
let get=e=>facts.filter(r=>r.w>=e-n&&r.w<e),a=get(end),b=get(end-step)
for(let field of ['channel','city','store','sku']){
 const old=group(b,r=>r[field])
 for(let [k,rows] of group(a,r=>r[field])){let prev=old.get(k);assert(Math.abs(sum(bridge(prev,rows))-agg(rows).cm+agg(prev).cm)<1e-5);count++}
}
if(end===104&&n===4&&step===4)console.log(agg(a),agg(b),bridge(b,a))
}
console.log(count,estimate(trial,'repeat'),estimate(trial,'value'))
