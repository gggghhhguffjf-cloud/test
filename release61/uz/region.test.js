const assert=require('node:assert/strict')
const grid=require('../grid.js')
const sizes=new Set()
let checked=0
for(const s of grid.layouts){
 const available=(v,vertical)=>grid.laneCount(v,vertical)/2-(!vertical&&grid.transitLines.some(line=>line.z===v)?1:0)
 const xs=new Set(),zs=new Set()
 for(let i=0;i<4;i++){
  const route=grid.localRoute(s,i)
  const {x0,x1,z0,z1,length}=route
  xs.add(x0);zs.add(z0)
  for (const [v,vert,d] of [[s.x,true,x0-s.x],[s.x+grid.STEP,true,s.x+grid.STEP-x1],
       [s.z,false,z0-s.z],[s.z+grid.STEP,false,s.z+grid.STEP-z1]]){
   sizes.add(grid.laneCount(v,vert))
   assert(d>=1.75&&d<=available(v,vert)*3.5-1.75)
   assert.equal(d%3.5,1.75)
  }
  let p=grid.lanePose(s,-.25,{},i)
  for(let k=0;k<length;k+=.5){
   const q=grid.lanePose(s,k,{},i)
   assert(Math.hypot(q.x-p.x,q.z-p.z)<=.500001)
   assert(q.x>=x0&&q.x<=x1&&q.z>=z0&&q.z<=z1)
   p=q
   checked++
  }
 }
 assert.equal(xs.size,available(s.x,true))
 assert.equal(zs.size,available(s.z,false))
}
assert.deepEqual([...sizes].sort(),[4,6,8])
const s=grid.layouts[0]
const car=(id,metres,lane07)=>({id,lane07,metres,speed:9,limit:10,pose:grid.lanePose(s,metres,{},lane07)})
const a=car(1,65,1),b=car(2,68,0),g={x:0,z:0}
grid.laneAdvance(a,s,1/30,g,[a,b])
assert(!a.braking)
assert.equal(a.pose.z,grid.localRoute(s,1).z0)
grid.laneAdvance(a,s,1/30,g,[a,car(2,68,1)])
assert(a.braking)
console.log(checked,'poses across',grid.layouts.length,'cells. Reserved lanes and following distances passed.')
