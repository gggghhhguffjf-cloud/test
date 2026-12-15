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
