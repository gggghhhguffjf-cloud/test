// Select original vertices and normals, never resample the UV or morph targets.
// Include the last row even for an odd number of intervals.
function lattice08(w,h,layers,dx,dy) {
 const out=[]
 for(let side=0;side<layers;side++)for(let y=0;y<h;y+=dy)for(let x=0;x<w;x+=dx){
  const a=(side*(h+1)+y)*(w+1)+x,b=a+Math.min(dx,w-x)
  const c=a+Math.min(dy,h-y)*(w+1),d=c+(b-a)
  if(side)out.push(a,d,c,a,b,d)
  else out.push(a,c,d,a,d,b)
 }
 return out
}
function filaments08(n){
 const out=[]
 for(let i=0;i<n;i++)for(let y=0;y<4;y+=2)for(let x=0;x<3;x++){
  const a=i*20+y*4+x
  out.push(a,a+8,a+1,a+8,a+9,a+1)
 }
 return out
}
// Reduce the 12 by 8 UV spheres used by every stitch, lace and fingertip.
// The poles and UV seam remain split, as in Three.SphereGeometry.
function tailoring09(count){
 const out=[]
 for(let piece=0;piece<count;piece++)for(let y=0;y<8;y+=2)for(let x=0;x<12;x+=2){
   const a=piece*117+y*13+x,b=a+2
   if(y)out.push(b,a,b+26)
   if(y<6)out.push(a,a+26,b+26)
 }
 return out
}
// Bind the coarse index only for gameplay. Geometry, textures, joints,
// expression weights and all artist-authored fibre colours stay shared.
function gameplayDetail08(T,scene,cam,player){
 const entries=[],headPos=new T.Vector3()
 player.root.traverse(m=>{
  const g=m.geometry,tag=g?.userData?.grid08
  if(!tag&&!g?.userData?.strands08&&!g?.userData?.stitches09)return
  const full=g.index
  let ids
  if(g.userData.stitches09)ids=tailoring09(g.userData.stitches09)
  else if(tag){
   const [w,h,n]=tag
   if(w<26||h<3)return
   ids=lattice08(w,h,n,w>=60?3:2,n===2&&h<18?1:h>=60?3:2)
  }else ids=filaments08(g.userData.strands08)
  const small=new T.BufferAttribute(new full.array.constructor(ids),1)
  if(m.userData.faceGrid61&&m.userData.trimLOD08)m.userData.trimLOD08(small)
  entries.push({g,full,small})
 })
 const before=scene.onBeforeRender,after=scene.onAfterRender
 let usingSmall=false,switched=false
 function set(low){
  if(switched===low)return
  for(const e of entries)e.g.index=low?e.small:e.full
  switched=low
 }
 scene.onBeforeRender=function(r,s,c,...rest){
  before?.call(this,r,s,c,...rest)
  if(c!==cam){set(false);return}
  headPos.setFromMatrixPosition(player.head.matrixWorld)
  const pixelsPerMetre=.5*r.domElement.height*c.projectionMatrix.elements[5]/Math.max(.02,c.position.distanceTo(headPos))
  usingSmall=c.position.distanceToSquared(headPos)>2.4&&pixelsPerMetre<(usingSmall?650:540)
  set(usingSmall)
 }
 scene.onAfterRender=function(...args){set(false);after?.apply(this,args)}
}
