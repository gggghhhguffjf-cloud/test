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
      if(m.count<(m.userData.pool08?1:harbour(m)?2:8))return
      entry=prepare(m);cache.set(m,entry)
    }
    batches.set(m,entry);associate(entry);stats.batches=batches.size;stats.total+=entry.n
    dirty=true
  }
  function remove(m){
    const entry=batches.get(m)
    if(entry){
      if(entry.pool){
        const p=entry.pool
        p.members.delete(m);p.version++;entry.pool=null
        if(!p.members.size){
          if(p.mesh){scene.remove(p.mesh);p.mesh.dispose()}
          pools.delete(p.key)
        }
      }
      batches.delete(m);stats.batches=batches.size;stats.total-=entry.n
      dirty=true
    }
  }
  // Only opaque instances whose matrices are already in world space may
  // share a submission. Secondary cameras and shadows keep source objects.
  const pools=new Map(),hidden=[]
  function associate(entry){
    const m=entry.m
    if(!m.userData.pool08||m.material.transparent)return
    const key=m.geometry.uuid+'|'+m.material.uuid+'|'+Number(m.castShadow)+Number(m.receiveShadow)
    let pool=pools.get(key)
    if(!pool)pools.set(key,pool={key,members:new Set(),version:0})
    pool.members.add(m)
    entry.pool=pool
    pool.version++
  }
  function restore(){
    for(const m of hidden)m.visible=true
    hidden.length=0
    for(const pool of pools.values())if(pool.mesh)pool.mesh.visible=false
  }
  function submit(changed){
    for(const pool of pools.values()){
      if(pool.members.size<2)continue
      let total=0,n=0,rebuild=changed||pool.version!==pool.cached
      for(const m of pool.members){
        const e=batches.get(m)
        if(m.visible!==e.visible){e.visible=m.visible;rebuild=true}
        if(m.visible&&m.count){total+=m.count;n++}
      }
      if(n<2){pool.cached=-1;continue}
      let mesh=pool.mesh
      if(!mesh||pool.capacity<total){
        if(mesh){scene.remove(mesh);mesh.dispose()}
        const src=pool.members.values().next().value
        pool.capacity=2**Math.ceil(Math.log2(total))
        mesh=pool.mesh=new T.InstancedMesh(src.geometry,src.material,pool.capacity)
        mesh.setColorAt(0,new T.Color())
        mesh.name='street batch'
        mesh.frustumCulled=false
        mesh.receiveShadow=src.receiveShadow
        mesh.castShadow=src.castShadow
        mesh.matrixAutoUpdate=false
        scene.add(mesh)
        rebuild=true
      }
      mesh.visible=true
      mesh.count=total
      let offset=0
      for(const m of pool.members)if(m.visible&&m.count){
        if(rebuild){
          mesh.instanceMatrix.array.set(m.instanceMatrix.array.subarray(0,m.count*16),offset*16)
          mesh.instanceColor.array.set(m.instanceColor.array.subarray(0,m.count*3),offset*3)
        }
        offset+=m.count
        hidden.push(m)
        m.visible=false
      }
      if(rebuild)for(const a of [mesh.instanceMatrix,mesh.instanceColor]){
        a.clearUpdateRanges()
        a.addUpdateRange(0,total*a.itemSize)
        a.needsUpdate=true
      }
      pool.cached=pool.version
    }
  }
  const after=scene.onAfterRender
  scene.onAfterRender=function(...args){restore();after?.apply(this,args)}
  for(const m of scene.children)if(m.userData.static61&&(m.count>=32||harbour(m)||m.userData.pool08))add(m)
  // Membership changes even when the player camera is stationary while
  // neighbouring sectors are being streamed. Cached batches can be partial.
  Object.defineProperties(stats,{attach:{value:add},detach:{value:remove}})
  const old=scene.onBeforeRender
  scene.onBeforeRender=function(r,s,c,...tail){
    old?.call(this,r,s,c,...tail)
    if(hidden.length)restore()
    const all=c!==camera||r.shadowMap.enabled&&(r.shadowMap.autoUpdate||r.shadowMap.needsUpdate)
    if(!dirty&&all&&full)return
    if(!all){
      vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
      if(!dirty&&!full&&vp.equals(last)){stats.updated=0;submit(false);return}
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
    if(!all)submit(true)
    full=all;dirty=false
  }
  return stats
}
