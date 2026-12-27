// Cycle 02. Uses metre coordinates in the world and seconds on the simulation clock.
;(function(A){
 function approaching(x,z,g,u,v,r){
   const dx=x-u,dz=z-v
   if(Math.abs(dx)>=r||Math.abs(dz)>=r)return false
   const n=dx*dx+dz*dz
   // Allow escape from an overlapping spawn. Tangential motion slides along the circle.
   return n<r*r&&n<(g.x-u)**2+(g.z-v)**2-1e-10
 }
 function body(g,x,z,r,state,city,places,contact){
   const reach=r+.29
   function touches(u,v){
     if(!approaching(x,z,g,u,v,reach))return false
     if(contact){contact.x=u;contact.z=v;contact.hit=true}
     return true
   }
   for(const p of state.citizens||[])if(p.a.root.visible&&touches(p.x,p.z))return true
   for(const m of city.pool)if(m.id&&m.a.root.visible){
     const v=m.a.root.position
     if(touches(v.x,v.z))return true
   }
   for(const m of places.actors)if(m.v.group.visible&&m.a.root.visible&&
     touches(m.v.x+m.a.root.position.x,m.v.z+m.a.root.position.z))return true
   const pair=places.pairGroup
   if(pair?.visible)for(const a of places.pair)if(touches(pair.position.x+a.root.position.x,pair.position.z+a.root.position.z))return true
   return false
 }
 Object.assign(A,{approaching,body})
})(globalThis.Avenue61={})
if(typeof module!=='undefined')module.exports=globalThis.Avenue61

;(function(A){
 // Protected crossings share the controller used by AI, lenses and red light detection.
 A.phase=(j,t)=>((t+j.offset)%42+42)%42
 A.light=(j,h,v)=>{
   if(j.mid)return v<26?2:v<28.5?1:0
   const k=v-(h?0:16),green=h?12:10
   return k<0?0:k<green?2:k<green+2.5?1:0
 }
 A.walk=v=>v>=30&&v<40.5
 A.startWalk=v=>v>=30&&v<35.5
 A.extend=(j,v,dt,cars)=>{
   const h=v<16,end=h?12:26
   if(v<.35||v>=16&&v<16.35)j.extra=0
   if(v<end-.85||v>=end||j.extra>=3)return
   let own=0,other=0
   for(const car of cars)if(car.gate?.j===j&&car.line<21&&car.wait>.6){
     if(car.gate.h===h)own++
     else other++
   }
   if(own<2||other>own)return
   const hold=Math.min(dt,3-j.extra)
   j.offset-=hold;j.extra+=hold
 }
})(globalThis.Avenue61)

;(function(A){
 const mix=(a,b,t)=>a+(b-a)*t
 const ease=u=>(u=Math.min(1,Math.max(0,u)),u*u*(3-2*u))
 A.duration=(kick,id)=>kick?.64:id===2?.56:id===1?.39:.43
 A.beat=(phase,from,peak,end)=>ease((phase-from)/(peak-from))*(1-ease((phase-peak)/(end-peak)))
 A.pose=(a,phase,kick,armIndex,weapon=false,guard=0)=>{
   const {limbs,torso,head}=a
   const coil=A.beat(phase,0,.24,.5),drive=A.beat(phase,.2,.51,.96)
   const snap=A.beat(phase,.29,.51,.88),brace=Math.max(guard,A.beat(phase,0,.27,1))
   const sign=limbs[armIndex].s
   const turn=sign*(kick?.23*drive:.36*drive-.24*coil)
   torso.rotation.y+=turn
   torso.rotation.x+=kick?-.19*drive:.105*drive
   head.rotation.y-=turn*.68
   for(let i=0;i<2;i++){
     const {arm,fore,s}=limbs[i],j=i===armIndex&&!kick
     const grip=guard>0?.96:1
     // Solve the shoulder and elbow from a smooth hand path in the sagittal
     // plane, keeping both measured bone lengths and a small bend at contact.
     const reach=A.beat(phase,.21,.51,.95)
     if(j){
       const upper=.294,lower=.261
       const f=.383-.068*coil+.164*reach,up=.043+.022*coil-.014*reach
       const elbow=Math.acos(Math.min(.996,Math.max(-1,(f*f+up*up-upper*upper-lower*lower)/(2*upper*lower))))
       const shoulder=-Math.PI/2-Math.atan2(up,f)+Math.atan2(lower*Math.sin(elbow),upper+lower*Math.cos(elbow))
       const blend=Math.max(brace,reach)
       arm.rotation.x=mix(arm.rotation.x,shoulder,blend)
       fore.rotation.x=mix(fore.rotation.x,-elbow,blend)
     }else{
       arm.rotation.x=mix(arm.rotation.x,-.65*grip,brace)+.16*drive
       fore.rotation.x=mix(fore.rotation.x,-1.71,brace)
     }
     arm.rotation.z=mix(arm.rotation.z,s*.14,brace)+s*(j?(weapon?.42:.19)*coil-.13*snap:.08*drive)
     fore.rotation.z+=s*(-.21*brace+.18*(j?snap:0))
   }
   if(kick){
     const {leg,calf,foot}=limbs[1]
     leg.rotation.x=mix(leg.rotation.x,-1.45,Math.max(coil*.8,drive))
     calf.rotation.x=mix(calf.rotation.x,.13,drive)+1.08*coil
     foot.rotation.x+=.19*snap
     limbs[0].calf.rotation.x+=.23*drive
   }
 }
})(globalThis.Avenue61)

;(function(A){
 A.react=(p,g,kind)=>{
    const c=p.profile||{},armed=g.kit61?.selected>=4
    const courage=(c.temper??.45)-.48*(c.fear??.5)
    const fight=!armed&&(kind==='refusal'||kind==='blow'&&courage>.16||kind==='insult'&&courage>.52)
    p.duel61={mode:fight?'fight':armed||kind==='blow'||c.fear>.59?'flee':'warn',
      ttl:fight?7:3.6,duration:fight?7:3.6,cool:.62,wind:0,count:0}
    p.nav=null
    return p.duel61.mode
 }
 A.offend=(p,g)=>{
    if(p.index==null)return
    const m=g.memory[p.index]??={met:false,trust:0,days:{},history:[],seen:g.outfit}
    if(!m.angry)g.reputation=Math.max(-50,g.reputation-4)
    m.trust=Math.max(-50,m.trust-18);m.angry=true;m.invite=0
    m.history.unshift('День '+g.day+' · Отабек поднял на меня руку')
    m.history.length=Math.min(6,m.history.length)
 }
 A.duel=(p,g,state,dt,free,notify)=>{
   const u=p.duel61,dx=g.x-p.x,dz=g.z-p.z,r=Math.hypot(dx,dz)||.001
   const move=(vx,vz)=>{
     const x=p.x+vx*dt,z=p.z+vz*dt
     if(A.approaching(x,z,p,g.x,g.z,.58)||!free(x,z))return false
     p.x=x;p.z=z;return true
   }
   if(p.impulse61){
     const j=p.impulse61
     move(j.x,j.z);j.x*=Math.exp(-8*dt);j.z*=Math.exp(-8*dt)
     if(Math.abs(j.x)+Math.abs(j.z)<.06)p.impulse61=null
   }
   if(!u)return
   if((u.ttl-=dt)<=0||g.drive||g.cruise||p.emergency||r>8||p.crossing){
     p.duel61=null;p.nav=null;return
   }
   if(g.kit61?.selected>=4){u.mode='flee';u.wind=0}
   u.cool-=dt
   let pace=0
   if(u.mode==='flee')pace=r<5?-2.6:0
   else if(u.mode==='fight'){
      if(u.wind>0){
        const old=u.wind;u.wind+=dt
        if(old<.3&&u.wind>=.3&&r<1.28&&free((p.x+g.x)/2,(p.z+g.z)/2,true)){
           if(state.dodge61)notify('Уклонился от удара')
           else{
              const guarded=state.block61
              g.energy=Math.max(0,g.energy-(guarded?1:7))
              if(!guarded){
                g.mood=Math.max(0,g.mood-3)
                const body=state.world?.walker?.state
                if(body){body.stumble=.32;body.vx+=2*dx/r;body.vz+=2*dz/r}
              }
              notify(guarded?'Блок · −1 энергии':p.name+' отвечает ударом · −7 энергии')
           }
        }
        if(u.wind>.6){u.wind=0;u.cool=.96;if(++u.count>=2)u.mode='warn'}
      }else if(!p.impulse61&&r>1.03)pace=1.78
      else if(!p.impulse61&&u.cool<=0)u.wind=.001
   }
   if(pace&&!move(pace*dx/r,pace*dz/r))pace=0
   return {yaw:Math.atan2(dx,dz)+(pace<0?Math.PI:0),walk:Math.abs(pace),
     label:u.mode==='flee'?'Уходит от опасности':u.mode==='warn'?'Просит держаться подальше':'Готов дать отпор'}
 }
 A.responsePose=(p,a)=>{
   const u=p.duel61
   if(u?.mode==='fight')A.pose(a,u.wind/.6,false,u.count%2,false,.84)
   if(u?.mode==='warn'||u?.mode==='flee'){
      const mv=Math.min(1,u.ttl*3,Math.max(0,(u.duration-u.ttl)*4))
      if(u.mode==='warn'){
        a.limbs[0].arm.rotation.x-=mv*.62
        a.limbs[0].fore.rotation.x-=mv*.79
        a.limbs[0].arm.rotation.z+=mv*.23
        a.torso.rotation.x-=mv*.079
      }else if(u.ttl>1.6)a.head.rotation.y+=mv*.39
   }
   if(p.reaction61>0){
     const f=Math.sin(Math.PI*p.reaction61/.42)
     a.torso.rotation.x-=.26*f;a.head.rotation.x-=.16*f
     a.limbs[1].arm.rotation.x-=.72*f
   }
 }
})(globalThis.Avenue61)

;(function(A){
 A.neighbors=[
   ['Сафар','chat',2,[[-11.6,7.8]],'С ночлегом пока тяжело. Иногда помогаю разгружать фургон у рынка.'],
   ['Борис','chat',3,[[33.2,7.8]],'Я чинил часы у вокзала. Мастерскую снесли, сейчас перебиваюсь случайной работой.']
 ]
 A.request=(p,m,g,choice)=>{
    if(!p.street61||m.days.street61===g.day||Math.hypot(p.x-g.x,p.z-g.z)>2.9||g.drive||p.sleeping||p.emergency||m.angry)return
    const yes=choice==='coin61',meal=choice==='snack61'
    if(!yes&&!meal&&choice!=='no61'||yes&&g.money<15||meal&&!(g.bag.apple>0))return
    m.days.street61=g.day
    if(yes||meal){
       if(yes)g.money-=15
       else g.bag.apple--
       m.kindDay61=g.day;p.duel61=null
       return [9,6,2,yes?'Помог с ночлегом':'Поделился едой',yes?'Теперь хватает на койку в ночлежке. Спасибо, Отабек.':'Спасибо. С утра ничего не ел.']
    }
    // A refusal alone never upsets Boris. Safar can lose his temper on a bad day.
    const upset=p.street61===1&&m.trust<15&&((g.day-1)%4===0||g.reputation< -10)
    if(upset){
      const threat=A.react(p,g,'refusal')
      if(threat==='fight'){
        m.angry=true
        return [-3,0,0,'Сафар вспылил','Да что ты о себе возомнил?! Отойди, пока я держу себя в руках.']
      }
    }
    return [0,0,0,'Поговорили у набережной','Понимаю. У всех свои заботы.']
 }
})(globalThis.Avenue61)

;(function(A){
 // Depth variations follow the existing face atlas. Keep the hero's own portrait.
 A.relief=(u,y,id,variant)=>{
   const d=(x,w)=>Math.exp(-x*x/(w*w)),x=Math.abs(u)
   const cheek=d(x-.53,.24)*d(y-151,19),eye=d(x-.39,.19)*d(y-132,10)
   const brow=d(x-.4,.25)*d(y-120,9),lip=d(x,.32)*d(y-181,6)
   return (3.9+variant%4*.47)*cheek-4.4*eye+3.1*brow+2.7*lip+
    (id===1?1.65:4.35)*d(x,.32)*d(y-203,11)+d(x,.13)*d(y-158,15)*(variant%4-1)
 }
 A.curl=(x,y,z,s)=>{
   // Pivot both phalanges around the knuckles. The thumb stays outside the fingers.
   const t=Math.max(0,-y-222)
   if(!t)return [x,y,z]
   const r=30,angle=Math.min(2.33,t/r)
   return [x-s*r*(1-Math.cos(angle)),-222-r*Math.sin(angle),z-3.5*Math.sin(angle)]
 }
 A.sway=(phase,m,run)=>Math.sin(phase+.34)*m*(.031+.024*run)
 A.turn=(a,b,c,d,yaw)=>{
    const f=Math.atan2(a-c,b-d)-yaw
    return Math.max(-.59,Math.min(.59,Math.atan2(Math.sin(f),Math.cos(f))))
 }
})(globalThis.Avenue61)

;(function(A){
 A.dentTraffic=(other,nx,nz,shock)=>{
    // Incoming normal is the impulse applied TO the other vehicle.
    const u=nz*other.fx-nx*other.fz,v=-nx*other.fx-nz*other.fz
    const flank=Math.abs(u)>Math.abs(v)
    const x=flank?.95*Math.sign(u):u*.95,z=flank?1.6*v:Math.sign(v)*2.18
    const patch=flank?(u<0?'left':'right'):(v>0?'nose':'tail')
    const state=other.bodyDamage61??={damage:0,zones:{}}
    state.damage=Math.min(100,state.damage+shock*2.5)
    state.zones[patch]={x,z,power:Math.min(1,(state.zones[patch]?.power||0)+shock*.052)}
    return state
 }
 A.crush=(p,i,x,y,z,zones)=>{
    if(!zones.length||y<.11||y>1.17){p.setXYZ(i,x,y,z);return}
    let dx=0,dy=0,dz=0
    for(const h of zones){
       const side=Math.abs(h.z)<1.7
       const s=x-h.x,t=z-h.z,d=s*s*(side?6:2.75)+t*t*(side?1.98:3.25)
       if(d>7)continue
       const fold=Math.sin(27*y+11*(side?z:x))*.053
       const gain=h.power*Math.min(1,(1.17-y)*6,(y-.11)*6)*Math.exp(-d)
       dx+=side?-Math.sign(h.x)*gain*(.208+fold):-gain*x*.05
       dy+=gain*(y>.59?.096+fold:-.054+fold)
       dz+=side?-gain*z*.038:-Math.sign(h.z)*gain*(.345+fold)
    }
    const cap=(k,b)=>Math.min(b,Math.max(-b,k))
    p.setXYZ(i,x+cap(dx,.253),y+cap(dy,.136),z+cap(dz,.415))
 }
 // Cast in the actual glazing's local frame. Keep the broken pattern attached
 // to the pane when the suspension moves, and dispose it on workshop repairs.
 A.fracture=(car,zones)=>{
   const T=A.graphics
   const pane=car.getObjectByName('glazing')
   if(!pane||!T)return
   const old=pane.getObjectByName('impact-glass')
   if(old){pane.remove(old);old.geometry.dispose();old.material.dispose()}
   const severe=zones.filter(h=>h.power>=.53)
   if(!severe.length)return
   const dummy=new T.Mesh(pane.geometry,pane.material),ray=new T.Raycaster(),points=[]
   const add=(a,b)=>{if(a&&b&&a.distanceToSquared(b)<.019)points.push(...a.toArray(),...b.toArray())}
   for(const h of severe){
     const side=Math.abs(h.z)<1.7,n=Math.sign(side?h.x:h.z)
     ray.ray.direction.set(side?-n:0,0,side?0:-n)
     function hit(u,v){
       ray.ray.origin.set(side?n*2:h.x*.57+u,1.162+v,side?h.z*.52+u:n*3)
       const k=ray.intersectObject(dummy,false)[0]
       if(k&&k.distance<(side?1.65:2.93))return k.point.addScaledVector(ray.ray.direction,-.006)
     }
     const center=hit(0,0)
     if(!center)continue
     let ring
     for(let j=0;j<11;j++){
       let prev=center
       const a=j*.577+h.x*.21
       for(let k=1;k<=4+j%4;k++){
          const theta=a+.118*Math.sin(j*3.1+k*2.63),r=h.power*k*.042
          const q=hit(Math.cos(theta)*r,Math.sin(theta)*r*.65)
          if(!q)break
          add(prev,q)
          if(k===2){if(j%4!==1)add(q,ring);ring=q}
          if(k===3&&j%2===1)add(q,hit(Math.cos(theta+.38)*r*1.3,Math.sin(theta+.38)*r*.86))
          prev=q
       }
     }
   }
   if(!points.length)return
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
   const m=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xd4eeff,transparent:true,opacity:.79,depthWrite:false}))
   m.renderOrder=3;m.name='impact-glass';pane.add(m)
 }
})(globalThis.Avenue61)

;(function(A){
 // Keep the chosen graphics tier and respect manual sub-native settings.
 A.pixelRatio=(w,h,dpr,opt,scale,limit)=>{
   const cap=opt.res>=130?12e6:opt.res>=100?5e6:2.2e6
   const device=Math.min(opt.res>=100?2.25:2,dpr)
   return Math.min(device*opt.res*Math.max(.72,scale)/100,limit/Math.max(w,h),Math.sqrt(cap/(w*h)))
 }
 A.adjustScale=(current,slow,n)=>{
   if(!n)return current
   const step=slow/n>.35?-.07:slow/n<.025?.035:0
   return Math.max(.72,Math.min(1,current+step))
 }
})(globalThis.Avenue61)

;(function(A){
 // In the batched box meshes only the instance matrix knows the dimensions.
 // Project at a constant metres-per-repeat density on all six faces.
 A.masonry=(material,brick=false)=>{
    const old=material.onBeforeCompile
    material.customProgramCacheKey=()=>brick?'masonry-brick-v4':'masonry-lime-v4'
    material.onBeforeCompile=function(shader,renderer){
      old.call(this,shader,renderer)
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      #ifdef USE_INSTANCING
        vec3 scale61=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec3 point61=(instanceMatrix*vec4(position,1.)).xyz;
        vec2 surface61=abs(normal.y)>.5?scale61.xz:vec2(abs(normal.x)>.5?scale61.z:scale61.x,scale61.y);
        vec2 detail61=uv*surface61/${brick?'2.25':'3.05'}+fract(instanceMatrix[3].xz*.1367);
        #ifdef USE_MAP
          vMapUv=detail61;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv=detail61;
        #endif
        vSoil61=point61.y;
        edge10=vec3(uv*surface61,surface61.y*(1.-uv.y));
      #else
        vSoil61=2.;edge10=vec3(1.);
      #endif`)
      shader.vertexShader='varying float vSoil61;varying vec3 edge10;\n'+shader.vertexShader
      shader.fragmentShader='varying float vSoil61;varying vec3 edge10;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        diffuseColor.rgb*=mix(vec3(1.18),vec3(.71,.72,.68),1.-smoothstep(.05,1.5,vSoil61));
        #ifdef USE_MAP
          vec3 wash10=texture2D(map,vMapUv*vec2(.87,.12)+.24).rgb;
          float rain10=1.-smoothstep(.09,.62,wash10.r);
          float fromRoof10=1.-smoothstep(.0,1.7,edge10.z);
          float fromStreet10=1.-smoothstep(.2,2.4,vSoil61);
          float drip10=rain10*(fromRoof10*.24+fromStreet10*.18);
          float eave10=1.-smoothstep(.012,.245,edge10.z);
          diffuseColor.rgb*=vec3(1.)-vec3(.99,.92,.86)*drip10-.215*eave10;
        #endif`)
    }
    return material
 }
})(globalThis.Avenue61)

;(function(A){
 // Forced release of the front or rear plate after a severe end impact.
 A.lost=(zones,sign)=>zones.some(h=>h.power>=.76&&h.z*sign>1.79&&Math.abs(h.x)<.72)
 A.fall=(part,dt)=>{
   const {position:p,rotation:r}=part.mesh
   part.life-=dt
   if(part.asleep)return
   part.vy-=9.81*dt
   p.x+=part.vx*dt;p.z+=part.vz*dt;p.y+=part.vy*dt
   r.x+=part.spin*dt;r.y+=dt*.6
   if(p.y<.026){
     p.y=.026;part.vy*=-.33;part.vx*=.55;part.vz*=.55;part.spin*=-.42
     if(part.vy<.38){part.asleep=true;r.x=-Math.PI/2;r.z=0}
   }
 }
 A.panels=scene=>{
   const T=A.graphics,pieces=[]
   function remove(i){
     const [{mesh}]=pieces.splice(i,1)
     scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose()
   }
   function release(car,zones,previous){
     for(let i=pieces.length-1;i>=0;i--)if(pieces[i].car===car&&!A.lost(zones,pieces[i].sign))remove(i)
     if(!previous)return
     const plate=car.children.find(o=>o.userData.plate61)
     if(!plate)return
     for(const sign of [-1,1]){
       if(!A.lost(zones,sign)||A.lost(previous,sign))continue
       const mat=plate.material.clone();mat.side=T.DoubleSide
       const mesh=new T.Mesh(new T.BoxGeometry(.557,.128,.013),mat)
       mesh.name='loose-plate';mesh.castShadow=true
       mesh.position.set(0,.499,2.34*sign)
       car.localToWorld(mesh.position)
       mesh.rotation.y=car.rotation.y+(sign>0?0:Math.PI)
       const speed=1.94
       pieces.push({mesh,car,sign,vx:Math.sin(mesh.rotation.y)*speed,vy:1.13,vz:Math.cos(mesh.rotation.y)*speed,spin:8*sign,life:12})
       scene.add(mesh)
       if(pieces.length>16)remove(0)
     }
   }
   return {release,step(dt){
     for(let i=pieces.length-1;i>=0;i--){
       A.fall(pieces[i],dt)
       if(pieces[i].life<=0)remove(i)
     }
   },clear(){while(pieces.length)remove(0)}}
 }
})(globalThis.Avenue61)

;(function(A){
 // Orient head and shoulders with different relaxation times.
 A.follow=(x,target,rate,dt)=>x+(target-x)*(-Math.expm1(-Math.max(0,dt)*rate))
 A.glance=(t,seed=0)=>{
    const phase=(t+seed*.317)%6.3
    return .53*A.beat(phase,.24,.41,1.47)-.71*A.beat(phase,3.25,3.47,4.69)+.059*Math.sin(3*t+seed)
 }
})(globalThis.Avenue61)

;(function(A){
 A.witnesses=(people,g,target,loud,clear)=>{
   let seen=0
   for(const p of people||[]){
     if(p===target||p.emergency||p.sleeping||p.calling||p.duel61||p.crossing||!p.a?.root.visible)continue
     const dx=g.x-p.x,dz=g.z-p.z,r=Math.hypot(dx,dz)
     if(r>(loud?12:5.7)||r<.1)continue
     if(!loud&&r>2.7&&Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz<-.36*r)continue
     if(!clear(p,r))continue
     const flee=loud||(p.profile?.fear??.4)>.55
     const duration=flee?3.4:2.58
     p.duel61={mode:flee?'flee':'warn',wind:0,cool:0,ttl:duration,duration}
     p.nav=null
     p.stress=Math.max(p.stress||0,flee?.73:.38)
     const m=g.memory[p.index]
     if(m&&m.seenFight61!==g.day){
       m.seenFight61=g.day
       m.trust=Math.max(-50,m.trust-(flee?5:2))
       m.history??=[]
       m.history.unshift('День '+g.day+(loud?' · Рядом со мной Отабек открыл огонь':' · При мне Отабек начал драку'))
       m.history.length=Math.min(6,m.history.length)
     }
     seen++
   }
   return seen
 }
})(globalThis.Avenue61)

;(function(A){
 // Project the attempted move onto the contact tangent. A frontal approach
 // still stops within conversation range. Never promote a pedestrian to a step.
 A.slide=(g,contact,vx,vz,h,valid)=>{
   const dx=g.x-contact.x,dz=g.z-contact.z,r=Math.hypot(dx,dz)
   if(r<.001)return false
   const tx=-dz/r,tz=dx/r,v=vx*tx+vz*tz
   if(Math.abs(v)<Math.hypot(vx,vz)*.22)return false
   const x=g.x+tx*v*h,z=g.z+tz*v*h
   if(!valid(x,z))return false
   g.x=x;g.z=z
   return true
 }
})(globalThis.Avenue61)

;(function(A){
 // End of the protected pedestrian phase. Hold both directions red while
 // walkers clear the carriageway. Never reopen the walk signal mid-crossing.
 A.clearCrossings=(junctions,people,clock,dt)=>{
   for(const j of junctions)j.occupied61=false
   for(const p of people||[]){
     const c=p.crossing
     if(!c?.j||p.sleeping||p.emergency)continue
     const dx=Math.abs(c.x-p.x),dz=Math.abs(c.z-p.z)
     if(dx<(c.alongX?4.97:1.42)&&dz<(c.alongX?1.42:4.97))c.j.occupied61=true
   }
   for(const j of junctions){
     const v=A.phase(j,clock)
     if(!j.occupied61||v<40.5||v>=41.8)continue
     j.offset-=Math.min(v-40.5,dt)
   }
 }
})(globalThis.Avenue61)
