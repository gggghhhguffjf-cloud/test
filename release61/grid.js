/* Shared metre-space geometry, district simulation and road graph.
   Old city is reserved as an exclusion rectangle; the new world surrounds it. */
(()=>{
const MINX=-3000,MAXX=3000,MINZ=-1890,MAXZ=7110,STEP=300,NX=20,NZ=30;
const core={minX:-300,maxX:300,minZ:-90,maxZ:1110};
const theme=[
 ['forest','Западный бор',0x789076,4,5,1,3,18],
 ['village','Старые деревни',0xc3aa83,5,4,2,5,10],
 ['lake','Озёрный край',0x9ab1a4,5,4,1,3,12],
 ['hills','Восточные холмы',0xa3a095,4,5,1,2,15],
 ['farms','Западные поля',0xb8a575,5,4,1,2,6],
 ['suburb','Южный пригород',0xbca892,7,5,3,7,9],
 ['residential','Южный жилой район',0xb6a58f,12,12,4,9,8],
 ['industry','Юго-восточная промзона',0x9c9586,8,5,2,5,5],
 ['villas','Западные виллы',0xd5c7ad,5,5,3,7,12],
 ['business','Столичный деловой центр',0x8195a0,32,27,5,10,6],
 ['retail','Торговый центр',0xc2ab89,9,9,5,9,5],
 ['leisure','Вечерний квартал',0x937c9a,12,16,4,8,6],
 ['village','Заречные посёлки',0xc3aa83,5,4,2,5,9],
 ['residential','Северные сады',0xb6a58f,14,13,4,9,10],
 ['business','Северный деловой центр',0x8195a0,23,30,5,10,6],
 ['industry','Промышленный парк',0x9c9586,9,7,3,5,5],
 ['farms','Плодородная долина',0xb8a575,4,3,1,2,6],
 ['suburb','Северный пригород',0xbca892,6,5,3,7,10],
 ['villas','Белые холмы',0xd5c7ad,6,4,3,6,12],
 ['lake','Северное озеро',0x9ab1a4,4,3,1,3,12],
 ['forest','Сосновый рубеж',0x789076,4,3,1,2,20],
 ['farms','Северные поля',0xb8a575,4,4,1,2,7],
 ['village','Северное село',0xc3aa83,5,4,2,5,10],
 ['hills','Горный рубеж',0xa3a095,4,5,1,2,16]
];
const roles={residential:['пенсионер','спортсмен','курьер','житель','родитель'],business:['офисный сотрудник','курьер','покупатель','охранник'],retail:['покупатель','продавец','курьер','цветочница'],leisure:['посетитель','музыкант','турист','прохожий'],villas:['житель','садовник'],industry:['рабочий','водитель','механик'],suburb:['житель','пенсионер','курьер'],village:['житель','фермер'],farms:['фермер','рабочий'],forest:['турист','спортсмен'],lake:['турист','рыбак'],hills:['турист','житель']};
const id=(ix,iz)=>iz*NX+ix;
const valid=(ix,iz)=>ix>=0&&ix<NX&&iz>=0&&iz<NZ;
const coreInterior=(x,z)=>x>core.minX&&x<core.maxX&&z>core.minZ&&z<core.maxZ;
const roadWidth=(v,vertical)=>Math.abs(v-(vertical?0:1110))<.01||((vertical?(v-MINX):(v-MINZ))/STEP)%5===0?18:10;
const X=Array.from({length:NX+1},(_,i)=>MINX+i*STEP),Z=Array.from({length:NZ+1},(_,i)=>MINZ+i*STEP);
const nodes=[],adj=[],edges=[];
const nid=(ix,iz)=>iz*(NX+1)+ix;
for(let iz=0;iz<=NZ;iz++)for(let ix=0;ix<=NX;ix++){nodes.push({x:X[ix],z:Z[iz]});adj.push([])}
function edge(a,b,w,legacy=false){const p=nodes[a],q=nodes[b];if(!legacy&&coreInterior((p.x+q.x)/2,(p.z+q.z)/2))return;const length=Math.hypot(q.x-p.x,q.z-p.z),e={a,b,length,w,legacy};edges.push(e);adj[a].push([b,length]);adj[b].push([a,length])}
for(let iz=0;iz<=NZ;iz++)for(let ix=0;ix<=NX;ix++){if(ix<NX)edge(nid(ix,iz),nid(ix+1,iz),roadWidth(Z[iz],false));if(iz<NZ)edge(nid(ix,iz),nid(ix,iz+1),roadWidth(X[ix],true))}
// Actual inherited streets from map.js and region49.js. Connect at (0,1110).
const lookup=new Map(nodes.map((p,i)=>[p.x+','+p.z,i]));
function nodeAt(x,z){const key=x+','+z;if(lookup.has(key))return lookup.get(key);const i=nodes.length;nodes.push({x,z});adj.push([]);lookup.set(key,i);return i}
function segment(x,z,xx,zz,w=10){edge(nodeAt(x,z),nodeAt(xx,zz),w,true)}
const oldX=[-96,-48,0,48,81,96],oldZ=[18,60,102,144];
for(const z of oldZ)for(let i=1;i<oldX.length;i++)segment(oldX[i-1],z,oldX[i],z);
for(const x of [-96,-48,0,48,96])for(let i=1;i<oldZ.length;i++)segment(x,oldZ[i-1],x,oldZ[i]);
segment(0,144,0,198);segment(0,198,81,198,8);segment(81,144,81,198,8);
segment(0,198,0,246);segment(0,246,0,250);
const regionalZ=[250,394,538,682,826,970,1110];
for(let i=0;i<regionalZ.length-1;i++){const z=regionalZ[i];segment(-120,z,0,z);segment(0,z,120,z);
 for(const x of [-120,0,120]){if(x!==0&&i===regionalZ.length-2)continue;segment(x,z,x,regionalZ[i+1],x===0?16:10);}
}
const districts=theme.map((t,i)=>({id:i,theme:t,name:t[1],point:{id:'region-61-'+i,name:t[1],sym:'MapPin',x:MINX+(i%4*5+2)*STEP+28,z:MINZ+(Math.floor(i/4)*5+2)*STEP+30,description:'Район расширения 6.1'}}));
function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const layouts=[];
for(let iz=0;iz<NZ;iz++)for(let ix=0;ix<NX;ix++){
 const x=X[ix],z=Z[iz],i=id(ix,iz),d=districts[Math.floor(iz/5)*4+Math.floor(ix/5)],t=d.theme,r=rand(i+913),buildings=[],trees=[],fields=[],people=[],features=[],venues=[];
 const excluded=coreInterior(x+STEP/2,z+STEP/2),rural=['farms','forest','lake','hills'].includes(t[0]);
 if(!excluded){
  const slots=[];for(const dx of [52,150,248])for(const dz of [52,150,248])slots.push([dx,dz]);
  const n=t[6];
  for(let j=0;j<Math.min(n,slots.length);j++){
   const [dx,dz]=slots[(j+Math.floor(r()*slots.length))%slots.length];if(buildings.some(b=>b.x===x+dx&&b.z===z+dz))continue;
   const w=t[0]==='industry'?42+r()*18:20+r()*18,dep=t[0]==='industry'?36+r()*18:18+r()*20;
   buildings.push({x:x+dx,z:z+dz,w,d:dep,h:t[3]+r()*t[4],kind:t[0],color:t[2]});
  }
  if(t[0]==='lake'||t[0]==='hills'){const fx=x+150,fz=z+150;features.push({kind:t[0],x:fx,z:fz,w:90,d:90});for(let j=buildings.length-1;j>=0;j--)if(Math.abs(buildings[j].x-fx)<70&&Math.abs(buildings[j].z-fz)<70)buildings.splice(j,1)}
  if(t[0]==='farms'){fields.push({x:x+150,z:z+150,w:160,d:160});for(let j=buildings.length-1;j>=0;j--)if(Math.abs(buildings[j].x-x-150)<110&&Math.abs(buildings[j].z-z-150)<110)buildings.splice(j,1)}
  if(ix%5===2&&iz%5===2){
   const cafe=['business','leisure','villas','retail','lake','forest','hills'].includes(t[0]),v={id:'region-61-venue-'+d.id,name:(cafe?'Кафе «':'Магазин «')+d.name+'»',kind:cafe?'cafe':'grocery',x:x+28,z:z+30,w:18,d:14};
   venues.push(v);for(let j=buildings.length-1;j>=0;j--)if(Math.abs(buildings[j].x-v.x)<buildings[j].w/2+v.w/2+3&&Math.abs(buildings[j].z-v.z)<buildings[j].d/2+v.d/2+3)buildings.splice(j,1);
  }
  for(let j=0;j<t[7]*2;j++){const tx=x+24+r()*252,tz=z+24+r()*252;if(buildings.some(b=>Math.abs(tx-b.x)<b.w/2+5&&Math.abs(tz-b.z)<b.d/2+5)||trees.some(b=>Math.hypot(tx-b.x,tz-b.z)<5)||[...features,...fields,...venues].some(b=>Math.abs(tx-b.x)<b.w/2+5&&Math.abs(tz-b.z)<b.d/2+5))continue;trees.push({x:tx,z:tz,h:5+r()*7})}
  for(let j=0;j<t[5];j++){const role=roles[t[0]];people.push({id:'world61-'+i+'-'+j,role:role[j%role.length],side:j%2,axis:j%3===0?'x':'z',phase:r(),speed:.7+r()*.65})}
 }
 layouts.push({i,ix,iz,x,z,len:STEP,excluded,theme:t,district:d.id,buildings,trees,fields,features,venues,people,point:d.point});
}
function cell(x,z){const ix=Math.floor((x-MINX)/STEP),iz=Math.floor((z-MINZ)/STEP);return valid(ix,iz)?layouts[id(ix,iz)]:null}
function northConnector(x,z){return Math.abs(x)<8&&z>=core.maxZ-8&&z<=core.maxZ+8}
function inside(x,z){return northConnector(x,z)||(x>MINX+1&&x<MAXX-1&&z>MINZ+1&&z<MAXZ-1&&!coreInterior(x,z))}
function road(x,z){if(!inside(x,z))return false;const dx=MINX+Math.round((x-MINX)/STEP)*STEP,dz=MINZ+Math.round((z-MINZ)/STEP)*STEP;return Math.abs(x-dx)<roadWidth(dx,true)/2||Math.abs(z-dz)<roadWidth(dz,false)/2}
function gridSidewalk(v,vertical){return roadWidth(v,vertical)/2+1.4}
function position(s,p,time,day){const len=STEP-48,q=((p.phase*len*2+((Math.max(0,day-1)*1440+time)/.68)*p.speed)%(len*2)+len*2)%(len*2),u=q<len?q:len*2-q;return p.axis==='x'?{x:s.x+24+u,z:s.z+(p.side?STEP-gridSidewalk(s.z+STEP,false):gridSidewalk(s.z,false)),yaw:q<len?Math.PI/2:-Math.PI/2}:{x:s.x+(p.side?STEP-gridSidewalk(s.x+STEP,true):gridSidewalk(s.x,true)),z:s.z+24+u,yaw:q<len?Math.PI:0}}
function population(s,time,rain=0){if(s.excluded)return 0;const day=time>=420&&time<1200,night=s.theme[0]==='leisure';return Math.max(1,Math.round(s.people.length*(night?(day?.5:1):(day?1:.45))*(rain===2?.65:1)))}
function nearest(p){let best=null,dist=Infinity;for(const e of edges){const a=nodes[e.a],b=nodes[e.b],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(e.length*e.length))),x=a.x+t*dx,z=a.z+t*dz,d=(p.x-x)**2+(p.z-z)**2;if(d<dist){dist=d;best={e,x,z,t,offset:Math.sqrt(d)}}}return best}
function route(from,to){
 const a=nearest(from),b=nearest(to);if(!a||!b)return null;
 if(a.e===b.e){const length=Math.hypot(a.x-b.x,a.z-b.z);return {points:[{x:a.x,z:a.z},{x:b.x,z:b.z}],length,etaSeconds:length/20,accessOffset:a.offset+b.offset}}
 const dist=new Float64Array(nodes.length);dist.fill(Infinity);const parent=new Int32Array(nodes.length);parent.fill(-1);const seen=new Uint8Array(nodes.length);
 dist[a.e.a]=a.t*a.e.length;dist[a.e.b]=(1-a.t)*a.e.length;
 for(let i=0;i<nodes.length;i++){let u=-1,best=Infinity;for(let k=0;k<nodes.length;k++)if(!seen[k]&&dist[k]<best){u=k;best=dist[k]}if(u<0)break;seen[u]=1;for(const [v,w] of adj[u])if(dist[u]+w<dist[v]){dist[v]=dist[u]+w;parent[v]=u}}
 const da=dist[b.e.a]+b.t*b.e.length,db=dist[b.e.b]+(1-b.t)*b.e.length;let end=da<=db?b.e.a:b.e.b,length=Math.min(da,db);if(!Number.isFinite(length))return null;
 const chain=[];for(let u=end;u>=0;u=parent[u])chain.push(nodes[u]);chain.reverse();return {points:[{x:a.x,z:a.z},...chain,{x:b.x,z:b.z}],length,etaSeconds:length/20,accessOffset:a.offset+b.offset}
}
let cached=null;
function cachedRoute(from,to){if(cached&&Math.hypot(cached.x-from.x,cached.z-from.z)<20&&cached.tx===to.x&&cached.tz===to.z)return cached.result;const result=route(from,to);cached={x:from.x,z:from.z,tx:to.x,tz:to.z,result};return result}
function map(ctx,rect,px,pz,mini,k,g){for(const s of layouts){if(s.excluded||mini&&(Math.abs(g.x-s.x-150)>250||Math.abs(g.z-s.z-150)>250))continue;rect(s.x,s.z,STEP,STEP,'#53674f');if(mini||k>.08)for(const b of [...s.buildings,...s.venues])rect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,'#39454a');for(const f of s.features)if(f.kind==='lake')rect(f.x-f.w/2,f.z-f.d/2,f.w,f.d,'#397c90')}
 for(const e of edges){if(e.legacy)continue;const a=nodes[e.a],b=nodes[e.b];if(mini&&Math.abs(g.x-(a.x+b.x)/2)>300||mini&&Math.abs(g.z-(a.z+b.z)/2)>300)continue;rect(Math.min(a.x,b.x)-e.w/2,Math.min(a.z,b.z)-e.w/2,Math.abs(b.x-a.x)+e.w,Math.abs(b.z-a.z)+e.w,'#a5a69e')}
}
const api={MINX,MAXX,MINZ,MAXZ,STEP,NX,NZ,core,layouts,districts,nodes,edges,adj,inside,road,cell,valid,id,position,population,map,route,cachedRoute,roadWidth,coreInterior,northConnector};
globalThis.__aysuGrid61=api;if(typeof module!=='undefined')module.exports=api;
})();