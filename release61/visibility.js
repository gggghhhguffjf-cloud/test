// Cull fixed meshes in their original instance order. Never trim a shadow or
// secondary camera pass using the player frustum. Dynamic meshes opt out.
function cityVisibility(T,scene,camera,sun=null) {
  let combined=false,lastFog=Infinity
  const frustum=new T.Frustum(),vp=new T.Matrix4(),last=new T.Matrix4()
  const matrix=new T.Matrix4(),sphere=new T.Sphere()
  const batches=new Map(),cache=new WeakMap(),extent=new T.Box3()
  const stats={batches:0,total:0,submitted:0,updated:0,skippedGroups:0,acceptedGroups:0,sphereTests:0}
  let dirty=false,full=true
  // Test the support vertices once per block. A group wholly in the
  // frustum can be submitted without checking its instances separately.
  // Open venues never occlude a sector. For opaque facades test a sphere
  // against all four edge planes before rejecting it. Inset the rectangle
  // so a window seam or the top of a parapet never hides a visible fragment.
  const candidates=[],walls=scene.userData.facades08||[]
  const eye=new T.Vector3(),tmp=new T.Sphere()
  function planes(c){
    candidates.length=0
    eye.setFromMatrixPosition(c.matrixWorld)
    for(const q of walls){
      const dx=q.x-eye.x,dz=q.z-eye.z
      if(dx*dx+dz*dz>110*110)continue
      tmp.center.set(q.x,q.h*.5,q.z);tmp.radius=Math.hypot(q.w,q.d,q.h)*.5
      if(!frustum.intersectsSphere(tmp))continue
      function face(vertical,along,lateral,depth,width){
        const offset=Math.abs(along)-depth*.5+.085
        if(offset<.35)return
        const edge=width*.5-.18
        const l=(lateral-edge)/offset,r=(lateral+edge)/offset
        const b=(.08-eye.y)/offset,t=(q.h-.12-eye.y)/offset
        candidates.push({vertical,sign:Math.sign(along),offset,l,r,b,t,
          left:Math.sqrt(1+l*l),right:Math.sqrt(1+r*r),bottom:Math.sqrt(1+b*b),top:Math.sqrt(1+t*t)})
      }
      face(true,dz,dx,q.d,q.w);face(false,dx,dz,q.w,q.d)
    }
    candidates.sort((a,b)=>a.offset-b.offset)
    if(candidates.length>12)candidates.length=12
  }
  function blocked(x,y,z,r){
    x-=eye.x;y-=eye.y;z-=eye.z
    for(let i=0;i<candidates.length;i++){
      const f=candidates[i],along=f.sign*(f.vertical?z:x)
      if(along-r<=f.offset)continue
      const side=f.vertical?x:z
      if(side-along*f.l>f.left*r&&along*f.r-side>f.right*r&&
         y-along*f.b>f.bottom*r&&along*f.t-y>f.top*r)return true
    }
    return false
  }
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
    const span=new Float32Array(n)
    // Projected width of the larger face of box details, e.g. window trim.
    if(m.geometry.type==='BoxGeometry'&&m.material.isMeshStandardMaterial){
      for(let i=0;i<n;i++){
        m.getMatrixAt(i,matrix)
        const e=matrix.elements
        const a=Math.hypot(e[0],e[1],e[2]),b=Math.hypot(e[4],e[5],e[6]),c=Math.hypot(e[8],e[9],e[10])
        span[i]=Math.max(Math.min(a,b),Math.min(a,c),Math.min(b,c))
      }
    }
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
    return {m,n,bounds,sources,groups,span,matrices:m.instanceMatrix.array.slice(),colors:m.instanceColor.array.slice()}
  }
  // Dense street furniture has short instance lists but thousands of triangles per object.
  const harbour=m=>m.material.name?.startsWith('harbour/')
  function add(m){
    if(batches.has(m)||!m.instanceColor||(m.material.transparent&&!harbour(m)&&!m.userData.district09))return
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
        p.members.delete(m);p.instances10-=entry.n;p.version++;entry.pool=null
        if(!p.members.size){
          if(p.mesh){scene.remove(p.mesh);p.mesh.dispose()}
          discardDepth(p)
          pools.delete(p.key)
        }
      }
      discardDepth(entry)
      batches.delete(m);stats.batches=batches.size;stats.total-=entry.n
      dirty=true
    }
  }
  // Only opaque instances whose matrices are already in world space may
  // share a submission. Secondary cameras and shadows keep source objects.
  const pools=new Map(),hidden=[]
  let depthId=0
  function discardDepth(b){
    if(!b.depth)return
    depthGroup.remove(b.depth)
    b.depth.dispose()
    b.depth=b.ids10=null
  }
  function associate(entry){
    const m=entry.m
    if(entry.base10==null){entry.base10=depthId;depthId+=entry.n}
    if(!m.userData.pool08||m.material.transparent)return
    const key=m.geometry.uuid+'|'+m.material.uuid+'|'+Number(m.castShadow)+Number(m.receiveShadow)
    let pool=pools.get(key)
    if(!pool)pools.set(key,pool={key,members:new Set(),version:0,instances10:0})
    pool.members.add(m);pool.instances10+=entry.n
    entry.pool=pool
    pool.version++
  }
  function restore(){
    for(const m of hidden)m.visible=true
    hidden.length=0
    for(const pool of pools.values())if(pool.mesh)pool.mesh.visible=false
  }
  function submit(){
    // WebGL skips a zero instance draw, but Three would still sort it,
    // bind its material, compute normal matrices and prepare buffers.
    if(depthVolume)for(const e of batches.values())e.active10=e.m.visible
    for(const m of batches.keys())if(m.visible&&m.count===0){
      m.visible=false;hidden.push(m)
    }
    for(const pool of pools.values()){
      if(pool.members.size<2)continue
      let total=0,n=0,rebuild=pool.version!==pool.cached
      for(const m of pool.members){
        const e=batches.get(m)
        if(m.visible!==e.visible){e.visible=m.visible;rebuild=true}
        // A moving camera does not imply a different set of instances.
        // Detect prefix changes even if instanceCount remains the same.
        if(e.packed!==m.count||e.mv!==m.instanceMatrix.version||e.cv!==m.instanceColor.version){
          e.packed=m.count;e.mv=m.instanceMatrix.version;e.cv=m.instanceColor.version
          rebuild=true
        }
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
  // Three builds the colour list before WebGLShadowMap.render. Keep independent
  // instance buffers for the sun. Otherwise offscreen casters get shaded in both
  // passes and the street batches are rebuilt twice for every shadow refresh.
  const depthGroup=new T.Group(),muted=[]
  depthGroup.visible=false
  depthGroup.name='sun batches'
  depthGroup.matrixAutoUpdate=false
  scene.add(depthGroup)
  function depthList(e,volume){
    const {m,n,groups,bounds,matrices}=e
    if(!e.active10||!m.castShadow)return
    for(let parent=m.parent;parent;parent=parent.parent)if(!parent.visible)return
    const b=e.pool||e,capacity=e.pool?b.instances10:n
    let count=e.pool?b.used10:0,changed=false
    for(const block of groups){
      if(volume&&!volume.intersectsBox(block.box))continue
      for(let i=block.start;i<block.end;i++){
        sphere.center.fromArray(bounds,4*i);sphere.radius=bounds[4*i+3]
        if(volume&&!volume.intersectsSphere(sphere))continue
        if(!b.depth||b.ids10.length<capacity){
          discardDepth(b)
          const size=2**Math.ceil(Math.log2(capacity))
          const d=b.depth=new T.InstancedMesh(m.geometry,m.material,size)
          d.castShadow=true;d.frustumCulled=false
          d.matrixAutoUpdate=d.matrixWorldAutoUpdate=false
          d.customDepthMaterial=m.customDepthMaterial
          b.ids10=new Float64Array(size).fill(-1)
          depthGroup.add(d)
        }
        if(b.ids10[count]!==e.base10+i){
          b.ids10[count]=e.base10+i
          const target=b.depth.instanceMatrix.array
          for(let k=0;k<16;k++)target[count*16+k]=matrices[i*16+k]
          changed=true
        }
        count++
      }
    }
    if(e.pool)b.used10=count
    if(count){
      const d=b.depth
      d.count=count;d.visible=true;d.layers.mask=m.layers.mask
      d.matrixWorld.copy(m.matrixWorld)
      if(changed)d.instanceMatrix.needsUpdate=true
    }
  }
  const hooked=new WeakSet()
  let depthVolume=null
  function separate(map){
    if(typeof map.render!=='function'||map.type===T.VSMShadowMap)return false
    if(hooked.has(map))return true
    const original=map.render
    map.render=function(lights,world,view,...args){
      if(!depthVolume||world!==scene||view!==camera||!lights.length)
        return original.call(this,lights,world,view,...args)
      // An additional shadow light has a different frustum. In that case
      // provide the full caster set, leaving clipping to Three.
      const volume=lights.length===1&&lights[0]===sun?depthVolume:null
      try{
        for(const p of pools.values())p.used10=0
        for(const e of batches.values())if(e.m.castShadow){
          depthList(e,volume)
          muted.push(e.m);e.m.castShadow=false
        }
        for(const p of pools.values())if(p.mesh?.castShadow){
          muted.push(p.mesh);p.mesh.castShadow=false
        }
        depthGroup.visible=true
        return original.call(this,lights,world,view,...args)
      }finally{
        for(const m of muted)m.castShadow=true
        muted.length=0
        depthGroup.visible=false
        for(const d of depthGroup.children)d.visible=false
      }
    }
    hooked.add(map)
    return true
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
    const shadow=r.shadowMap.enabled&&(r.shadowMap.autoUpdate||r.shadowMap.needsUpdate)
    // The town has one directional shadow. Include its casters even if they
    // are behind the camera. Unrelated cameras keep the complete source set.
    let light=null
    if(c===camera&&shadow&&sun?.isDirectionalLight&&sun.castShadow&&sun.shadow?.getFrustum){
      sun.shadow.updateMatrices(sun)
      light=sun.shadow.getFrustum()
    }
    depthVolume=light&&separate(r.shadowMap)?light:null
    const all=c!==camera||(shadow&&!light)
    if(depthVolume)light=null
    if(combined||light||Math.abs((scene.fog?.far||Infinity)-lastFog)>.75){
      dirty=true;lastFog=scene.fog?.far||Infinity
    }
    combined=!!light
    if(!dirty&&all&&full)return
    if(!all){
      vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
      if(!dirty&&!full&&vp.equals(last)){stats.updated=0;submit();return}
      last.copy(vp)
      frustum.setFromProjectionMatrix(vp)
      planes(c)
    }
    stats.submitted=stats.updated=stats.skippedGroups=stats.acceptedGroups=stats.sphereTests=0
    const fogDistance=scene.fog?.far||Infinity
    const projection=c.isPerspectiveCamera&&r.domElement?.height?c.projectionMatrix.elements[5]*r.domElement.height*.5:Infinity
    for(const {m,n,bounds,sources,groups,span,matrices,colors} of batches.values()){
      const mm=m.instanceMatrix,mc=m.instanceColor
      let dst=0,first=n,end=0
      for(const group of groups){
        const state=all?1:classify(group.box)
        const caster=light&&m.castShadow&&light.intersectsBox(group.box)
        if(state===-1&&!caster){stats.skippedGroups++;continue}
        if(state===1)stats.acceptedGroups++
        for(let i=group.start;i<group.end;i++){
          let inShadow=false
          if(state!==1||caster){
            stats.sphereTests++
            sphere.center.fromArray(bounds,i*4)
            sphere.radius=bounds[i*4+3]
            inShadow=caster&&light.intersectsSphere(sphere)
            if(!inShadow&&(state===-1||!frustum.intersectsSphere(sphere)))continue
          }
          if(!all&&!inShadow){
            const a=i*4,x=bounds[a],y=bounds[a+1],z=bounds[a+2],radius=bounds[a+3]
            if(m.userData.district09&&x*vp.elements[3]+y*vp.elements[7]+z*vp.elements[11]+vp.elements[15]>fogDistance+radius)continue
            const limit=m.userData.near09
            if(limit&&(x-eye.x)**2+(z-eye.z)**2>(limit+radius)**2)continue
            if(candidates.length&&blocked(x,y,z,radius))continue
            if(span[i]&&Number.isFinite(projection)){
              const clipW=x*vp.elements[3]+y*vp.elements[7]+z*vp.elements[11]+vp.elements[15]
              if(clipW>85&&span[i]*projection<.43*(clipW-radius))continue
            }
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
    if(!all)submit()
    full=all;dirty=false
  }
  return stats
}
