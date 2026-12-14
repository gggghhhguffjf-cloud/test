/* Active-play wanted timer. Real wall-clock deltas while the game is running,
   independent of accelerated in-world clock. Pause, hidden tab and save/reload
   do not consume the remainder. */
(()=>{
 const DURATION=180000;
 const limit=n=>Math.min(DURATION,Math.max(0,Number.isFinite(n)?n:DURATION));
 function start(c,now=Date.now()){
  c.remainingRealMs=DURATION;c.expiresAt=now+DURATION;return c;
 }
 function clock(){
  let prior=null,wasActive=false,last=0;
  return {
   suspend(){wasActive=false;last=0},
   step(c,active,now=Date.now()){
    if(!c){prior=null;wasActive=false;last=now;return null}
    if(c!==prior){
     // Existing saves from wall-clock-only builds migrate conservatively.
     c.remainingRealMs=limit(Number.isFinite(c.remainingRealMs)?c.remainingRealMs:Number.isFinite(c.expiresAt)?c.expiresAt-now:DURATION);
     prior=c;wasActive=false;
    }
    if(active&&wasActive&&last)c.remainingRealMs=limit(c.remainingRealMs-Math.max(0,now-last));
    c.remainingRealMs=limit(c.remainingRealMs);
    c.expiresAt=now+c.remainingRealMs;
    c.remaining=c.remainingRealMs/1000;
    wasActive=!!active;last=now;return c.remainingRealMs;
   }
  }
 }
 const api={start,clock,DURATION};
 if(typeof module!=='undefined')module.exports=api;else globalThis.__aysuWantedFinal=api;
})();