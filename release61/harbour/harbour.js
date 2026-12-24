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
    await Promise.all(['harbour','concept','craft'].map(k=>loadPack(k,tex.env,compact)))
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
  // The original three-seat design has its driving position on the centre line.
  function sport(color,env,live) {
    const model=library.get('gt')
    const car=new T.Group(), axles=new Map()
    car.name='Buran GT'
    const finish=(color,roughness,metalness,extra={})=>new T.MeshStandardMaterial({
      color,roughness,metalness,envMap:env,envMapIntensity:.87,...extra
    })
    const lamp = color => new T.MeshBasicMaterial({color})
    const palette={
      body:live ? new T.MeshPhysicalMaterial({color,roughness:.208,metalness:.49,clearcoat:.87,
        clearcoatRoughness:.127,envMap:env,envMapIntensity:.93}) : finish(color,.22,.47),
      carbon:finish(0x242a32,.23,.57), trim:finish(0x282627,.67,.12),
      leather:finish(0x985338,.61,.025), rubber:finish(0x202123,.84,.04),
      alloy:finish(0xd1d4d9,.2,.79), graphite:finish(0x505964,.32,.67),
      brake:finish(0xc22917,.37,.32),mirror:finish(0xdbe8fa,.06,.93),
      glass:finish(0x759bb1,.11,.18,{transparent:true,depthWrite:false,opacity:.22,
        side:T.DoubleSide,forceSinglePass:true}),
      beam:lamp(0xf7fcff),stop:lamp(0xc91308),indicatorL:lamp(0x7c321a),indicatorR:lamp(0x7c321a)
    }
    for (const part of model.parts) {
      const [first,second] = part.material.split(':')
      const key=second||first
      let group=car
      if (second) {
        if (!axles.has(first)) {
          const wheel=new T.Group(), front=first[0]==='F'
          wheel.name='wheel'
          wheel.position.set((first[1]==='L'?1:-1)*(front?.846:.851),.394,front?1.276:-1.593)
          wheel.userData={restY:.394,radius:.394,front,importedWheel:true}
          wheel.add(new T.Group())
          car.add(wheel)
          axles.set(first,wheel)
        }
        const hub=axles.get(first)
        group=key==='brake'?hub:hub.children[0]
        if (!part.centered) {
          part.geo.translate(-hub.position.x,-hub.position.y,-hub.position.z)
          part.centered=true
        }
      }
      const mesh=new T.Mesh(part.geo,palette[key])
      mesh.name=key==='glass'?'glazing':part.material
      mesh.castShadow=mesh.receiveShadow=key!=='glass'&&!mesh.material.isMeshBasicMaterial
      if (key==='body') mesh.userData.damageable=true
      if (['carbon','trim','mirror','beam','stop','indicatorL','indicatorR'].includes(key)) mesh.userData.trim61=true
      if (['beam','stop'].includes(key)) mesh.userData.light61=true
      group.add(mesh)
    }
    if (live) {
      const plate=document.createElement('canvas')
      plate.width=448;plate.height=100
      const ctx=plate.getContext('2d')
      ctx.fillStyle='#edece6'
      ctx.fillRect(0,0,448,100)
      ctx.strokeStyle=ctx.fillStyle='#1f2426'
      ctx.lineWidth=8;ctx.strokeRect(5,5,438,90)
      ctx.font='bold 71px Arial';ctx.fillText('В 612 АТ',18,75,302)
      ctx.fillRect(323,5,5,90)
      ctx.font='bold 48px Arial';ctx.fillText('08',352,58)
      ctx.font='bold 21px Arial';ctx.fillText('АЙСУ',351,83)
      const map=new T.CanvasTexture(plate)
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
      const plateMat=new T.MeshStandardMaterial({map,roughness:.42,emissiveMap:map,emissive:0x565550})
      for (const sign of [-1,1]) {
        const geometry=new T.PlaneGeometry(.557,.128)
        if (sign<0) geometry.rotateY(Math.PI)
        geometry.translate(0,.498,2.237*sign)
        const mesh=new T.Mesh(geometry,plateMat)
        mesh.userData.plate61=mesh.userData.trim61=true
        car.add(mesh)
      }
    }
    car.userData.paint=palette.body
    car.userData.cabin61={kind:'gt',seats:3,centre:true}
    car.userData.lights=(brake,dir,t,day)=>{
      palette.beam.color.setScalar(1.45-.77*day)
      palette.stop.color.set(brake?0xff1e09:0xbb1009).multiplyScalar(brake?2.8:1+.75*(1-day))
      palette.indicatorL.color.set(dir===-1 && t%.81<.42 ? 0xffaa08:0x7c321a)
      palette.indicatorR.color.set(dir===1 && t%.81<.42 ? 0xffaa08:0x7c321a)
    }
    return car
  }
  // ROOM_BATCHES_06
  return {load,place,placed,sport,furnishings,inventory,has:key=>library.has(key)}
})()
