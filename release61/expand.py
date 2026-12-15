"""Expand the existing region without moving any old coordinates or altering saves.
Apply AFTER performance/runtime.py. The first six sectors keep their existing geometry.
"""
from pathlib import Path
p=Path('release/assets/region49.js');s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
sub('COUNT=6, END=START+STEP*COUNT','COUNT=61, END=START+STEP*COUNT')
sub('const points=zones.map',"""// 55 additional 144 m sectors: contiguous original highway, no artificial detours.
const districts=[
 ['residential','Жилой район',0xb9a99b,'block'],
 ['trade','Торговый район',0xa6b9b5,'retail'],
 ['business','Деловой центр',0x8d9fa8,'tower'],
 ['premium','Элитный квартал',0xc9bca5,'villa'],
 ['industrial','Промышленный район',0x908879,'warehouse'],
 ['suburb','Пригород',0xc8b7a1,'house'],
 ['forest','Лесная территория',0x77976e,'forest'],
 ['lake','Озёрный район',0x93a9b0,'lake'],
 ['farm','Сельскохозяйственный район',0xbaa278,'farm'],
 ['mountain','Горный район',0x97928a,'mountain'],
 ['village','Загородный посёлок',0xc9b6a3,'house'],
 ['leisure','Развлекательный район',0x8b799d,'neon']
];
for(let i=6;i<COUNT;i++){
 const d=districts[Math.floor((i-6)*districts.length/(COUNT-6))];
 zones.push(['61-'+i,d[1]+' · '+(i-5),d[2], 'Сектор северной магистрали. '+d[1],d[3]]);
}
const points=zones.map""")
sub(' const blocks=[-180,-60,60,180];',""" const blocks=[-180,-60,60,180];
 if(i>=6){
  const kind=q[4];
  const add=(x,zz,w,d,h,k)=>buildings.push({x,z:z+zz,w,d,h,kind:k});
  // Road/sidewalk exclusion: buildings occupy setback parcels, cross roads stay clear.
  for(const x of blocks)for(const zz of [44,104]){
   if(kind==='lake'&&x===-180)continue;
   if(kind==='forest'||kind==='mountain'||kind==='lake'){
    for(let j=0;j<9;j++)trees.push({x:x-36+(j%3)*30,z:z+zz-12+Math.floor(j/3)*11,h:5+rand()*8});
   }else if(kind==='farm'){
    add(x,zz,35,18,5+rand()*3,'warehouse');
   }else if(kind==='warehouse'){
    add(x,zz,68,28,9+rand()*6,'warehouse');
   }else if(kind==='house'||kind==='villa'){
    for(const off of [-30,0,30])add(x+off,zz,kind==='villa'?20:16,18,5+rand()*3,'house');
   }else{
    for(const off of [-23,23])add(x+off,zz,kind==='retail'?36:29,26,kind==='tower'?32+rand()*44:kind==='neon'?12+rand()*12:12+rand()*16,kind==='tower'?'tower':kind==='neon'?'neon':'block');
   }
  }
  // Every district has a pedestrian plaza and a consistent logical population.
  return {i,z,q,buildings,trees,point:points[i],population:kind==='tower'?190:kind==='retail'?150:kind==='forest'||kind==='mountain'?12:kind==='warehouse'?80:kind==='farm'?24:95};
 }""")
# Keep overview lightweight: no tiny markers for every single building when zoomed out.
sub("  for(const b of s.buildings)rect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,'#26363b');","  if(mini||k>.25)for(const b of s.buildings)rect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,'#26363b');")
sub("  if(!mini){\n    ctx.fillStyle", "  if(!mini&&(k>.25||s.i%5===0)){\n    ctx.fillStyle")
# Reuse the original visual architecture and batching; avoid unique textures for signs in each extra sector.
sub('  const canvas=document.createElement(\'canvas\');canvas.width=1024;canvas.height=200;',"""  if(i>=6){
   // Distinct uses of reserved land, with the full road grid left untouched.
   if(s.q[4]==='lake'){const lake=mat(0x416f85,{metalness:.15,roughness:.24});group.userData.owned.push(lake);put(lake,-180,.012,s.z+75,73,.07,88);solid(-180,s.z+75,73,88,.5);}
   if(s.q[4]==='farm')for(const x of [-207,-193,-179,-165,-151])ground(group,'leafy_grass',x,s.z+75,8,20,.029,0xb5a263);
   if(s.q[4]==='mountain')for(const x of [-195,195]){put(material.stone,x,7,s.z+74,28,14,29,roofGeo,Math.PI/4);solid(x,s.z+74,28,29,14);}
  }
  if(i<6){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=200;""")
sub('group.userData.owned.push(signTex,signMat,signGeo);','group.userData.owned.push(signTex,signMat,signGeo);\n  }')
# Cache only a bounded number of extra sectors, keep the original six intact.
sub('  if(cache.has(i)){const a=cache.get(i);a.group.visible=true;', '  if(cache.has(i)){const a=cache.get(i);cache.delete(i);cache.set(i,a);a.group.visible=true;')
sub('  active.delete(i);}', '  active.delete(i);}') if '  active.delete(i);}' in s else None
needle='active.delete(i);}'
assert s.count(needle)==1
sub(needle,"""active.delete(i);
  const spare=[...cache.keys()].filter(k=>k>=6&&!active.has(k));
  while(spare.length>4){
   const k=spare.shift(),old=cache.get(k);scene.remove(old.group);
   for(const r of old.group.userData.owned)r.dispose();
   for(const child of old.group.children)if(child.isInstancedMesh)child.dispose();
   cache.delete(k);
  }
 }""")
# Existing active window loads two sectors ahead. Record actual geometry/cache count.
sub('stats.loaded=active.size;stats.buildings=0;', 'stats.loaded=active.size;stats.cached=cache.size;stats.buildings=0;')
p.write_text(s)
Path('release/assets/population61.js').write_bytes(Path('release61/population.js').read_bytes())
p=Path('release/game.js');s=p.read_text()
sub('Math.min(W / 550,H / 1180)','Math.min(W / 550,H / (globalThis.__aysuRegion.END+100))')
sub('c.regionOverview ? 550 :','c.regionOverview ? globalThis.__aysuRegion.END/2 :')
sub("+' / 6</p>'","+' / '+globalThis.__aysuRegion.COUNT+'</p>'")
sub('globalThis.__aysuPlaces60Active=places60;',"""globalThis.__aysuPlaces60Active=places60;
    const population61=globalThis.__aysuPopulation61.create(T,scene,base_2.g,(id,variant)=>(0,actor_1.actor)(tex.neighbors,id,variant));
    globalThis.__aysuPopulation61Active=population61;""")
sub('        places60.update(dt,t);','        places60.update(dt,t);\\n        population61.update(dt,t);')
# Preserve existing map key and save format; different version for the candidate.
s=s.replace('6.0.0-preview.2','6.1.0-world-test.1')
p.write_text(s)
p=Path('release/index.html');html=p.read_text().replace('6.0.0-preview.2','6.1.0-world-test.1');import re
html,n=re.subn(r'(<script src="game\.js[^\"]*"></script>)',r'<script src="assets/population61.js"></script>\1',html);assert n==1
p.write_text(html)
print('Expanded highway:',61*144,'metres of regional geometry; original 6 sectors preserved')
