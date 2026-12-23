// Two public halls off the north street. Coordinates are local to each hall.
Lights05.build=function(ctx){
 const {T,g,tex,save,toast,construct,prop,solid,mesh,character,sign,cyl,materials}=ctx
 const update=[],state=()=>this.get(g)
 const halls=this.halls.map(h=>construct(h.id,h.name,h.x,h.z,18,14))
 const [gallery,studio]=halls
 const location=(v,...args)=>{const m=sign(v.group,...args);m.rotation.y=Math.PI;return m}
 const award=(key,bonus,msg)=>{
    const s=state()
    if(s[key])return false
    s[key]=true
    g.money+=bonus
    g.reputation=Math.min(100,(g.reputation||0)+2)
    __aysuLife50.xp(35)
    save()
    toast(msg+' · +'+bonus+' ₽ · +35 опыта',4000)
    return true
 }
 materials.copper=new T.MeshStandardMaterial({color:0xd49957,metalness:.7,roughness:.34,envMap:tex.env})
 materials.velvet=new T.MeshStandardMaterial({color:0x812d39,roughness:.88})
 materials.canopy=new T.MeshStandardMaterial({color:0x255359,roughness:.55})
 materials.civic05=new T.MeshStandardMaterial({color:0xaaa49a,roughness:.88,map:tex.concrete_pavers_02})
 halls.forEach((v,i)=>{
    const add=v.put,shade=i?'velvet':'canopy'
    add('civic05',0,.025,-9.95,20,.055,5.9)
    add(shade,0,3.36,-7.95,18.66,.22,2.65)
    add('copper',0,3.34,-9.31,18.68,.082,.09)
    add('light',0,3.2,-9.05,17.95,.033,.058)
    for(let k=-8;k<=8;k++)add('wood',k,3.21,-8.1,.058,.13,2.11)
    for(const side of [-1,1]){
       add('trim',8.69*side,1.65,-8.85,.28,3.3,.28)
       solid(v,8.69*side,-8.85,.28,.28)
       for(let k=0;k<6;k++){
          add('wood',side*8.68,1.68,-4.8+k*1.74,.22,3.25,.095)
          add('light',side*8.55,2.9,-4.8+k*1.74,.11,.4,.12)
       }
       for(let k=0;k<4;k++)add('trim',side*(2.38+1.64*k),1.66,-7.02,.043,1.69,.08)
       for(let k=0;k<7;k++)add(shade,side*(8.95-k*.16),1.6,-7.14,.084,3.2,.21)
       add('wood',side*4,3.07,.2,.12,.14,12.32)
       for(let k=0;k<5;k++)add('light',side*4,3.01,-4.6+k*2.3,.25,.15,.25,cyl)
       for(let k=0;k<3;k++){
          const x=side*(4.4+k*1.43)
          add('trim',x,.24,-9.65,.12,.48,.54)
          add('wood',x,.49,-9.65,1.45,.09,.62)
       }
       solid(v,side*5.83,-9.65,4.35,.62,.55)
       add(shade,side*6.85,.064,0,2.4,.026,10)
       add('copper',side*5.61,.069,0,.034,.016,10)
    }
    add(shade,0,.069,-6.5,2.25,.022,1.72)
    add('dark',0,1.61,6.61,16.8,3.16,.18)
    for(let n=-38;n<=38;n++)add(i?'wood':'trim',n*.214,1.62,6.48,.09,3.14,.14)
    location(v,i?'02   /   Э Х О':'01   /   П Р И Ч А Л',0,3.064,6.27,2.5,.32)
    // A visitor moves between the displays and the window, independent of the player.
    const visitor=character(v,i?'Лев':'Амина',-6.9,0,i?2:1,5+i,0,'chat')
    update.push((dt,t)=>{
       if(Math.abs(g.x-v.x)<9 && Math.abs(g.z-v.z)<7 && g.tilt<.48)v.roof.visible=true
       const a=visitor.a,root=a.root
       if(!root.visible)return
       const phase=(t+6*i)%31,dir=phase<15?1:-1
       const walk=phase%15<8 && phase<30
       const goal=dir*3.75
       const dz=walk?Math.sign(goal-root.position.z)*Math.min(.94*dt,Math.abs(goal-root.position.z)):0
       if(Math.hypot(v.x-6.9-g.x,v.z+root.position.z+dz-g.z)>.95)root.position.z+=dz
       root.rotation.y+=Math.atan2(Math.sin((walk?(dir>0?0:Math.PI):1.56)-root.rotation.y),Math.cos((walk?(dir>0?0:Math.PI):1.56)-root.rotation.y))*Math.min(1,dt*4)
       visitor.role=walk?'walk':'chat'
       visitor.gait05=Math.abs(dz)>.0001?1:0
    })
 })
 const env={...ctx,update,state,location,award,gallery,studio}
 this.exhibit?.(env)
 this.music?.(env)
 this.finale?.(env)
 halls.forEach(v=>v.flush())
 return (dt,t)=>{if(gallery.group.visible||studio.group.visible)for(const fn of update)fn(dt,t)}
}

Lights05.exhibit=function({T,g,gallery:v,tex,state,cyl,mesh,prop,location,solid,toast,save,award,update}){
 const add=v.put, frames=[]
 // Local UV ranges keep the three panels on a single existing high-resolution lake map.
 const pigment=new T.MeshBasicMaterial({map:tex.lake})
 for(let i=0;i<3;i++){
   const x=(i-1)*2.7
   add('copper',x,1.59,6.29,2.53,2.53,.12)
   add('dark',x,1.59,6.20,2.49,2.49,.08)
   const geo=new T.PlaneGeometry(2.4,2.4),uv=geo.attributes.uv
   for(let k=0;k<uv.count;k++)uv.setX(k,(uv.getX(k)+i)/3)
   const art=mesh(v.group,pigment,x,1.59,6.13,1,1,1,geo)
   art.rotation.order='YXZ';art.rotation.y=Math.PI;art.rotation.z=this.panels(g)[i]*Math.PI/2
   frames.push(art)
   add('trim',x,.45,4.01,.62,.84,.48)
   add('copper',x,.912,4.01,.64,.09,.5)
   add('light',x,1.004,4.01,.19,.11,.19,cyl)
   solid(v,x,4.01,.63,.5,1)
   prop(v,'art05-'+i,'Повернуть фрагмент '+(i+1),x,3.27,()=>{
      const finished=this.rotate(g,i)
      if(finished){
         if(!award('picture',160,'Панорама восстановлена'))toast('Картина снова собрана')
         state().visits=(state().visits||0)+1
      }else{
         const n=this.panels(g).filter(t=>t===0).length
         toast(n===3?'Для повтора подойди к смотрительнице':'Горизонт выровнен · '+n+' / 3')
      }
      save()
   },1.34)
 }
 for(const side of [-1,1]){
    add('wood',side*5,.52,.48,1.14,1.04,1.14)
    add('trim',side*5,1.066,.48,1.21,.061,1.21)
    solid(v,side*5,.48,1.18,1.18,2)
    const name=side<0?'bronze_ray_statue':'bronze_whale_statue'
    Harbour61.place((geo,mat,x,y,z,w,h,d,color,yaw)=>{
       const piece=mesh(v.group,mat,x,y,z,w,h,d,geo)
       piece.rotation.y=yaw
    },name,side*5,1.1,.48,1.16,side<0?1:1.24,1.28,side*1.04)
 }
 const margin=location(v,'ВЫРОВНЯЙТЕ ГОРИЗОНТ',0,2.7,6.09,2.1,.28)
 update.push(dt=>{
    if(!v.group.visible)return
    const a=this.panels(g)
    for(let i=0;i<3;i++){
      const r=frames[i].rotation,d=a[i]*Math.PI/2-r.z
      r.z+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*11))
    }
    margin.visible=a.some(Boolean)
 })
}

Lights05.music=function({T,g,studio:v,state,mesh,prop,character,location,solid,toast,save,award,update,cyl}){
 const add=v.put,keys=[60,64,67,72],tones=['До','Ми','Соль','До ↑'],notes=[]
 const band=[0xff9553,0x90cead,0x7ab4ef,0xe89ebf]
 const label=()=>this.tune(g).map((i,k)=>(k<(state().note||0)?'✓':'')+(i+1)).join('    ')
 const instruction=()=>toast('Звон над водой · '+label(),5200)
 let last='',signboard=null,clock=0,preview=[]
 const cue=i=>{
    this.cue([keys[i]])
    notes[i].strike=1
 }
 for(let i=0;i<4;i++){
    const x=(1.5-i)*2.85
    const brass=new T.MeshStandardMaterial({color:band[i],metalness:.55,roughness:.33,emissive:band[i],emissiveIntensity:.1})
    const frame=new T.Group();v.group.add(frame);frame.position.set(x,2.84,4.49)
    for(let j=-1;j<=1;j+=2)add('wood',x+1.08*j,1.48,4.49,.155,2.96,.22)
    add('copper',x,2.92,4.49,2.46,.16,.29)
    const h=1.62-i*.196
    mesh(frame,'steel',0,-.24,0,.08,.48,.08,cyl)
    mesh(frame,brass,0,-.45-h/2,0,1,h,1,new T.CylinderGeometry(.27,.515,1,24,1,true))
    mesh(frame,'copper',0,-.45-h,0,1.13,.114,1.13,cyl)
    mesh(frame,'dark',0,-.616-h,0,.11,.33,.11,cyl)
    add('trim',x,.12,4.49,2.5,.24,1.65)
    solid(v,x,4.49,2.49,1.65,2.95)
    location(v,(i+1)+'   /   '+tones[i],x,.67,3.61,1.45,.37)
    add('dark',x,.471,3.706,1.6,.942,.07)
    mesh(v.group,brass,x,.072,2.37,1.85,.037,1.65,cyl)
    notes.push({brass,frame,strike:0})
    prop(v,'bell05-'+i,'Ударить · '+(i+1)+'  '+tones[i],x,2.37,()=>{
       preview=[];cue(i)
       if(this.ring(g,i)){
          if(!award('song',180,'Звон над водой · зал аплодирует'))toast('Мелодия сыграна. На пульте новая партия.')
       }else instruction()
       save()
    },1.4)
 }
 add('wood',0,.535,-1.72,2.51,1.06,.69)
 add('trim',0,1.125,-1.72,2.61,.13,.76)
 solid(v,0,-1.72,2.56,.7,1.22)
 for(let i=0;i<17;i++)add(i%3?'white':'dark',i*.128-1.025,1.2,-1.81,.112,.086,.4)
 location(v,'ПРОСЛУШАТЬ',0,.697,-2.096,1.8,.39)
 character(v,'Лола',1.94,-1.76,1,7,Math.PI,'chat')
 prop(v,'score05','Включить образец мелодии',0,-2.69,()=>{
    state().note=0;clock=0;preview=this.tune(g).slice()
    instruction();save()
 },1.54)
 update.push((dt,t)=>{
    if(!v.group.visible)return
    if(preview.length){
       if(Math.abs(g.x-v.x)>9||Math.abs(g.z-v.z)>7)preview=[]
       else if((clock-=dt)<=0){cue(preview.shift());clock=.655}
    }
    const text=label()
    if(last!==text){
       if(signboard){
          v.group.remove(signboard);signboard.geometry.dispose()
          signboard.material.map.dispose();signboard.material.dispose()
       }
       signboard=location(v,text,0,2.46,4.14,2.94,.59)
       last=text
    }
    for(const n of notes){
       n.strike=Math.max(0,n.strike-dt*1.1)
       n.frame.rotation.x=Math.sin((1-n.strike)*10)*n.strike*.33
       n.brass.emissiveIntensity=.12+1.33*n.strike
    }
 })
}

Lights05.finale=function({T,g,gallery:v,character,mesh,location,state,update,prop,toast,solid,save,canUse,cyl}){
 const add=v.put,menu=(...a)=>__aysuLife50.homeMenu(...a)
 const curator=character(v,'Сая',4.9,-3.34,1,5,Math.PI,'chat')
 const guests=['Лейла','Тимур','Руслан','Эмиль','Дина'].map((name,i)=>{
    const entry=character(v,name,-3.2+i*1.35,i%2?-.4:-1.1,i%3+1,i<3?0:7+i,0,'chat')
    entry.guest05=i;entry.a.root.visible=false
    return entry
 })
 add('wood',4.87,.483,-4.29,3.14,.95,.83)
 add('trim',4.87,1.032,-4.29,3.26,.106,.92)
 solid(v,4.87,-4.29,3.14,.83,1.06)
 location(v,'САЯ   /   КУРАТОР',4.87,.727,-4.72,1.99,.35)
 const talk=()=>{
    if(!canUse('curator05'))return
    const replay=()=>{if(canUse('curator05')){this.rotate(g,-1);save();toast('Панорама перемешана. Её можно собрать ещё раз.')}}
    const text=state().ending?this.epilogue(g):state().picture?'Спасибо за панораму. Подойди к проектору слева от входа, когда соберёшь остальные истории.':'Это снимок со старого парома. Подойди к каждой из трёх стоек у дальней стены. Поворачивай части так, чтобы горы оказались над водой, а линия горизонта сошлась.'
    menu('Сая · галерея «Причал»',text,[...(state().picture&&!this.panels(g).some(Boolean)?[['Собрать картину ещё раз',replay]]:[]),['До встречи',()=>{}]])
 }
 prop(v,'curator05','Поговорить с Саей',4.87,-5.15,talk,1.53)
 add('wood',-4.5,.48,-4.36,1.81,.96,1.14)
 add('dark',-4.5,1.19,-4.36,1.15,.48,.83)
 add('steel',-4.5,1.445,-4.36,1.21,.063,.87)
 for(let i=0;i<10;i++)add('steel',-4.94+i*.085,1.22,-4.79,.034,.18,.032)
 solid(v,-4.5,-4.36,1.8,1.14,1.46)
 const lens=mesh(v.group,'light',-4.5,1.22,-3.88,.186,.28,.186,cyl)
 lens.rotation.x=Math.PI/2
 location(v,'ПРОЕКТОР',-4.5,.62,-4.96,1.44,.32)
 const cup=new T.Group()
 v.group.add(cup)
 for(const [y,a,b,h] of [[1.14,.17,.18,.11],[1.29,.05,.076,.21],[1.52,.25,.078,.29],[1.676,.263,.25,.032]])
    mesh(cup,'copper',5.91,y,-4.26,1,1,1,new T.CylinderGeometry(a,b,h,24))
 const plaque=location(v,'ОГНИ АЙСУ   /   ОТАБЕК',0,2.81,-6.73,3.1,.56)
 plaque.rotation.y=0
 const bulbs=[]
 for(let i=-6;i<=6;i++)bulbs.push(mesh(v.group,'light',i*1.06,2.79+.014*i*i,-2.16,.117,.178,.117,cyl))
 let finished=false
 function open(choice){
    if(!canUse('project05')||!Lights05.opening(g,choice))return
    __aysuLife50.xp(120);save()
    Lights05.cue([60,64,67,72,76])
    menu('Огни Айсу · 100%',Lights05.epilogue(g)+'\n\n+120 опыта · Город остаётся открытым.',[['Остаться в Айсу',()=>{}]])
 }
 prop(v,'project05','Включить проектор',-4.5,-5.39,()=>{
    const {next,count}=this.progress(g)
    if(next<0)return menu('Огни Айсу · 100%',this.epilogue(g),[['Продолжить прогулку',()=>{}]])
    if(next<24)return menu('Выставка · '+count+' из 24','Ещё одна история для выставки — «'+this.labels[next]+'».\n'+this.clue(g,next)[1]+'\n\nМаршруты есть в дневнике.',[['Вернуться в зал',()=>{}]])
    menu('Вечер открытия','Сая кладёт рядом с проектором две стопки приглашений. Кого позовём на первый показ?',[['Только друзей · доверие +12',()=>open('friends')],['Весь город · репутация +12',()=>open('city')],['Подумать ещё',()=>{}]])
 },1.6)
 update.push((dt,t)=>{
    const active=!!state().ending
    cup.visible=plaque.visible=active
    for(const b of bulbs)b.visible=active
    for(let i=0;i<guests.length;i++){
       const root=guests[i].a.root
       root.visible=active&&curator.a.root.visible&&(i<3||state().ending==='city')
       if(root.visible)root.rotation.y=Math.sin(t*.73+i*1.24)*.32+(i%2?1:-1)*.62
    }
    if(active!==finished){finished=active;lens.visible=active}
 })
 lens.visible=false
}
