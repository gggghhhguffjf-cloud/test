// Aysu regional expansion. Pure layout and shared collision/render coordinates.
(() => {
const START=246, STEP=144, WIDTH=480, COUNT=6, END=START+STEP*COUNT;
const zones=[
 ['river','Речной проспект',0x8e8b7d, 'Пешеходная площадь у начала новой магистрали.'],
 ['finance','Деловой квартал',0x7a9299,'Северная деловая площадь с башнями и фонтаном.'],
 ['night','Неоновый квартал',0x555a70,'Площадь «Спектр»: световые фасады и ночные вывески.'],
 ['industry','Промышленная зона',0x82786e,'Старый грузовой двор и складская инфраструктура.'],
 ['villas','Загородный квартал',0xa5a18b,'Тихая площадь среди загородных домов.'],
 ['forest','Лесной рубеж',0x777b68,'Каменный обелиск на краю леса.']
];
const points=zones.map((q,i)=>({id:'region-'+q[0],name:q[1],sym:'MapPin',x:28,z:START+STEP*i+22,description:q[3]}));
const publicRows=points.map(p=>[p.id,p.name,p.sym,p.x,p.z]);
function inside(x,z){return z>=START-2 && z<=END-1 && Math.abs(x)<=WIDTH/2-1;}
function layout(i){
 const z=START+i*STEP, q=zones[i], buildings=[], trees=[];
 let seed=(((i+1)*1723)^0x493f)>>>0;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 const blocks=[-180,-60,60,180];
 for(const x of blocks)for(const dz of [48,106]){
  if(i===5){for(let j=0;j<10;j++)trees.push({x:x+(rand()-.5)*75,z:z+dz+(rand()-.5)*35,h:5+rand()*7});continue;}
  if(i===3){
   buildings.push({x,z:z+dz,w:65+rand()*12,d:25+rand()*9,h:8+rand()*5,kind:'warehouse'});
  }else if(i===4){
   for(const off of [-27,0,27])buildings.push({x:x+off,z:z+dz,w:15+rand()*4,d:15,h:4.5+rand()*2,kind:'house'});
  }else{
   for(const off of [-22,22])buildings.push({x:x+off,z:z+dz,w:24+rand()*9,d:22+rand()*8,h:i===1?26+rand()*47:i===2?12+rand()*22:9+rand()*12,kind:i===1?'tower':i===2?'neon':'block'});
  }
  for(let j=0;j<3;j++)trees.push({x:x-38+j*38,z:z+dz+20,h:4+rand()*4});
 }
 return {i,z,q,buildings,trees,point:points[i]};
}
const layouts=Array.from({length:COUNT},(_,i)=>layout(i));
function map(ctx,rect,px,pz,mini,k,g){
 for(const s of layouts){
  if(mini&&(g.z<s.z-60||g.z>s.z+STEP+60))continue;
  rect(-WIDTH/2,s.z,WIDTH,STEP,s.i===5?'#456549':s.i===3?'#655e54':'#4a5850');
  for(const x of [-120,0,120])rect(x-(x===0?8:5),s.z,x===0?16:10,STEP,'#a4a69c');
  rect(-WIDTH/2,s.z+4,WIDTH,10,'#a4a69c');
  for(const b of s.buildings)rect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,'#26363b');
  if(!mini){
    ctx.fillStyle='#cbd8cf';ctx.font='bold 11px Arial';ctx.textAlign='left';ctx.fillText(s.q[1],px(-230),pz(s.z+30));
  }
 }
}
function create(T,scene,tex,solids,g,opt,toast,save){
 const active=new Map(), stats={loaded:0,peak:0,buildings:0,discoveries:0};
 const box=new T.BoxGeometry(1,1,1), cylinder=new T.CylinderGeometry(1,1,1,10), roofGeo=new T.CylinderGeometry(0,1,1,4,1);
 const matrix=new T.Matrix4(), pos=new T.Vector3(),scale=new T.Vector3(),rot=new T.Quaternion(),axis=new T.Vector3(0,1,0);
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.84,...extra});
 const material={
  trim:mat(0xb4b0a5), window:mat(0x425d69,{metalness:.25,roughness:.25}),
  dark:mat(0x343a3c), white:mat(0xd8d4bf), neon:mat(0x8e67a7,{emissive:0x6936aa,emissiveIntensity:1.2}),
  bark:mat(0x5c4734),leaf:mat(0x416343),stone:mat(0x96918a),roof:mat(0x61564d),metal:mat(0x647074,{metalness:.45}),
 };
 function ground(group,key,x,z,w,d,y,color){
  const t=tex[key]?.clone();if(t){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/5,d/5);t.needsUpdate=true;}
  const m=mat(color,{map:t||null}); const mesh=new T.Mesh(new T.PlaneGeometry(w,d),m);
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);
  group.userData.owned.push(mesh.geometry,m);if(t)group.userData.owned.push(t);
 }
 function load(i){
  if(active.has(i)||i<0||i>=COUNT)return;
  const s=layouts[i],group=new T.Group(),colliders=[],batches=new Map();
  group.name='region-'+s.q[0];group.userData.owned=[];
  const wall=mat(s.q[2],{map:tex.plastered_wall_02||null});group.userData.owned.push(wall);
  const glow=mat(0xe3b575,{emissive:0xe2a859,emissiveIntensity:.12});group.userData.owned.push(glow);
  function put(m,x,y,z,w,h,d,geo=box,yaw=0){
   const key=m.uuid+geo.uuid;
   if(!batches.has(key))batches.set(key,{m,geo,items:[]});
   matrix.compose(pos.set(x,y,z),rot.setFromAxisAngle(axis,yaw),scale.set(w,h,d));
   batches.get(key).items.push(matrix.clone());
  }
  function solid(x,z,w,d,h){const o={x,z,a:w/2,b:d/2,h,region:i};solids.push(o);colliders.push(o);}
  ground(group,'leafy_grass',0,s.z+STEP/2,WIDTH,STEP,-.13,0xa7ad95);
  for(const x of [-120,0,120]){
   const w=x===0?16:10;
   ground(group,'asphalt_02',x,s.z+STEP/2,w,STEP,.015,0xffffff);
   for(const side of [-1,1])ground(group,'concrete_pavers_02',x+side*(w/2+1.4),s.z+STEP/2,2.8,STEP,.025,0xd7d4c9);
   for(let zz=s.z+13;zz<s.z+STEP-3;zz+=9)put(material.white,x,.035,zz,.12,.012,4);
   for(let zz=s.z+20;zz<s.z+STEP;zz+=28){
    put(material.dark,x+w/2+1.4,2.6,zz,.16,5.2,.16,cylinder);
    put(glow,x+w/2+.4,5.2,zz,1.9,.12,.45);
   }
  }
  ground(group,'asphalt_02',0,s.z+4,WIDTH,10,.019,0xffffff);
  for(let xx=-230;xx<230;xx+=9)if(Math.abs(xx)>10&&Math.abs(Math.abs(xx)-120)>8)put(material.white,xx,.039,s.z+4,4,.012,.13);
  for(const b of s.buildings){
   const {x,z,w,d,h,kind}=b;
   put(wall,x,h/2,z,w,h,d);solid(x,z,w,d,h);
   put(material.trim,x,h+.18,z,w+.65,.36,d+.65);
   if(kind==='house'){
    put(material.roof,x,h+1.35,z,w*.78,2.6,d*.78,roofGeo,Math.PI/4);
   }else{
    put(material.dark,x,h+.55,z,w*.43,.8,d*.37);
    put(material.metal,x+w*.2,h+1.1,z,.8,1.7,.8,cylinder);
   }
   const floors=Math.max(1,Math.floor(h/3.1)),cols=Math.max(2,Math.floor(w/3.8)),sideCols=Math.max(2,Math.floor(d/4));
   for(let f=0;f<floors;f++){
    const yy=1.65+f*3.1;if(yy+1>h)break;
    for(const side of [-1,1]){
     for(let j=0;j<cols;j++){
      const xx=x-w/2+(j+.5)*w/cols,zz=z+side*(d/2+.045);
      put(material.trim,xx,yy,zz,2.55,2.14,.12);
      put((j+f+i)%7===0?glow:material.window,xx,yy,zz+side*.075,2.28,1.85,.06);
      put(material.dark,xx,yy,zz+side*.12,.07,1.85,.05);
     }
     for(let j=0;j<sideCols;j++){
      const zz=z-d/2+(j+.5)*d/sideCols,xx=x+side*(w/2+.055);
      put(material.trim,xx,yy,zz,.14,2.14,2.5);
      put(material.window,xx+side*.08,yy,zz,.05,1.85,2.2);
     }
     if(kind==='tower'||kind==='neon')put(kind==='neon'?material.neon:material.trim,x,yy-1.35,z+side*(d/2+.1),w,.12,.19);
    }
   }
   put(material.dark,x,1.25,z-d/2-.14,2.6,2.5,.24);
   put(material.trim,x,2.8,z-d/2-.8,4.6,.19,1.6);
  }
  // Separate trunks and multiple irregular foliage clusters; prototype trees for new region only.
  const crownGeo=new T.IcosahedronGeometry(1,2);group.userData.owned.push(crownGeo);
  for(const tr of s.trees){
   const h=tr.h,x=tr.x,z=tr.z;
   put(material.bark,x,h*.3,z,.25,h*.6,.25,cylinder);solid(x,z,.55,.55,h*.6);
   for(let j=0;j<5;j++){const a=j*2.4;put(material.leaf,x+Math.cos(a)*h*.14,h*.65+j*.04*h,z+Math.sin(a)*h*.14,h*.24,h*.32,h*.24,crownGeo);}
  }
  const p=s.point;
  ground(group,'concrete_pavers_02',p.x,p.z,18,17,.03,0xd7d4c9);
  for(const side of [-1,1]){
   put(material.roof,p.x+side*5,.48,p.z,2.8,.16,.64);
   put(material.dark,p.x+side*5-.9,.23,p.z,.15,.48,.48);
   put(material.dark,p.x+side*5+.9,.23,p.z,.15,.48,.48);
   solid(p.x+side*5,p.z,2.8,.64,.65);
  }
  put(material.stone,p.x,1,p.z+5,1.9,2,1.9);
  put(i===2?material.neon:material.metal,p.x,2.75,p.z+5,.85,1.5,.85,cylinder);
  solid(p.x,p.z+5,1.9,1.9,3.5);
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=200;
  const c=canvas.getContext('2d');c.fillStyle=i===2?'#302039':'#233b3b';c.fillRect(0,0,1024,200);c.strokeStyle='#d5c5a6';c.lineWidth=7;c.strokeRect(15,15,994,170);c.font='bold 69px Arial';c.textAlign='center';c.fillStyle='#fff1dc';c.fillText(s.q[1],512,122,940);
  const signTex=new T.CanvasTexture(canvas);signTex.colorSpace=T.SRGBColorSpace;
  const signMat=new T.MeshBasicMaterial({map:signTex,side:T.DoubleSide}),signGeo=new T.PlaneGeometry(8,1.56),sign=new T.Mesh(signGeo,signMat);
  sign.position.set(p.x,2.65,p.z+3.8);group.add(sign);group.userData.owned.push(signTex,signMat,signGeo);
  for(const {m,geo,items} of batches.values()){
   const mesh=new T.InstancedMesh(geo,m,items.length);items.forEach((v,j)=>mesh.setMatrixAt(j,v));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh);
  }
  scene.add(group);active.set(i,{group,colliders,glow,s});stats.loaded=active.size;stats.peak=Math.max(stats.peak,active.size);
  stats.buildings=[...active.values()].reduce((n,a)=>n+a.s.buildings.length,0);
 }
 function unload(i,a){scene.remove(a.group);for(const o of a.colliders){const j=solids.indexOf(o);if(j>=0)solids.splice(j,1);}for(const r of a.group.userData.owned)r.dispose();for(const child of a.group.children)if(child.isInstancedMesh)child.dispose();active.delete(i);}
 let last=-99;
 function update(x,z,day){
  const cur=Math.floor((z-START)/STEP);
  const wanted=new Set();
  if(z>START-STEP*1.5){for(let i=Math.max(0,cur-1);i<=Math.min(COUNT-1,cur+2);i++)wanted.add(i);}
  if(cur!==last){for(const [i,a] of active)if(!wanted.has(i))unload(i,a);for(const i of wanted)load(i);last=cur;}
  stats.loaded=active.size;stats.buildings=[...active.values()].reduce((n,a)=>n+a.s.buildings.length,0);
  for(const a of active.values())a.glow.emissiveIntensity=.12+(1-day)*1.6;
  if(!g.drive&&!g.cruise&&!g.regionSeen)g.regionSeen={};
  if(!g.drive&&!g.cruise)for(const p of points){
   if(Math.hypot(x-p.x,z-p.z)<3&&!g.regionSeen?.[p.id]){
    g.regionSeen??={};g.regionSeen[p.id]=true;g.cash=(g.cash||0);stats.discoveries++;
    toast('Открыто: '+p.name+' · '+p.description,6500);save();
   }
  }
 }
 update(g.x,g.z,1);
 return {update,stats,active};
}
globalThis.__aysuRegion={START,END,WIDTH,COUNT,STEP,points,publicRows,layouts,inside,map,create};
})();