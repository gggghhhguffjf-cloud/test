import zipfile,io
from pathlib import Path
root=Path('release')
with zipfile.ZipFile(io.BytesIO(Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes())) as z:
 assert z.testzip() is None
 z.extractall(root)
p=root/'game.js';s=p.read_text()
assert '6.0.0-preview.1' in s
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
# Fast path for collision queries contained by a single grid cell.
sub("        const a=[];for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++){",
"""        const x0=Math.floor((x-r)/16),x1=Math.floor((x+r)/16),z0=Math.floor((z-r)/16),z1=Math.floor((z+r)/16);
        if(x0===x1&&z0===z1)return collisionGrid60.get(x0+','+z0)||[];
        const a=[];for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){""")
p.write_text(s.replace('6.0.0-preview.1','6.0.0-preview.2'))
p=root/'index.html';p.write_text(p.read_text().replace('6.0.0-preview.1','6.0.0-preview.2'))
rp=root/'assets/region49.js';region=rp.read_text()
def rs(a,b):
 global region
 assert region.count(a)==1,(a[:150],region.count(a))
 region=region.replace(a,b)
# Same shader properties; store the original linear RGB per instance.
rs(' function ground(group,key,x,z,w,d,y,color){',""" const neutral=mat(0xffffff), flat=new Set([material.trim,material.dark,material.white,material.bark,material.leaf,material.stone,material.roof]);
 const groundMaterials=new Map();
 function ground(group,key,x,z,w,d,y,color){""")
a=region.index('  const t=tex[key]?.clone();')
b=region.index(' function load(i){',a)
region=region[:a]+"""  if(!group.userData.ground)group.userData.ground=new Map();
  let batch=group.userData.ground.get(key);
  if(!batch){batch={p:[],n:[],uv:[],c:[]};group.userData.ground.set(key,batch);}
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,u=w/5,v=d/5;
  const col=new T.Color(color);
  const corners=[[x0,y,z0,0,v],[x0,y,z1,0,0],[x1,y,z0,u,v],[x1,y,z1,u,0]];
  for(const i of [0,1,2,2,1,3]){const a=corners[i];batch.p.push(a[0],a[1],a[2]);batch.n.push(0,1,0);batch.uv.push(a[3],a[4]);batch.c.push(col.r,col.g,col.b);}
 }
 function flushGround(group){
  for(const [key,b] of group.userData.ground){
   let m=groundMaterials.get(key);
   if(!m){
    const t=tex[key]?.clone();if(t){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,1);t.needsUpdate=true;}
    m=mat(0xffffff,{map:t||null,vertexColors:true});groundMaterials.set(key,m);
   }
   const geo=new T.BufferGeometry();
   for(const [name,arr,size] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2],['color',b.c,3]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
   geo.computeBoundingSphere();const mesh=new T.Mesh(geo,m);mesh.receiveShadow=true;group.add(mesh);group.userData.owned.push(geo);
  }
  delete group.userData.ground;
 }
"""+region[b:]
rs("   const key=m.uuid+geo.uuid+':'+Math.floor(x/72)+':'+Math.floor(z/72);\n   if(!batches.has(key))batches.set(key,{m,geo,items:[]});\n   matrix.compose(pos.set(x,y,z),rot.setFromAxisAngle(axis,yaw),scale.set(w,h,d));\n   batches.get(key).items.push(matrix.clone());",
"""   const colored=flat.has(m),original=m,base=colored?neutral:m;
   // Three 160m strips, not a 72m checkerboard. A sector is already 144m deep.
   const tile=Math.min(2,Math.max(0,Math.floor((x+WIDTH/2)/160)));
   const key=base.uuid+geo.uuid+':'+tile;
   if(!batches.has(key))batches.set(key,{m:base,geo,items:[],colors:colored?[]:null});
   matrix.compose(pos.set(x,y,z),rot.setFromAxisAngle(axis,yaw),scale.set(w,h,d));
   const batch=batches.get(key);batch.items.push(matrix.clone());if(colored)batch.colors.push(original.color);
""")
rs("  for(const {m,geo,items} of batches.values()){\n   const mesh=new T.InstancedMesh(geo,m,items.length);items.forEach((v,j)=>mesh.setMatrixAt(j,v));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh);",
"""  flushGround(group);
  for(const {m,geo,items,colors} of batches.values()){
   const mesh=new T.InstancedMesh(geo,m,items.length);items.forEach((v,j)=>{mesh.setMatrixAt(j,v);if(colors)mesh.setColorAt(j,colors[j]);});mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh);""")
# Remove allocation in per-frame streaming when the player stays inside one sector.
rs("  const wanted=new Set();\n  if(z>START-STEP*1.5){for(let i=Math.max(0,cur-1);i<=Math.min(COUNT-1,cur+2);i++)wanted.add(i);}\n  if(cur!==last){stats.revision=(stats.revision||0)+1;for(const [i,a] of active)if(!wanted.has(i))unload(i,a);for(const i of wanted)load(i);last=cur;}\n  stats.loaded=active.size;stats.buildings=[...active.values()].reduce((n,a)=>n+a.s.buildings.length,0);",
"""  if(cur!==last){
   const wanted=new Set();
   if(z>START-STEP*1.5){for(let i=Math.max(0,cur-1);i<=Math.min(COUNT-1,cur+2);i++)wanted.add(i);}
   stats.revision=(stats.revision||0)+1;
   for(const [i,a] of active)if(!wanted.has(i))unload(i,a);
   for(const i of wanted)load(i);
   last=cur;stats.loaded=active.size;stats.buildings=0;for(const a of active.values())stats.buildings+=a.s.buildings.length;
  }""")
rp.write_text(region)
print('Regional batch consolidation: preserved meshes, colors and UV density; coarse strips, shared ground materials, allocation-free steady-state streaming')
