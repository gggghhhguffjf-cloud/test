function batchPerson(a,T,mergeGeometries) {
  const root = a.root
  root.updateMatrixWorld(true)
  const sets = new Map(),
    joints = [],
    obsolete = []
  root.traverse((o) => {
    if (
      !o.isMesh ||
      o.isSkinnedMesh ||
      !o.material.map ||
      o.material.transparent
    )
      return
    const parts = sets.get(o.material) || []
    sets.set(o.material, parts)
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld)
    let index = joints.indexOf(o.parent)
    if (index === -1) index = joints.push(o.parent) - 1
    const attributes = geo.attributes.position.count * 4
    const ids = new Uint16Array(attributes),
      weights = new Float32Array(attributes)
    for (let j = 0; j < attributes; j += 4) {
      ids[j] = index
      weights[j] = 1
    }
    geo.setAttribute('skinIndex', new T.BufferAttribute(ids, 4))
    geo.setAttribute('skinWeight', new T.BufferAttribute(weights, 4))
    parts.push(geo)
    obsolete.push(o)
  })
  if (!joints.length) return a
  const skeleton = new T.Skeleton(joints)
  for (const [material, parts] of sets) {
    const m = new T.SkinnedMesh(mergeGeometries(parts), material)
    // Keep every joint, material and original vertex. At a distance the
    // narrow rings of the forearm can be less than one screen pixel apart.
    if(typeof lattice08==='function'&&parts.every(g=>g.index)){
      const reduced=[]
      let offset=0
      for(const g of parts){
        const r=g.userData.grid08
        const ids=r?lattice08(...r,r[0]%3===0?3:2,1):g.index.array
        for(const i of ids)reduced.push(offset+i)
        offset+=g.attributes.position.count
      }
      const g=m.geometry,full=g.index.count
      const both=new g.index.array.constructor(full+reduced.length)
      both.set(g.index.array);both.set(reduced,full)
      g.setIndex(new T.BufferAttribute(both,1));g.setDrawRange(0,full)
      const pos=new T.Vector3()
      let distant=false
      m.onBeforeRender=(renderer,scene,camera)=>{
        if(!camera.isPerspectiveCamera)return
        pos.setFromMatrixPosition(m.matrixWorld)
        const distance=Math.max(5.8,.5*renderer.domElement.height*camera.projectionMatrix.elements[5]/(distant?65:57))
        distant=pos.distanceToSquared(camera.position)>distance*distance
        if(distant)g.setDrawRange(full,reduced.length)
      }
      m.onAfterRender=()=>g.setDrawRange(0,full)
      // At 1024 px over 60 metres a whole pedestrian is ~30 shadow texels.
      // Use the existing joint-preserving LOD only for those depth passes.
      m.onBeforeShadow=(renderer,object,cam,depthCam,geometry)=>{
        if(!depthCam.isOrthographicCamera)return
        const map=renderer.getRenderTarget?.()
        if(map?.height && .5*map.height*depthCam.projectionMatrix.elements[5]<48)
          geometry.setDrawRange(full,reduced.length)
      }
      m.onAfterShadow=()=>g.setDrawRange(0,full)
    }
    m.bind(skeleton, root.matrixWorld)
    m.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.76)
    m.castShadow = m.receiveShadow = true
    root.add(m)
    for (const geo of parts) geo.dispose()
  }
  for (const m of obsolete) {
    m.removeFromParent()
    m.geometry.dispose()
  }
  return a
}
