const {g,state,button,save,panel,close,toast,cue}=base_1
const counter61=()=>!!globalThis.__aysuPlaces60Active?.canUse('kit-counter')
let gallery61=[]
globalThis.__aysuKit61={
  targets:v=>{gallery61=v},open:armory,
  reloadable:()=>canCast()&&needsReload61(g),
  award:(i,j)=>reward61(g,i,j)
}
function armory(shop=false){
 if(state.swapping||state.mode!=='play'||(shop&&!counter61()))return
 const k=kit61(g),list=[],stock=k.stock
 const heading=t=>'<h3 class="gearTitle61">'+t+'</h3>'
 const acquired=w=>{
   const s=stock[w.id]
   const status=w.capacity?' · '+s.loaded+' / '+s.reserve:''
   return button('city:pick'+w.id,w.name+status+(w.id===k.selected?' · в руках':''),k.selected===w.id?'Check':'ChevronRight','row',true)
 }
 if(!shop){
   list.push(counter61()?button('city:counter61','Асель · купить оружие и патроны','ShoppingBasket','row gearGPS61'):
     button('target:region-outfitters61','Маршрут в «Рубеж» · '+Math.round(Math.hypot(g.x+28,g.z-412))+' м','MapPin','row gearGPS61'))
   if(k.selected||Object.keys(stock).length){
     list.push(heading('В рюкзаке'),button('city:pick0',k.selected?'Убрать оружие':'Без оружия',k.selected?'ChevronRight':'Check'))
     for(const w of items61.slice(1))if(stock[w.id])list.push(acquired(w))
   }
 }
 for(const type of [false,true]){
   const rows=items61.slice(1).filter(w=>!!w.capacity===type&&(shop||!stock[w.id]))
   if(!rows.length)continue
   list.push(heading((type?'Огнестрельное':'Холодное')+' оружие'+(shop?'':' · в продаже')))
   for(const w of rows){
     const s=stock[w.id]
     if(!shop){
       const mission=['','Прилив · 1','Красная дуга · 1','','Прилив · 2','Красная дуга · 2'][w.id]
       list.push('<div class="gearItem61"><span>'+w.name+(mission?'<small>Также за задание «'+mission+'»</small>':'')+'</span><b>'+w.price+' ₽</b></div>')
     }else if(!s)list.push(button('city:buy'+w.id,w.name+' · '+w.price+' ₽','ShoppingBasket','row',true))
     else if(w.capacity)list.push(button('city:ammo'+w.id,w.name+' · +'+w.capacity+' патр. за 35 ₽','Package','row',true))
     else list.push('<small>'+w.name+' · куплено</small>')
   }
 }
 if(!shop&&g.ownedRelics?.length)list.push('<small>Старая коллекция · '+g.ownedRelics.length+' сувениров. Бонусов нет.</small>')
 const tip=shop?'После покупки оружие сразу в руках. Тир справа от прилавка.':
   (Object.keys(stock).length?'Выбери оружие из рюкзака. ':'Оружия в рюкзаке пока нет. ')+
   (counter61()?'Поговори с Асель у прилавка.':'Войди в «Рубеж» и подойди к Асель слева от входа. Ещё оружие дают за задания группировок.')
 panel(shop?'kit-store':'relics',shop?'Рубеж · Асель':'Оружие',
   '<div class="townCash"><span>'+g.money+' ₽</span><span>Попаданий в тире · '+k.practice+'</span></div><p>'+tip+
   '</p><div class="stack">'+list.join('')+button('close','Закрыть','ArrowLeft')+'</div>')
}
function buyRelic(id,ammo=false){
 if(state.panel!=='kit-store'||!counter61())return
 if(!pay61(g,id,ammo,counter61,(n,t)=>rp_1.pay(n,t))){
   toast(g.money<(ammo?35:items61[id]?.price)?'Недостаточно денег':'Запас уже полон')
   return
 }
 if(!ammo&&draw61(g,id))state.world.effects.reset()
 cue('delivery');save();armory(true)
}
function pick(i){
 if(state.panel!=='relics'||!draw61(g,i))return
 state.world.effects.reset();close();save();toast(items61[i].name,1100)
}
function canCast(){
 return !g.drive&&!g.cruise&&!state.scope&&!state.fish&&!state.swapping&&g.passenger61==null
}
function magic(scene,player,rescue,geometryAPI,cam,merge61){
 const rack=new T.Group(),hand=player.limbs[0].fore
 rack.name='kit61';rack.scale.setScalar(748);rack.position.set(-7,-243,8)
 hand.add(rack)
 const cup=new T.Group()
 const liquid=new T.MeshStandardMaterial({color:0xd49635,roughness:.42})
 const mug=new T.Mesh(new T.CylinderGeometry(.047,.037,.129,20),liquid)
 const foam=new T.Mesh(new T.CylinderGeometry(.0475,.047,.019,20),new T.MeshStandardMaterial({color:0xfcf4e6}))
 foam.position.y=.068
 cup.add(mug,foam);cup.visible=false;cup.scale.setScalar(742)
 cup.position.set(-3,-230,8)
 hand.add(cup)
 const models=items61.slice(1).map(w=>displayItem61(w,geometryAPI,merge61))
 // Reuse the handheld models on the two physical shelves at the shooting range.
 const display=scene.getObjectByName('rangeDisplay61')
 if(display)for(let i=0;i<models.length;i++){
   const prop=models[i].clone()
   prop.position.set((i%4-1.5)*1.04,i<4?.45:1.22,0)
   prop.rotation.y=-Math.PI/2
   prop.scale.setScalar(1.13)
   display.add(prop)
 }
 for(const m of models){m.visible=false;rack.add(m)}
 let ready=0,pulse=0,reloading=0,held=-1,aim=false,action='',pressed=false,blink=0,mark=null
 const readout=document.createElement('aside')
 readout.id='loadout61';readout.hidden=true
 document.getElementById('hud').append(readout)
 const ret=document.createElement('span')
 ret.id='sight61';ret.hidden=true;document.getElementById('hud').append(ret)
 const view=document.querySelector('#view canvas')
 const allowed=()=>!state.sip61&&!globalThis.__aysuPlaces60Active?.darts.active&&canCast()&&!state.panel&&state.mode==='play'&&!document.hidden&&!document.getElementById('life50')
 const selected=()=>items61[kit61(g).selected]
 let clock=.001,stance=stance61(),pending=null,guardMix=0,elapsedStrike=.43,lead=0
 const local=()=>clock
 const ray=new T.Vector3()
 function defend(dodge){
   if(!allowed()||reloading||selected().capacity||local()<ready)return
   if(!stance.defend(g,dodge,base_1.keys.KeyA||base_1.control.x<-.1?-1:1))return
   cue('kit-swing')
 }
 function advance(dt){
   clock+=dt
   stance.step(dt)
   state.block61=canCast()&&stance.block&&!selected().capacity
   state.dodge61=canCast()?stance.evade:0
   guardMix+=((stance.block?1:0)-guardMix)*(1-Math.exp(-dt*19))
   if(pending&&clock>=pending.at){
     const blow=pending;pending=null
     if(allowed()&&selected().id===blow.w.id&&!g.drive)contact(blow.w,blow.points,blow.kick)
   }
   if(pressed&&selected().id===8)attack()
   if(reloading&&clock>=reloading){
     refill61(g);reloading=0;cue('kit-reload');save()
   }
 }
 function target(w){
   const range=w.reach,s=Math.sin(g.yaw),c=-Math.cos(g.yaw)
   let nearest=range,result=null
   if(w.capacity)cam.getWorldDirection(ray)
   function test(o,tag){
     const dx=o.x-g.x,dz=o.z-g.z,d=dx*s+dz*c
     const distance=Math.hypot(dx,dz),r=tag==='range'?.53:.43
     if(d<.03||distance>nearest)return
     if(w.capacity){
       const along=(o.x-cam.position.x)*ray.x+(o.z-cam.position.z)*ray.z
       const at=along/Math.max(.001,ray.x*ray.x+ray.z*ray.z)
       if(at<0||Math.hypot(cam.position.x+at*ray.x-o.x,cam.position.z+at*ray.z-o.z)>r)return
       const y=cam.position.y+at*ray.y
       if(y<(tag==='range'?.57:.05)||y>(tag==='range'?2.15:1.86))return
     }else if(Math.abs(dx*c-dz*s)>r+.09)return
     for(let a=.23;a<distance-.28;a+=.2){
       if(state.world.collisionTest(g.x+dx*a/distance,g.z+dz*a/distance,.04,false,true,1.1))return
     }
     nearest=distance;result={o,tag}
   }
   for(const o of gallery61)test(o,'range')
   const officer=g.incident?.officer
   if(officer&&!officer.down61)test(officer,'officer')
   for(const o of state.citizens||[])if(o.a.root.visible&&!o.sleeping&&!o.emergency)test(o,'resident')
   return result
 }
 function reload(){
    const k=kit61(g),s=k.stock[k.selected]
    if(!allowed()||!s||!selected().capacity||reloading)return
    if(s.loaded>=selected().capacity||!s.reserve){toast(s.reserve?'Полный магазин':'Нет патронов',1100);return}
    reloading=local()+1.18;pressed=false;aim=false
    cue('kit-reload')
 }
 function attack(alt=false){
   if(!allowed()||local()<ready||reloading)return
   const w=selected()
   if(alt&&w.capacity){aim=!aim;return}
   const points=w.capacity?w.points:stance.strike(g,w,alt)
   if(!points){if(g.energy<1.65)toast('Дай себе отдышаться',950);return}
   if(!spend61(g)){reload();return}
   action=w.capacity?'fire':alt?'kick':'punch'
   pulse=local();ready=pulse+(alt?.72:w.period)
   state.pose61=action
   cue(w.capacity?'kit-shot':'kit-swing',w.id)
   if(!w.capacity){
     elapsedStrike=Avenue61.duration(alt,w.id)
     lead=!w.id&&stance.combo===2?1:0
     ready=Math.max(ready,pulse+elapsedStrike)
     pending={at:pulse+.51*elapsedStrike,w,points,kick:alt}
     return
   }
   contact(w,points,false)
 }
 function contact(w,points,kick){
   const hit=target(w)
   if(hit&&!w.capacity&&hit.tag!=='range'){
     const victim=hit.o,dx=victim.x-g.x,dz=victim.z-g.z,r=Math.hypot(dx,dz)
     if(r>(kick?1.56:w.id?w.reach:1.24))return
     const force=Math.min(3.1,.05*points+(kick?.65:.24))
     victim.impulse61={x:force*dx/(r||1),z:force*dz/(r||1)}
     cue('stumble')
   }
   if(hit?.tag==='range'){
      kit61(g).practice++;blink=pulse+.4;mark=hit.o
      cue('gate',1)
   }else if(hit?.tag==='officer'){
      const o=hit.o
      if(impact61(o,points))o.down61=6
      patrol_1.report('assault')
   }else if(hit?.tag==='resident'){
      const p=hit.o
      Avenue61.offend(p,g)
      const response=Avenue61.react(p,g,'blow')
      if(impact61(p,points)||w.capacity){
        if(rescue.aid(p,points))p.balance61=100
      }else{
        p.calling=response==='fight'?0:2.6
        patrol_1.report('assault',null,p)
      }
   }
   if(w.capacity||hit)save()
 }
 function release(){aim=pressed=false;state.aim61=false}
 function reset(){
    state.sip61=null;cup.visible=false;rack.visible=true
    pending=null;guardMix=0;release();ready=reloading=blink=pulse=0;held=-1;mark=null
    stance=stance61();state.block61=false;state.dodge61=0
    for(const m of models)m.visible=false
    readout.hidden=ret.hidden=true
    for(const p of gallery61)p.hit.visible=false
    state.pose61=''
 }
 function draw(dt,t){
   const now=local(),w=selected(),k=kit61(g)
   if(!canCast()){if(held!==-1||state.sip61)reset();return}
   if(state.sip61){
      const sip=state.sip61
      sip.t+=dt
      const a=Math.sin(Math.PI*Math.min(1,sip.t/1.92))
      liquid.color.set(sip.beer?0xda9337:0x276975)
      cup.visible=true;rack.visible=false;ret.hidden=readout.hidden=true
      const {arm,fore}=player.limbs[0]
      arm.rotation.x=-.33-.83*a;arm.rotation.z=.29*a
      fore.rotation.x=-.45-1.62*a
      player.head.rotation.x=-.12*a
      cup.rotation.x=-arm.rotation.x-fore.rotation.x-.78*a
      if(sip.t>=1.92){state.sip61=null;cup.visible=false;rack.visible=true}
      return
   }
   if(held!==w.id){
     held=w.id
     for(const [i,m] of models.entries())m.visible=i+1===held
   }
   if(!allowed())release()
   if(mark){mark.hit.visible=now<blink;if(!mark.hit.visible)mark=null}
   const stock=k.stock[w.id],leg=player.limbs[1].leg,{arm,fore}=player.limbs[0]
   const age=now-pulse,phase=age/(action==='fire'?.31:elapsedStrike)
   const arc=pulse&&phase<1?Math.sin(Math.PI*phase):0
   state.aim61=aim
   state.pose61=reloading?'reload':arc?action:aim?'aim':''
   if(w.capacity||arc||guardMix>.04)player.root.rotation.y=Math.PI-g.yaw
   if(stance.evade){
      player.root.position.y-=.095
      player.limbs[1].arm.rotation.z=-.74
   }else if(w.capacity){
      arm.rotation.x=reloading?-.28:-(aim?1.38:.82)
      fore.rotation.x=reloading?-1.8:-(aim?.17:.54)-arc*.18
      arm.rotation.z=0
      rack.rotation.x=-arm.rotation.x-fore.rotation.x+(reloading?-.6:arc*.12)
   }else{
      if(w.id){arm.rotation.x=-.22;fore.rotation.x=-.37}
      if(arc||guardMix>.002)Avenue61.pose(player,arc?phase:1,action==='kick',lead,!!w.id,guardMix)
      if(w.id)rack.rotation.x=-arm.rotation.x-fore.rotation.x+.56-arc*.7
   }
   readout.hidden=!w.id&&!mark&&!stance.block&&!stance.evade&&!stance.combo
   ret.hidden=!w.capacity
   if(!ret.hidden)ret.className=(aim?'aim ':'')+(arc?'recoil':'')
   if(!readout.hidden){
     const text=stance.block?'Блок':stance.evade?'Уклонение':!w.id&&!mark?'Серия · '+stance.combo:mark?'Мишень · '+k.practice+' попаданий':w.name+(w.capacity?(reloading?' · Перезарядка':' · '+stock.loaded+' / '+stock.reserve):'')
     if(readout.textContent!==text)readout.textContent=text
   }
 }
 function pointer(e){
   if(e.pointerType!=='mouse'||!allowed()||!(e.target===view||document.pointerLockElement===view))return
   if(e.button===0){pressed=true;attack()}
   if(e.button===2){if(selected().capacity)aim=true;else attack(true)}
 }
 document.addEventListener('pointerdown',pointer)
 document.addEventListener('pointerup',e=>{if(e.button===0)pressed=false;if(e.button===2)aim=false})
 view.addEventListener('contextmenu',e=>e.preventDefault())
 window.addEventListener('blur',release)
 return {warm:on=>{for(const m of models)m.visible=on},cast:attack,reload,defend,advance,alternate:()=>attack(true),draw,reset}
}
