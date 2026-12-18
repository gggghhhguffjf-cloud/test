const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const cup=vm.runInNewContext(fs.readFileSync(__dirname+'/pub.js','utf8')+'\ncup61',{clamp:(v,a,b)=>Math.max(a,Math.min(v,b))})
for(const result of ['collect','donate']){
 const g={pub61:{settled:'replay',rounds:2,best:130,last:130},money:100,reputation:0,paymentHistory:[]},s=g.pub61
 assert(cup(g,3,'enter'));assert(!cup(g,3,'score'))
 s.rounds++;s.last=69;assert(!cup(g,3,'score'))
 s.rounds++;s.last=70;assert(cup(g,3,'score'))
 const v=JSON.parse(JSON.stringify(g))
 assert(cup(v,3,result));assert(!cup(v,3,result));assert(!cup(v,3,'enter'))
 assert.equal(v.money,result==='collect'?195:100);assert.equal(v.reputation,result==='collect'?0:4)
 assert(cup(v,4,'enter'));assert(!cup(v,4,'score'))
}
console.log('Tournament eligibility, retry, two rewards, persistence and replay protection passed')
