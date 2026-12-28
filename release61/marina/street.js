function street11(T,scene,obstacles){
 const troughs=obstacles.filter(p=>p.type===1)
 const mat=enamel11(T,.73,.035)
 const groups=[true,false].map(near=>{
   const mesh=new T.InstancedMesh(trough11(T,near),mat,troughs.length)
   mesh.castShadow=mesh.receiveShadow=true
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.name=mesh.geometry.name
   mesh.count=0
   scene.add(mesh)
   return mesh
 })
 const matrix=new T.Matrix4()
 let lastX=Infinity,lastZ=Infinity
 return function refresh(g,active,damaged){
   if(!damaged&&(g.x-lastX)**2+(g.z-lastZ)**2<4)return
   lastX=g.x;lastZ=g.z
   for(const m of groups)m.count=0
   for(const p of troughs){
     if(!active(p))continue
     const r2=(g.x-p.x)**2+(g.z-p.z)**2
     const m=groups[r2<26**2?0:1]
     matrix.makeTranslation(p.x,0,p.z)
     m.setMatrixAt(m.count++,matrix)
   }
   for(const m of groups){
     m.visible=m.count>0
     if(m.visible){
       m.instanceMatrix.needsUpdate=true
       m.computeBoundingSphere()
     }
   }
 }
}
