// All meshes are authored here in metres. Smooth inside a patch, hard at
// seams. The wire and decal paths use the same buffers as the parent hull.
function loft11(T){
 const xyz=[],rgb=[],ids=[],tau=Math.PI*2,colors=new Map()
 function patch(n,m,base,point){
   let offset=xyz.length/3
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const [x,y,z,shade=1]=point(i/n,j/m)
     xyz.push(x,y,z)
     if(!colors.has(base))colors.set(base,new T.Color(base))
     const c=colors.get(base)
     rgb.push(c.r*shade,c.g*shade,c.b*shade)
     if(i===n||j===m)continue
     const k=offset+j*(n+1)+i
     ids.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
   }
 }
 function rod(a,b,r,c,n=6){
   const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
   const cross=new T.Vector3(0,1,0)
   if(Math.abs(axis.y)>.94*axis.length())cross.set(1,0,0)
   cross.cross(axis).setLength(r)
   const side=new T.Vector3().crossVectors(axis,cross).setLength(r)
   patch(n,1,c,(u,v)=>{
     const s=Math.sin(tau*u),q=Math.cos(tau*u)
     return [a[0]+axis.x*v+cross.x*q+side.x*s,a[1]+axis.y*v+cross.y*q+side.y*s,
       a[2]+axis.z*v+cross.z*q+side.z*s,.78+.22*v]
   })
 }
 function surface(rows,n,c,at){
   patch(n,rows.length-1,c,(u,v)=>at(u,...rows[Math.round(v*(rows.length-1))]))
 }
 function finish(name){
   const geo=new T.BufferGeometry()
   geo.name=name
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3))
   geo.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3))
   geo.setIndex(ids)
   geo.computeVertexNormals()
   geo.computeBoundingSphere()
   return geo
 }
 return {patch,rod,surface,finish}
}
function enamel11(T,roughness=.48,metalness=.17){
 return new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,side:T.DoubleSide})
}
