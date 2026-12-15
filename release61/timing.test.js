const assert=require('node:assert/strict'),clock=require('./fixed-clock.js'),fs=require('node:fs'),vm=require('node:vm')
const src=fs.readFileSync('release/game.js','utf8')
const drive=vm.runInNewContext('('+src.slice(src.indexOf('function driveStep('),src.indexOf('function newDrive()'))+')',{base_1:{clamp:(v,a,b)=>Math.max(a,Math.min(v,b))}})
const reports=[]
for(const fps of [15,30,60,120]){
 const c=clock.create({now:()=>0}),v={speed:0,lateral:0,steer:0},event={},model={k:3,top:38,acc:10.8},input={x:0,y:1,brake:false}
 let z=0,ai=0
 function step(dt,i){
  for(let n=0;n<2;n++)drive(v,input,dt/2,model,1,0)
  z+=v.speed*dt
  if(i%2===0)ai++
  clock.remaining(event,dt)
 }
 for(let f=0;f<=180*fps;f++){
  if(f===90*fps+1){
   c.run(90000,false,step);c.run(320000,false,step);c.run(340000,true,step)
   assert(Math.abs(event.remaining-90)<1e-6)
  }
  const t=f*1000/fps+(f>90*fps?250000:0)
  c.run(t,true,step);c.run(t,true,step)
 }
 assert.equal(c.stats().steps,10800);assert.equal(ai,5400);assert.equal(event.remaining,0)
 assert(c.stats().debt<1e-7&&c.stats().dropped<1e-7);assert(z>4000)
 reports.push({fps,z,speed:v.speed,ai,...c.stats()})
}
assert(reports.every(r=>Math.abs(r.z-reports[0].z)<1e-6))
const c=clock.create({now:()=>0})
c.run(0,true,()=>{});assert.equal(c.run(5000,true,()=>{}),12)
assert(c.stats().debt<.21&&c.stats().dropped>=4.59)
c.reset();assert.equal(c.run(90000,true,()=>{}),0)
assert(Math.abs(clock.mixAngle(Math.PI-.2,-Math.PI+.2,.5)-Math.PI)<1e-8)
console.log('Timing on game driveStep',reports)
fs.mkdirSync('world61-results',{recursive:true});fs.writeFileSync('world61-results/timing.json',JSON.stringify(reports,null,2))

const old={expiresAt:Date.now()+63000,duration:180,remaining:120}
assert(Math.abs(clock.remaining(old,1)-62)<.1)
assert(!('expiresAt' in old))
assert.equal(clock.remaining({expiresAt:Date.now()-1000},0),0)
assert.equal(clock.remaining({remaining:42,duration:180},2),40)
