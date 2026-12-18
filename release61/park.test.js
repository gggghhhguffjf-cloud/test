const assert=require('node:assert/strict'),{trailTime,trailTick,trailResult}=require('./grid')
for(const fps of [15,30,60,120]){
 const g={northWalk:{i:0,seconds:0}}
 for(let i=0;i<fps*76;i++)trailTick(g,1/fps)
 assert.equal(trailResult(g),'')
 g.northWalk.i=5;trailTick(g,.62)
 assert.equal(trailResult(g),'Личный рекорд · 1:16')
 assert.equal(trailTime(JSON.parse(JSON.stringify(g)).parkBest61),'1:16')
 g.northWalk.seconds+=9;assert.equal(trailResult(g),'Время · 1:25')
 for(const changes of [{drive:true},{passenger61:0},{cruise:{}}]){
  const v={northWalk:{i:5,seconds:10},...changes}
  trailTick(v,.1);assert.equal(trailResult(v),'')
 }
 const old={northWalk:{i:5}}
 trailTick(old,1);assert.equal(trailResult(old),'')
}
console.log('Park timer at 15–120 fps, legacy walks, assisted laps and records passed')
