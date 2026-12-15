/* 6.1 stage A: deterministic, streamed northern corridor; existing city remains intact.
   Metres, stable district identities, shared mesh/material resources. */
(()=>{
const START=1110,END=9000,WIDTH=720,STEP=330,COUNT=Math.ceil((END-START)/STEP);
const themes=[
 ['residential','Северные сады',0xb6a58f,20,6,18],
 ['business','Новый деловой центр',0x8195a0,32,18,34],
 ['retail','Торговый проспект',0xc2ab89,26,7,12],
 ['leisure','Вечерний квартал',0x937c9a,25,7,16],
 ['villas','Белые холмы',0xd5c7ad,12,4,6],
 ['industry','Промышленный парк',0x9c9586,14,7,10],
 ['suburb','Пригород',0xbca892,13,4,7],
 ['village','Заречное',0xc3aa83,7,3,4],
 ['farms','Поля Айсу',0xb8a575,4,3,2],
 ['forest','Сосновый бор',0x789076,3,3,2],
 ['lake','Озёрный берег',0x9ab1a4,6,3,4],
 ['hills','Горный рубеж',0xa3a095,4,3,2]
];
const roles={residential:['пенсионер','спортсмен','курьер','житель'],business:['офисный сотрудник','курьер','покупатель'],retail:['покупатель','продавец','курьер'],leisure:['посетитель','музыкант','турист'],villas:['житель','садовник'],industry:['рабочий','водитель'],suburb:['житель','пенсионер','курьер'],village:['житель','фермер'],farms:['фермер','рабочий'],forest:['турист','спортсмен'],lake:['турист','рыбак'],hills:['турист','житель']};
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const layouts=Array.from({length:COUNT},(_,i)=>{
 const z=START+i*STEP,len=Math.min(STEP,END-z),t=themes[Math.floor(i/2)%themes.length],rand=rng(i+761),buildings=[],trees=[],fields=[],people=[];
 const rural=['farms','forest','lake','hills'].includes(t[0]);
 const blocks=[-300,-180,-60,60,180,300];
 // Building footprints remain in reserved blocks; transverse road at z+12, footpaths at x +/- 11.
 for(const x of blocks){
  for(const off of [80,205]){
   if(off+42>len||((t[0]==='lake'||t[0]==='hills')&&x>200))continue;
   if(rural&&rand()<.72)continue;
   const w= t[0]==='industry'?54:18+rand()*17,d=t[0]==='industry'?40:19+rand()*13,h=t[3]+rand()*t[4];
   buildings.push({x,z:z+off,w,d,h,kind:t[0],color:t[2]});
   if(!rural&&t[0]!=='industry')buildings.push({x:x+27,z:z+off+35,w:14,d:12,h:Math.max(4,h*.35),kind:'annex',color:0xc7ba9f});
  }
 }
 for(const x of blocks)for(let j=0;j<(rural?9:3);j++){
  const tx=x+(rand()-.5)*65,tz=z+35+rand()*Math.max(1,len-55);
  if(Math.abs(tx)<18||Math.abs(Math.abs(tx)-120)<10||Math.abs(Math.abs(tx)-240)<10||buildings.some(b=>Math.abs(tx-b.x)<b.w/2+5&&Math.abs(tz-b.z)<b.d/2+5))continue;
  if((t[0]==='lake'||t[0]==='hills')&&tx>200)continue;
  if(trees.some(b=>Math.hypot(tx-b.x,tz-b.z)<4))continue;
  trees.push({x:tx,z:tz,h:4+rand()*7});
 }
 if(t[0]==='farms')for(const x of [-295,-185,185,295])fields.push({x,z:z+len*.55,w:58,d:Math.max(1,len-65)});
 const role=roles[t[0]];
 for(let j=0;j<t[5];j++)people.push({id:'district-'+i+'-npc-'+j,role:role[j%role.length],side:j%2?1:-1,lane:j%3===0?120:0,phase:rand(),speed:.7+rand()*.65});
 return {i,z,len,theme:t,buildings,trees,fields,people,point:{id:'region-61-'+i,name:t[1]+' '+(i%2+1),sym:'MapPin',x:12,z:z+28,description:'Район расширения 6.1'}};
});
function inside(x,z){return z>=START-1&&z<=END-1&&Math.abs(x)<WIDTH/2-1}
function position(s,p,time,day){const extent=Math.max(1,s.len-48),u=((p.phase*extent*2+((Math.max(0,day-1)*1440+time)/.68)*p.speed)% (extent*2)+extent*2)%(extent*2);return {x:p.lane+p.side*(p.lane?7:11.5),z:s.z+24+(u<extent?u:extent*2-u),yaw:u<extent?Math.PI:0}}
function population(s,time,rain=0){const day=time>=420&&time<1200,night=s.theme[0]==='leisure';return Math.max(1,Math.round(s.people.length*(night?(day?.4:1):(day?1:.35))*(rain===2?.65:1)))}
function map(ctx,rect,px,pz,mini,k,g){
 for(const s of layouts){if(mini&&Math.abs(g.z-s.z-s.len/2)>s.len/2+100)continue;
  rect(-WIDTH/2,s.z,WIDTH,s.len,'#53674f');for(const x of [-240,-120,0,120,240])rect(x-(x===0?8:5),s.z,x===0?16:10,s.len,'#a5a69e');rect(-WIDTH/2,s.z+7,WIDTH,10,'#a5a69e');
  for(const b of s.buildings)rect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,'#39454a');
  if(!mini&&k>.08){ctx.fillStyle='#e5e1d6';ctx.font='10px Arial';ctx.textAlign='left';ctx.fillText(s.point.name,px(-350),pz(s.z+35))}
 }
}
function create(T,scene,tex,solids,g,opt,makeActor){
 const root=new T.Group();root.name='world61';scene.add(root);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,8),crown=new T.IcosahedronGeometry(1,1),roof=new T.CylinderGeometry(0,1,1,4);
 const neutral=new T.MeshStandardMaterial({color:0xffffff,roughness:.88}),glass=new T.MeshStandardMaterial({color:0x536d78,roughness:.3,metalness:.25}),glow=new T.MeshStandardMaterial({color:0xf0cc90,emissive:0xf0cc90,emissiveIntensity:.3});
 const groundM=new Map();
 function ground(key){if(!groundM.has(key)){const t=tex[key]?.clone();if(t){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,1);t.needsUpdate=true}groundM.set(key,new T.MeshStandardMaterial({color:0xffffff,map:t||null,roughness:.95,vertexColors:true}))}return groundM.get(key)}
 const matrix=new T.Matrix4(),pos=new T.Vector3(),scale=new T.Vector3(),quat=new T.Quaternion(),axis=new T.Vector3(0,1,0),color=new T.Color();
 const active=new Map(),cache=new Map(),stats={loaded:0,peak:0,queued:0,activeNPCs:0,logicalNPCs:0,revision:0,maxBuildMs:0};
 // Permanent contiguous roadway and underlying terrain: collision availability never depends on chunk mesh timing.
 function surface(parent,key,x,z,w,d,y,c){const geo=new T.PlaneGeometry(w,d);geo.rotateX(-Math.PI/2);const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/5,uv.getY(i)*d/5);const rgb=new T.Color(c),arr=new Float32Array(geo.attributes.position.count*3);for(let i=0;i<arr.length;i+=3){arr[i]=rgb.r;arr[i+1]=rgb.g;arr[i+2]=rgb.b}geo.setAttribute('color',new T.BufferAttribute(arr,3));const mesh=new T.Mesh(geo,ground(key));mesh.position.set(x,y,z);mesh.receiveShadow=true;parent.add(mesh);return mesh}
 const base=new T.Group();root.add(base);
 surface(base,'leafy_grass',0,(START+END)/2,WIDTH,END-START,-.13,0xa4b296);
 for(const x of [-240,-120,0,120,240]){const w=x===0?16:10;surface(base,'asphalt_02',x,(START+END)/2,w,END-START,.015,0xffffff);for(const d of [-1,1])surface(base,'concrete_pavers_02',x+d*(w/2+1.4),(START+END)/2,2.8,END-START,.025,0xd4cbb9)}
 function build(s){
  const start=performance.now(),group=new T.Group(),batch=new Map(),owned=[],colliders=[];group.name='world61-'+s.i;
  function put(geo,m,c,x,y,z,w,h,d,yaw=0){const key=geo.uuid+m.uuid+':'+Math.floor((x+WIDTH/2)/120);let b=batch.get(key);if(!b)batch.set(key,b={geo,m,items:[],colors:[]});matrix.compose(pos.set(x,y,z),quat.setFromAxisAngle(axis,yaw),scale.set(w,h,d));b.items.push(matrix.clone());b.colors.push(c)}
  function block(x,z,w,d,h){colliders.push({x,z,a:w/2,b:d/2,h,world61:s.i})}
  owned.push(surface(group,'asphalt_02',0,s.z+12,WIDTH,10,.019,0xffffff).geometry);
  for(const x of [-240,-120,0,120,240])for(let z=s.z+30;z<s.z+s.len-5;z+=18){
   put(box,neutral,0xe7e3d6,x,.035,z,.13,.015,5);
   if(Math.round((z-s.z-30)/18)%2===0){const lx=x+(x===0?9.5:6.5);put(cyl,neutral,0x424c4e,lx,2.65,z,.15,5.3,.15);put(box,glow,0xffffff,lx-.6,5.3,z,1.4,.15,.4)}
  }
  for(const b of s.buildings){const {x,z,w,d,h}=b;put(box,neutral,b.color,x,h/2,z,w,h,d);block(x,z,w,d,h);
   put(box,neutral,0xd0c9bb,x,h+.13,z,w+.4,.26,d+.4);
   if(['villas','suburb','village','annex'].includes(b.kind))put(roof,neutral,0x745b4c,x,h+1.3,z,w*.79,2.6,d*.79,Math.PI/4);
   else{for(let y=1.8;y<h-1;y+=3.2){for(let xx=x-w/2+2;xx<x+w/2-1;xx+=3.8)for(const side of [-1,1])put(box,glass,0xffffff,xx,y,z+side*(d/2+.045),2.45,1.65,.09);for(let zz=z-d/2+2;zz<z+d/2-1;zz+=4)for(const side of [-1,1])put(box,glass,0xffffff,x+side*(w/2+.045),y,zz,.09,1.65,2.4)}}
   put(box,neutral,0x3b4546,x,1.15,z-d/2-.05,2.3,2.3,.12);
  }
  for(const t of s.trees){put(cyl,neutral,0x65503b,t.x,t.h*.3,t.z,.28,t.h*.6,.28);block(t.x,t.z,.5,.5,t.h*.6);for(let i=0;i<3;i++)put(crown,neutral,0x476a43,t.x+Math.cos(i*2.1)*t.h*.13,t.h*(.66+i*.08),t.z+Math.sin(i*2.1)*t.h*.13,t.h*.32,t.h*.35,t.h*.32)}
  for(const f of s.fields)for(let x=f.x-f.w/2;x<f.x+f.w/2;x+=5)put(box,neutral,0x9a864d,x,.015,f.z,2.6,.03,f.d);
  if(s.theme[0]==='lake'){owned.push(surface(group,'leafy_grass',286,s.z+s.len*.55,116,Math.max(1,s.len-70),.03,0x397c90).geometry)}
  if(s.theme[0]==='hills'){for(let i=0;i<4;i++)put(crown,neutral,0x777e70,300,12+i*3,s.z+45+i*65,42,26+i*6,32)}
  for(const b of batch.values()){const mesh=new T.InstancedMesh(b.geo,b.m,b.items.length);b.items.forEach((v,i)=>{mesh.setMatrixAt(i,v);mesh.setColorAt(i,color.setHex(b.colors[i]))});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh)}
  root.add(group);group.updateMatrixWorld(true);group.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false});group.visible=false;
  stats.maxBuildMs=Math.max(stats.maxBuildMs,performance.now()-start);
  return {group,colliders,owned,s};
 }
 function activate(i){let a=cache.get(i);if(!a){a=build(layouts[i]);cache.set(i,a)}if(active.has(i))return;a.group.visible=true;solids.push(...a.colliders);active.set(i,a);stats.revision++}
 function deactivate(i,a){a.group.visible=false;for(const o of a.colliders){const j=solids.indexOf(o);if(j>=0)solids.splice(j,1)}active.delete(i);stats.revision++}
 function evict(i,a){root.remove(a.group);for(const o of a.group.children)if(o.isInstancedMesh)o.dispose();for(const geo of a.owned)geo.dispose();if(cache.get(i)===a)cache.delete(i)}
 const pool=Array.from({length:12},(_,i)=>{const a=makeActor(i%4,(i*3)%8);a.root.visible=false;scene.add(a.root);return {a,id:null,clock:0}});
 let last=-999,queue=[],scan=0;const desired=new Set();
 function update(dt,t){
  const cur=Math.floor((g.z-START)/STEP);
  if(cur!==last){last=cur;desired.clear();if(g.z>START-STEP*2&&g.z<END+STEP){for(let i=Math.max(0,cur-1);i<=Math.min(COUNT-1,cur+2);i++)desired.add(i)}
   for(const [i,a] of active)if(!desired.has(i))deactivate(i,a);
   queue=[...desired].filter(i=>!active.has(i)).sort((a,b)=>Math.abs(a-cur)-Math.abs(b-cur));
   for(const [i,a] of cache)if(Math.abs(i-cur)>4&&!active.has(i))evict(i,a);
  }
  // One chunk per frame, prioritise current chunk; construction time measured explicitly.
  if(queue.length)activate(queue.shift());
  stats.loaded=active.size;stats.peak=Math.max(stats.peak,active.size);stats.queued=queue.length;
  scan+=dt;if(scan>=.2){scan=0;const candidates=[];stats.logicalNPCs=0;
   for(const s of layouts){const n=population(s,g.time,opt.rain);stats.logicalNPCs+=n;if(!active.has(s.i))continue;for(let i=0;i<n;i++){const p=s.people[i],v=position(s,p,g.time,g.day),dist=Math.hypot(v.x-g.x,v.z-g.z);if(dist<90)candidates.push({p,v,dist})}}
   candidates.sort((a,b)=>a.dist-b.dist);const selected=candidates.slice(0,pool.length);
   for(const slot of pool){const match=selected.find(o=>o.p.id===slot.id);if(!match){slot.id=null;slot.a.root.visible=false}}
   for(const item of selected){let slot=pool.find(p=>p.id===item.p.id);if(!slot){slot=pool.find(p=>!p.id);if(!slot)continue;slot.id=item.p.id;slot.a.root.position.set(item.v.x,0,item.v.z)}slot.target=item.v;slot.dist=item.dist;slot.a.root.visible=true;slot.a.root.rotation.y=item.v.yaw;slot.a.root.name=item.p.role}
   stats.activeNPCs=selected.length;
  }
  for(const slot of pool)if(slot.id){const p=slot.a.root.position,v=slot.target,f=Math.min(1,dt*3);p.x+=(v.x-p.x)*f;p.z+=(v.z-p.z)*f;slot.clock+=dt;if(slot.clock>=(slot.dist<25?.05:.2)){slot.a.animate(slot.clock,t,1,false,'walk');slot.clock=0}}
 }
 async function warm(renderer,camera,progress){
  const c=camera.clone(),previous=renderer.getRenderTarget(),changed=[];
  let passes=0;
  try{
   renderer.setRenderTarget(null);
   for(const i of [0,2,8,10,18,20,22]){
    const a=build(layouts[i]),z=a.s.z+100;
    a.group.visible=true;
    c.position.set(35,20,z-46);c.lookAt(0,5,z);c.updateMatrixWorld(true);
    for(let j=0;j<pool.length;j++){const slot=pool[j];changed.push(slot);slot.a.root.position.set((j%2?1:-1)*11.5,0,z-8+j*3);slot.a.root.visible=true}
    try{if(renderer.compileAsync)await renderer.compileAsync(scene,c);else renderer.compile(scene,c);renderer.render(scene,c);passes++;}
    finally{for(const slot of changed)slot.a.root.visible=false;changed.length=0;evict(i,a)}
    progress?.(passes,7);
    await new Promise(requestAnimationFrame);
   }
  }finally{for(const slot of changed)slot.a.root.visible=false;renderer.setRenderTarget(previous);}
  return passes;
 }
 return {update,stats,active,cache,pool,warm};
}
const old=globalThis.__aysuRegion;
if(old){const insideOld=old.inside,mapOld=old.map;old.inside=(x,z)=>insideOld(x,z)||inside(x,z);old.map=(...args)=>{mapOld(...args);map(...args)};for(const s of layouts){old.points.push(s.point);old.publicRows.push([s.point.id,s.point.name,s.point.sym,s.point.x,s.point.z])}}
const api={START,END,WIDTH,STEP,COUNT,layouts,inside,position,population,create};
globalThis.__aysuWorld61=api;if(typeof module!=='undefined')module.exports=api;
})();