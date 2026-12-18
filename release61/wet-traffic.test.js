const assert=require('node:assert/strict'),grid=require('./grid'),s=grid.layouts[0]
function road(grip,veil){
 const c={id:1,metres:32,speed:0,limit:12,pose:grid.lanePose(s,32)}
 const p={x:c.pose.x+150,z:c.pose.z}
 const next=()=>grid.laneAdvance(c,s,1/30,p,[c],{grip,veil})
 for(let i=0;i<240;i++)next()
 const cruise=c.speed
 p.x=c.pose.x+35
 for(let i=0;i<300;i++)next()
 assert(c.braking);assert(c.speed<.01);const gap=p.x-c.pose.x
 assert(gap>=3.45)
 p.z+=18
 for(let i=0;i<180;i++)next()
 assert(!c.braking&&c.speed>4)
 c.metres=grid.localRoute(s).a-6;grid.lanePose(s,c.metres,c.pose);next()
 assert.equal(c.indicator,-1)
 return {cruise,gap}
}
const dry=road(1,0),snow=road(.65,.3),fog=road(.92,.85)
assert(dry.cruise>snow.cruise&&snow.cruise>fog.cruise)
assert(dry.gap<snow.gap&&snow.gap<fog.gap)
console.log({dry,snow,fog})
