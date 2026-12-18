const assert=require('node:assert/strict'),A=require('./avenue')
const g={x:0,z:0},p={x:0,z:-.58,a:{root:{visible:true,position:{x:0,z:-.58}}}}
for(const kind of ['street','region','venue','pair']){
 const check=(x,z)=>A.body(g,x,z,.25,{citizens:kind==='street'?[p]:[]},
   {pool:kind==='region'?[{...p,id:2}]:[]},
   {actors:kind==='venue'?[{...p,v:{x:0,z:0,group:{visible:true}}}]:[],pairGroup:{visible:kind==='pair',position:g},pair:[p.a]})
 for(const hz of [30,60,90,120]){
   g.z=0
   for(let i=0;i<hz;i++)if(!check(0,g.z-5.65/hz))g.z-=5.65/hz
   assert(Math.abs(p.z-g.z)>=.54)
   g.z=-.5
   assert(!check(0,-.44));assert(check(0,-.55))
 }
 g.z=0
}
console.log('Four actor sources, run-in, slide and overlap recovery passed')
