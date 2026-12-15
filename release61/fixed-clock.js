/* Fixed clock for simulation, independent of render cadence. A bounded catch-up
 * budget preserves debt rather than silently discarding active elapsed time. */
(()=>{
function create(step=1/60,maxSteps=24,maxDebt=2){
 let debt=0,steps=0,dropped=0,elapsed=0;
 function advance(dt,simulate){
  if(!Number.isFinite(dt)||dt<0)dt=0;
  elapsed+=dt;debt+=dt;
  if(debt>maxDebt){dropped+=debt-maxDebt;debt=maxDebt}
  let n=0;while(debt+1e-9>=step&&n<maxSteps){simulate(step);debt=Math.max(0,debt-step);n++;steps++}
  return Math.min(1,debt/step);
 }
 function reset(){debt=0}
 return {advance,reset,stats:()=>({step,steps,debt,dropped,elapsed,simulated:steps*step})};
}
globalThis.__aysuFixed61={create};if(typeof module!=='undefined')module.exports={create};
})();