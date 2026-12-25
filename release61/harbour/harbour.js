// Local, revision-pinned assets. The existing city and coach supply the offline fallback.
globalThis.Harbour61 = (() => {
  const library = new Map()
  const placed = Object.create(null)
  let T
  function decodeGeometry(buffer, start, part) {
    const [offset, bytes] = part.vertices, count = bytes / 24
    const data = new DataView(buffer, start + offset, bytes)
    const positions = new Float32Array(count * 3), normals = new Int16Array(count * 3)
    const uv = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      const at = i * 24
      for (let j = 0; j < 3; j++) {
        positions[i*3+j] = data.getFloat32(at+4*j,true)
        normals[i*3+j] = data.getInt16(at+12+2*j,true)
      }
      for (let j = 0; j < 2; j++)
        uv[i*2+j] = T.DataUtils.fromHalfFloat(data.getUint16(at+20+2*j,true))
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(positions,3))
    geo.setAttribute('normal', new T.BufferAttribute(normals,3,true))
    geo.setAttribute('uv',new T.BufferAttribute(uv,2))
    const [index,n] = part.index
    geo.setIndex(new T.BufferAttribute(new Uint16Array(buffer,start+index,n/2).slice(),1))
    geo.computeBoundingSphere()
    return geo
  }
  async function loadPack(file, env, compact) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(),30000)
    try {
      const response = await fetch('assets/'+file+'.bin?v='+window.__aysuRevision,{signal:controller.signal})
      if (!response.ok) throw Error('HTTP '+response.status)
      const buffer = await response.arrayBuffer()
      const header = new DataView(buffer).getUint32(0,true), start = header+4
      const {models,maps} = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,header)))
      const textures = new Map(), pending = new Map()
      for (const model of Object.values(models)) for (const part of model.parts)
        part.maps.slice(0,compact?1:3).forEach((name,i) => pending.set(name,i===0))
      const queue = [...pending]
      async function decodeImages() {
        while (queue.length) {
          const [name,srgb] = queue.pop(), [offset,size] = maps[name]
          const url = URL.createObjectURL(new Blob([new Uint8Array(buffer,start+offset,size)],{type:'image/webp'}))
          try {
            const texture = await new T.TextureLoader().loadAsync(url)
            texture.flipY = false
            if (srgb) texture.colorSpace = T.SRGBColorSpace
            texture.wrapS = texture.wrapT = T.RepeatWrapping
            texture.anisotropy = compact?2:4
            textures.set(name,texture)
          } finally { URL.revokeObjectURL(url) }
        }
      }
      await Promise.all(Array.from({length:4}, decodeImages))
      const prepared = []
      for (const [name,model] of Object.entries(models)) {
        for (const part of model.parts) {
          part.geo = decodeGeometry(buffer,start,part)
          if (name==='gt') continue
          const [color,normal,orm] = part.maps.map(k=>textures.get(k))
          part.mat = new T.MeshStandardMaterial({
            map:color||null, normalMap:normal||null,
            normalScale:new T.Vector2(.78,.78),roughnessMap:orm||null,metalnessMap:orm||null,
            roughness:orm?1:.69,metalness:orm?1:.06, envMap:env,envMapIntensity:.57,
            side:name==='flower_gazania'?T.DoubleSide:T.FrontSide
          })
          if (part.material.endsWith('_glass')) Object.assign(part.mat,{transparent:true,depthWrite:false,opacity:.29})
          if (part.material.endsWith('_bulb')) part.mat.emissive.set(0xffdd98)
          if (name==='flower_gazania') part.mat.alphaTest=.38
          if(file==='craft'){
            const m=part.mat
            if(part.color)m.color.fromArray(part.color)
            if(orm){m.aoMap=orm;m.aoMapIntensity=.64}
            if(part.alpha==='MASK'||part.material.includes('leaves')){
              m.side=T.DoubleSide;m.alphaTest=.38
            }
            if(part.alpha==='BLEND'){
              m.transparent=true;m.opacity=Math.min(.58,part.color?.[3]??.36)
              m.depthWrite=false
            }
            if(part.material.endsWith('_glass_orange')){
              m.color.setHex(0x526a35);m.roughness=.19;m.envMapIntensity=.83
            }
            if(part.material.endsWith('_screen')){
              m.color.setHex(0x112533);m.emissive.setHex(0x173240)
            }
          }
          part.mat.name='harbour/'+part.material
          part.geo.name=name
        }
        model.craft=file==='craft'
        prepared.push([name,model])
      }
      for (const [key,value] of prepared) library.set(key,value)
    } catch (error) {
      console.warn('Harbour fallback',file,error)
    } finally { clearTimeout(timer) }
  }
  async function load(three,tex,opt) {
    T=three
    const compact = navigator.deviceMemory <= 2 || opt.res < 65
    await Promise.all(['harbour','craft'].map(k=>loadPack(k,tex.env,compact)))
  }
  function place(put,name,x,y,z,w,h,d,yaw=0,parent) {
    const model = library.get(name)
    if (!model) return false
    const [sx,sy,sz]=model.size
    for (const {geo,mat} of model.parts)
      put(geo,mat,x,y,z,w/sx,h/sy,d/sz,0xffffff,yaw,0,!mat.transparent,parent)
    const counts=model.craft?inventory:placed
    counts[name]=(counts[name]||0)+1
    return true
  }
  // ROOM_BATCHES_06
  return {load,place,placed,furnishings,inventory,has:key=>library.has(key)}
})()
