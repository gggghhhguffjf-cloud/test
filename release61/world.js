/* 6.1 stage B: deterministic, streamed 2D world; existing city remains intact.
   Metres, stable district identities, shared mesh/material resources. */
(()=>{
const grid=globalThis.__aysuGrid61;if(!grid||!Array.isArray(grid.layouts)||!Array.isArray(grid.districts))throw new Error('world61 requires grid61 before initialization');
const {layouts,districts,inside,position,population,map,STEP,MINX,MAXX,MINZ,MAXZ}=grid;
const START=MINZ,END=MAXZ,WIDTH=MAXX-MINX,COUNT=layouts.length;
// Three stops around the old park's running paths and one garden per outer district.
const motifs=['Солнечная орбита','Медный дождь','Голос ветра']
const stops=[[-61,183],[-37,202],[-22,183]].map(([x,z],variant)=>({x,z,variant,local:true,name:motifs[variant],id:'region-music-'+variant}))
const gardens=new Map()
for(const d of districts){
 const cells=layouts.filter(s=>!s.excluded&&s.district===d.id)
   .sort((a,b)=>Number(!a.venues.length)-Number(!b.venues.length)||a.i-b.i)
 search: for(const s of cells)for(const dx of [98,200,42,257])for(const dz of [39,252,94,205]){
   const x=s.x+dx,z=s.z+dz
   if([...s.buildings,...s.fields,...s.features,...s.venues,...s.trees].some(o=>Math.abs(x-o.x)<(o.w||6)/2+14&&Math.abs(z-o.z)<(o.d||6)/2+14))continue
   const variant=d.id%3,site={x,z,variant,i:s.i,name:motifs[variant]+' · '+d.name,id:'region-garden-'+d.id}
   gardens.set(s.i,site);stops.push(site);break search
 }
}
function garden(site,place,block){
 const {x,z,variant:n,local}=site
 const B=(c,u,y,v,w,h,d,yaw=0)=>place('box',c,x+u,y,z+v,w,h,d,yaw)
 const C=(c,u,y,v,r,h)=>place('cyl',c,x+u,y,z+v,r,h,r)
 const orb=(c,u,y,v,r,h=r)=>place('crown',c,x+u,y,z+v,r,h,r)
 const stone=0xc5b499,bronze=0xb57842,iron=0x314349,brass=0xe9b95f,wood=0xa16b43
 const R=local?4.2:10.4
 C(0xdecfb9,0,-.03,0,R,.116)
 C(0x795948,0,.041,0,2.21,.036)
 C(stone,0,.062,0,2.08,.03)
 for(let i=0;i<24;i++){
   const a=i*Math.PI/12,r=i%3?1.93:1.84
   B(i%3?bronze:iron,Math.sin(a)*r,.083,Math.cos(a)*r,.065,.02,i%3?.16:.34,a)
 }
 if(n===0){
   C(iron,0,.19,0,1.08,.26);C(brass,0,.34,0,.95,.05)
   C(stone,0,.6,0,.65,.5);C(bronze,0,.92,0,.81,.15)
   for(const j of [-1,0,1])place('ring',j?bronze:brass,x,2.32,z,1.33,.99+Math.abs(j)*.16,1.33,j*1.06)
   orb(brass,0,2.32,0,.49);C(iron,0,2.1,0,.046,2.66)
   block(x,z,2.04,2.04,3.66)
 }else if(n===1){
   C(iron,0,.19,0,1.51,.23);C(stone,0,.345,0,1.62,.17)
   C(0x418690,0,.431,0,1.46,.04)
   for(const [y,r] of [[1.19,.86],[1.95,.45]]){
     C(bronze,0,y-.42,0,r*.32,.84);C(iron,0,y-.13,0,r*.74,.2);C(bronze,0,y,0,r,.12)
     C(0x86bac0,0,y+.06,0,r*.95,.028)
     for(let i=0;i<12;i++)C(brass,r*Math.sin(i*Math.PI/6),y+.03,r*Math.cos(i*Math.PI/6),.041,.092)
   }
   orb(brass,0,2.22,0,.19)
   block(x,z,2.91,2.91,2.45)
 }else{
   for(const u of [-1.2,1.2]){
     C(stone,u,.25,0,.32,.43);C(iron,u,1.65,0,.135,2.8)
     orb(brass,u,3.28,0,.12)
   }
   B(wood,0,3.08,0,3.2,.22,.52)
   B(iron,0,.25,0,2.5,.38,.61)
   for(let j=0;j<9;j++){
     const u=(j-4)*.225,h=1.04+.116*j
     C(iron,u,2.84,0,.012,.32);C(j%2?brass:bronze,u,2.71-h/2,0,.078,h)
     C(iron,u,2.7-h,0,.08,.027)
   }
   block(x,z,2.89,.57,3.3)
 }
 for(const sign of [-1,1]){
   const a=sign*(R-.69)
   for(const j of [-1,1]){
     const v=j*(local?1.03:3.7)
     C(stone,a,.31,v,.51,.59);C(iron,a,.59,v,.54,.09)
     orb(0x486436,a,.82,v,.47,.37)
     for(let k=0;k<8;k++)orb([0xffcc79,0xb92e5e,0xf2dbda][n],a+.32*Math.sin(k*.79),1.1+.057*Math.cos(k*4),v+.32*Math.cos(k*.79),.11)
     block(x+a,z+v,.91,.91,1.1)
   }
   if(local)continue
   // Trellises, slatted benches, tree canopies and litter baskets.
   const v=sign*7.33
   for(const s of [-1,1]){
     for(const d of [-1,1]){
       B(wood,s*3.9,1.59,v+d*1.3,.2,3.2,.2)
       block(x+s*3.9,z+v+d*1.3,.23,.23,3.2)
       B(iron,s*1.97+d*.86,.33,v,.09,.58,.56)
     }
     for(let j=-2;j<=2;j++)B(wood,s*1.97,.63,v+j*.123,2.27,.07,.1)
     for(let j=0;j<3;j++)B(wood,s*1.97,.8+j*.13,v+sign*.31,2.27,.1,.09)
     block(x+s*1.97,z+v,2.32,.71,1.2)
     B(wood,0,3.18,v+s*1.3,8.91,.19,.18)
     C(0x52402f,s*7,2.4,v,.29,4.8);block(x+s*7,z+v,.57,.57,5)
     for(let k=0;k<6;k++)orb([0x427345,0x527341,0x737f48][(k+n)%3],s*7+Math.cos(k*2.3)*1.3,5.1+Math.sin(k*3),v+Math.sin(k*2.3)*1.4,1.89,1.69)
   }
   C(iron,0,.48,v,.32,.91);C(bronze,0,.93,v,.35,.08);C(0x131c1e,0,.974,v,.21,.03)
   block(x,z+v,.65,.65,1)
   for(let j=-10;j<=10;j++)B(wood,j*.418,3.35,v,.12,.17,3.64)
 }
}

function stopAt(g){
 if(g.drive||g.cruise||g.passenger61!=null)return
 return stops.find(o=>Math.abs(g.x-o.x)<2.85&&Math.hypot(g.x-o.x,g.z-o.z)<2.85)
}
function playNote(g,site){
 const a=g.soundWalk61??={step:0,complete:false}
 const found=g.regionSeen??={},fresh=!found[site.id]
 found[site.id]=true
 const melody=[[60,64,67],[69,72,76],[79,76,72,69,67,60]][site.variant]
 if(!site.local)return {melody,xp:fresh?10:0,line:site.name+(fresh?' · +10 опыта':'')}
 const right=a.step===site.variant
 a.step=right?(a.step+1)%3:site.variant===0?1:0
 if(right&&!a.step){
   const reward=a.complete?0:45
   a.complete=true
   return {melody,xp:reward,line:'Мелодия Северного парка'+(reward?' · +45 опыта':' · на бис')}
 }
 const tip=['Начни у сферы на западе','Дальше к фонтану за главной дорожкой','Финал у колоколов на востоке']
 return {melody,xp:0,line:site.name+' · '+a.step+'/3 · '+tip[a.step]}
}

// Parametric street elevations. Doors, piers, spandrels and sills all share
// the existing district instance buffers. The street setback stays clear.
function elevation({x,z,w,d,h,color,kind},emit){
 const seed=Math.abs(x*7+z*11)|0
 const villa=['forest','village','hills','suburb','villas','lake'].includes(kind)
 const factory=kind==='industry',tower=kind==='business'
 const iron=0x374349,stone=0xd1c5ad,edge=[0x684337,0x344742,0x364457,0x6d5446][seed%4]
 const stucco=(factory||kind==='village'||seed%7===0)?3:2
 emit(stucco,color,x,h/2,z,w,h,d)
 emit(0,stone,x,h+.11,z,w+.48,.22,d+.48)
 emit(0,0x817667,x,.31,z,w+.22,.62,d+.22)
 if(villa){
   emit(4,edge,x,h+1.76,z,w*.75,3.24,d*.75,Math.PI/4)
   emit(3,0xaa8770,x+w*.22,h+1.55,z-d*.18,1.04,3.22,1.04)
   emit(0,iron,x+w*.22,h+3.2,z-d*.18,1.19,.16,1.19)
 }else{
   emit(0,edge,x-w*.15,h+1.23,z,w*.39,2.11,d*.45)
   for(let j=0;j<3;j++)emit(0,0x939c99,x+w*.24,h+.87,z+2.5*j,2.7,1.32,1.88)
 }
 for(let dir=0;dir<4;dir++){
   const axial=dir%2,sign=dir<2?-1:1,L=axial?d:w,F=sign*(axial?w:d)*.5
   const face=(m,c,u,y,offset,width,height,depth)=>{
     const v=F+sign*offset
     emit(m,c,x+(axial?v:u),y,z+(axial?u:v),axial?depth:width,height,axial?width:depth)
   }
   const count=2*Math.floor(L/(factory?13:8))+1, pitch=L/count,mid=count>>1
   const n=factory?1:Math.floor(h/3.1),step=h/n
   for(let i=0;i<count;i++){
     const u=(i-mid)*pitch
     if(tower||factory||i===0||i===count-1)face(0,tower?iron:stone,u-pitch*.43,h*.5,.09,.24,h,.23)
     if(!dir&&factory&&i%2===0){
       face(0,iron,u,1.89,.067,4,3.78,.17)
       for(let k=0;k<8;k++)face(0,0x808584,u,.28+k*.42,.15,3.72,.38,.06)
       face(0,edge,u,3.91,.92,4.8,.19,2.04)
       continue
     }
     for(let j=0;j<n;j++){
       if(!dir&&i===mid&&j===0){
         face(0,iron,0,1.32,.075,2.65,2.64,.19)
         for(const a of [-1,1])face(1,0xcbdfed,a*.59,1.44,.18,1.12,2.12,.06)
         face(0,edge,0,2.8,.98,4.22,.2,2.2)
         continue
       }
       const y=factory?h-.99:(j+.54)*step,W=pitch*(tower?.82:factory?.74:.59),H=tower?step*.81:factory?1.15:1.83
       face(1,(seed+i*9+j*7)%5?0xdbe0e1:0x89939c,u,y,.045,W,H,.12)
       if(j<2&&!tower&&!factory){
         face(0,stone,u,y-H*.5,.14,W+.25,.11,.35)
         face(0,iron,u,y,.12,.072,H,.075)
         if(villa&&dir===0)for(const side of [-1,1])face(0,edge,u+side*(W*.5+.24),y,.08,.39,H,.17)
       }
     }
   }
   if(tower)for(let j=1;j<n;j+=4)face(0,edge,0,j*step,.18,L,.44,.51)
   else if(!factory&&n>1)for(let j=1;j<n;j+=2){
     // Individual recessed bays leave some windows uncovered. Old solid
     // ribbons hid the ground-floor glazing and wrapped every corner.
     const run=j*step,variant=seed%3
     for(let i=0;i<count;i++){
       if(dir>1&&i%2!==0||count>2&&i===mid&&variant!==1)continue
       const u=(i-mid)*pitch,span=Math.min(4.84,pitch-.25)
       const lip=variant===1?.98:1.29
       face(0,stone,u,run,lip*.5,span,.18,lip+.09)
       face(0,edge,u,run+.12,lip,span,.14,.13)
       face(0,iron,u,run+1.09,lip,span,.061,.085)
       if(variant===1)face(1,0x79949e,u,run+.607,lip-.042,span-.097,.89,.064)
       else for(const y of [.42,.76])face(5,iron,u,run+y,lip,span-.09,.037,.046)
       for(const side of [-1,1]){
         const v=u+side*(span*.5-.045)
         face(0,iron,v,run+.598,lip,.069,.96,.074)
         face(0,iron,v,run+1.09,lip*.5,.064,.061,lip)
         face(5,iron,v,run+.59,lip*.5,.04,.04,lip)
         if(variant!==1)face(5,iron,u+side*span*.155,run+.598,lip,.048,.96,.044)
       }
       if(dir===0&&(seed+j+i)%4===1){
         const shade=[0x7f3f32,0x285c59,0x97723e][variant]
         face(0,shade,u,run+2.776,.713,span,.071,1.44)
         face(5,shade,u,run+2.662,1.423,span,.177,.042)
         for(const q of [-1,0,1])face(5,stone,u+q*span*.3,run+2.819,.713,.163,.023,1.44)
       }
     }
   }
 }
}
function create(T,scene,tex,solids,g,opt,makeActor,makeCar,toast,save,cue){
 const root=new T.Group();root.name='world61';scene.add(root);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,8),crown=new T.IcosahedronGeometry(1,1),roof=new T.CylinderGeometry(0,1,1,4);
 const neutral=new T.MeshStandardMaterial({color:0xffffff,roughness:.88}),glass=new T.MeshStandardMaterial({color:0x536d78,roughness:.3,metalness:.25}),glow=new T.MeshStandardMaterial({color:0xf0cc90,emissive:0xf0cc90,emissiveIntensity:.3});
 const shapes={box,cyl,crown,ring:new T.TorusGeometry(1,.045,8,48)}
 // Slice the original photographed trees into curved, intersecting crowns.
 const leaves=new T.MeshLambertMaterial({map:tex.trees,alphaTest:.49,side:T.DoubleSide})
 const branches=[[.001,.483],[.488,.595],[.601,.999]].map(([l,r])=>{
   const shape=new T.PlaneGeometry(1,1,3,2),{uv,position:p}=shape.attributes
   for(let j=0;j<p.count;j++){
     const u=uv.getX(j),v=uv.getY(j)
     p.setZ(j,(u-.5)**2*v*.8+Math.sin(v*8)*.026)
     uv.setX(j,l+u*(r-l))
   }
   shape.computeVertexNormals()
   return shape
 })
 const ironwork10=box.clone()
 const pane09=new T.PlaneGeometry(1,1),glazing09=Coast09.glazing(T,tex)
 const groundM=new Map()
 const localMap=key=>{
   const t=tex[key]?.clone()
   if(t){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,1);t.needsUpdate=true}
   return t||null
 }
 const finish=['plastered_wall_02','red_brick'].map((key,i)=>Avenue61.masonry(new T.MeshStandardMaterial({
    map:localMap(key),normalMap:localMap(key+'-n'),roughness:.79
 }),!!i))
 glass.envMap=tex.env;glass.envMapIntensity=.82;glass.roughness=.176;glass.metalness=.45

 function ground(key){
   if(!groundM.has(key)){
     const stone=key==='concrete_pavers_02',road=key==='asphalt_02'
     groundM.set(key,new T.MeshStandardMaterial({
       color:0xffffff,map:localMap(key),normalMap:localMap(key+'-n'),
       normalScale:new T.Vector2(.72,.72),roughness:road?.72:stone?.83:.94,vertexColors:true
     }))
     Coast09.surface(groundM.get(key),key,true)
   }
   return groundM.get(key)
 }
 // One tiled quad for each apron. Metric coordinates keep tile sizes constant.
 const apron=new T.PlaneGeometry(1,1)
 apron.rotateX(-Math.PI/2)
 const court=ground('concrete_pavers_02').clone()
 court.vertexColors=false
 court.customProgramCacheKey=()=>'apron09'
 court.onBeforeCompile=shader=>{
   const varying='varying vec2 offset09; varying vec2 span09;\n'
   shader.vertexShader=varying+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     span09=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));
     offset09=position.xz*span09;
     vMapUv=(instanceMatrix*vec4(position,1.)).xz*.29;
     vNormalMapUv=vMapUv;`)
   shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec2 edge09=span09*.5-abs(offset09);
     float edgeMin09=min(edge09.x,edge09.y);
     float ring09=max(edge09.x<5.?5.-edge09.x:0.,edge09.y<5.?5.-edge09.y:0.);
     float shade09=mix(.34,1.,smoothstep(.02,1.95,ring09));
     if(min(span09.x,span09.y)<15.)shade09=1.;
     float stone09=1.-.23*(1.-smoothstep(.06,.28,edgeMin09));
     diffuseColor.rgb*=shade09*stone09;
     diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.53,.59),1.-smoothstep(.13,.17,abs(edgeMin09-.5)));`)
 }
 const matrix=new T.Matrix4(),pos=new T.Vector3(),scale=new T.Vector3(),quat=new T.Quaternion(),axis=new T.Vector3(0,1,0),color=new T.Color();
 const spatial=new Map(),active=new Map(),cache=new Map(),stats={colliders:0,loaded:0,peak:0,queued:0,activeNPCs:0,logicalNPCs:0,revision:0,maxBuildMs:0};
 // Permanent contiguous roadway and underlying terrain: collision availability never depends on chunk mesh timing.
 function surface(parent,key,x,z,w,d,y,c){const geo=new T.PlaneGeometry(w,d);geo.rotateX(-Math.PI/2);const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/5,uv.getY(i)*d/5);const rgb=new T.Color(c),arr=new Float32Array(geo.attributes.position.count*3);for(let i=0;i<arr.length;i+=3){arr[i]=rgb.r;arr[i+1]=rgb.g;arr[i+2]=rgb.b}geo.setAttribute('color',new T.BufferAttribute(arr,3));const mesh=new T.Mesh(geo,ground(key));mesh.position.set(x,y,z);mesh.receiveShadow=true;parent.add(mesh);return mesh}
 const base=new T.Group();root.add(base);
 // Four terrain rectangles surround the reserved original city; no overlap with its geometry.
 const {core}=grid;
 for(const [x0,x1,z0,z1] of [[MINX,core.minX,MINZ,MAXZ],[core.maxX,MAXX,MINZ,MAXZ],[core.minX,core.maxX,MINZ,core.minZ],[core.minX,core.maxX,core.maxZ,MAXZ]])surface(base,'leafy_grass',(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,-.13,0xa4b296);
 // Full connected road surfaces use long strips, split at original core.
 for(let x=MINX;x<=MAXX;x+=STEP){const w=grid.roadWidth(x,true),segments=x>core.minX&&x<core.maxX?[[MINZ,core.minZ],[core.maxZ,MAXZ]]:[[MINZ,MAXZ]];for(const [a,b] of segments)surface(base,'asphalt_02',x,(a+b)/2,w,b-a,.015,0xffffff)}
 for(let z=MINZ;z<=MAXZ;z+=STEP){const w=grid.roadWidth(z,false),segments=z>core.minZ&&z<core.maxZ?[[MINX,core.minX],[core.maxX,MAXX]]:[[MINX,MAXX]];for(const [a,b] of segments)surface(base,'asphalt_02',(a+b)/2,z,b-a,w,.019,0xffffff)}
 // Merge coplanar strips per texture without changing repeat, normals, depth or UVs.
 function joinSurfaces(group,owned){
  const groups=new Map()
  for(const o of group.children){
   if(!o.geometry||!o.geometry.attributes.color||o.isInstancedMesh)continue
   const list=groups.get(o.material)||[];list.push(o);groups.set(o.material,list)
  }
  for(const [mat,list] of groups){
   if(list.length<2)continue
   const geo=new T.BufferGeometry(),indices=[]
   for(const name of ['position','normal','uv','color']){
    const n=list[0].geometry.attributes[name].itemSize,buf=new Float32Array(n*4*list.length)
    list.forEach((o,i)=>{
     if(name==='position'){
      o.geometry.translate(o.position.x,o.position.y,o.position.z)
      for(const j of o.geometry.index.array)indices.push(i*4+j)
     }
     buf.set(o.geometry.attributes[name].array,i*4*n)
    })
    geo.setAttribute(name,new T.BufferAttribute(buf,n))
   }
   geo.setIndex(indices);geo.computeBoundingSphere()
   const m=new T.Mesh(geo,mat);m.receiveShadow=true
   for(const o of list){
    group.remove(o);o.geometry.dispose()
    const i=owned.indexOf(o.geometry);if(i>=0)owned.splice(i,1)
   }
   group.add(m);owned.push(geo)
  }
 }
 joinSurfaces(base,[])
 // Old northern city is reached directly at z=1110 along its existing central road.
 function ornament(site,put,block){
  garden(site,(shape,c,x,y,z,w,h,d,yaw)=>put(shapes[shape],neutral,c,x,y,z,w,h,d,yaw),block)
 }
 // The lake's footprint still owns the original collision. A gravel edge
 // and outcrops make its boundary readable from the road.
 const lakeTime={value:0},lakeDay={value:1}
 const lake09=new T.MeshBasicMaterial()
 lake09.customProgramCacheKey=()=>'lake-shore-09'
 lake09.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{lakeT09:lakeTime,lakeD09:lakeDay,
    bank09:{value:tex.asphalt_02},ripple09:{value:tex['asphalt_02-n']},sky09:{value:tex.lake}})
   const varying='varying vec3 lakeP09;varying vec2 lakeUv09;\n'
   shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      lakeP09=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;lakeUv09=uv;`)
   shader.fragmentShader=varying+'uniform float lakeT09,lakeD09;uniform sampler2D bank09,ripple09,sky09;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 p=lakeP09.xz;
    vec2 st=abs(lakeUv09-.5)*2.;
    float time09=lakeT09*.022;
    vec2 wave=texture2D(ripple09,p*vec2(.14,.41)+time09).xy+texture2D(ripple09,p.yx*vec2(.27,.09)-time09*1.37).xy-1.;
    vec3 normal09=normalize(vec3(wave.x*.29,1.,wave.y*.46));
    vec3 d=normalize(cameraPosition-lakeP09);
    vec3 r=reflect(-d,normal09);
    float rim09=1.-pow(pow(st.x,7.)+pow(st.y,7.),.142857);
    float depth09=rim09-.04+.018*sin(p.x*.68+p.y*.39)+.009*wave.y+.005*sin(1.7*p.x);
    float fresnel=pow(1.-clamp(dot(d,normal09),0.,1.),3.);
    vec3 skyColor09=texture2D(sky09,vec2(.5+r.x*.37,.45+r.y*.52)).rgb;
    vec3 water=mix(vec3(.043,.205,.186),vec3(.008,.064,.079),smoothstep(-.005,.13,depth09));
    vec3 gravel=texture2D(bank09,p*.37).rgb*vec3(1.03,.907,.698);
    vec3 surface09=mix(water,skyColor09*.83,.15+.68*fresnel);
    surface09+=vec3(.18,.19,.17)*(1.-smoothstep(.0,.014,abs(depth09)))*(.5+wave.x);
    outgoingLight=mix(gravel,surface09,smoothstep(-.016,.008,depth09))*(.075+.925*lakeD09);
    #include <opaque_fragment>`)
 }
 // Continuous height field; skirt sits below the existing grass surface.
 const hill09=new T.PlaneGeometry(1,1,30,30)
 hill09.rotateX(-Math.PI/2)
 const hp=hill09.attributes.position,hu=hill09.attributes.uv,colors09=[]
 for(let i=0;i<hp.count;i++){
   const x=hp.getX(i)*2,z=hp.getZ(i)*2
   const shelf=Math.max(0,1-Math.max(x*x,z*z))
   const ridge=Math.sin(8*x+z)*Math.cos(z*7-x)*.116+Math.sin(27*x+17*z)*.038
   const y=shelf*(.67+ridge+.18*Math.sin(4*x-2*z))-.015
   hp.setY(i,y);hu.setXY(i,x*6+y*2,z*6+y*3)
   const c=new T.Color().setHex(y<.31?0x626644:y<.47?0x787564:0x85847d)
   colors09.push(c.r,c.g,c.b)
 }
 hill09.setAttribute('color',new T.BufferAttribute(new Float32Array(colors09),3))
 hill09.computeVertexNormals()
 const crag09=new T.MeshStandardMaterial({map:localMap('plastered_wall_02'),normalMap:localMap('asphalt_02-n'),roughness:.93,vertexColors:true})
 const floorShade09=new T.MeshBasicMaterial({color:0x16190b,transparent:true,depthWrite:false})
 floorShade09.customProgramCacheKey=()=>'canopy-shadow09'
 floorShade09.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 shade09;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nshade09=uv-.5;')
   shader.fragmentShader='varying vec2 shade09;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=.43*(1.-smoothstep(.01,.25,dot(shade09,shade09)));\n#include <opaque_fragment>')
 }
 function build(s){
  const start=performance.now(),group=new T.Group(),batch=new Map(),owned=[],colliders=[],rooms=[];group.name='world61-'+s.i;
  function put(geo,m,c,x,y,z,w,h,d,yaw=0){const key=geo.uuid+m.uuid+':'+Math.floor((x-s.x)/150);let b=batch.get(key);if(!b)batch.set(key,b={geo,m,items:[],colors:[]});matrix.compose(pos.set(x,y,z),quat.setFromAxisAngle(axis,yaw),scale.set(w,h,d));b.items.push(matrix.clone());b.colors.push(c)}
  function block(x,z,w,d,h){colliders.push({x,z,a:w/2,b:d/2,h,world61:s.i})}
  for(const [axis,v] of [['x',s.x],['z',s.z]]){
   const width=grid.roadWidth(v,axis==='x');
   const xx=axis==='x'?s.x+width/2+1.4:s.x+STEP/2,zz=axis==='x'?s.z+STEP/2:s.z+width/2+1.4;
   owned.push(surface(group,'concrete_pavers_02',xx,zz,axis==='x'?2.8:STEP-32,axis==='x'?STEP-32:2.8,.025,0xd4cbb9).geometry);
   const far=axis==='x'?s.x+STEP:s.z+STEP,offset=grid.roadWidth(far,axis==='x')/2+1.4;
   owned.push(surface(group,'concrete_pavers_02',axis==='x'?far-offset:xx,axis==='z'?far-offset:zz,axis==='x'?2.8:STEP-32,axis==='x'?STEP-32:2.8,.025,0xd4cbb9).geometry);
   const vertical=axis==='x',lanes=grid.laneCount(v,vertical)
   function stripe(across,along,w,d,color=0xe9e5d8){
    put(box,neutral,color,s.x+(vertical?across:along),.035,s.z+(vertical?along:across),vertical?w:d,.012,vertical?d:w)
   }
   // One owner per segment. Crossings clear even the widest perpendicular road.
   for(const sign of [-1,1]){
    stripe(sign*.15,150,.12,254,0xffcf62)
    stripe(sign*(width/2-.74),150,.14,254)
    for(let j=1;j<lanes/2;j++)for(let k=28;k<=272;k+=12)stripe(sign*3.5*j,k,.14,4)
    for(let k=.65;k<width/2-.9;k+=1.05)stripe(sign*k,sign===1?19:281,.48,3.5)
    for(let k=.65;k<width/2-.9;k+=1.05)stripe(sign*k,sign===1?281:19,.48,3.5)
   }
   for(let k=24;k<STEP-12;k+=36){
    const lx=s.x+(vertical?width/2+3.4:k),lz=s.z+(vertical?k:width/2+3.4)
    put(cyl,neutral,0x424c4e,lx,2.65,lz,.13,5.3,.13);block(lx,lz,.30,.30,5.3)
    put(box,glow,0xffffff,lx,5.3,lz,vertical?1.4:.4,.15,vertical?.4:1.4)
   }
   for(const k of [54,182]){
    const bx=s.x+(vertical?width/2+3.35:k),bz=s.z+(vertical?k:width/2+3.35)
    for(const y of [.47,.9])put(box,neutral,0x99714c,bx+(vertical&&y>.5?.25:0),y,bz+(!vertical&&y>.5?.25:0),vertical?(y>.5?.1:.6):2,y>.5?.34:.11,vertical?2:(y>.5?.1:.6))
    for(const j of [-.78,.78])put(box,neutral,0x384849,bx+(vertical?0:j),.26,bz+(vertical?j:0),vertical?.42:.1,.48,vertical?.1:.42)
    block(bx,bz,vertical?.66:2,vertical?2:.66,1.1)
   }
  }
  const furniture09=new Set()
  function asset09(name,x,z,w,h,d,yaw=0){
    return globalThis.Harbour61?.place((geo,m,X,Y,Z,W,H,D,c,angle)=>{
      furniture09.add(geo);put(geo,m,c,X,Y,Z,W,H,D,angle)
    },name,x,.048,z,w,h,d,yaw)
  }
  function paved(x,z,w,d,level=.038,c=0xc2bfb4){put(apron,court,c,x,level,z,w,1,d)}
  function precinct({x,z,w,d,h,kind}){
   const factory=kind==='industry',urban=['retail','business','leisure'].includes(kind)
   const dwelling=['residential','villas','suburb','village'].includes(kind)
   const side=x-s.x<150?-1:1,front=z-d/2
   const paving=factory?0x909290:urban?0xc6cacc:0xd1c3ab
   paved(x,z,w+10,d+10,.045,paving)
   const width=urban?7:factory?10:2.8
   const along=front-4.8,reach=Math.max(1,along-Math.max(s.z+grid.roadWidth(s.z,false)*.5+2.5,z-49))
   paved(x,along-reach*.5,width,reach,.033,paving)
   const toEdge=side===1?s.x+STEP-grid.roadWidth(s.x+STEP,true)/2-2.65:s.x+grid.roadWidth(s.x,true)/2+2.65
   // Axis-aligned frontage walks avoid the interior of the other lots.
   const dx=Math.abs(toEdge-x)
   if(dx<70)paved((x+toEdge)*.5,front-5.6,dx,2.26,.041,paving)
   const post=(x,z,w,h,d,c=0x373e44)=>{put(box,neutral,c,x,h*.5+.046,z,w,h,d);block(x,z,w,d,h)}
   const lintel=(c,X,y,Z,W,H,D)=>put(box,neutral,c,X,y,Z,W,H,D)
   if(factory){
    const start=x+w*.32
    // Insulated gates, warning stripes and condenser stacks on the loading side.
    for(const k of [-1,1]){
      const a=start+k*2.25
      post(a,front-3.8,.19,1.04,.19)
      for(let i=0;i<3;i++)lintel(0xd99632,a,.38+.25*i,front-3.8,.203,.12,.2)
    }
    for(let k=0;k<4;k++){
      const a=x-w*.39+k*1.87
      lintel(0x44525a,a,h+.65,z,1.54,1.13,2.15)
      lintel(0xa7a299,a,h+1.26,z,1.65,.13,2.26)
      for(const sign of [-1,1])lintel(0x59636c,a+sign*.59,h+.6,z-1.09,.08,.98,.14)
    }
    for(let k=0;k<3;k++){
      const a=x-w*.29+k*1.48,Z=front-2.22
      if(asset09('wooden_crate_01',a,Z,1.26,1.18,1.16,k*.03))block(a,Z,1.26,1.16,1.18)
    }
   }else if(urban||dwelling){
     const trim=urban?0x304348:0x644938,beam=urban?0x989a90:0xb79372
     const porch=urban?4.2:2.23
     lintel(trim,x,3,front-1.44,porch*2+.52,.26,3.24)
     lintel(beam,x,3.154,front-1.46,porch*2+.57,.061,3.27)
     for(const k of [-1,1]){
       const a=x+porch*k
       post(a,front-2.59,.18,2.92,.18,trim)
       lintel(beam,a,.215,front-2.59,.265,.33,.27)
       const px=x+k*(w*.34),pz=front-1.9
       if(asset09('planter_box_01',px,pz,2.05,.65,.87)){
        block(px,pz,2.05,.87,.65)
        for(let u=0;u<3;u++)put(crown,neutral,[0x4c6429,0x364f27,0x657e32][u],px+(u-1)*.57,.74,pz,.49,.38,.42)
       }
       if(urban)for(let j=1;j<6;j++)lintel(trim,x+k*(.83+j*.42),2.87,front-1.41,.07,.18,2.9)
     }
     const sx=x+side*(w/2+2.6)
     if(asset09('painted_wooden_bench',sx,z,1.93,.97,.71,side*Math.PI*.5))block(sx,z,.72,1.96,1.02)
   }
  }
  if(gardens.has(s.i))ornament(gardens.get(s.i),put,block)
  for(const line of grid.transitLines){
   if(line.z!==s.z&&line.z!==s.z+STEP)continue
   const sign=s.z===line.z?1:-1
   if(line.id===2){
     const lo=Math.max(s.x,line.stops[0][0]),hi=Math.min(s.x+STEP,line.stops.at(-1)[0])
     if(hi>lo){
      for(const rail of [-.72,.72])put(box,neutral,0x605e5c,(lo+hi)/2,.05,line.z+sign*8.75+rail,hi-lo,.026,.104)
      put(box,neutral,0x383e41,(lo+hi)/2,5.12,line.z+sign*8.75,hi-lo,.045,.045)
      for(let x=lo+8;x<hi;x+=43){
       put(cyl,neutral,0x44525c,x,2.7,line.z+sign*14.8,.11,5.4,.11);block(x,line.z+sign*14.8,.24,.24,5.4)
       put(box,neutral,0x384750,x,5.29,line.z+sign*11.55,.09,.15,6.6)
      }
     }
   }
   for(const [x,name] of line.stops){
    if(x<s.x||x>s.x+STEP)continue
    const z=line.z+sign*14.05,paint=line.id===2?0xbc563c:0x216b6e
    for(const offset of [-3,3]){
     put(cyl,neutral,paint,x+offset,1.32,z,.1,2.65,.1)
     block(x+offset,z,.23,.23,2.65)
    }
    put(box,neutral,paint,x,2.7,z-sign*.45,6.6,.17,2.35)
    put(box,neutral,0xbd9062,x,.55,z,3.4,.16,.53);block(x,z,3.4,.58,.6)
    put(box,glass,0xffffff,x,1.58,z+sign*.15,5.96,1.87,.12);block(x,z+sign*.15,6,.14,2.51)
    const cv=document.createElement('canvas');cv.width=512;cv.height=80
    const ctx=cv.getContext('2d');ctx.fillStyle=line.id===2?'#9b3629':'#135453';ctx.fillRect(0,0,512,80)
    ctx.fillStyle='white';ctx.font='bold 45px Arial';ctx.fillText(line.id+'   '+name,16,54,480)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    const face=new T.Mesh(new T.PlaneGeometry(4.1,.64),new T.MeshBasicMaterial({map}))
    face.position.set(x,2.48,z-sign*1.65);face.rotation.y=sign===1?Math.PI:0
    group.add(face);owned.push(map,face.geometry,face.material)
   }
  }
  for(const b of s.buildings){
    block(b.x,b.z,b.w,b.d,b.h)
    precinct(b)
    elevation(b,(style,c,x,y,z,w,h,d,yaw=0)=>{
      if(style===1&&h>1){
        // Inset glazing on an opaque backing. One outward face is sufficient.
        const across=w<d,sign=Math.sign(across?x-b.x:z-b.z)
        put(pane09,glazing09,c,x+(across?sign*w*.5:0),y,z+(across?0:sign*d*.5),
          Math.max(w,d),h,1,across?sign*Math.PI/2:sign===1?0:Math.PI)
      }else if(style===5)put(ironwork10,neutral,c,x,y,z,w,h,d,yaw)
      else put(style===4?roof:box,[neutral,glass,...finish,neutral][style],c,x,y,z,w,h,d,yaw)
    })
  }
  for(const v of s.venues){
   const {x,z,w,d}=v,wall=0xe3d9c4,trim=0x435456,wood=0x98734b,front=z-d/2;
   owned.push(surface(group,'concrete_pavers_02',x,z,w,d,.03,0xc2b89f).geometry);
   for(const side of [-1,1]){put(box,finish[0],wall,x+side*(w/2-.12),1.6,z,.24,3.2,d);block(x+side*(w/2-.12),z,.24,d,3.2)}
   put(box,finish[0],wall,x,1.6,z+d/2-.12,w,3.2,.24);block(x,z+d/2-.12,w,.24,3.2);
   const half=(w-2.4)/2;
   for(const side of [-1,1]){const xx=x+side*(1.2+half/2);put(box,finish[0],wall,xx,.4,front,half,.8,.24);put(box,glass,0xffffff,xx,1.65,front,half,1.7,.16);put(box,finish[0],wall,xx,2.85,front,half,.7,.24);block(xx,front,half,.24,3.2)}
   put(box,neutral,trim,x,2.85,front,2.4,.7,.24);
   const top=new T.Mesh(box,neutral);top.position.set(x,3.36,z);top.scale.set(w+.4,.22,d+.4);group.add(top);
   const cv=document.createElement('canvas');cv.width=768;cv.height=128;const ctx=cv.getContext('2d');ctx.fillStyle='#26393d';ctx.fillRect(0,0,768,128);ctx.font='bold 45px Arial';ctx.textAlign='center';ctx.fillStyle='#f4e5c7';ctx.fillText(v.name,384,80,740);const st=new T.CanvasTexture(cv);st.colorSpace=T.SRGBColorSpace;const sg=new T.PlaneGeometry(8,1.33),sm=new T.MeshBasicMaterial({map:st,side:T.DoubleSide}),sign=new T.Mesh(sg,sm);sign.position.set(x,2.85,front-.15);group.add(sign);owned.push(sg,sm,st);
   put(box,neutral,wood,x,0.6,z+3.5,5,1.2,.8);block(x,z+3.5,5,.8,1.2);
   if(v.kind==='cafe'){for(const xx of [x-5,x+5]){put(box,neutral,wood,xx,.77,z,1.6,.12,1.2);put(cyl,neutral,trim,xx,.38,z,.15,.76,.15);block(xx,z,1.6,1.2,.85);for(const side of [-1,1]){put(box,neutral,0x6e8871,xx,.45,z+side*1.1,.55,.14,.55);put(box,neutral,0x6e8871,xx,.82,z+side*1.35,.55,.7,.12)}}}
   else for(const xx of [x-6,x+6]){put(box,neutral,wood,xx,1,z,1,2,4);block(xx,z,1,4,2);for(let yy=.6;yy<1.8;yy+=.45)for(let zz=z-1.5;zz<=z+1.5;zz+=.5)put(box,neutral,0xcab27b,xx,yy,zz,1.06,.25,.3)}
   rooms.push({v,top,serviceX:x,serviceZ:z+2.1});
  }
  function plant09(x,z,h,species){
    const span=h*[.96,.235,.82][species]
    put(cyl,neutral,0x594333,x,h*.21,z,.15,h*.43,.15)
    block(x,z,.42,.42,h*.6)
    const shift=.3+.7*Math.abs(Math.sin(x*.36+z*.46))
    const shade=Math.max(span*.83,2.6)
    put(apron,floorShade09,0xffffff,x,.053,z,shade,1,shade*.86,shift)
    const tint=shift>.79?0xbac990:shift>.47?0x94b593:0xc8b779
    for(let i=0;i<3;i++)put(branches[species],leaves,i?tint:0xe0dab3,x,h*.465,z,span,h,span,x+i*Math.PI/3)
  }
  for(const {x,z,h} of s.trees)plant09(x,z,h,Math.floor(Math.abs(7*x+z*3))%3)
  // Tree belts are outside the pedestrian lanes and clear of stops, venues and gardens.
  let seed09=(s.i+173)*89
  const rand09=()=>((seed09=Math.imul(seed09,1664525)+1013904223>>>0)/4294967296)
  const woods=s.theme[0]==='forest',wild=woods||['lake','hills'].includes(s.theme[0])
  const yard=gardens.get(s.i)
  const busy09=(x,z)=>yard&&Math.abs(x-yard.x)<14&&Math.abs(z-yard.z)<14||
   s.venues.some(v=>Math.abs(x-v.x)<v.w/2+4&&Math.abs(z-v.z)<v.d/2+6)||
   s.buildings.some(v=>Math.abs(x-v.x)<v.w/2+6&&Math.abs(z-v.z)<v.d/2+7)
  for(const axis of [0,1])for(const sign of [-1,1]){
    const edge=(axis?s.x:s.z)+(sign<0?0:STEP)
    const ver=grid.roadWidth(edge,!!axis)*.5+6.2
    const spacing=woods?9:wild?15:s.theme[0]==='industry'?41:25
    for(let u=30;u<275;u+=spacing){
      const along=u+rand09()*spacing*.45
      const a=edge-sign*(ver+rand09()*(wild?6:2)),x=axis?a:s.x+along,z=axis?s.z+along:a
      if(busy09(x,z)||colliders.some(q=>Math.abs(x-q.x)<q.a+2&&Math.abs(z-q.z)<q.b+2))continue
      const species=wild?(rand09()<.5?2:0):Math.floor(rand09()*3)
      plant09(x,z,(wild?8:5)+rand09()*(woods?10:5.5),species)
      if(woods){
        const X=x-(axis?sign*(7+rand09()*7):0),Z=z-(axis?0:sign*(7+rand09()*7))
        if(!busy09(X,Z))plant09(X,Z,7+rand09()*9,rand09()<.5?0:1)
      }
    }
  }
  for(const f of s.fields){
    for(let x=f.x-f.w/2;x<f.x+f.w/2;x+=5){
     put(box,neutral,0x7e723d,x,-.047,f.z,3.65,.091,f.d)
     for(const j of [-1,0,1])put(box,neutral,j?0x828139:0x978445,x+j*.79,.065,f.z,.52,.158,f.d-.78)
    }
  }
  for(const f of s.features)if(f.kind==='lake'){
    put(apron,lake09,0xffffff,f.x,.008,f.z,f.w,1,f.d)
    block(f.x,f.z,f.w,f.d,.3)
    for(let i=0;i<22;i++){
      const theta=rand09()*2*Math.PI
      const x=Math.cos(theta),z=Math.sin(theta),r=43.4/(Math.abs(x)**7+Math.abs(z)**7)**(1/7)
      const span=1+rand09()*2.7
      asset09('rock_09',f.x+x*r,f.z+z*r,span,span*.34,span*.83,theta)
    }
  }else{
    put(hill09,crag09,0xffffff,f.x,-.02,f.z,70,39,70,0)
    block(f.x,f.z,70,70,37)
  }
  joinSurfaces(group,owned)
  for(const b of batch.values()){const mesh=new T.InstancedMesh(b.geo,b.m,b.items.length);b.items.forEach((v,i)=>{mesh.setMatrixAt(i,v);mesh.setColorAt(i,color.setHex(b.colors[i]))});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.userData.pool08=true
    mesh.userData.district09=true
    if(b.geo===ironwork10)mesh.userData.near09=106
    if(furniture09.has(b.geo))mesh.userData.near09=76
    if(b.m===floorShade09)mesh.userData.near09=104
    mesh.castShadow=b.geo!==ironwork10&&(b.m===finish[0]||b.m===finish[1]||b.geo===roof||b.m===neutral)
    mesh.receiveShadow=true;group.add(mesh)}
  root.add(group);group.updateMatrixWorld(true);group.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false});group.visible=false;
  stats.maxBuildMs=Math.max(stats.maxBuildMs,performance.now()-start);
  return {group,colliders,owned,s,rooms};
 }
 // The original town is not streamed. Its structures share four draws, with
 // the same frustum test and collision buckets as other fixed town furniture.
 const gardenBatch=new Map()
 for(const site of stops)if(site.local){
   ornament(site,(geo,m,c,x,y,z,w,h,d,yaw=0)=>{
     let b=gardenBatch.get(geo)
     if(!b)gardenBatch.set(geo,b=[])
     b.push([matrix.compose(pos.set(x,y,z),quat.setFromAxisAngle(axis,yaw),scale.set(w,h,d)).clone(),c])
   },(x,z,w,d,h)=>solids.push({x,z,a:w/2,b:d/2,h}))
 }
 for(const [geo,items] of gardenBatch){
   const mesh=new T.InstancedMesh(geo,neutral,items.length)
   mesh.name='music-garden'
   items.forEach(([a,c],i)=>{mesh.setMatrixAt(i,a);mesh.setColorAt(i,color.setHex(c))})
   mesh.computeBoundingSphere();mesh.receiveShadow=true;root.add(mesh)
   globalThis.__aysuVisibility61?.attach(mesh)
 }
 gardenBatch.clear()
 function index(a,adding){
  for(const o of a.colliders){
   for(let x=Math.floor((o.x-o.a)/16);x<=Math.floor((o.x+o.a)/16);x++)
   for(let z=Math.floor((o.z-o.b)/16);z<=Math.floor((o.z+o.b)/16);z++){
    const k=x+','+z,b=spatial.get(k)
    if(adding){if(b)b.push(o);else spatial.set(k,[o])}
    else if(b){const j=b.indexOf(o);if(j>=0)b.splice(j,1);if(!b.length)spatial.delete(k)}
   }
  }
  stats.colliders+=a.colliders.length*(adding?1:-1)
 }
 function activate(i){let a=cache.get(i);if(!a){a=build(layouts[i]);cache.set(i,a)}if(active.has(i))return;a.group.visible=true;scene.userData.facades08?.push(...a.s.buildings);for(const m of a.group.children)if(m.isInstancedMesh)globalThis.__aysuVisibility61?.attach(m);index(a,true);solids.push(...a.colliders);active.set(i,a);stats.revision++}
 function deactivate(i,a){
   const facades=scene.userData.facades08
   if(facades)for(const b of a.s.buildings){
     const idx=facades.indexOf(b)
     if(idx>=0)facades.splice(idx,1)
   }
   a.group.visible=false;for(const m of a.group.children)if(m.isInstancedMesh)globalThis.__aysuVisibility61?.detach(m);index(a,false);active.delete(i);stats.revision++}
 function evict(i,a){root.remove(a.group);for(const o of a.group.children)if(o.isInstancedMesh)o.dispose();for(const resource of a.owned)resource.dispose();if(cache.get(i)===a)cache.delete(i)}
 const pool=Array.from({length:24},(_,i)=>{const a=makeActor(i%4,(i*3)%8);a.root.visible=false;scene.add(a.root);return {a,id:null,clock:0}});
 // Traffic uses the existing vehicle factory, with a bounded pool and deterministic lane circuits.
 const traffic=Array.from({length:8},(_,i)=>{
  const a=makeCar([0x526978,0x977a63,0x52595d,0xbcbab0][i%4],['coupe','pickup','van','suv','touring','classic','gt','wagon'][i%8]);
  const wheels=a.children.filter(o=>o.name==='wheel'),corner=new T.Vector3();a.updateMatrixWorld(true);
  let bottom=Infinity;
  function measure(root){root.traverse(o=>{if(!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(!b)return;for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){corner.set(x,y,z).applyMatrix4(o.matrixWorld);bottom=Math.min(bottom,corner.y)}})}
  for(const wheel of wheels){measure(wheel);wheel.rotation.order='YXZ'}
  if(!Number.isFinite(bottom))measure(a)
  const groundOffset=Number.isFinite(bottom)?-.0-bottom:0;
  scene.add(a);a.visible=false;return {a,id:null,wheels,groundOffset,lastX:null,lastZ:null};
 });
 // Select residents of active cells at 5 Hz. Advance only assigned slots
 // at the simulation rate, avoiding per-tick pose/sort/slice allocations.
 let trafficScan=Infinity
 const initial={}
 function updateTraffic(dt,weather){
  trafficScan+=dt
  if(trafficScan>=.2){
   trafficScan=0
   const candidates=[]
   for(const {s} of active.values()){
    const n=['business','retail','residential','leisure'].includes(s.theme[0])?4:2
    for(let i=0;i<n;i++){
     const id=s.i*4+i+1,slot=traffic.find(t=>t.id===id)
     const limit=8+i%3*2,metres=trafficTime*limit+s.i*79+i*173
     const p=slot?slot.pose:grid.lanePose(s,metres,initial,i)
     const d=(p.x-g.x)**2+(p.z-g.z)**2
     if(slot?d<90000:d<67600&&d>=900)candidates.push({id,slot,limit,metres,s,d,lane07:i})
    }
   }
   candidates.sort((a,b)=>a.d-b.d)
   candidates.length=Math.min(candidates.length,opt.traffic===0?2:opt.traffic===1?4:8)
   for(const slot of traffic)if(slot.id&&!candidates.some(c=>c.slot===slot)){
    slot.id=null;slot.a.visible=false
   }
   for(const c of candidates)if(!c.slot){
     const slot=traffic.find(t=>!t.id)
     slot.id=c.id;slot.s=c.s;slot.limit=c.limit;slot.metres=c.metres
     slot.lane07=c.lane07;slot.pose=grid.lanePose(c.s,c.metres,slot.pose,c.lane07);slot.speed=c.limit
     slot.a.visible=true
   }
   stats.activeTraffic=candidates.length
  }
  for(const slot of traffic)if(slot.id){
   const travelled=grid.laneAdvance(slot,slot.s,dt,g,traffic,weather)
   for(const wheel of slot.wheels)wheel.rotation.x=(wheel.rotation.x+travelled/.346)%(2*Math.PI)
   slot.a.position.set(slot.pose.x,slot.groundOffset+.02,slot.pose.z)
   slot.a.rotation.y=slot.pose.yaw
  }
 }
 function roomAt(x,z){for(const a of active.values())for(const r of a.rooms)if(Math.abs(x-r.v.x)<r.v.w/2&&Math.abs(z-r.v.z)<r.v.d/2)return r;return null}
 // A single reused pulse highlights the sounding installation, also when muted.
 const pulse=new T.Mesh(new T.TorusGeometry(1,.031,6,48),new T.MeshBasicMaterial({color:0xffd571,transparent:true,depthWrite:false}))
 pulse.visible=false;pulse.rotation.x=Math.PI/2;root.add(pulse)
 let beat=0
 function gardenHint(){
   const v=stopAt(g)
   return v?'Сыграть · '+v.name:''
 }
 function playGarden(){
   const v=stopAt(g)
   if(!v)return false
   if(beat>.96)return true
   const note=playNote(g,v)
   if(note.xp)globalThis.__aysuLife50.xp(note.xp)
   beat=1.34;pulse.position.set(v.x,.11,v.z);pulse.visible=true
   cue('musicGarden61',note.melody)
   toast(note.line,5100)
   save()
   return true
 }
 function interact(){if(g.drive||g.cruise)return false;if(playGarden())return true;const r=roomAt(g.x,g.z);if(!r||Math.hypot(g.x-r.serviceX,g.z-r.serviceZ)>2.3)return false;const price=r.v.kind==='cafe'?18:8;if(g.money<price){toast('Недостаточно денег');return true}g.money-=price;if(r.v.kind==='cafe'){g.food=Math.min(100,g.food+25);g.energy=Math.min(100,g.energy+10);toast('Кофе и закуска · −'+price)}else{g.bag??={};g.bag.apple=(g.bag.apple||0)+1;toast('Яблоко добавлено в рюкзак · −'+price)}save();return true}
 function trafficBlocked(x,z,r){return traffic.some(s=>{if(!s.id||!s.a.visible)return false;const dx=x-s.a.position.x,dz=z-s.a.position.z,c=Math.cos(s.a.rotation.y),k=Math.sin(s.a.rotation.y);return Math.abs(dx*c-dz*k)<r+1.05&&Math.abs(dx*k+dz*c)<r+2.4})}
 let trafficTime=0,last=-999,queue=[],scan=0;const desired=new Set();
 function stream(){
  const current=grid.cell(g.x,g.z),cur=current?.i??-1;
  if(cur!==last){last=cur;desired.clear();scan=.2;
   if(current){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const ix=current.ix+dx,iz=current.iz+dz;if(grid.valid(ix,iz)){const c=layouts[grid.id(ix,iz)];if(!c.excluded)desired.add(c.i)}}}
   const distance=i=>Math.hypot(layouts[i].x+150-g.x,layouts[i].z+150-g.z);
   const prior=stats.revision
   for(const [i,a] of active)if(!desired.has(i))deactivate(i,a)
   if(prior!==stats.revision){
    let n=0
    for(const o of solids)if(o.world61===undefined||desired.has(o.world61))solids[n++]=o
    solids.length=n
   }
   queue=[...desired].filter(i=>!active.has(i)).sort((a,b)=>(a===cur?-1:b===cur?1:distance(a)-distance(b)));
   for(const [i,a] of cache)if(!active.has(i)&&distance(i)>950)evict(i,a);
  }
  // One chunk per frame, prioritise current chunk; construction time measured explicitly.
  if(queue.length){activate(queue.shift());scan=.2;}
  stats.loaded=active.size;stats.peak=Math.max(stats.peak,active.size);stats.queued=queue.length;stats.cached=cache.size;
 }
 const scanResidents=grid.residentScanner(),ambient={crowd:1,rain:0}
 let light=1
 function advance(dt,t,weather){
  light=weather?.light??1
  ambient.crowd=opt.crowd
  ambient.rain=weather?.sky??opt.rain
  scan+=dt
  if(scan>=.2){scan=0;scanResidents(active,pool,g,ambient,stats)}
  trafficTime+=dt;updateTraffic(dt,weather);
 }
 // One moving particle pool shared by all fountains. Recompute only near water.
 const fountains=stops.filter(o=>o.variant===1)
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),
   new T.MeshStandardMaterial({color:0x9bdbe2,roughness:.13,envMap:tex.env,metalness:.29}),24*19)
 drops.visible=false;drops.frustumCulled=false;root.add(drops)
 const bead=new T.Object3D()
 function jets(t){
   const site=fountains.find(o=>Math.abs(o.x-g.x)<59&&Math.abs(o.z-g.z)<59)
   drops.visible=!!site
   if(!site)return
   drops.position.set(site.x,0,site.z)
   const loud=beat>0&&Math.abs(site.x-pulse.position.x)<1&&Math.abs(site.z-pulse.position.z)<1
   const lift=.19+(loud?.69*Math.sin(Math.PI*beat/1.34):0)
   let index=0
   for(let j=0;j<24;j++){
     const a=j*Math.PI/6,X=Math.sin(a),Z=Math.cos(a)
     for(let k=0;k<19;k++){
       const u=((t*1.28+j*.247+k/19)%1),r=(j<12?.45:.86)+(j<12?.32:.47)*u
       bead.position.set(r*X,(j<12?2.04:1.28)+lift*u-(lift+.8)*u*u,r*Z)
       bead.rotation.set(0,a,0);bead.rotateX(Math.atan2(j<12?.32:.47,lift-2*(lift+.8)*u))
       bead.scale.set(.017,.026+u*.029,.017);bead.updateMatrix()
       drops.setMatrixAt(index++,bead.matrix)
     }
   }
   drops.instanceMatrix.needsUpdate=true
 }
 function present(dt,t){
  lakeTime.value=t;lakeDay.value=light
  jets(t)
  if(beat>0){
    beat=Math.max(0,beat-dt)
    pulse.visible=beat>0
    pulse.scale.setScalar(1.66+(1.34-beat)*.85)
    pulse.material.opacity=Math.min(.94,beat*1.16)
  }
  for(const slot of traffic)if(slot.id)slot.a.userData.lights?.(slot.braking,slot.indicator,t,light)
  for(const a of active.values())for(const r of a.rooms)r.top.visible=!(Math.abs(g.x-r.v.x)<r.v.w/2&&Math.abs(g.z-r.v.z)<r.v.d/2);
  for(const slot of pool)if(slot.id){const p=slot.a.root.position,v=slot.target,f=Math.min(1,dt*3);const nx=p.x+(v.x-p.x)*f,nz=p.z+(v.z-p.z)*f
   if(!g.drive&&Avenue61.approaching(nx,nz,p,g.x,g.z,.56)){slot.a.animate(dt,t,0,false,'chat');continue}
   p.x=nx;p.z=nz;slot.clock+=dt;if(slot.clock>=(slot.dist<25?.05:.2)){slot.a.animate(slot.clock,t,1,false,'walk');slot.clock=0}}
 }
 async function warm(renderer,camera,progress){
  const c=camera.clone(),previous=renderer.getRenderTarget(),changed=[];
  let passes=0;
  try{
   renderer.setRenderTarget(null);
   // Compile one real scene per material family. Variations in instance counts,
   // colors or building heights share the same GPU pipeline.
   const samples=[layouts.find(s=>s.venues[0]?.kind==='cafe'),layouts.find(s=>s.venues[0]?.kind==='grocery'),layouts.find(s=>s.features[0]?.kind==='lake'),layouts.find(s=>s.features[0]?.kind==='hills')]
   for(const sample of samples){
    const i=sample.i,a=build(sample),z=sample.z+45
    a.group.visible=true;
    c.position.set(a.s.x+35,20,z-46);c.lookAt(a.s.x+60,5,z);c.updateMatrixWorld(true);
    for(let j=0;j<4;j++){const slot=pool[j];changed.push(slot);slot.a.root.position.set(a.s.x+12+j%4*2,0,z-8+j*3);slot.a.root.visible=true}
    try{if(renderer.compileAsync)await renderer.compileAsync(scene,c);else renderer.compile(scene,c);renderer.render(scene,c);passes++;}
    finally{for(const slot of changed)slot.a.root.visible=false;changed.length=0;evict(i,a)}
    progress?.(passes,samples.length);
    await new Promise(requestAnimationFrame);
   }
  }finally{for(const slot of changed)slot.a.root.visible=false;renderer.setRenderTarget(previous);}
  return passes;
 }
 function update(dt,t){stream();advance(dt,t);present(dt,t)}
 return {spatial,stream,advance,present,update,stats,active,cache,pool,traffic,warm,trafficBlocked,roomAt,interact,gardenHint,playGarden};
}
const old=globalThis.__aysuRegion;
if(old){const insideOld=old.inside,mapOld=old.map;old.inside=(x,z)=>insideOld(x,z)||inside(x,z);old.map=(...args)=>{mapOld(...args);map(...args)};for(const v of grid.stops61)old.publicRows.push([v.id,v.name,v.sym,v.x,v.z]);for(const s of districts){old.points.push(s.point);old.publicRows.push([s.point.id,s.point.name,s.point.sym,s.point.x,s.point.z])}for(const s of layouts)for(const v of s.venues){old.publicRows.push([v.id,v.name,v.kind==='cafe'?'Coffee':'Store',v.x,v.z]);}}
if(old)for(const p of stops){
 p.sym='Trees';p.description=p.local?'Музыкальная прогулка по Северному парку.':'Городской сад с музыкальной скульптурой.'
 old.points.push(p);old.publicRows.push([p.id,p.name,p.sym,p.x,p.z])
}
const api={elevation,stopAt,playNote,garden,stops,START,END,WIDTH,STEP,COUNT,layouts,districts,inside,position,population,create,route:grid.route,road:grid.road};
globalThis.__aysuWorld61=api;if(typeof module!=='undefined')module.exports=api;
})();