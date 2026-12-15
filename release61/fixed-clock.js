/* Active time is sampled independently of animation frames. A single monotonically
   increasing timestamp feeds both callbacks, so a timer and RAF cannot double-step. */
(()=>{
function create({step=1/60,limit=12,cap=.4,budgetMs=7,now=()=>performance.now()}={}){
 let last=null, debt=0, steps=0, dropped=0, elapsed=0, revision=0
 function reset(){last=null;dropped+=debt;debt=0;revision++}
 function run(stamp,active,simulate){
  if(!active){if(last!==null)reset();return 0}
  if(last===null){last=stamp;return 0}
  if(!Number.isFinite(stamp)||stamp<=last)return 0
  const dt=(stamp-last)/1000;last=stamp;elapsed+=dt;debt+=dt
  if(debt>cap){dropped+=debt-cap;debt=cap}
  const start=now(),epoch=revision
  let n=0
  while(debt>=step-1e-9&&n<limit){
   if(n>=4&&now()-start>budgetMs)break
   debt=Math.max(0,debt-step);steps++;n++
   if(simulate(step,steps)===false||revision!==epoch){reset();break}
  }
  return n
 }
 return {run,reset,alpha:()=>Math.min(1,debt/step),stats:()=>({step,steps,debt,dropped,elapsed,simulated:steps*step,revision})}
}
function mixAngle(a,b,u){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u}
function remaining(c,dt){
 if(!Number.isFinite(c.activeRemaining)){
   const seconds=Number.isFinite(c.expiresAt)?(c.expiresAt-Date.now())/1000
       :Number.isFinite(c.remaining)&&c.duration===180?c.remaining:180
   c.activeRemaining=Math.max(0,Math.min(180,seconds))
 }
 c.duration=180;c.activeRemaining=c.remaining=Math.max(0,c.activeRemaining-dt)
 if(c.remaining<1e-7)c.activeRemaining=c.remaining=0
 delete c.expiresAt
 return c.remaining
}
const api={create,mixAngle,remaining}
globalThis.__aysuFixed61=api
if(typeof module!=='undefined')module.exports=api
})();
