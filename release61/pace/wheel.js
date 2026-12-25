function carriages08(pier,cabin){
 const batches=cabin.children.map(o=>{
  const m=new T.InstancedMesh(o.geometry,o.material,18)
  m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow
  // Conservative bound for the entire sweep including the seats.
  o.geometry.computeBoundingSphere()
  m.boundingSphere=o.geometry.boundingSphere.clone()
  m.boundingSphere.center.set(0,12.7,0)
  m.boundingSphere.radius=13
  pier.add(m)
  return m
 })
 pier.remove(cabin)
 const matrix=new T.Matrix4()
 return spin=>{
  for(let i=0;i<18;i++){
   const angle=i*Math.PI/9+spin
   matrix.makeTranslation(10.7*Math.sin(angle),12.7+10.7*Math.cos(angle),0)
   for(const m of batches)m.setMatrixAt(i,matrix)
  }
  for(const m of batches)m.instanceMatrix.needsUpdate=true
 }
}
// end carriages08
