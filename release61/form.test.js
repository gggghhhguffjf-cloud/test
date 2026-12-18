const assert=require('node:assert/strict'),A=require('./avenue')
const joint=()=>({rotation:{x:0,y:0,z:0}})
for(const kick of [true,false])for(const lead of [0,1]){
 let prev
 for(let n=0;n<=240;n++){
 const a={head:joint(),torso:joint(),limbs:[1,-1].map(s=>({s,arm:joint(),fore:joint(),leg:joint(),calf:joint(),foot:joint()}))}
 A.pose(a,n/240,kick,lead)
 let angles=[a.torso,a.head,...a.limbs.flatMap(b=>[b.arm,b.fore,b.leg,b.calf,b.foot])].flatMap(j=>Object.values(j.rotation))
 assert(angles.every(Number.isFinite))
 if(prev)assert(angles.every((x,i)=>Math.abs(x-prev[i])<.08))
 if(!n||n===240)assert(angles.every(x=>Math.abs(x)<1e-8))
 if(n===122)assert(kick?a.limbs[1].leg.rotation.x< -1:a.limbs[lead].arm.rotation.x< -1)
 prev=angles
 }
}
console.log('Joint continuity, contact pose and release passed for 964 samples')
