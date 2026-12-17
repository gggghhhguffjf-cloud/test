// Silhouette meshes in game coordinates. The wrist moves with the existing rig.
function displayItem61(item,T,merge){
 const group=new T.Group()
 group.name='kit61-'+item.id
 const paint=(c,metalness)=>new T.MeshStandardMaterial({color:c,roughness:.45,metalness})
 const graphite=paint(0x242a30,.66),steel=paint(0x8d939a,.78),wood=paint(0x914624,.15),rubber=paint(0x161c1c,.05)
 function attach(geometry,material,x,y,z){
    const m=new T.Mesh(geometry,material);m.position.set(x,y,z)
    m.castShadow=m.receiveShadow=true;group.add(m);return m
 }
 function form(points,material,width){
   const outline=new T.Shape()
   for(let i=0;i<points.length;i+=2)outline[i?'lineTo':'moveTo'](points[i],points[i+1])
   outline.closePath()
   const geo=new T.ExtrudeGeometry(outline,{depth:width,bevelSegments:2,bevelThickness:.003,bevelSize:.003,steps:1})
   geo.rotateY(-Math.PI/2)
   attach(geo,material,width*.5,0,0)
 }
 function ring(r1,r2,length,material,y,z){
   return attach(new T.CylinderGeometry(r1,r2,length,14),material,0,y,z).rotateX(Math.PI/2)
 }
 const id=item.id
 if(id===1){
   ring(.018,.019,.152,wood,0,0)
   form([.072,-.022,.225,-.022,.285,.009,.212,.02,.072,.02],steel,.008)
   ring(.035,.035,.012,graphite,0,.076)
 }else if(id===2||id===3){
   const r=id===2?.034:.023
   ring(.021,.015,.22,rubber,0,.02)
   ring(.025,.024,.015,graphite,0,-.09)
   ring(r,.015,.34,id===2?wood:graphite,0,.294)
   ring(r,r,id===2?.22:.08,id===2?wood:rubber,0,id===2?.572:.502)
   ring(.006,r,.029,id===2?wood:rubber,0,id===2?.696:.554)
   for(let i=0;i<5;i++)ring(.02,.02,.008,steel,0,.04+i*.017)
 }else{
   const length=[0,0,0,0,.166,.238,.67,.75,.32][id]
   form([-.062,.057,-.03,.062,.049,.043,.001,-.084,-.053,-.084,-.024,.013],id===5?wood:rubber,.034)
   form([-.067,.04,-.049,.086,.128,.086,.156,.067,.136,.027,.03,.02],id===5?steel:graphite,.044)
   ring(.015,.017,length-.11,graphite,.071,(length+.11)/2)
   ring(.018,.018,.015,steel,.071,length)
   if(id===5)ring(.041,.041,.068,graphite,.063,.045)
   if(id>=6){
     form([-.05,.073,-.26,.075,-.296,.059,-.296,-.04,-.262,-.04,-.215,.004,-.063,.022],id===6?wood:rubber,.038)
     form([.132,.02,.154,.077,length*.68,.077,length*.63,.014],id===6?wood:rubber,.052)
     if(id!==6)form([.069,.032,.124,.032,.15,-.124,.092,-.136],graphite,.034)
     if(id===7)ring(.022,.024,.19,graphite,.116,.04)
     if(id===6)ring(.018,.018,.36,graphite,.034,.389)
   }
 }
 // Each rigid item moves as one unit. Merge pieces sharing a finish
 // without touching the animated wrist or changing any vertex normals.
 const sets=new Map()
 for(const m of group.children){
   const a=sets.get(m.material)||[]
   a.push(m);sets.set(m.material,a)
 }
 for(const [mat,parts] of sets){
   if(parts.length<2)continue
   const geo=parts.map(m=>{
      m.updateMatrix()
      const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry
      return g.applyMatrix4(m.matrix)
   })
   const out=new T.Mesh(merge(geo),mat)
   out.castShadow=out.receiveShadow=true
   for(const m of parts){group.remove(m);m.geometry.dispose()}
   for(const g of geo)g.dispose()
   group.add(out)
 }
 return group
}
