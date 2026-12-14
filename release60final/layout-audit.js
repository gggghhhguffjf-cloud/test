/* Deterministic spatial placement audit for the existing six regional sectors.
   This is not a claim about the older city or dynamic actors. */
(()=>{
function audit(region,repair=false){
 const errors=[],repairs=[];const all=region.layouts.flatMap(s=>s.buildings.map((b,i)=>({...b,sector:s.i,index:i})));
 const roads=[-120,0,120];
 const overlap=(a,b,gap=0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+gap&&Math.abs(a.z-b.z)<(a.d+b.d)/2+gap;
 for(let i=0;i<all.length;i++){
  const a=all[i];if(![a.x,a.z,a.w,a.d,a.h].every(Number.isFinite)||a.w<=0||a.d<=0||a.h<=0)errors.push({kind:'invalid-building',sector:a.sector,index:a.index});
  for(let j=i+1;j<all.length;j++)if(overlap(a,all[j]))errors.push({kind:'building-overlap',a:[a.sector,a.index],b:[all[j].sector,all[j].index]});
  if(roads.some(x=>Math.abs(a.x-x)<a.w/2+(x===0?8:5)))errors.push({kind:'building-road',sector:a.sector,index:a.index});
 }
 for(const s of region.layouts){
  const placed=[];
  function clear(t){
   const r=Math.max(.45,t.h*.30);
   if(Math.abs(t.x)>region.WIDTH/2-r||t.z<s.z+11+r||t.z>s.z+region.STEP-r)return false;
   if(roads.some(x=>Math.abs(t.x-x)<(x===0?8:5)+2.8+r))return false;
   if(Math.abs(t.x-s.point.x)<11+r&&Math.abs(t.z-s.point.z)<10+r)return false;
   if(all.some(b=>Math.abs(t.x-b.x)<b.w/2+r&&Math.abs(t.z-b.z)<b.d/2+r))return false;
   return !placed.some(p=>Math.hypot(p.x-t.x,p.z-t.z)<1.4);
  }
  for(const [index,t] of s.trees.entries()){
   if(clear(t)){placed.push(t);continue;}
   const before={x:t.x,z:t.z};let candidate=null;
   // Closest deterministic grid of compatible green-space positions.
   for(let d=2;d<=64&&!candidate;d+=2)for(let k=0;k<24;k++){
    const a=k*Math.PI/12,trial={...t,x:before.x+Math.cos(a)*d,z:before.z+Math.sin(a)*d};
    if(clear(trial)){candidate=trial;break;}
   }
   if(candidate&&repair){Object.assign(t,candidate);repairs.push({sector:s.i,index,before,after:{x:t.x,z:t.z}});placed.push(t)}
   else errors.push({kind:'tree-placement',sector:s.i,index,repairable:!!candidate});
  }
 }
 return {sectors:region.layouts.length,buildings:all.length,trees:region.layouts.reduce((n,s)=>n+s.trees.length,0),errors,repairs};
}
if(typeof module!=='undefined')module.exports=audit;else globalThis.__aysuLayoutAudit=audit;
})();