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
    stats.omitted=stats.active?interior.length/3:0
    if(stats.active)geo.setDrawRange(0,exterior.length)
 }
 front.onAfterRender=()=>geo.setDrawRange(0,Infinity)
 // Both eyelids and eye surfaces fit well inside the occluded central area.
 for(const o of head.children)if(o.userData.eye61){
    o.onBeforeRender=(_r,_s,camera)=>{if(behind(camera))o.geometry.setDrawRange(0,0)}
    o.onAfterRender=()=>o.geometry.setDrawRange(0,Infinity)
 }
 return stats
}
