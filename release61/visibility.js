// Cull fixed meshes in their original instance order. Never trim a shadow or
// secondary camera pass using the player frustum. Dynamic meshes opt out.
function cityVisibility(T,scene,camera) {
  const frustum=new T.Frustum(),vp=new T.Matrix4(),last=new T.Matrix4()
  const matrix=new T.Matrix4(),sphere=new T.Sphere()
  const batches=new Map(),cache=new WeakMap(),extent=new T.Box3()
  const stats={batches:0,total:0,submitted:0,updated:0,skippedGroups:0,acceptedGroups:0,sphereTests:0}
  let dirty=false,full=true
  // Test the support vertices once per block. A group wholly in the
  // frustum can be submitted without checking its instances separately.
  function classify(box){
    let inside=1
    for(let i=0;i<6;i++){
      const p=frustum.planes[i],{x,y,z}=p.normal,a=box.min,b=box.max
      const hi=x*(x>=0?b:a).x+y*(y>=0?b:a).y+z*(z>=0?b:a).z+p.constant
      if(hi<-.001)return -1
      if(inside){
        const lo=x*(x>=0?a:b).x+y*(y>=0?a:b).y+z*(z>=0?a:b).z+p.constant
        if(lo<=.001)inside=0
      }
    }
    return inside
  }
  function prepare(m){
    const n=m.count, bounds=new Float32Array(n*4)
    m.computeBoundingSphere()
    m.geometry.computeBoundingSphere()
    for(let i=0;i<n;i++){
      m.getMatrixAt(i,matrix)
      sphere.copy(m.geometry.boundingSphere).applyMatrix4(matrix)
      sphere.center.toArray(bounds,4*i)
      bounds[4*i+3]=sphere.radius+.15
    }
    // Keep the original painter order. An unchanged visible prefix needs no
    // WebGL buffer upload, even when the view matrix is changing every tick.
    const sources=new Int32Array(n)
    for(let i=0;i<n;i++)sources[i]=i
    const groups=[]
    for(let start=0;start<n;start+=64){
      const end=Math.min(n,start+64),box=new T.Box3()
      for(let i=start;i<end;i++){
        sphere.center.fromArray(bounds,i*4)
        sphere.radius=bounds[i*4+3]
        box.union(sphere.getBoundingBox(extent))
      }
      groups.push({start,end,box})
    }
    return {m,n,bounds,sources,groups,matrices:m.instanceMatrix.array.slice(),colors:m.instanceColor.array.slice()}
  }
  // Dense street furniture has short instance lists but thousands of triangles per object.
  const harbour=m=>m.material.name?.startsWith('harbour/')
  function add(m){
    if(batches.has(m)||!m.instanceColor||(m.material.transparent&&!harbour(m)))return
    let entry=cache.get(m)
    if(!entry){
      if(m.count<(harbour(m)?2:8))return
      entry=prepare(m);cache.set(m,entry)
    }
    batches.set(m,entry);stats.batches=batches.size;stats.total+=entry.n
    dirty=true
  }
  function remove(m){
    const entry=batches.get(m)
    if(entry){
      batches.delete(m);stats.batches=batches.size;stats.total-=entry.n
      dirty=true
    }
  }
  for(const m of scene.children)if(m.userData.static61&&(m.count>=32||harbour(m)))add(m)
  // Membership changes even when the player camera is stationary while
  // neighbouring sectors are being streamed. Cached batches can be partial.
  Object.defineProperties(stats,{attach:{value:add},detach:{value:remove}})
  const old=scene.onBeforeRender
  scene.onBeforeRender=function(r,s,c,...tail){
    old?.call(this,r,s,c,...tail)
    const all=c!==camera||r.shadowMap.enabled&&(r.shadowMap.autoUpdate||r.shadowMap.needsUpdate)
    if(!dirty&&all&&full)return
    if(!all){
      vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
      if(!dirty&&!full&&vp.equals(last)){stats.updated=0;return}
      last.copy(vp)
      frustum.setFromProjectionMatrix(vp)
    }
    stats.submitted=stats.updated=stats.skippedGroups=stats.acceptedGroups=stats.sphereTests=0
    for(const {m,n,bounds,sources,groups,matrices,colors} of batches.values()){
      const mm=m.instanceMatrix,mc=m.instanceColor
      let dst=0,first=n,end=0
      for(const group of groups){
        const state=all?1:classify(group.box)
        if(state===-1){stats.skippedGroups++;continue}
        if(state===1)stats.acceptedGroups++
        for(let i=group.start;i<group.end;i++){
          if(!state){
            stats.sphereTests++
            sphere.center.fromArray(bounds,i*4)
            sphere.radius=bounds[i*4+3]
            if(!frustum.intersectsSphere(sphere))continue
          }
          if(sources[dst]!==i){
            first=Math.min(first,dst);end=dst+1
            sources[dst]=i
            for(let k=0;k<16;k++)mm.array[dst*16+k]=matrices[i*16+k]
            for(let k=0;k<3;k++)mc.array[dst*3+k]=colors[i*3+k]
          }
          dst++
        }
      }
      stats.submitted+=dst
      m.count=dst
      if(first<end){
        // Pending ranges may survive a pass when the entire mesh is clipped.
        // Union instead of replacing ranges, bounding the queue to one per buffer.
        for(const attr of [mm,mc]){
          if(attr.addUpdateRange&&attr.clearUpdateRanges){
            const pending=attr.updateRanges[0],stride=attr.itemSize
            let a=first*stride,b=end*stride
            if(pending){
              a=Math.min(a,pending.start);b=Math.max(b,pending.start+pending.count)
              attr.clearUpdateRanges()
            }
            attr.addUpdateRange(a,b-a)
          }
          attr.needsUpdate=true
        }
        stats.updated+=end-first
      }
    }
    full=all;dirty=false
  }
  return stats
}
