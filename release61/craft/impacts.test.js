const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const game=fs.readFileSync('release/game.js','utf8'),venues=fs.readFileSync('release/assets/places60.js','utf8')
const impulse=vm.runInNewContext('('+game.slice(game.indexOf('function impulse(vx'),game.indexOf('function impacts(scene'))+')')
assert.equal(impulse(5,4,1,0).x,5)
assert.equal(impulse(5,4,1,0).z,4)
assert(impulse(-1,18,1,0).z>17)
for(const m of [1150,1530,2350])for(const n of [1150,1530,2350])
for(const oz of [10,0,-10])for(const x of [0,.25,-.5,1]){
 const v=impulse(3,14,x,-1,.18,-2,oz,m,n)
 assert(Math.abs(m*v.x+n*v.ox-(3*m-2*n))<1e-7)
 assert(Math.abs(m*v.z+n*v.oz-(14*m+oz*n))<1e-7)
 assert(m*(v.x**2+v.z**2)+n*(v.ox**2+v.oz**2)<=m*205+n*(4+oz**2)+1e-5)
}
function play(hz){
 const ball=x=>({x,z:-2.35,alive:true,vx:0,vz:0,o:{position:{set(){}},rotation:{x:0,z:0}}})
 const balls=[ball(-.35),ball(0)]
 balls[0].vx=1.8
 const tick=vm.runInNewContext('('+venues.slice(venues.indexOf('function billiards(dt)'),venues.indexOf(" add('dark',-5.5,2.3,5.82"))+')',{balls,billiardMoving:true})
 for(let i=0;i<hz/2;i++)tick(1/hz)
 assert(balls[1].x>.25&&balls[1].o.rotation.z<-4)
 return balls[1].x
}
const x=play(60)
for(const hz of [10,24,30,120])assert(Math.abs(play(hz)-x)<.01)
console.log('108 two-body collisions, separating and sliding contacts, cue transfers at 10–120 Hz OK')
