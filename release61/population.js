/* Deterministic resident schedules across the whole extension, with bounded physical actor pool.
   Logical state is derived from the simulation clock even in inactive districts.
   No proximity-spawn randomization or replacement of existing city NPCs. */
(()=>{
const region=globalThis.__aysuRegion;
const residents=region.layouts.slice(6).map(s=>{
 const n=s.population,kind=s.q[4],a=[];
 for(let i=0;i<n;i++){
  const key=s.i*1000+i,side=i%2?1:-1;
  const role=kind==='tower'?'office':kind==='warehouse'?'worker':kind==='neon'?'visitor':kind==='farm'?'farmer':kind==='retail'?'shopper':'resident';
  a.push({key,sector:s.i,role,side,phase:(key*0.61803398875)%1,start:role==='visitor'?17:role==='worker'?6:role==='office'?8:7,end:role==='visitor'?24:role==='worker'?16:role==='office'?18:21});
 }
 return a;
});
const total=residents.reduce((n,a)=>n+a.length,0);
function schedule(r,minute,wet){
 const h=((minute%1440)+1440)%1440/60;
 const open=h>=r.start&&h<r.end;
 const attendance=open?(wet?.25:.58):.06;
 return r.phase<attendance;
}
function position(r,minute,clock){
 const s=region.layouts[r.sector],p=(r.phase*83+clock*(.65+r.phase*.45))%210;
 return {x:r.side*(8.9+(r.key%3)*.29),z:s.z+17+(p<105?p:210-p)};
}
function create(T,scene,g,makeActor){
 const group=new T.Group();group.name='regional-residents61';scene.add(group);
 const pool=Array.from({length:12},(_,i)=>{const a=makeActor(1+i%3,1+i%7);a.root.visible=false;group.add(a.root);return {a,id:-1,record:null,last:0}});
 let clock=0,scan=1,animated=0,current=-1;const picked=new Set();
 function update(dt,t){
  clock+=dt;scan+=dt;
  const sector=Math.floor((g.z-region.START)/region.STEP);current=sector;
  if(sector<6){for(const a of pool)a.a.root.visible=false;return}
  if(scan>=.4){
   scan=0;const candidates=[],wet=!!(g.weather==='rain'||g.weather==='storm');
   for(let i=Math.max(6,sector-1);i<=Math.min(region.COUNT-1,sector+1);i++){
    for(const r of residents[i-6])if(schedule(r,g.time||720,wet)){
     const p=position(r,g.time,clock),dist=(g.x-p.x)**2+(g.z-p.z)**2;
     if(dist<95**2)candidates.push({r,dist});
    }
   }
   candidates.sort((a,b)=>a.dist-b.dist);picked.clear();
   const chosen=candidates.slice(0,pool.length);
   for(const c of chosen)picked.add(c.r.key);
   for(const a of pool){if(!picked.has(a.id)){a.id=-1;a.record=null;a.a.root.visible=false}}
   for(const c of chosen){if(pool.some(a=>a.id===c.r.key))continue;const a=pool.find(a=>a.id<0);if(!a)break;a.id=c.r.key;a.record=c.r;a.last=0;a.a.root.visible=true;a.a.root.name='resident-'+c.r.key;}
  }
  animated=0;
  for(const a of pool){
   if(!a.record||!a.a.root.visible)continue;
   const p=position(a.record,g.time,clock),p2=position(a.record,g.time,clock+.1);
   a.a.root.position.set(p.x,0,p.z);a.a.root.rotation.y=p2.z>p.z?Math.PI:0;
   a.last+=dt;const d=Math.hypot(g.x-p.x,g.z-p.z),interval=d<24?.04:d<50?.10:.25;
   if(a.last>=interval){a.a.animate(a.last,t,1,false);a.last=0;animated++}
  }
 }
 return {update,status:()=>({logicalResidents:total,physical:pool.filter(a=>a.a.root.visible).length,poolSize:pool.length,animated,sector:current})};
}
globalThis.__aysuPopulation61={residents,total,schedule,create};
})();