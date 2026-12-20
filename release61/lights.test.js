const assert=require('node:assert/strict'),A=require('./avenue')
for(const mid of [true,false]){
 const j={mid,offset:-7.15,extra:0}
 let starts=0
 for(let i=0;i<42*120;i++){
    const v=A.phase(j,i/120),x=A.light(j,true,v),z=A.light(j,false,v)
    if(!mid)assert(!x||!z)
    if(A.walk(v))assert(!x&&!z)
    if(A.startWalk(v)){starts++;assert(v+10.8/2.68<40.5)}
 }
 assert.equal(starts,660)
}
const j={offset:0,extra:0},cars=Array.from({length:3},()=>({gate:{j,h:true},line:8,wait:5}))
for(let i=0;i<120;i++)A.extend(j,11.7,1/30,cars)
assert.equal(j.extra,3)
assert.equal(A.phase(j,45),0)
console.log('42 s signal cycle, amber, pedestrian clearance and queue limit passed')
for(const mid of [true,false]){
 const cross={offset:0,mid},person={x:0,z:0,crossing:{j:cross,x:0,z:0,alongX:true}}
 let t=40.56
 for(let i=0;i<210;i++){
   t+=1/30;A.clearCrossings([cross],[person],t,1/30)
   const v=A.phase(cross,t)
   assert(cross.occupied61&&!A.startWalk(v)&&!A.light(cross,true,v)&&!A.light(cross,false,v))
 }
 person.x=5.1
 A.clearCrossings([cross],[person],t+.02,.02)
 assert(!cross.occupied61)
 assert.equal(A.light(cross,true,A.phase(cross,t+2)),2)
}
