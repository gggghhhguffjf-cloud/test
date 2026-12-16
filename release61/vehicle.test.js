const assert=require('node:assert/strict')
const w=require('./grid.js'),m=require('./vehicle.js')
const g={drive:true,activeModel:4,car:{},vehicles:{4:{}}},noop=()=>{}
for(let i=0;i<5999;i++)assert.equal(m.tracker(g,1/60,12,noop,()=>0),50/3.6)
for(let i=0;i<3;i++)m.tracker(g,1/60,12,noop,()=>0)
assert.equal(m.tracker(g,1,4,noop),10/3.6)
const loaded=JSON.parse(JSON.stringify(g))
assert.equal(m.tracker(loaded,1,4,noop),10/3.6)
assert(!m.restart(loaded,5,noop))
assert(m.restart(loaded,0,noop))
assert.equal(m.tracker(loaded,1,0,noop),50/3.6)
for(const activeModel of [0,1,2,3,9,10,12,13,14,15,16])assert.equal(m.tracker({...g,activeModel},10,9,noop),Infinity)
assert.equal(m.tracker({...g,car:{stolen:true}},10,9,noop),Infinity)
for(let z=w.MINZ+2;z<w.MAXZ-1;z++)assert(m.ground(-600,z)>=.015)
console.log('Tracker limits, failure, restart, ownership isolation and road elevation passed')
// Fast enough to run on every build. Walk every turn and both sides of
// every street, including the reserved bus/tram lanes and boundary blocks.
let sampled=0
const pose={},prev={}
for(const s of w.layouts){
 if(s.excluded)continue
 const {length}=w.localRoute(s)
 w.lanePose(s,0,prev)
 for(let i=1;i<=Math.ceil(length);i++){
   w.lanePose(s,i,pose)
   assert(Math.hypot(prev.x-pose.x,prev.z-pose.z)<=1.001)
   assert(Math.cos(prev.yaw-pose.yaw)>.97)
   assert(Math.abs(pose.x+601.75)>6&&Math.abs(pose.z-1711.75)>6)
   const onX=Math.min(Math.abs(pose.x-s.x)-w.roadWidth(s.x,true)/2,Math.abs(pose.x-s.x-300)-w.roadWidth(s.x+300,true)/2)
   const onZ=Math.min(Math.abs(pose.z-s.z)-w.roadWidth(s.z,false)/2,Math.abs(pose.z-s.z-300)-w.roadWidth(s.z+300,false)/2)
   assert(Math.min(onX,onZ)<-1.4)
   Object.assign(prev,pose);sampled++
 }
}
const s=w.layouts[0],c={id:1,pose:w.lanePose(s,10),metres:10,speed:10,limit:10}
const person={x:c.pose.x+25,z:c.pose.z}
for(let i=0;i<150;i++)w.laneAdvance(c,s,1/30,person,[c])
assert(c.speed<.01&&person.x-c.pose.x>=3.45)
person.z+=8
for(let i=0;i<90;i++)w.laneAdvance(c,s,1/30,person,[c])
assert(c.speed>6)
console.log('Lane geometry and following distance passed',sampled)
