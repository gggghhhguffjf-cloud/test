/* 6.1 stage B: deterministic, streamed 2D world; existing city remains intact.
   Metres, stable district identities, shared mesh/material resources. */
(()=>{
const grid=globalThis.__aysuGrid61;if(!grid||!Array.isArray(grid.layouts)||!Array.isArray(grid.districts))throw new Error('world61 requires grid61 before initialization');
const {layouts,districts,inside,position,population,map,STEP,MINX,MAXX,MINZ,MAXZ}=grid;
const START=MINZ,END=MAXZ,WIDTH=MAXX-MINX,COUNT=layouts.length;
function create(T,scene,tex,solids,g,opt,makeActor,makeCar,toast,save){
 const root=new T.Group();root.name='world61';scene.add(root);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,8),crown=new T.IcosahedronGeometry(1,1),roof=new T.CylinderGeometry(0,1,1,4);
 const neutral=new T.MeshStandardMaterial({color:0xffffff,roughness:.88}),glass=new T.MeshStandardMaterial({color:0x536d78,roughness:.3,metalness:.25}),glow=new T.MeshStandardMaterial({color:0xf0cc90,emissive:0xf0cc90,emissiveIntensity:.3});
 const groundM=new Map();
 function ground(key){if(!groundM.has(key)){const t=tex[key]?.clone();if(t){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,1);t.needsUpdate=true}groundM.set(key,new T.MeshStandardMaterial({color:0xffffff,map:t||null,roughness:.95,vertexColors:true}))}return groundM.get(key)}
 const matrix=new T.Matrix4(),pos=new T.Vector3(),scale=new T.Vector3(),quat=new T.Quaternion(),axis=new T.Vector3(0,1,0),color=new T.Color();
 const spatial=new Map(),active=new Map(),cache=new Map(),stats={colliders:0,loaded:0,peak:0,queued:0,activeNPCs:0,logicalNPCs:0,revision:0,maxBuildMs:0};
 // Permanent contiguous roadway and underlying terrain: collision availability never depends on chunk mesh timing.
 function surface(parent,key,x,z,w,d,y,c){const geo=new T.PlaneGeometry(w,d);geo.rotateX(-Math.PI/2);const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/5,uv.getY(i)*d/5);const rgb=new T.Color(c),arr=new Float32Array(geo.attributes.position.count*3);for(let i=0;i<arr.length;i+=3){arr[i]=rgb.r;arr[i+1]=rgb.g;arr[i+2]=rgb.b}geo.setAttribute('color',new T.BufferAttribute(arr,3));const mesh=new T.Mesh(geo,ground(key));mesh.position.set(x,y,z);mesh.receiveShadow=true;parent.add(mesh);return mesh}
 const base=new T.Group();root.add(base);
 // Four terrain rectangles surround the reserved original city; no overlap with its geometry.
 const {core}=grid;
 for(const [x0,x1,z0,z1] of [[MINX,core.minX,MINZ,MAXZ],[core.maxX,MAXX,MINZ,MAXZ],[core.minX,core.maxX,MINZ,core.minZ],[core.minX,core.maxX,core.maxZ,MAXZ]])surface(base,'leafy_grass',(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,-.13,0xa4b296);
 // Full connected road surfaces use long strips, split at original core.
 for(let x=MINX;x<=MAXX;x+=STEP){const w=grid.roadWidth(x,true),segments=x>core.minX&&x<core.maxX?[[MINZ,core.minZ],[core.maxZ,MAXZ]]:[[MINZ,MAXZ]];for(const [a,b] of segments)surface(base,'asphalt_02',x,(a+b)/2,w,b-a,.015,0xffffff)}
 for(let z=MINZ;z<=MAXZ;z+=STEP){const w=grid.roadWidth(z,false),segments=z>core.minZ&&z<core.maxZ?[[MINX,core.minX],[core.maxX,MAXX]]:[[MINX,MAXX]];for(const [a,b] of segments)surface(base,'asphalt_02',(a+b)/2,z,b-a,w,.019,0xffffff)}
 // Merge coplanar strips per texture without changing repeat, normals, depth or UVs.
 function joinSurfaces(group,owned){
  const groups=new Map()
  for(const o of group.children){
   if(!o.geometry||!o.geometry.attributes.color||o.isInstancedMesh)continue
   const list=groups.get(o.material)||[];list.push(o);groups.set(o.material,list)
  }
  for(const [mat,list] of groups){
   if(list.length<2)continue
   const geo=new T.BufferGeometry(),indices=[]
   for(const name of ['position','normal','uv','color']){
    const n=list[0].geometry.attributes[name].itemSize,buf=new Float32Array(n*4*list.length)
    list.forEach((o,i)=>{
     if(name==='position'){
      o.geometry.translate(o.position.x,o.position.y,o.position.z)
      for(const j of o.geometry.index.array)indices.push(i*4+j)
     }
     buf.set(o.geometry.attributes[name].array,i*4*n)
    })
    geo.setAttribute(name,new T.BufferAttribute(buf,n))
   }
   geo.setIndex(indices);geo.computeBoundingSphere()
   const m=new T.Mesh(geo,mat);m.receiveShadow=true
   for(const o of list){
    group.remove(o);o.geometry.dispose()
    const i=owned.indexOf(o.geometry);if(i>=0)owned.splice(i,1)
   }
   group.add(m);owned.push(geo)
  }
 }
 joinSurfaces(base,[])
 // Old northern city is reached directly at z=1110 along its existing central road.
 function build(s){
  const start=performance.now(),group=new T.Group(),batch=new Map(),owned=[],colliders=[],rooms=[];group.name='world61-'+s.i;
  function put(geo,m,c,x,y,z,w,h,d,yaw=0){const key=geo.uuid+m.uuid+':'+Math.floor((x-s.x)/150);let b=batch.get(key);if(!b)batch.set(key,b={geo,m,items:[],colors:[]});matrix.compose(pos.set(x,y,z),quat.setFromAxisAngle(axis,yaw),scale.set(w,h,d));b.items.push(matrix.clone());b.colors.push(c)}
  function block(x,z,w,d,h){colliders.push({x,z,a:w/2,b:d/2,h,world61:s.i})}
  for(const [axis,v] of [['x',s.x],['z',s.z]]){
   const width=grid.roadWidth(v,axis==='x');
   const xx=axis==='x'?s.x+width/2+1.4:s.x+STEP/2,zz=axis==='x'?s.z+STEP/2:s.z+width/2+1.4;
   owned.push(surface(group,'concrete_pavers_02',xx,zz,axis==='x'?2.8:STEP-32,axis==='x'?STEP-32:2.8,.025,0xd4cbb9).geometry);
   const far=axis==='x'?s.x+STEP:s.z+STEP,offset=grid.roadWidth(far,axis==='x')/2+1.4;
   owned.push(surface(group,'concrete_pavers_02',axis==='x'?far-offset:xx,axis==='z'?far-offset:zz,axis==='x'?2.8:STEP-32,axis==='x'?STEP-32:2.8,.025,0xd4cbb9).geometry);
   const vertical=axis==='x',lanes=grid.laneCount(v,vertical)
   function stripe(across,along,w,d,color=0xe9e5d8){
    put(box,neutral,color,s.x+(vertical?across:along),.035,s.z+(vertical?along:across),vertical?w:d,.012,vertical?d:w)
   }
   // One owner per segment. Crossings clear even the widest perpendicular road.
   for(const sign of [-1,1]){
    stripe(sign*.15,150,.12,254,0xffcf62)
    stripe(sign*(width/2-.74),150,.14,254)
    for(let j=1;j<lanes/2;j++)for(let k=28;k<=272;k+=12)stripe(sign*3.5*j,k,.14,4)
    for(let k=.65;k<width/2-.9;k+=1.05)stripe(sign*k,sign===1?19:281,.48,3.5)
    for(let k=.65;k<width/2-.9;k+=1.05)stripe(sign*k,sign===1?281:19,.48,3.5)
   }
   for(let k=24;k<STEP-12;k+=36){
    const lx=s.x+(vertical?width/2+3.4:k),lz=s.z+(vertical?k:width/2+3.4)
    put(cyl,neutral,0x424c4e,lx,2.65,lz,.13,5.3,.13);block(lx,lz,.30,.30,5.3)
    put(box,glow,0xffffff,lx,5.3,lz,vertical?1.4:.4,.15,vertical?.4:1.4)
   }
   for(const k of [54,182]){
    const bx=s.x+(vertical?width/2+3.35:k),bz=s.z+(vertical?k:width/2+3.35)
    for(const y of [.47,.9])put(box,neutral,0x99714c,bx+(vertical&&y>.5?.25:0),y,bz+(!vertical&&y>.5?.25:0),vertical?(y>.5?.1:.6):2,y>.5?.34:.11,vertical?2:(y>.5?.1:.6))
    for(const j of [-.78,.78])put(box,neutral,0x384849,bx+(vertical?0:j),.26,bz+(vertical?j:0),vertical?.42:.1,.48,vertical?.1:.42)
    block(bx,bz,vertical?.66:2,vertical?2:.66,1.1)
   }
  }
  for(const line of grid.transitLines){
   if(line.z!==s.z&&line.z!==s.z+STEP)continue
   const sign=s.z===line.z?1:-1
   if(line.id===2){
     const lo=Math.max(s.x,line.stops[0][0]),hi=Math.min(s.x+STEP,line.stops.at(-1)[0])
     if(hi>lo){
      for(const rail of [-.72,.72])put(box,neutral,0x605e5c,(lo+hi)/2,.05,line.z+sign*8.75+rail,hi-lo,.026,.104)
      put(box,neutral,0x383e41,(lo+hi)/2,5.12,line.z+sign*8.75,hi-lo,.045,.045)
      for(let x=lo+8;x<hi;x+=43){
       put(cyl,neutral,0x44525c,x,2.7,line.z+sign*14.8,.11,5.4,.11);block(x,line.z+sign*14.8,.24,.24,5.4)
       put(box,neutral,0x384750,x,5.29,line.z+sign*11.55,.09,.15,6.6)
      }
     }
   }
   for(const [x,name] of line.stops){
    if(x<s.x||x>s.x+STEP)continue
    const z=line.z+sign*14.05,paint=line.id===2?0xbc563c:0x216b6e
    for(const offset of [-3,3]){
     put(cyl,neutral,paint,x+offset,1.32,z,.1,2.65,.1)
     block(x+offset,z,.23,.23,2.65)
    }
    put(box,neutral,paint,x,2.7,z-sign*.45,6.6,.17,2.35)
    put(box,neutral,0xbd9062,x,.55,z,3.4,.16,.53);block(x,z,3.4,.58,.6)
    put(box,glass,0xffffff,x,1.58,z+sign*.15,5.96,1.87,.12);block(x,z+sign*.15,6,.14,2.51)
    const cv=document.createElement('canvas');cv.width=512;cv.height=80
    const ctx=cv.getContext('2d');ctx.fillStyle=line.id===2?'#9b3629':'#135453';ctx.fillRect(0,0,512,80)
    ctx.fillStyle='white';ctx.font='bold 45px Arial';ctx.fillText(line.id+'   '+name,16,54,480)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    const face=new T.Mesh(new T.PlaneGeometry(4.1,.64),new T.MeshBasicMaterial({map}))
    face.position.set(x,2.48,z-sign*1.65);face.rotation.y=sign===1?Math.PI:0
    group.add(face);owned.push(map,face.geometry,face.material)
   }
  }
  for(const b of s.buildings){const {x,z,w,d,h}=b;put(box,neutral,b.color,x,h/2,z,w,h,d);block(x,z,w,d,h);
   put(box,neutral,0xd0c9bb,x,h+.13,z,w+.4,.26,d+.4);
   if(['villas','suburb','village','annex'].includes(b.kind))put(roof,neutral,0x745b4c,x,h+1.3,z,w*.79,2.6,d*.79,Math.PI/4);
   else{for(let y=1.8;y<h-1;y+=3.2){for(let xx=x-w/2+2;xx<x+w/2-1;xx+=3.8)for(const side of [-1,1])put(box,glass,0xffffff,xx,y,z+side*(d/2+.045),2.45,1.65,.09);for(let zz=z-d/2+2;zz<z+d/2-1;zz+=4)for(const side of [-1,1])put(box,glass,0xffffff,x+side*(w/2+.045),y,zz,.09,1.65,2.4)}}
   put(box,neutral,0x3b4546,x,1.15,z-d/2-.05,2.3,2.3,.12);
  }
  for(const v of s.venues){
   const {x,z,w,d}=v,wall=0xe3d9c4,trim=0x435456,wood=0x98734b,front=z-d/2;
   owned.push(surface(group,'concrete_pavers_02',x,z,w,d,.03,0xc2b89f).geometry);
   for(const side of [-1,1]){put(box,neutral,wall,x+side*(w/2-.12),1.6,z,.24,3.2,d);block(x+side*(w/2-.12),z,.24,d,3.2)}
   put(box,neutral,wall,x,1.6,z+d/2-.12,w,3.2,.24);block(x,z+d/2-.12,w,.24,3.2);
   const half=(w-2.4)/2;
   for(const side of [-1,1]){const xx=x+side*(1.2+half/2);put(box,neutral,wall,xx,.4,front,half,.8,.24);put(box,glass,0xffffff,xx,1.65,front,half,1.7,.16);put(box,neutral,wall,xx,2.85,front,half,.7,.24);block(xx,front,half,.24,3.2)}
   put(box,neutral,trim,x,2.85,front,2.4,.7,.24);
   const top=new T.Mesh(box,neutral);top.position.set(x,3.36,z);top.scale.set(w+.4,.22,d+.4);group.add(top);
   const cv=document.createElement('canvas');cv.width=768;cv.height=128;const ctx=cv.getContext('2d');ctx.fillStyle='#26393d';ctx.fillRect(0,0,768,128);ctx.font='bold 45px Arial';ctx.textAlign='center';ctx.fillStyle='#f4e5c7';ctx.fillText(v.name,384,80,740);const st=new T.CanvasTexture(cv);st.colorSpace=T.SRGBColorSpace;const sg=new T.PlaneGeometry(8,1.33),sm=new T.MeshBasicMaterial({map:st,side:T.DoubleSide}),sign=new T.Mesh(sg,sm);sign.position.set(x,2.85,front-.15);group.add(sign);owned.push(sg,sm,st);
   put(box,neutral,wood,x,0.6,z+3.5,5,1.2,.8);block(x,z+3.5,5,.8,1.2);
   if(v.kind==='cafe'){for(const xx of [x-5,x+5]){put(box,neutral,wood,xx,.77,z,1.6,.12,1.2);put(cyl,neutral,trim,xx,.38,z,.15,.76,.15);block(xx,z,1.6,1.2,.85);for(const side of [-1,1]){put(box,neutral,0x6e8871,xx,.45,z+side*1.1,.55,.14,.55);put(box,neutral,0x6e8871,xx,.82,z+side*1.35,.55,.7,.12)}}}
   else for(const xx of [x-6,x+6]){put(box,neutral,wood,xx,1,z,1,2,4);block(xx,z,1,4,2);for(let yy=.6;yy<1.8;yy+=.45)for(let zz=z-1.5;zz<=z+1.5;zz+=.5)put(box,neutral,0xcab27b,xx,yy,zz,1.06,.25,.3)}
   rooms.push({v,top,serviceX:x,serviceZ:z+2.1});
  }
  for(const t of s.trees){put(cyl,neutral,0x65503b,t.x,t.h*.3,t.z,.28,t.h*.6,.28);block(t.x,t.z,.5,.5,t.h*.6);for(let i=0;i<3;i++)put(crown,neutral,0x476a43,t.x+Math.cos(i*2.1)*t.h*.13,t.h*(.66+i*.08),t.z+Math.sin(i*2.1)*t.h*.13,t.h*.32,t.h*.35,t.h*.32)}
  for(const f of s.fields)for(let x=f.x-f.w/2;x<f.x+f.w/2;x+=5)put(box,neutral,0x9a864d,x,.015,f.z,2.6,.03,f.d);
  for(const f of s.features){if(f.kind==='lake'){owned.push(surface(group,'leafy_grass',f.x,f.z,f.w,f.d,.03,0x397c90).geometry);block(f.x,f.z,f.w,f.d,.3)}else{put(crown,neutral,0x777e70,f.x,17,f.z,35,22,35);block(f.x,f.z,70,70,37)}}
  joinSurfaces(group,owned)
  for(const b of batch.values()){const mesh=new T.InstancedMesh(b.geo,b.m,b.items.length);b.items.forEach((v,i)=>{mesh.setMatrixAt(i,v);mesh.setColorAt(i,color.setHex(b.colors[i]))});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh)}
  root.add(group);group.updateMatrixWorld(true);group.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false});group.visible=false;
  stats.maxBuildMs=Math.max(stats.maxBuildMs,performance.now()-start);
  return {group,colliders,owned,s,rooms};
 }
 function index(a,adding){
  for(const o of a.colliders){
   for(let x=Math.floor((o.x-o.a)/16);x<=Math.floor((o.x+o.a)/16);x++)
   for(let z=Math.floor((o.z-o.b)/16);z<=Math.floor((o.z+o.b)/16);z++){
    const k=x+','+z,b=spatial.get(k)
    if(adding){if(b)b.push(o);else spatial.set(k,[o])}
    else if(b){const j=b.indexOf(o);if(j>=0)b.splice(j,1);if(!b.length)spatial.delete(k)}
   }
  }
  stats.colliders+=a.colliders.length*(adding?1:-1)
 }
 function activate(i){let a=cache.get(i);if(!a){a=build(layouts[i]);cache.set(i,a)}if(active.has(i))return;a.group.visible=true;for(const m of a.group.children)if(m.isInstancedMesh)globalThis.__aysuVisibility61?.attach(m);index(a,true);solids.push(...a.colliders);active.set(i,a);stats.revision++}
 function deactivate(i,a){a.group.visible=false;for(const m of a.group.children)if(m.isInstancedMesh)globalThis.__aysuVisibility61?.detach(m);index(a,false);active.delete(i);stats.revision++}
 function evict(i,a){root.remove(a.group);for(const o of a.group.children)if(o.isInstancedMesh)o.dispose();for(const resource of a.owned)resource.dispose();if(cache.get(i)===a)cache.delete(i)}
 const pool=Array.from({length:24},(_,i)=>{const a=makeActor(i%4,(i*3)%8);a.root.visible=false;scene.add(a.root);return {a,id:null,clock:0}});
 // Traffic uses the existing vehicle factory, with a bounded pool and deterministic lane circuits.
 const traffic=Array.from({length:8},(_,i)=>{
  const a=makeCar([0x526978,0x977a63,0x52595d,0xbcbab0][i%4],['coupe','pickup','van','suv','touring','classic','gt','wagon'][i%8]);
  const wheels=a.children.filter(o=>o.name==='wheel'),corner=new T.Vector3();a.updateMatrixWorld(true);
  let bottom=Infinity;
  function measure(root){root.traverse(o=>{if(!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(!b)return;for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){corner.set(x,y,z).applyMatrix4(o.matrixWorld);bottom=Math.min(bottom,corner.y)}})}
  for(const wheel of wheels){measure(wheel);wheel.rotation.order='YXZ'}
  if(!Number.isFinite(bottom))measure(a)
  const groundOffset=Number.isFinite(bottom)?-.0-bottom:0;
  scene.add(a);a.visible=false;return {a,id:null,wheels,groundOffset,lastX:null,lastZ:null};
 });
 // Select residents of active cells at 5 Hz. Advance only assigned slots
 // at the simulation rate, avoiding per-tick pose/sort/slice allocations.
 let trafficScan=Infinity
 const initial={}
 function updateTraffic(dt){
  trafficScan+=dt
  if(trafficScan>=.2){
   trafficScan=0
   const candidates=[]
   for(const {s} of active.values()){
    const n=['business','retail','residential','leisure'].includes(s.theme[0])?3:1
    for(let i=0;i<n;i++){
     const id=s.i*4+i+1,slot=traffic.find(t=>t.id===id)
     const limit=8+i%3*2,metres=trafficTime*limit+s.i*79+i*173
     const p=slot?slot.pose:grid.lanePose(s,metres,initial)
     const d=(p.x-g.x)**2+(p.z-g.z)**2
     if(slot?d<90000:d<67600&&d>=900)candidates.push({id,slot,limit,metres,s,d})
    }
   }
   candidates.sort((a,b)=>a.d-b.d)
   candidates.length=Math.min(candidates.length,opt.traffic===0?2:opt.traffic===1?4:8)
   for(const slot of traffic)if(slot.id&&!candidates.some(c=>c.slot===slot)){
    slot.id=null;slot.a.visible=false
   }
   for(const c of candidates)if(!c.slot){
     const slot=traffic.find(t=>!t.id)
     slot.id=c.id;slot.s=c.s;slot.limit=c.limit;slot.metres=c.metres
     slot.pose=grid.lanePose(c.s,c.metres,slot.pose);slot.speed=c.limit
     slot.a.visible=true
   }
   stats.activeTraffic=candidates.length
  }
  for(const slot of traffic)if(slot.id){
   const travelled=grid.laneAdvance(slot,slot.s,dt,g,traffic)
   for(const wheel of slot.wheels)wheel.rotation.x=(wheel.rotation.x+travelled/.346)%(2*Math.PI)
   slot.a.position.set(slot.pose.x,slot.groundOffset+.02,slot.pose.z)
   slot.a.rotation.y=slot.pose.yaw
  }
 }
 function roomAt(x,z){for(const a of active.values())for(const r of a.rooms)if(Math.abs(x-r.v.x)<r.v.w/2&&Math.abs(z-r.v.z)<r.v.d/2)return r;return null}
 function interact(){if(g.drive||g.cruise)return false;const r=roomAt(g.x,g.z);if(!r||Math.hypot(g.x-r.serviceX,g.z-r.serviceZ)>2.3)return false;const price=r.v.kind==='cafe'?18:8;if(g.money<price){toast('Недостаточно денег');return true}g.money-=price;if(r.v.kind==='cafe'){g.food=Math.min(100,g.food+25);g.energy=Math.min(100,g.energy+10);toast('Кофе и закуска · −'+price)}else{g.bag??={};g.bag.apple=(g.bag.apple||0)+1;toast('Яблоко добавлено в рюкзак · −'+price)}save();return true}
 function trafficBlocked(x,z,r){return traffic.some(s=>{if(!s.id||!s.a.visible)return false;const dx=x-s.a.position.x,dz=z-s.a.position.z,c=Math.cos(s.a.rotation.y),k=Math.sin(s.a.rotation.y);return Math.abs(dx*c-dz*k)<r+1.05&&Math.abs(dx*k+dz*c)<r+2.4})}
 let trafficTime=0,last=-999,queue=[],scan=0,populationScan=Infinity;const desired=new Set();
 function stream(){
  const current=grid.cell(g.x,g.z),cur=current?.i??-1;
  if(cur!==last){last=cur;desired.clear();scan=.2;
   if(current){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const ix=current.ix+dx,iz=current.iz+dz;if(grid.valid(ix,iz)){const c=layouts[grid.id(ix,iz)];if(!c.excluded)desired.add(c.i)}}}
   const distance=i=>Math.hypot(layouts[i].x+150-g.x,layouts[i].z+150-g.z);
   const prior=stats.revision
   for(const [i,a] of active)if(!desired.has(i))deactivate(i,a)
   if(prior!==stats.revision){
    let n=0
    for(const o of solids)if(o.world61===undefined||desired.has(o.world61))solids[n++]=o
    solids.length=n
   }
   queue=[...desired].filter(i=>!active.has(i)).sort((a,b)=>(a===cur?-1:b===cur?1:distance(a)-distance(b)));
   for(const [i,a] of cache)if(!active.has(i)&&distance(i)>950)evict(i,a);
  }
  // One chunk per frame, prioritise current chunk; construction time measured explicitly.
  if(queue.length){activate(queue.shift());scan=.2;}
  stats.loaded=active.size;stats.peak=Math.max(stats.peak,active.size);stats.queued=queue.length;stats.cached=cache.size;
 }
 function advance(dt,t){
  populationScan+=dt;if(populationScan>=2){populationScan=0;stats.logicalNPCs=layouts.reduce((n,s)=>n+population(s,g.time,opt.rain),0);}
  scan+=dt;if(scan>=.2){scan=0;const candidates=[];const existing=new Set(pool.filter(s=>s.id).map(s=>s.id));
   for(const {s} of active.values()){const n=population(s,g.time,opt.rain);for(let i=0;i<n;i++){const p=s.people[i],v=position(s,p,g.time,g.day),dist=Math.hypot(v.x-g.x,v.z-g.z);if(dist<(existing.has(p.id)?260:220)&&(existing.has(p.id)||dist>=15))candidates.push({p,v,dist})}}
   candidates.sort((a,b)=>a.dist-b.dist);const capacity=opt.crowd===0?6:opt.crowd===1?12:24;const selected=candidates.slice(0,capacity);stats.nearbyEligibleNPCs=candidates.length;
   for(const slot of pool){const match=selected.find(o=>o.p.id===slot.id);if(!match){slot.id=null;slot.a.root.visible=false}}
   for(const item of selected){let slot=pool.find(p=>p.id===item.p.id);if(!slot){slot=pool.find(p=>!p.id);if(!slot)continue;slot.id=item.p.id;slot.a.root.position.set(item.v.x,0,item.v.z)}slot.target=item.v;slot.dist=item.dist;slot.a.root.visible=true;slot.a.root.rotation.y=item.v.yaw;slot.a.root.name=item.p.role}
   stats.activeNPCs=pool.filter(s=>s.id&&s.a.root.visible).length;
  }
  trafficTime+=dt;updateTraffic(dt);
 }
 function present(dt,t){
  for(const a of active.values())for(const r of a.rooms)r.top.visible=!(Math.abs(g.x-r.v.x)<r.v.w/2&&Math.abs(g.z-r.v.z)<r.v.d/2);
  for(const slot of pool)if(slot.id){const p=slot.a.root.position,v=slot.target,f=Math.min(1,dt*3);p.x+=(v.x-p.x)*f;p.z+=(v.z-p.z)*f;slot.clock+=dt;if(slot.clock>=(slot.dist<25?.05:.2)){slot.a.animate(slot.clock,t,1,false,'walk');slot.clock=0}}
 }
 async function warm(renderer,camera,progress){
  const c=camera.clone(),previous=renderer.getRenderTarget(),changed=[];
  let passes=0;
  try{
   renderer.setRenderTarget(null);
   // Compile one real scene per material family. Variations in instance counts,
   // colors or building heights share the same GPU pipeline.
   const samples=[layouts.find(s=>s.venues[0]?.kind==='cafe'),layouts.find(s=>s.venues[0]?.kind==='grocery'),layouts.find(s=>s.features[0]?.kind==='lake'),layouts.find(s=>s.features[0]?.kind==='hills')]
   for(const sample of samples){
    const i=sample.i,a=build(sample),z=sample.z+45
    a.group.visible=true;
    c.position.set(a.s.x+35,20,z-46);c.lookAt(a.s.x+60,5,z);c.updateMatrixWorld(true);
    for(let j=0;j<4;j++){const slot=pool[j];changed.push(slot);slot.a.root.position.set(a.s.x+12+j%4*2,0,z-8+j*3);slot.a.root.visible=true}
    try{if(renderer.compileAsync)await renderer.compileAsync(scene,c);else renderer.compile(scene,c);renderer.render(scene,c);passes++;}
    finally{for(const slot of changed)slot.a.root.visible=false;changed.length=0;evict(i,a)}
    progress?.(passes,samples.length);
    await new Promise(requestAnimationFrame);
   }
  }finally{for(const slot of changed)slot.a.root.visible=false;renderer.setRenderTarget(previous);}
  return passes;
 }
 function update(dt,t){stream();advance(dt,t);present(dt,t)}
 return {spatial,stream,advance,present,update,stats,active,cache,pool,traffic,warm,trafficBlocked,roomAt,interact};
}
const old=globalThis.__aysuRegion;
if(old){const insideOld=old.inside,mapOld=old.map;old.inside=(x,z)=>insideOld(x,z)||inside(x,z);old.map=(...args)=>{mapOld(...args);map(...args)};for(const v of grid.stops61)old.publicRows.push([v.id,v.name,v.sym,v.x,v.z]);for(const s of districts){old.points.push(s.point);old.publicRows.push([s.point.id,s.point.name,s.point.sym,s.point.x,s.point.z])}for(const s of layouts)for(const v of s.venues){old.publicRows.push([v.id,v.name,v.kind==='cafe'?'Coffee':'Store',v.x,v.z]);}}
const api={START,END,WIDTH,STEP,COUNT,layouts,districts,inside,position,population,create,route:grid.route,road:grid.road};
globalThis.__aysuWorld61=api;if(typeof module!=='undefined')module.exports=api;
})();