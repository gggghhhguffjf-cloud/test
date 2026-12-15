// Cull fixed meshes in their original instance order. Never trim a shadow or
// secondary camera pass using the player frustum. Dynamic meshes opt out.
function cityVisibility(T,scene,camera) {
  const frustum=new T.Frustum(),vp=new T.Matrix4(),last=new T.Matrix4()
  const matrix=new T.Matrix4(),sphere=new T.Sphere()
  const batches=[]
  for (const m of scene.children) {
    if(!m.userData.static61 || !m.instanceColor || m.material.transparent || m.count<32)continue
    const n=m.count, bounds=new Float32Array(n*4)
    m.computeBoundingSphere()
    m.geometry.computeBoundingSphere()
    for(let i=0;i<n;i++){
      m.getMatrixAt(i,matrix)
      sphere.copy(m.geometry.boundingSphere).applyMatrix4(matrix)
      sphere.center.toArray(bounds,4*i)
      bounds[4*i+3]=sphere.radius+.15
    }
    batches.push({m,n,bounds,matrices:m.instanceMatrix.array.slice(),colors:m.instanceColor.array.slice()})
  }
  const stats={batches:batches.length,total:batches.reduce((n,b)=>n+b.n,0),submitted:0}
  let full=true
  const old=scene.onBeforeRender
  scene.onBeforeRender=function(r,s,c,...tail){
    old?.call(this,r,s,c,...tail)
    const all=c!==camera||r.shadowMap.enabled&&(r.shadowMap.autoUpdate||r.shadowMap.needsUpdate)
    if(all&&full)return
    if(!all){
      vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
      if(!full&&vp.equals(last))return
      last.copy(vp)
      frustum.setFromProjectionMatrix(vp)
    }
    stats.submitted=0
    for(const {m,n,bounds,matrices,colors} of batches){
      const mm=m.instanceMatrix,mc=m.instanceColor
      let dst=0
      if(all){
        mm.array.set(matrices);mc.array.set(colors);dst=n
      }else{
        for(let i=0;i<n;i++){
          sphere.center.fromArray(bounds,i*4)
          sphere.radius=bounds[i*4+3]
          if(!frustum.intersectsSphere(sphere))continue
          for(let k=0;k<16;k++)mm.array[dst*16+k]=matrices[i*16+k]
          for(let k=0;k<3;k++)mc.array[dst*3+k]=colors[i*3+k]
          dst++
        }
      }
      stats.submitted+=dst
      m.count=dst
      mm.needsUpdate=mc.needsUpdate=true
    }
    full=all
  }
  return stats
}
