const assert=require('node:assert/strict'),w=require('./grid')
for(const time of [0,419.99,420,750,1199,1200,1439])for(const rain of [0,1,2,3])
 assert.equal(w.cityCount(time,rain),w.layouts.reduce((n,s)=>n+w.population(s,time,rain),0))
const pool=Array.from({length:24},()=>({id:null,a:{root:{position:{set(){}},rotation:{}}}}))
const scan=w.residentScanner(),stats={}
let total=0
for(let j=0;j<600;j++){
 const s=w.layouts[j],g={x:s.x+12,z:s.z+40,time:j*71%1440,day:4},opt={rain:j%3,crowd:j%3}
 const active=w.layouts.filter(a=>Math.abs(a.x-s.x)<=300&&Math.abs(a.z-s.z)<=300).map(s=>({s}))
 const was=pool.map(t=>t.id),expected=[]
 for(const {s} of active)for(const p of s.people.slice(0,w.population(s,g.time,opt.rain))){
  const v=w.position(s,p,g.time,g.day),d=Math.hypot(v.x-g.x,v.z-g.z)
  if(was.includes(p.id)?d<260:d<220&&d>=15)expected.push({id:p.id,v,d})
 }
 expected.sort((a,b)=>a.d-b.d)
 scan(active,pool,g,opt,stats)
 assert.equal(expected.length,stats.nearbyEligibleNPCs)
 const shown=expected.slice(0,[6,12,24][opt.crowd])
 assert.equal(pool.filter(t=>t.a.root.visible).length,shown.length)
 for(const p of shown)assert.deepEqual(pool.find(t=>t.id===p.id).target,p.v)
 total+=shown.length
}
assert(total>300);console.log('600 transitions, 28 census checks and',total,'residents match')
