const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const drive=vm.runInNewContext('('+fs.readFileSync(__dirname+'/drive.js','utf8')+')',
  {base_1:{clamp:(n,lo,hi)=>Math.min(hi,Math.max(lo,n))}})
const {catalog}=require('../catalog')
function run(model,seconds,hz,speed,x,y,brake,grip,damage=0){
  const v={speed,steer:0,lateral:0},dt=1/hz
  let dist=0,peak=0
  for(let i=0;i<seconds*hz;i++){
    drive(v,{x,y,brake},dt,model,grip,damage)
    dist+=v.speed*dt
    peak=Math.max(peak,Math.abs(v.speed*v.yawRate))
    for(const k of ['speed','steer','yawRate','lateral','accel'])assert(Number.isFinite(v[k]),k)
  }
  return {...v,peak,dist}
}
for(const m of catalog){
  const wet=run(m,6,120,12,0,0,true,.6)
  const dry=run(m,6,120,12,0,0,true,1)
  assert(wet.dist>dry.dist*1.43&&wet.speed===0&&dry.speed===0)
  assert(run(m,4,120,0,0,1,false,1).dist>run(m,4,120,0,0,1,false,1,75).dist)
  const a=run(m,.5,120,13,1,0,true,1),b=run(m,.5,120,13,1,0,false,1)
  assert(a.peak<b.peak*.7)
  assert(run(m,3,120,0,1,-1,false,1).yawRate<0)
  assert(run(m,30,120,0,0,1,false,1).speed<=m.top)
  const l=run(m,6,120,0,0,1,false,.8),h=run(m,6,240,0,0,1,false,.8)
  assert(Math.abs(l.dist-h.dist)<.35)
  if(m.k===4)console.log('Tracker from 43.2 km/h, dry/wet',dry.dist,wet.dist)
}
assert.equal(catalog.length,15)
console.log('15 profiles, grip, friction circle, reverse, wear and time step passed')
