 // Existing arterial street. The door opens to the pavement south of the shop.
 const store=construct(markers[2].id,markers[2].name,-28,412,16,12)
 const putStore=store.put
 putStore('wood',-3.7,.48,1.3,5.2,.96,.88)
 putStore('glass',-3.7,1.17,1.3,5.18,.42,.87)
 putStore('steel',-3.7,1.39,1.3,5.26,.06,.93)
 solid(store,-3.7,1.3,5.2,.9,1.4)
 for(let i=0;i<3;i++){
   putStore('trim',-6+i*2.27,1.19,1.3,.057,.42,.88)
   putStore('wall',-5+i*1.58,1.02,1.32,.94,.11,.48)
 }
 for(let i=0;i<2;i++){
   const x=-5.4+i*3.19
   putStore('wood',x,1.44,5.25,2.83,2.88,.59)
   for(let j=0;j<5;j++){
     putStore('steel',x,.32+j*.55,4.89,2.84,.07,.54)
     for(let k=0;k<5;k++){
       const xx=x-1.04+k*.52
       putStore(['red','cloth','dark'][(j+k)%3],xx,.54+j*.55,4.87,.47,.35,.4)
       putStore('white',xx,.54+j*.55,4.66,.29,.12,.02)
     }
   }
   solid(store,x,5.11,2.88,.98,2.8)
 }
 character(store,'Асель',-3.58,2.66,1,6,Math.PI,'work')
 sign(store.group,'РУБЕЖ   /   СНАРЯЖЕНИЕ',-3.6,2.73,4.52,4.8,.53).rotation.y=Math.PI
 prop(store,'kit-counter','Асель · магазин «Рубеж»',-3.6,.18,()=>g.drive||globalThis.__aysuKit61.open(true),1.35)
 putStore('trim',.79,1.44,1.6,.21,2.88,8.48)
 solid(store,.79,1.6,.21,8.48,2.88)
 sign(store.group,'ТИР   /   ТРИ ДОРОЖКИ',4.36,2.92,5.68,4.8,.53).rotation.y=Math.PI
 const pads=[]
 for(let i=0;i<3;i++){
    const x=2.33+i*2
    putStore('cloth',x,.065,.31,1.89,.02,9.83)
    putStore('light',x,.081,-2.4,1.87,.015,.07)
    putStore('dark',x,.78,4.56,.13,1.56,.13)
    putStore('white',x,1.36,4.56,1.07,1.58,.11)
    for(let j=0;j<3;j++){
       const r=.47-.155*j
       const disc=mesh(store.group,j===0?'dark':j===1?'white':'red',x,1.42,4.47-j*.025,r,.03,r,cyl)
       disc.rotation.x=Math.PI/2
    }
    const hit=mesh(store.group,'light',x,2.34,4.53,.63,.092,.1)
    hit.visible=false
    pads.push({x:store.x+x,z:store.z+4.56,hit})
    solid(store,x,4.56,1.07,.18,2.22)
 }
 // Gun rack behind the counter, on the aisle-facing side of the shelving.
 const rack61=new T.Group()
 rack61.name='rangeDisplay61'
 rack61.position.set(-3.65,.95,4.26)
 store.group.add(rack61)
 putStore('trim',-3.65,1.75,4.45,4.71,1.77,.11)
 for(const h of [1.16,1.94])putStore('wood',-3.65,h,4.34,4.72,.09,.42)
 solid(store,-3.65,4.39,4.72,.52,2.63)
 store.flush()
 globalThis.__aysuKit61?.targets(pads)
