const assert=require('node:assert/strict')
const grid=require('./grid.js')
for (const line of grid.transitLines){
 const stops=new Set()
 const v=grid.serviceState(line)
 let last=null,peak=0
 for(let i=0;i<30*1200;i++){
  const x=v.x,z=v.z
  grid.serviceStep(v,line,1/30)
  assert(Math.hypot(v.x-x,v.z-z)<.58)
  assert(grid.road(v.x,v.z))
  if(v.door>0){
   assert.equal(v.speed,0);assert.equal(v.x,line.stops[v.index][0])
   stops.add(v.index)
  }
  if(last!==v.index){last=v.index;peak=Math.max(peak,v.arrivals)}
 }
 assert.equal(stops.size,line.stops.length)
 const parked=grid.serviceState(line)
 for(let i=0;i<900;i++)grid.serviceStep(parked,line,1/30,0)
 assert.equal(parked.x,65)
 console.log('Service',line.id,'serves',stops.size,'stops, arrivals',peak)
}
for(const [coord,vertical,lanes] of [[-600,true,8],[1710,false,8],[1410,false,6],[0,true,6],[600,true,4],[300,true,2]]){
 assert.equal(grid.laneCount(coord,vertical),lanes)
 assert.equal(grid.roadWidth(coord,vertical),lanes*3.5+2)
}
for(const stop of grid.stops61){
 const r=grid.route({x:0,z:18},stop)
 assert(r&&r.length>0&&r.etaSeconds>0)
}
console.log('Route graph and carriageway widths passed')
