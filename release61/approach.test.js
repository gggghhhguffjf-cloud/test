const assert=require('node:assert/strict'),A=require('./avenue'),fs=require('node:fs')
const code=fs.readFileSync('release/game.js','utf8')
const src=code.slice(code.indexOf('function locomotion(solids,'),code.indexOf('function pose(a, torso, hips, limbs, head)'))
const g={energy:100},base={g,opt:{rain:0},clamp:(x,a,b)=>Math.min(b,Math.max(a,x))}
let failures=0
const Loc=Function('base_1','climate_1','__aysuGrid61','Avenue61',src+';return locomotion')(base,{climate:()=>({grip:.96})},{training:()=>0},A)
const p={x:-11.6,z:7.8,a:{root:{visible:true}}}
const person=(x,z,c)=>A.body(g,x,z,.25,{citizens:[p]},{pool:[]},{actors:[]},c)
for(let i=0;i<24;i++){
 const angle=i*Math.PI/12
 Object.assign(g,{x:p.x-Math.sin(angle)*2.6,z:p.z+Math.cos(angle)*2.6,yaw:angle,angle})
 const w=Loc([],person,()=>[],person)
 for(let t=0;t<204;t++){
   w.update(1/60,0,t<168?1:0,true)
   assert(!w.state.air)
 }
 const dist=Math.hypot(g.x-p.x,g.z-p.z)
 if(dist<.539||dist>1.48){failures++;if(i===2)console.log({i,dist})}
}
assert.equal(failures,0,'Frontal approach missed the conversation radius')
console.log('24 full-speed directional approaches stop on the ground, in talking range')
