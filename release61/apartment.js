 // One colour batch per layer. All furniture is mounted on existing surfaces
 // or walls, keeping the original bedroom, entry, sofa and kitchen paths open.
 function suite(name){
   const group=new T.Group()
   group.name='home61-'+name;home.group.add(group)
   const items=[]
   function add(key,x,y,z,w,h,d){
     items.push([key,x-16,y,z-34,w,h,d])
   }
   function build(){
     const a=new T.InstancedMesh(cube,materials.white,items.length)
     for(const [i,[key,x,y,z,w,h,d]] of items.entries()){
       matrix.compose(p.set(x,y,z),q.identity(),sc.set(w,h,d))
       a.setMatrixAt(i,matrix);a.setColorAt(i,new T.Color(key))
     }
     a.receiveShadow=true;a.computeBoundingSphere();group.add(a)
     return group
   }
   return {add,build}
 }
 const bath=suite('bath'),linen=0xeee4cb,forest=0x315553,brass=0xb88348,stone=0x91a39c,timber=0x75442d
 const tile=bath.add
 tile(0x25453f,10.5,.085,29.26,2.28,.034,1.85)
 for(let ix=0;ix<6;ix++)for(let iz=0;iz<5;iz++)tile((ix+iz)%2?stone:linen,9.57+.37*ix,.11,28.56+.35*iz,.357,.023,.337)
 tile(linen,10.47,1.59,30.24,2.36,3.15,.12)
 tile(linen,11.59,1.59,28.58,.1,3.15,.48)
 tile(forest,11.59,2.92,29.55,.12,.5,1.45)
 solid(home,-5.53,-3.76,2.36,.12,3.2)
 solid(home,-4.41,-5.42,.1,.48,3.2)
 for(let i=0;i<7;i++)tile(forest,9.54+.308*i,1.48,30.16,.293,2.78,.035)
 // Bath screen, plumbing, hand basin and mirror
 tile(linen,9.94,.19,29.24,1,.13,1.56)
 tile(brass,9.55,1.4,29.1,.05,2.1,.05)
 tile(brass,9.77,2.44,29.1,.47,.055,.054)
 tile(0x354342,10,2.39,29.1,.37,.06,.33)
 mesh(home.group,'glass',-5.57,1.22,-4.75,.035,2.12,1.45)
 tile(brass,10.43,2.28,29.25,.05,.055,1.52)
 solid(home,-6.05,-4.75,1.02,1.52,2.3)
 tile(timber,11.02,.54,28.68,.84,.81,.48)
 tile(linen,11.02,.97,28.68,.89,.16,.58)
 tile(0x8eb4b7,11.02,1.05,28.7,.55,.019,.34)
 tile(brass,11.02,1.17,28.48,.04,.26,.04)
 tile(brass,11.02,1.29,28.59,.04,.04,.24)
 tile(brass,11.02,1.88,28.4,.78,.96,.06)
 tile(0x91b9bb,11.02,1.88,28.442,.725,.91,.03)
 tile(0xd79b65,11.05,1.12,30.08,.55,.8,.09)
 solid(home,-4.98,-5.32,.9,.61,1.22)
 bath.build()
 const lamp=suite('lamp')
 lamp.add(forest,19.22,.84,29.96,.26,.04,.23)
 lamp.add(brass,19.22,1.08,29.96,.034,.48,.034)
 lamp.add(forest,19.22,1.34,29.96,.29,.16,.28)
 const bulb=mesh(home.group,'light',3.22,1.235,-4.04,.26,.055,.25)
 const shelf=suite('shelf')
 for(let i=0;i<2;i++){
   const y=1.32+i*.56
   shelf.add(timber,14.05,y,37.88,.27,.053,1.38)
   for(let k=0;k<12;k++){
     const h=.23+((k+i*4)%5)*.044
     shelf.add([brass,stone,0x953f30,forest,linen][(k+3*i)%5],14.03,y+.026+h/2,37.33+k*.099,.199,h,.082)
   }
 }
 const coffee=suite('espresso')
 coffee.add(forest,21.53,1.483,39.1,.51,.63,.45)
 coffee.add(0x141d20,21.53,1.426,38.85,.43,.368,.08)
 coffee.add(brass,21.53,1.62,38.794,.46,.065,.16)
 coffee.add(forest,21.53,1.195,38.761,.49,.063,.29)
 coffee.add(linen,21.53,1.303,38.76,.14,.15,.15)
 coffee.add(brass,21.53,1.72,38.86,.05,.05,.085)
 const furniture={lamp:lamp.build(),shelf:shelf.build(),espresso:coffee.build()}
 // Refrigerator gauge mounted on the front door. One illuminated bar per slot.
 const gauge=suite('stock')
 for(let i=0;i<12;i++)gauge.add(i<9?0x3db2ad:0xe4b255,15.08+i*.041,1.71,38.722,.029,.055,.023)
 const lit=gauge.build()
 lit.name='kitchenStock61'
 const bars=lit.children[0]
 let waterTime=0
 const water=mesh(home.group,'screen',-4.98,1.172,-5.31,.025,.224,.025)
 function refreshSuite(){
   const f=g.fittings61
   bars.count=Math.min(12,__aysuHome61.filled(g))
   lit.visible=bars.count>0
   for(const k in furniture)furniture[k].visible=!!f?.[k]
   bulb.visible=!!(f?.lamp&&f.on)
   water.visible=performance.now()<waterTime
 }
 function useHome(key){
   if(!__aysuHome61.use(g,key,canUse,toast,n=>__aysuLife50.xp(n)))return
   if(key==='wash')waterTime=performance.now()+1900
   refreshSuite();save()
 }
 prop(home,'home-wash','Умыться',-4.94,-4.46,()=>useHome('wash'),.77)
 prop(home,'home-shelf','Прочесть главу',-2.43,3.87,()=>useHome('shelf'),.73)
 prop(home,'home-espresso','Приготовить эспрессо',5.54,3.94,()=>useHome('espresso'),.96)
 prop(home,'home-lamp','Переключить лампу',2.83,-3.49,()=>useHome('lamp'),.51)
 refreshSuite()
