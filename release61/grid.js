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
function laneCount(v,vertical){
 const n=Math.round((v-(vertical?MINX:MINZ))/STEP)
 // Keep the existing rails, platforms and dedicated transit lanes.
 if(!vertical&&(v===1410||v===2010))return 6
 if(vertical&&v===-600||!vertical&&v===1710||n%5===0)return 8
 if(n%2===0||vertical&&v===900||!vertical&&v===810)return 6
 return 4
}
const roadWidth=(v,vertical)=>laneCount(v,vertical)*3.5+2
const streetsX='Заповедная|Мельничная|Почтовая|Дачная|Садовое шоссе|Солнечный проспект|Элеваторная|Фестивальная|Западная магистраль|Парковая|Озёрный проспект|Стекольная|Тополиная|Аллея мастеров|Облачная|Восточный проспект|Станционная|Бульвар Зари|Аэродромная|Лесная|Перевальная'.split('|')
const streetsZ='Южная|Ивовая|Медовая|Сиреневая|Серебряная|Полевой проспект|Родниковая|Тихая|Торговая|Мраморная|Объездной проспект|Новая|Кольцевая магистраль|Ратушная|Сосновая|Индустриальный проспект|Сливовая|Портовая|Высотная|Пекарская|Проспект Весны|Малая Речная|Рыбацкая|Мостовая|Долинная|Проспект Севера|Земляничная|Кедровая|Скальная|Янтарная|Вершинная'.split('|')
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
for(const z of oldZ)for(let i=1;i<oldX.length;i++)segment(oldX[i-1],z,oldX[i],z,11.6);
for(const x of [-96,-48,0,48,96])for(let i=1;i<oldZ.length;i++)segment(x,oldZ[i-1],x,oldZ[i],11.6);
segment(0,144,0,198,13.6);segment(0,198,81,198,12);segment(81,144,81,198,12);
segment(0,198,0,246,13.6);segment(0,246,0,250,13.6);
const regionalZ=[250,394,538,682,826,970,1110];
for(let i=0;i<regionalZ.length-1;i++){const z=regionalZ[i];segment(-120,z,0,z,12);segment(0,z,120,z,12);
 for(const x of [-120,0,120]){if(x!==0&&i===regionalZ.length-2)continue;segment(x,z,x,regionalZ[i+1],x===0?16:12);}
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
function position(s,p,time,day,out={}){const len=STEP-48,q=((p.phase*len*2+((Math.max(0,day-1)*1440+time)/.68)*p.speed)%(len*2)+len*2)%(len*2),u=q<len?q:len*2-q;if(p.axis==='x'){
 out.x=s.x+24+u;out.z=s.z+(p.side?STEP-gridSidewalk(s.z+STEP,false):gridSidewalk(s.z,false));out.yaw=q<len?Math.PI/2:-Math.PI/2
}else{
 out.x=s.x+(p.side?STEP-gridSidewalk(s.x+STEP,true):gridSidewalk(s.x,true));out.z=s.z+24+u;out.yaw=q<len?Math.PI:0
}
return out}

function population(s,time,rain=0){if(s.excluded)return 0;const day=time>=420&&time<1200,night=s.theme[0]==='leisure';return Math.max(1,Math.round(s.people.length*(night?(day?.5:1):(day?1:.45))*(rain===2?.65:1)))}
function nearest(p){let best=null,dist=Infinity;for(const e of edges){const a=nodes[e.a],b=nodes[e.b],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(e.length*e.length))),x=a.x+t*dx,z=a.z+t*dz,d=(p.x-x)**2+(p.z-z)**2;if(d<dist){dist=d;best={e,x,z,t,offset:Math.sqrt(d)}}}return best}
function route(from,to){
 const a=nearest(from),b=nearest(to);if(!a||!b)return null;
 if(a.e===b.e){const length=Math.hypot(a.x-b.x,a.z-b.z);return {points:[{x:a.x,z:a.z},{x:b.x,z:b.z}],length,etaSeconds:length/20,accessOffset:a.offset+b.offset}}
 const dist=new Float64Array(nodes.length);dist.fill(Infinity);const parent=new Int32Array(nodes.length);parent.fill(-1);const seen=new Uint8Array(nodes.length);
 dist[a.e.a]=a.t*a.e.length;dist[a.e.b]=(1-a.t)*a.e.length;
 // A* with an admissible straight-line bound to the projected destination.
 const heap=[]
 function push(u){
   const key=dist[u]+Math.hypot(nodes[u].x-b.x,nodes[u].z-b.z)
   let j=heap.length
   while(j){const k=(j-1)>>1;if(heap[k].key<=key)break;heap[j]=heap[k];j=k}
   heap[j]={key,u}
 }
 push(a.e.a);push(a.e.b)
 while(heap.length){
   const {u}=heap[0],tail=heap.pop()
   if(heap.length){
     let j=0
     while(2*j+1<heap.length){
       let k=2*j+1;if(k+1<heap.length&&heap[k+1].key<heap[k].key)k++
       if(heap[k].key>=tail.key)break
       heap[j]=heap[k];j=k
     }
     heap[j]=tail
   }
   if(seen[u])continue
   seen[u]=1
   if(u===b.e.a||u===b.e.b)break
   for(const [v,w] of adj[u])if(!seen[v]&&dist[u]+w<dist[v]){dist[v]=dist[u]+w;parent[v]=u;push(v)}
 }
 const da=dist[b.e.a]+b.t*b.e.length,db=dist[b.e.b]+(1-b.t)*b.e.length;let end=da<=db?b.e.a:b.e.b,length=Math.min(da,db);if(!Number.isFinite(length))return null;
 const chain=[];for(let u=end;u>=0;u=parent[u])chain.push(nodes[u]);chain.reverse();return {points:[{x:a.x,z:a.z},...chain,{x:b.x,z:b.z}],length,etaSeconds:length/20,accessOffset:a.offset+b.offset}
}
let cached=null;
function cachedRoute(from,to){if(cached&&Math.hypot(cached.x-from.x,cached.z-from.z)<20&&cached.tx===to.x&&cached.tz===to.z)return cached.result;const result=route(from,to);cached={x:from.x,z:from.z,tx:to.x,tz:to.z,result};return result}
// Spatial index for the minimap. Each segment belongs to its starting vertex.
const roadCells=Array.from({length:(NX+1)*(NZ+1)},()=>[])
for(const e of edges)if(!e.legacy)roadCells[e.a].push(e)
function map(ctx,rect,px,pz,mini,k,g){
 const w=ctx.canvas.width,h=ctx.canvas.height
 const x0=Math.max(0,Math.floor((-px(MINX)-20)/k/STEP)-1),x1=Math.min(NX,Math.ceil((w-px(MINX)+20)/k/STEP))
 const z0=Math.max(0,Math.floor((-pz(MINZ)-20)/k/STEP)-1),z1=Math.min(NZ,Math.ceil((h-pz(MINZ)+20)/k/STEP))
 for(let iz=z0;iz<=z1&&iz<NZ;iz++)for(let ix=x0;ix<=x1&&ix<NX;ix++){
   const s=layouts[id(ix,iz)]
   if(s.excluded)continue
   rect(s.x,s.z,STEP,STEP,['#53674f','#526554','#576c59','#586b53'][s.district%4])
   if(k>.13)for(const set of [s.buildings,s.venues])for(const b of set)rect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,'#39454a')
   for(const f of s.features)if(f.kind==='lake')rect(f.x-f.w/2,f.z-f.d/2,f.w,f.d,'#397c90')
 }
 ctx.save()
 ctx.textAlign='center';ctx.font='bold 14px Arial'
 for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++){
   for(const e of roadCells[nid(ix,iz)]){
    const a=nodes[e.a],b=nodes[e.b],t=Math.max(e.w,1/k)
    rect(a.x-t/2,a.z-t/2,b.x-a.x+t,b.z-a.z+t,e.w>=23?'#d3c298':'#a5a69e')
    if(!mini&&k>.7){
      ctx.save()
      ctx.translate(px((a.x+b.x)/2),pz((a.z+b.z)/2))
      if(a.x===b.x)ctx.rotate(-Math.PI/2)
      ctx.fillStyle='#182726';ctx.fillText(a.x===b.x?streetsX[ix]:streetsZ[iz],0,5)
      ctx.restore()
    }
   }
 }
 if(!mini&&k<.65){
   ctx.font='bold 12px Arial';ctx.strokeStyle='#152a25';ctx.lineWidth=3;ctx.fillStyle='#fff6de'
   for(const d of districts){
    const x=px(d.point.x+110),z=pz(d.point.z+60)+19
    const txt=d.name.replace(' район','').replace('деловой центр','центр')
    ctx.strokeText(txt,x,z,Math.min(200,1410*k));ctx.fillText(txt,x,z,Math.min(200,1410*k))
   }
 }
 ctx.restore()
}
// Distances in metres. Stop order is also used by the map, curb and route signs.
const transitLines=[
 {id:7,name:'Автобус 7',z:1410,price:12,limit:15,stops:[[-825,'Старый сад'],[-355,'Отель'],[65,'Озёрный проспект'],[235,'Витрины'],[520,'Стекольная'],[835,'Парк'],[1160,'Сквер'],[1570,'Ночной рынок']]},
 {id:2,name:'Трамвай 2',z:2010,price:10,limit:17,stops:[[-1580,'Виллы'],[-830,'Старый сад'],[-345,'Отель'],[65,'Проспект'],[225,'Ратуша'],[530,'Галерея'],[1055,'Мастерские'],[1580,'Клубы']]}
]
function serviceState(line){
 const index=line.stops.findIndex(s=>s[0]===65)
 return {index,x:65,dir:1,speed:0,dwell:10,turn:0,door:1,angle:0,z:line.z+8.75,arrivals:0}
}
function serviceStep(v,line,dt,obstacle=Infinity){
 const radius=8.75
 if(v.dwell>0){
   v.dwell=Math.max(0,v.dwell-dt)
   v.door=Math.min(1,v.dwell*1.6,v.door+dt*2)
   return
 }
 const next=v.index+v.dir
 if(next<0||next>=line.stops.length){
   v.turn=Math.min(Math.PI,v.turn+dt*.56)
   v.angle=(v.dir===1?0:Math.PI)+v.turn
   v.x=line.stops[v.index][0]+Math.sin(v.angle)*radius
   v.z=line.z+Math.cos(v.angle)*radius
   if(v.turn===Math.PI){v.dir*=-1;v.turn=0;v.dwell=9;v.arrivals++}
   return
 }
 const stop=line.stops[next][0],left=Math.abs(stop-v.x)
 v.speed=Math.min(line.limit,v.speed+dt*3.2,Math.sqrt(7*left),Math.sqrt(10*Math.max(0,obstacle)))
 v.x+=Math.min(left,v.speed*dt)*v.dir
 if(Math.abs(stop-v.x)<.01){
   v.index=next;v.x=stop;v.speed=0;v.dwell=9;v.arrivals++
 }
}
const stops61=transitLines.flatMap(l=>l.stops.map(([x,name],i)=>({x,z:l.z+12.7,name:l.name+' · '+name,id:'stop-'+l.id+'-'+i,sym:'Bus'})))

// Right-turn circulation around one city block. Reserve the curb lane on
// transit corridors. Parametrize straight sections and quarter arcs in metres.
const loopCache07=Array.from({length:4},()=>new WeakMap())
function localRoute(s,lane07=0){
 const loops=loopCache07[lane07%4]
 let track=loops.get(s)
 if(track)return track
 const offset=(v,vertical)=>{
  const n=laneCount(v,vertical)/2-(!vertical&&transitLines.some(l=>l.z===v)?1:0)
  return 1.75+(n-1-lane07%n)*3.5
 }
 const x0=s.x+offset(s.x,true),x1=s.x+STEP-offset(s.x+STEP,true)
 const z0=s.z+offset(s.z,false),z1=s.z+STEP-offset(s.z+STEP,false)
 const r=4.25,a=x1-x0-2*r,b=z1-z0-2*r,c=r*Math.PI*.5
 track={x0,z0,x1,z1,a,b,c,r,length:2*(a+b)+4*c}
 loops.set(s,track)
 return track
}
function lanePose(s,d,p={},lane07=0){
 const {x0,z0,x1,z1,a,b,c,r,length}=localRoute(s,lane07)
 let k=(d%length+length)%length
 let yaw,x,z,turn=0
 if(k<a){x=x0+r+k;z=z0;yaw=Math.PI/2;turn=a-k}
 else if((k-=a)<c){yaw=Math.PI/2-k/r;x=x1-r+r*Math.cos(yaw);z=z0+r-r*Math.sin(yaw)}
 else if((k-=c)<b){x=x1;z=z0+r+k;yaw=0;turn=b-k}
 else if((k-=b)<c){yaw=-k/r;x=x1-r+r*Math.cos(yaw);z=z1-r-r*Math.sin(yaw)}
 else if((k-=c)<a){x=x1-r-k;z=z1;yaw=-Math.PI/2;turn=a-k}
 else if((k-=a)<c){yaw=-Math.PI/2-k/r;x=x0+r+r*Math.cos(yaw);z=z1-r-r*Math.sin(yaw)}
 else if((k-=c)<b){x=x0;z=z1-r-k;yaw=-Math.PI;turn=b-k}
 else{yaw=-Math.PI-(k-b)/r;x=x0+r+r*Math.cos(yaw);z=z0+r-r*Math.sin(yaw)}
 p.x=x;p.z=z;p.yaw=yaw;p.turn=turn
 return p
}
function laneAdvance(car,s,dt,g,other,weather){
 const grip=weather?.grip??1,veil=weather?.veil??0
 const response=Math.max(.46,Math.sqrt(grip)*(1-.48*veil))
 const room=(1-grip)*2.4+veil*2.1
 const p=car.pose
 let gap=Infinity
 const sx=Math.sin(p.yaw),sz=Math.cos(p.yaw)
 function follow(x,z,r){
   const dx=x-p.x,dz=z-p.z,along=dx*sx+dz*sz
   if(along>0&&along<40&&Math.abs(dx*sz-dz*sx)<1.15+Math.min(r,1.12))gap=Math.min(gap,along-3-r-room)
 }
 if(g.passenger61==null||g.passenger61<0)follow(g.x,g.z,g.drive?2.36:.46)
 for(const o of other)if(o!==car&&o.id)follow(o.pose.x,o.pose.z,2.35)
 const target=Math.min(car.limit*response,Math.sqrt((18+7*p.turn)*grip),Math.sqrt(10*grip*Math.max(0,gap)))
 const before=car.speed
 car.speed=Math.min(Math.sqrt(10*grip*Math.max(0,gap)),Math.max(before-dt*5.4*grip,Math.min(target,before+dt*2.4*grip)))
 car.braking=car.speed<before-.005||gap<.8
 car.indicator=p.turn<Math.max(8,1.8*car.speed)?-1:0
 const dx=Math.min(Math.max(0,gap),dt*car.speed)
 car.metres+=dx
 lanePose(s,car.metres,p,car.lane07||0)
 return dx
}
// Direct mapped, bounded cache. A change in either map invalidates even
// empty buckets. Repeated support and collision queries read the same list.
function nearbyBuckets(local,regional){
 const cache=new Array(128)
 let generation=0
 function reset(){generation++}
 function query(x,z,r,revision){
  const a=Math.floor((x-r)/16),b=Math.floor((z-r)/16)
  const c=Math.floor((x+r)/16),d=Math.floor((z+r)/16)
  const index=(a*31+b*13+(c-a)*7+(d-b)*17)&127
  const old=cache[index]
  if(old&&old.a===a&&old.b===b&&old.c===c&&old.d===d&&old.generation===generation&&old.revision===revision)return old.list
  const matches=new Set()
  for(let i=a;i<=c;i++)for(let j=b;j<=d;j++){
   const key=i+','+j
   const l=local.get(key),w=regional.get(key)
   if(l)for(const o of l)matches.add(o)
   if(w)for(const o of w)matches.add(o)
  }
  const list=[...matches]
  cache[index]={a,b,c,d,generation,revision,list}
  return list
 }
 return {query,reset}
}
// Population counts depend on four scheduling bands, never on the camera.
const census=[420,1200].flatMap(t=>[0,2].map(r=>layouts.reduce((n,s)=>n+population(s,t,r),0)))
function cityCount(t,r){return census[(t>=420&&t<1200?0:2)+(r===2?1:0)]}
function residentScanner(){
 const scratch=[],live=new Set(),seen=new Set()
 const selected=[]
 function update(active,pool,g,opt,stats){
   live.clear();seen.clear();selected.length=0
   for(const slot of pool)if(slot.id)live.add(slot.id)
   let n=0
   for(const {s} of active.values()){
     const count=population(s,g.time,opt.rain)
     for(let i=0;i<count;i++){
       const p=s.people[i],known=live.has(p.id)
       const item=scratch[n]??={v:{}}
       const v=position(s,p,g.time,g.day,item.v),d=(v.x-g.x)**2+(v.z-g.z)**2
       if(d>=(known?67600:48400)||(!known&&d<225))continue
       item.id=p.id;item.role=p.role;item.d=d;selected.push(item);n++
     }
   }
   selected.sort((a,b)=>a.d-b.d)
   selected.length=Math.min(selected.length,opt.crowd===0?6:opt.crowd===1?12:24,pool.length)
   for(const item of selected)seen.add(item.id)
   for(const slot of pool)if(!seen.has(slot.id)){slot.id=null;slot.a.root.visible=false}
   for(const item of selected){
     let slot=pool.find(t=>t.id===item.id)
     if(!slot){slot=pool.find(t=>!t.id);slot.id=item.id;slot.a.root.position.set(item.v.x,0,item.v.z)}
     // Targets must stay independent of the sort buffer across sector swaps.
     slot.target??={};Object.assign(slot.target,item.v)
     slot.dist=Math.sqrt(item.d);slot.a.root.visible=true
     slot.a.root.rotation.y=item.v.yaw;slot.a.root.name=item.role
   }
   stats.nearbyEligibleNPCs=n;stats.activeNPCs=selected.length
   stats.logicalNPCs=cityCount(g.time,opt.rain)
 }
 return update
}
function trailTime(seconds){
 const n=Math.max(0,Math.floor(seconds||0))
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
function trailTick(g,seconds){
 const t=g.northWalk
 if(!t)return
 if(g.drive||g.cruise||g.passenger61>=0&&g.passenger61!=null)t.assisted=true
 if(!Number.isFinite(t.seconds))t.assisted=true
 if(seconds>0&&Number.isFinite(seconds))t.seconds=(t.seconds||0)+seconds
}
function trailResult(g){
 const t=g.northWalk
 if(!t||t.assisted||!(t.seconds>0)||t.i!==5)return ''
 const best=!g.parkBest61||t.seconds<g.parkBest61
 if(best)g.parkBest61=t.seconds
 return (best?'Личный рекорд · ':'Время · ')+trailTime(t.seconds)
}
// Rank is zero in a new game and stays bounded for imported profiles.
const originRank={agility:5,endurance:4,luck:2,intelligence:7,composure:3,resilience:2}
function training(g,key){
 const base=originRank[key],level=g?.life60?.skills?.[key]
 if(!Number.isFinite(level)||!base)return 0
 return Math.min(1,Math.max(0,(level-base)/(49-base)))
}
function officeClue(g,station){
 const rank=training(g,'intelligence')
 if(!rank||rank<(station*4+1)/42)return ''
 return '\nЗаметка Отабека · '+['На складе не хватает трёх коробок.','В накладной на две единицы больше.','Выполнить оба заказа одновременно не получится.'][station]
}
const api={training,officeClue,trailTime,trailTick,trailResult,cityCount,residentScanner,nearbyBuckets,localRoute,lanePose,laneAdvance,serviceState,serviceStep,transitLines,stops61,laneCount,streetsX,streetsZ,MINX,MAXX,MINZ,MAXZ,STEP,NX,NZ,core,layouts,districts,nodes,edges,adj,inside,road,cell,valid,id,position,population,map,route,cachedRoute,roadWidth,coreInterior,northConnector};
globalThis.__aysuGrid61=api;if(typeof module!=='undefined')module.exports=api;
})();