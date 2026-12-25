// The rear cap is opaque. Discard only inner face cells hidden by that cap
// within a narrow cone behind the head. Keep the outline, ears and hairline.
// The draw range is local to the main color pass. All shadow maps, reflection
// probes, previews and side views get the original complete index count.
function portraitVisibility61(T,player,cam){
 const head=player.head
 const front=head.children.find(m=>m.userData.faceGrid61)
 if(!front)return null
 const geo=front.geometry,points=geo.attributes.position
 const exterior=[],interior=[],idx=geo.index.array,local=new T.Vector3()
 const inside=i=>Math.abs(points.getX(i))<29&&points.getY(i)>43&&points.getY(i)<118
 for(let k=0;k<idx.length;k+=3){
    const a=idx[k],b=idx[k+1],c=idx[k+2]
    const out=inside(a)&&inside(b)&&inside(c)?interior:exterior
    out.push(a,b,c)
 }
 idx.set(exterior);idx.set(interior,exterior.length);geo.index.needsUpdate=true
 function trims08(alt){
   const outer=[],inner=[],a=alt.array
   for(let i=0;i<a.length;i+=3){
     const x=a[i],y=a[i+1],z=a[i+2]
     ;(inside(x)&&inside(y)&&inside(z)?inner:outer).push(x,y,z)
   }
   a.set(outer);a.set(inner,outer.length)
   alt.needsUpdate=true
   alt.outside08=outer.length
 }
 front.userData.trimLOD08=trims08
 const stats={active:false,enabled:true,omitted:0}
 function behind(camera){
   if(!stats.enabled||camera!==cam||!cam.isPerspectiveCamera)return false
   local.setFromMatrixPosition(cam.matrixWorld)
   head.worldToLocal(local)
   const z=-local.z
   return z>960&&Math.abs(local.x)<z*.105&&Math.abs(local.y-83)<z*.12
 }
 front.onBeforeRender=(_r,_s,camera)=>{
    if(camera!==cam)return
    stats.active=behind(camera)
    const reduced=geo.index.array!==idx
    if(reduced&&geo.index.outside08==null)trims08(geo.index)
    const count=reduced?geo.index.outside08:exterior.length
    stats.omitted=stats.active?(geo.index.count-count)/3:0
    if(stats.active)geo.setDrawRange(0,count)
 }
 front.onAfterRender=()=>geo.setDrawRange(0,Infinity)
 // Both eyelids and eye surfaces fit well inside the occluded central area.
 for(const o of head.children)if(o.userData.eye61){
    o.onBeforeRender=(_r,_s,camera)=>{if(behind(camera))o.geometry.setDrawRange(0,0)}
    o.onAfterRender=()=>o.geometry.setDrawRange(0,Infinity)
 }
 return stats
}
