/* Physical venues: original world coordinates, shared original actor rigs, collision-aware architecture.
   No teleporting, remote interactions, new save key or changes to existing businesses. */
(()=>{
const markers=[
 {id:'region-office60',name:'Мой Склад — офис',sym:'BriefcaseBusiness',x:-28,z:700,description:'Вход с южной стороны; рабочие места и Махмуд.'},
 {id:'region-pub60',name:'Паб «Север»',sym:'Coffee',x:-28,z:556,description:'Вход с южной стороны; бар, столики и бильярд.'}
];
function create(T,scene,tex,solids,g,opt,makeActor,toast,save){
 const mat=(c,extra={})=>new T.MeshStandardMaterial({color:c,roughness:.84,...extra});
 const materials={wall:mat(0xe1d5c5,{map:tex.plastered_wall_02||null}),trim:mat(0x39464a),wood:mat(0x8f6344,{map:tex.brown_planks_03||null}),floor:mat(0xbcb4a2,{map:tex.herringbone_parquet||null}),glass:mat(0x86b0bf,{transparent:true,opacity:.35,depthWrite:false,roughness:.12}),cloth:mat(0x406d62),red:mat(0x7c3d31),white:mat(0xf2f0e7),steel:mat(0x68747b,{metalness:.4}),dark:mat(0x21272c),screen:mat(0x88b9d6,{emissive:0x446780,emissiveIntensity:.3}),light:mat(0xffeac7,{emissive:0xffe4b6,emissiveIntensity:.8})};
 const cube=new T.BoxGeometry(1,1,1), sphere=new T.SphereGeometry(1,12,8), cyl=new T.CylinderGeometry(1,1,1,12), matrix=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3();
 const groups=[],hotspots=[],actors=[],outside=[];let prompt=null,current=null,lastScan=0,visibilityScan=0;
 const distance=(x,z)=>Math.hypot(g.x-x,g.z-z);
 const venueInside=(x,z,v)=>Math.abs(x-v.x)<v.w/2&&Math.abs(z-v.z)<v.d/2;
 function solid(v,x,z,w,d,h=3){solids.push({x:v.x+x,z:v.z+z,a:w/2,b:d/2,h,venue60:v.id})}
 function mesh(parent,m,x,y,z,w,h,d,geo=cube){const a=new T.Mesh(geo,materials[m]||m);a.position.set(x,y,z);a.scale.set(w,h,d);a.receiveShadow=true;parent.add(a);return a}
 function sign(parent,label,x,y,z,w,h){const cv=document.createElement('canvas');cv.width=768;cv.height=160;const c=cv.getContext('2d');c.fillStyle='#23363b';c.fillRect(0,0,768,160);c.strokeStyle='#cdbda1';c.lineWidth=7;c.strokeRect(10,10,748,140);c.fillStyle='#f7ead2';c.textAlign='center';c.font='bold 62px Arial';c.fillText(label,384,103,700);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));o.position.set(x,y,z);parent.add(o);return o}
 function prop(v,key,label,x,z,fn,r=1.8){hotspots.push({key,label,x:v.x+x,z:v.z+z,fn,r,venue:v.id})}
 function character(v,name,x,z,id,variant,yaw=0,role='chat'){const a=makeActor(id,variant);a.root.position.set(x,.035,z);a.root.rotation.y=yaw;a.root.name=name;v.group.add(a.root);const entry={name,a,v,x,z,role,yaw,clock:0};actors.push(entry);return entry}
 function construct(id,name,x,z,w,d){
  const group=new T.Group();group.name=id;group.position.set(x,0,z);scene.add(group);
  const v={id,name,x,z,w,d,group};groups.push(v);
  const batches=new Map();
  v.put=(m,x,y,z,w,h,d,geo=cube)=>{const key=m+geo.uuid;let a=batches.get(key);if(!a)batches.set(key,a={m,geo,items:[]});matrix.compose(p.set(x,y,z),q.identity(),sc.set(w,h,d));a.items.push(matrix.clone())};
  v.flush=()=>{for(const {m,geo,items} of batches.values()){const a=new T.InstancedMesh(geo,materials[m],items.length);items.forEach((v,i)=>a.setMatrixAt(i,v));a.instanceMatrix.needsUpdate=true;a.computeBoundingSphere();a.receiveShadow=true;group.add(a)}batches.clear()};
  const add=v.put;add('floor',0,.025,0,w,.05,d);
  for(const side of [-1,1]){add('wall',side*(w/2-.12),1.65,0,.24,3.3,d);solid(v,side*(w/2-.12),0,.24,d);add('trim',side*(w/2-.02),.15,0,.12,.3,d);}
  add('wall',0,1.65,d/2-.12,w,3.3,.24);solid(v,0,d/2-.12,w,.24);
  // Open entrance, two glazed front bays. Walls are segmented rather than an invisible solid block.
  const dz=-d/2+.12,half=(w-2.2)/2;
  for(const side of [-1,1]){const xx=side*(1.1+half/2);
   add('wall',xx,.45,dz,half,.9,.24);add('wall',xx,2.87,dz,half,.86,.24);
   add('glass',xx,1.75,dz,half-.18,1.7,.08);add('trim',xx,1.75,dz,half,.08,.28);
   solid(v,xx,dz,half,.24,3.3);
   add('trim',side*1.12,1.15,dz,.15,2.3,.3);
  }
  add('wall',0,2.8,dz,2.2,1,.24);
  const plaque=sign(group,name,0,2.85,-d/2-.16,Math.min(5,w*.5),.75);
  v.roof=mesh(group,'trim',0,3.39,0,w+.36,.18,d+.36);
  for(const zz of [-d/4,d/4])for(const xx of [-w/4,w/4])add('light',xx,3.15,zz,.75,.09,.24);
  // Paved approach and threshold.
  add('floor',0,.027,-d/2-1,3.5,.055,2);
  return v;
 }
 function desk(v,x,z,w=1.8){const add=v.put;add('wood',x,.76,z,w,.1,.78);for(const k of [-1,1])add('steel',x+k*(w/2-.12),.38,z,.1,.76,.68);add('dark',x,1.08,z+.15,.56,.35,.055);add('screen',x,1.08,z+.116,.49,.29,.018);add('steel',x,.88,z+.15,.19,.14,.16);add('dark',x,.825,z-.13,.45,.032,.18);solid(v,x,z,w,.78,.85)}
 function chair(v,x,z){const add=v.put;add('cloth',x,.48,z,.49,.13,.48);add('cloth',x,.83,z+.22,.5,.65,.1);add('steel',x,.23,z,.08,.46,.08);add('steel',x,.06,z,.52,.07,.1);}
 const office=construct(markers[0].id,markers[0].name,-28,700,16,12);
 desk(office,-4,-1);chair(office,-4,0);
 desk(office,0,-1);chair(office,0,0);
 desk(office,4,-1);chair(office,4,0);
 desk(office,4,3.7,2.4);chair(office,4,4.75);
 office.put('wood',-3.8,1.04,4.6,2.7,2.08,.45);
 for(let yy=.3;yy<1.9;yy+=.4)for(let xx=-4.8;xx<-2.6;xx+=.31)office.put('white',xx,yy,4.32,.22,.29,.13);
 solid(office,-3.8,4.6,2.7,.45,2.1);
 office.put('wood',-3.5,.76,2.6,3,.1,1.1);solid(office,-3.5,2.6,3,1.1,.82);
 for(const xx of [-4.5,-2.5])chair(office,xx,1.7);
 character(office,'Махмуд',4,4.6,2,5,Math.PI,'chat');
 character(office,'Сотрудница',-4,.1,1,3,Math.PI,'work');
 character(office,'Менеджер',0,.1,3,6,Math.PI,'work');
 sign(office.group,'ОТДЕЛ ЗАКАЗОВ',-4,2.65,5.86,2.6,.5);
 sign(office.group,'ПЕРЕГОВОРНАЯ',-3.5,2.65,3.45,2.6,.45);
 prop(office,'office-order','Рабочий компьютер',4,-2.35,()=>__aysuLife50.work(),1.6);
 prop(office,'office-docs','Проверить документы',-3.8,3.8,()=>__aysuLife50.work(),1.6);
 prop(office,'office-meeting','Совещание',-3.5,1.5,()=>__aysuLife50.work(),1.6);
 prop(office,'office-boss','Поговорить с Махмудом',4,2.4,()=>__aysuLife50.raise(),1.6);
 office.flush();
 const pub=construct(markers[1].id,markers[1].name,-28,556,16,12);
 const add=pub.put;
 add('wood',0,.55,3.5,9,1.1,.85);add('trim',0,1.14,3.5,9.3,.12,1.03);solid(pub,0,3.5,9,.85,1.2);
 add('wood',0,1.4,5.4,9,.15,.45);add('wood',0,2.1,5.4,9,.15,.45);
 for(let i=0;i<20;i++){const xx=-4.1+i*.43;add(i%3===0?'red':'cloth',xx,1.61,5.35,.095,.3,.095,cyl);add('steel',xx,1.8,5.35,.038,.1,.038,cyl)}
 for(const xx of [-4,-2,0,2,4]){add('steel',xx,.35,2.25,.09,.7,.09,cyl);add('red',xx,.73,2.25,.29,.1,.29,cyl);}
 for(const xx of [-5,5]){for(const zz of [-2.9,.0]){add('wood',xx,.76,zz,1.45,.12,.95);add('steel',xx,.35,zz,.17,.7,.17,cyl);solid(pub,xx,zz,1.45,.95,.84);chair(pub,xx,zz+1);chair(pub,xx,zz-1);}}
 add('wood',0,.75,-2.35,2.55,.28,1.45);add('cloth',0,.9,-2.35,2.35,.035,1.25);solid(pub,0,-2.35,2.55,1.45,.95);
 for(const xx of [-1.12,0,1.12])for(const zz of [-2.94,-1.76])add('dark',xx,.925,zz,.088,.02,.088,cyl);
 const balls=[[-.66,-2.35,0xffffff],[.4,-2.35,0x8d2e35],[.48,-2.48,0xf0b94a],[.48,-2.22,0x3a578e]].map(([x,z,color])=>({x,z,vx:0,vz:0,alive:true,o:mesh(pub.group,mat(color),x,.947,z,.047,.047,.047,sphere)}));
 let billiardMoving=false,billiardScore=0;
 function shoot(){if(billiardMoving)return;if(!balls[0].alive||balls.slice(1).every(b=>!b.alive)){for(let i=0;i<balls.length;i++){const b=balls[i];b.x=i===0?-.66:.4+(i-1)*.06;b.z=-2.35+(i-1)*.12;b.alive=true;b.o.visible=true;b.vx=b.vz=0;b.o.position.set(b.x,.947,b.z);}billiardScore=0;}
   const b=balls[0],angle=Math.atan2(Math.sin(g.yaw),-Math.cos(g.yaw));b.vx=Math.sin(angle)*1.8;b.vz=Math.cos(angle)*1.8;billiardMoving=true;
 }
 function billiards(dt){if(!billiardMoving)return;const count=Math.min(5,Math.max(1,Math.ceil(dt/.012))),step=dt/count;
   for(let n=0;n<count;n++){for(const b of balls){if(!b.alive)continue;b.x+=b.vx*step;b.z+=b.vz*step;const f=Math.exp(-step*1.65);b.vx*=f;b.vz*=f;
     if(Math.abs(b.x)>1.12){b.x=Math.sign(b.x)*1.12;b.vx*=-.8}if(Math.abs(b.z+2.35)>.59){b.z=-2.35+Math.sign(b.z+2.35)*.59;b.vz*=-.8}
     if((Math.abs(b.x)>1.02||Math.abs(b.x)<.09)&&Math.abs(b.z+2.35)>.5){b.alive=false;b.o.visible=false;b.vx=b.vz=0;if(b!==balls[0]){billiardScore++;__aysuLife50.xp(4);toast('Шар в лузе · '+billiardScore)}}
   }for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],b=balls[j];if(!a.alive||!b.alive)continue;const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len>.0001&&len<.094){const nx=dx/len,nz=dz/len,over=(.094-len)/2;a.x-=nx*over;a.z-=nz*over;b.x+=nx*over;b.z+=nz*over;const v=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(v>0){a.vx-=v*nx;a.vz-=v*nz;b.vx+=v*nx;b.vz+=v*nz;}}}}
   for(const b of balls)b.o.position.set(b.x,.947,b.z);
   billiardMoving=balls.some(b=>b.alive&&Math.hypot(b.vx,b.vz)>.018);
 }
 add('dark',-5.5,2.3,5.82,2.2,1.2,.08);add('screen',-5.5,2.3,5.76,2.05,1.05,.015);
 character(pub,'Бармен',0,4.6,3,2,Math.PI,'work');
 character(pub,'Посетитель',-5,-1.9,2,4,0,'sit');
 character(pub,'Посетительница',5,-1.9,1,7,Math.PI,'sit');
 prop(pub,'pub-bar','Заказать напиток',0,2.1,()=>__aysuLife50.bar(),1.9);
 prop(pub,'pub-billiard','Сыграть в бильярд',1.75,-2.35,shoot,1.6);
 pub.flush();
 // Upgrade the existing, walk-in home rather than moving or replacing it.
 const home={id:'home60',name:'Дом Отабека',x:16,z:34,w:14,d:12,group:new T.Group()};home.group.position.set(16,0,34);scene.add(home.group);groups.push(home);
 mesh(home.group,'dark',3.1,1.55,-5.72,2.2,1.23,.1);
 const tv=mesh(home.group,'screen',3.1,1.55,-5.64,2.05,1.08,.04);tv.visible=false;
 mesh(home.group,'wood',3.8,.75,-4.15,1.55,.12,.7);mesh(home.group,'steel',3.17,.36,-4.15,.09,.72,.65);mesh(home.group,'steel',4.43,.36,-4.15,.09,.72,.65);solid(home,3.8,-4.15,1.55,.7,.8);
 mesh(home.group,'dark',3.8,1.06,-4.32,.54,.34,.06);mesh(home.group,'screen',3.8,1.06,-4.28,.48,.28,.02);mesh(home.group,'dark',3.8,.835,-3.96,.47,.025,.17);
 mesh(home.group,'white',-.65,1.05,5.13,.87,2.1,.76);mesh(home.group,'steel',-.32,1.34,4.72,.055,.3,.07);solid(home,-.65,5.13,.87,.76,2.1);
 prop(home,'home-pc','Компьютер · проверить сообщения',3.8,-3.25,()=>{__aysuLife50.homeNews()},1.45);
 prop(home,'home-tv','Включить / выключить телевизор',3.1,-4.9,()=>{tv.visible=!tv.visible;toast(tv.visible?'Телевизор включён':'Телевизор выключен');if(tv.visible)__aysuLife50.homeNews()},1.65);
 prop(home,'home-fridge','Холодильник',-.65,4.15,()=>__aysuLife50.fridge(),1.45);
 // Autonomous scene at each regional plaza. Reuse two actor rigs and update at 10 Hz only nearby.
 const pairGroup=new T.Group();pairGroup.name='social60';scene.add(pairGroup);
 const pair=[makeActor(2,4),makeActor(1,6)];for(const a of pair)pairGroup.add(a.root);
 const hubs=[[22,67],[28,268],[28,412],[28,556],[28,700],[28,844],[28,988]];
 let pairEvent=null,pairHub=-1,pairClock=0,pairNear=false;
 const billboardCanvas=document.createElement('canvas');billboardCanvas.width=768;billboardCanvas.height=384;
 const billCtx=billboardCanvas.getContext('2d'),billTex=new T.CanvasTexture(billboardCanvas);billTex.colorSpace=T.SRGBColorSpace;
 const billMat=new T.MeshBasicMaterial({map:billTex,side:T.DoubleSide});let wanted=false,billboards=[];
 const face=tex.face?.image;
 function paintBill(active){billCtx.fillStyle=active?'#761f24':'#16343f';billCtx.fillRect(0,0,768,384);billCtx.fillStyle='#f9f0dd';billCtx.font='bold 49px Arial';billCtx.textAlign='center';billCtx.fillText(active?'РОЗЫСК · ОТАБЕК':'АЙСУ · ГОРОДСКИЕ НОВОСТИ',384,75,730);
 if(active){if(face&&face.width)billCtx.drawImage(face,face.width*.25,face.height*.08,face.width*.5,face.height*.62,54,105,190,240);billCtx.textAlign='left';billCtx.font='bold 30px Arial';billCtx.fillText('Полиция ищет водителя',270,178,465);billCtx.font='26px Arial';billCtx.fillText('Не приближайтесь к месту ДТП',270,229,465);}
 else{billCtx.font='33px Arial';billCtx.fillText('Открыты новые районы',384,185);billCtx.fillText('Следите за городскими событиями',384,240,710)}billTex.needsUpdate=true}
 for(const z of [268,412,556,700,844,988]){const b=new T.Group();b.position.set(15,0,z+9);const board=new T.Mesh(new T.PlaneGeometry(4.6,2.3),billMat);board.position.y=4.1;board.rotation.y=Math.PI;b.add(board);mesh(b,'steel',0,1.55,0,.2,3.1,.2);scene.add(b);billboards.push(b);solids.push({x:15,z:z+9,a:.1,b:.1,h:3.1,venue60:'billboard'})}
 paintBill(false);
 function canUse(key){return !g.drive&&!g.cruise&&hotspots.some(h=>h.key===key&&distance(h.x,h.z)<=h.r&&groups.some(v=>v.id===h.venue&&venueInside(g.x,g.z,v)))}
 function interact(){if(g.drive||g.cruise)return false;const h=hotspots.filter(h=>canUse(h.key)).sort((a,b)=>distance(a.x,a.z)-distance(b.x,b.z))[0];if(h){h.fn();return true}
 if(pairNear&&pairEvent&&distance(pairGroup.position.x,pairGroup.position.z)<2.7){__aysuLife50.conflict();return true}return false}
 function update(dt,t){
  billiards(dt);
  visibilityScan+=dt;
  if(visibilityScan>=.15||t===0){visibilityScan=0;for(const v of groups){const near=distance(v.x,v.z)<145;v.group.visible=near;if(v.roof)v.roof.visible=!venueInside(g.x,g.z,v);}for(const a of actors)a.a.root.visible=a.v.group.visible&&distance(a.v.x,a.v.z)<32;}
  for(const a of actors)if(a.a.root.visible){a.clock+=dt;if(a.clock>=.1){a.a.animate(a.clock,t,0,false,a.role);a.clock=0}}
  pairClock+=dt;
  if(pairClock>=.15){const near=hubs.findIndex(([x,z])=>distance(x,z)<36);
   const d=__aysuLife50.data();const e=near<0?null:__aysuLife50.events.find((e,i)=>i%hubs.length===near&&!d.completed[e[0]]);
   pairEvent=e||null;pairHub=near;pairNear=!!e&&near>=0;pairGroup.visible=pairNear;
   if(pairNear){const [x,z]=hubs[near];pairGroup.position.set(x,0,z-3);pair[0].root.position.set(-.75,0,0);pair[1].root.position.set(.75,0,0);pair[0].root.rotation.y=Math.PI/2;pair[1].root.rotation.y=-Math.PI/2;pair[0].root.name=e[1];pair[1].root.name=e[2];for(const a of pair)a.animate(pairClock,t,0,false,'chat')}
   pairClock=0;
  }
  const active=!!g.incident&&g.incident.expiresAt>Date.now();if(active!==wanted){wanted=active;paintBill(active);}
  for(const b of billboards)b.visible=distance(b.position.x,b.position.z)<180;
  lastScan+=dt;if(lastScan>=.2){lastScan=0;const h=!g.drive&&!g.cruise?hotspots.find(h=>canUse(h.key)):null;const line=h?'E · '+h.label:pairNear&&!g.drive&&distance(pairGroup.position.x,pairGroup.position.z)<2.7?'E · '+pairEvent[1]+' и '+pairEvent[2]:active?'РОЗЫСК '+String(Math.floor((g.incident.expiresAt-Date.now())/60000)).padStart(2,'0')+':'+String(Math.floor((g.incident.expiresAt-Date.now())/1000)%60).padStart(2,'0'):'';
   if(line!==current){current=line;if(!prompt){prompt=document.createElement('div');prompt.style.cssText='position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:8500;color:white;background:#14232ad9;border:1px solid #748991;padding:9px 15px;border-radius:5px;pointer-events:none';document.body.append(prompt)}prompt.textContent=line;prompt.hidden=!line}
  }
 }
 function roomAt(x,z){return groups.find(v=>v.id!=='home60'&&venueInside(x,z,v))?.id||''}
 function canTalkEvent(){return !g.drive&&!g.cruise&&pairNear&&!!pairEvent&&distance(pairGroup.position.x,pairGroup.position.z)<2.7}
 function warmTargets(){return [...groups.map(v=>({root:v.group,x:v.x,z:v.z})),...billboards.map(b=>({root:b,x:b.position.x,z:b.position.z})),{root:pairGroup,x:pairGroup.position.x,z:pairGroup.position.z}];}
 function reset(){if(prompt){prompt.remove();prompt=null;current=null}pairGroup.visible=false;pairNear=false;pairEvent=null;}
 return {groups,hotspots,actors,warmTargets,canUse,roomAt,canTalkEvent,interact,update,reset,driveBlocked:(x,z)=>groups.some(v=>v.id!=='home60'&&venueInside(x,z,v)),status:()=>({venueCount:groups.length,actorCount:actors.length,billiardMoving,billiardScore,hotspots:hotspots.length,pair:pairEvent?.[0]||null,wanted,boardCount:billboards.length})};
}
globalThis.__aysuPlaces60={markers,create};
})();