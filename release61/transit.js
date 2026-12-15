// Runtime assets are merged by surface. There is no network request when a service arrives.
function transitFactory(T,mergeGeometries,actor,scene,tex,g,toast,save,traffic){
  const grid=__aysuGrid61,night=0x1e3442,steel=0x899398,cream=0xeae3d7,red=0xae4235
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.14})
  function batch(){
    const parts=[],root=new T.Group()
    function put(shape,x,y,z,w,h,d,c,finish,ry=0){
      const geometry=(shape==='ball'?new T.SphereGeometry(1,16,10):new T.BoxGeometry()).toNonIndexed()
      geometry.scale(w,h,d);geometry.rotateY(ry);geometry.translate(x,y,z)
      const color=new T.Color(c),buffer=new Float32Array(geometry.attributes.position.count*3)
      for(let i=0;i<buffer.length;i+=3)color.toArray(buffer,i)
      geometry.setAttribute('color',new T.BufferAttribute(buffer,3))
      parts.push(geometry)
      return geometry
    }
    function sign(text,x,y,z,w,h,background,ink,angle){
      const cv=document.createElement('canvas')
      cv.width=512;cv.height=112
      const ctx=cv.getContext('2d')
      ctx.fillStyle=background;ctx.fillRect(0,0,512,112)
      ctx.fillStyle=ink;ctx.font='bold 66px Arial';ctx.textAlign='center'
      ctx.fillText(text,256,80,480)
      const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
      const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
      panel.position.set(x,y,z);panel.rotation.y=angle;root.add(panel)
    }
    function beam([a,b],[x,y],d,c){
      put('box',0,0,0,Math.hypot(y-b,x-a),d,d,c).rotateZ(Math.atan2(y-b,x-a)).translate((a+x)/2,(b+y)/2,0)
    }
    function finish(){
      const m=new T.Mesh(mergeGeometries(parts),paint)
      for(const p of parts)p.dispose()
      m.castShadow=m.receiveShadow=true
      root.add(m)
      return {group:root}
    }
    return {put,box:(...args)=>put('box',...args),beam,sign,finish}
  }
  function movable(b) {
    let obj = b.finish().group
    obj.traverse((o) => {
      o.matrixAutoUpdate = o.matrixWorldAutoUpdate = true
    })
    return obj
  }
  const honey = 0xf9c456
  function coach(isTram) {
    const b = batch(),
      w = isTram ? 12.5 : 9.4,
      c = isTram ? 0xac432d : 0x166964
    const end = w / 2,
      entry = -2.15
    b.box(0, 0.59, 0, w, 0.3, 2.32, steel)
    b.box(0, 2.98, 0, w, 0.38, 2.37, cream)
    const doors = batch(),
      parts = []
    for (const s of [-1, 1]) {
      for (const [a, z] of [
        [-end, entry - 0.58],
        [entry + 0.58, end],
      ]) {
        b.box((a + z) / 2, 1.11, s * 1.12, z - a, 0.78, 0.13, c)
        b.box((a + z) / 2, 1.54, s * 1.12, z - a, 0.11, 0.14, cream)
      }
      b.box(s * (end - 0.07), 1.07, 0, 0.14, 1.03, 2.33, c)
      b.box(s * (end - 0.06), 2.2, 1.08, 0.14, 1.32, 0.14, night)
      b.box(s * (end - 0.06), 2.2, -1.08, 0.14, 1.32, 0.14, night)
      doors.box(entry, 1.12, s * 1.21, 1.16, 0.98, 0.117, c)
      for (const a of [-0.54, 0.54])
        doors.box(entry + a, 2.14, s * 1.21, 0.075, 1.42, 0.1, night)
      doors.box(entry, 2.07, s * 1.206, 0.066, 1.26, 0.14, honey)
      for (
        let i = -Math.floor(end / 1.23);
        i <= Math.floor((end - 0.7) / 1.23);
        i++
      ) {
        let x = i * 1.23
        if (Math.abs(x - entry) < 0.85 || Math.abs(x) > end - 0.53) continue
        b.box(x, 1.125, s * 0.72, 0.66, 0.15, 0.64, 0x384c63)
        b.box(x - 0.32, 1.48, s * 0.72, 0.14, 0.79, 0.64, 0x384c63)
        b.box(x - 0.32, 1.88, s * 0.72, 0.14, 0.095, 0.64, 0xe6ac49)
        const driver=x>end-1.8&&s===-1
        if(!driver && (i===0||Math.abs(i)>2||i%2===0&&s===-1))continue
        const a = actor(tex.neighbors, 1 + (Math.abs(i + 2 * s) % 3))
        a.animate(0,0,0,false,driver?'driver':'sit')
        a.root.position.set(driver?end-1.14:x,driver?.41:.54,s*.72)
        a.root.rotation.y = Math.PI / 2
        a.root.updateMatrixWorld(true)
        a.root.traverse((o) => {
          if (!o.isMesh || !o.material.map) return
          const mesh = o.geometry.index
            ? o.geometry.toNonIndexed()
            : o.geometry.clone()
          parts.push(mesh.applyMatrix4(o.matrixWorld))
        })
      }
      b.box(0, 2.66, s * 0.41, w - 0.4, 0.044, 0.044, 0xe8af39)
    }
    b.box(w * 0.5 - 0.37, 1.44, 0, 0.48, 0.36, 2.1, night)
    b.box(end - 0.08, 2.51, 0, 0.21, 0.34, 1.53, night)
    b.sign(
      isTram ? '2   РАТУША' : '7   ВИТРИНЫ',
      end + 0.04,
      2.52,
      0,
      1.46,
      0.29,
      '#1c2d2e',
      '#ffd652',
      Math.PI / 2,
    )
    b.box(0, 3.2, 0, w * 0.72, 0.29, 1.87, steel)
    for (let i = -w / 2 + 0.16; i < w / 2; i += 1.26)
      if (Math.abs(i - entry) > 0.56)
        for (let s of [-1, 1])
          b.box(i, 2.06, s * 1.135, 0.09, 1.52, 0.12, night)
    for (let s of [-1, 1]) {
      for (let x of [-w * 0.33, w * 0.33]) {
        b.put('ball', x, 0.44, s * 1.04, 0.48, 0.48, 0.211, night)
        b.put('ball', x, 0.44, s * 1.21, 0.255, 0.255, 0.054, steel)
      }
      b.box(0, 2.93, s * 1.176, w - 0.04, 0.17, 0.04, c)
      b.box(w / 2 + 0.05, 1.01, s * 0.86, 0.064, 0.228, 0.38, 0xffecb7, 'glow')
    }
    if (isTram)
      for (let s of [-1, 1]) {
        b.beam([0, 3.21, 0], [s * 1.28, 4.16, 0], 0.067, night)
        b.beam([s * 1.28, 4.16, 0], [0, 5.08, 0], 0.062, night)
      }
    const coach = movable(b)
    const people = new T.Mesh(
      mergeGeometries(parts),
      new T.MeshLambertMaterial({ map: tex.neighbors, side: T.DoubleSide }),
    )
    for (const geo of parts) geo.dispose()
    const windows = new T.Mesh(
      new T.BoxGeometry(w + 0.025, 1.22, 2.34),
      new T.MeshStandardMaterial({
        color: 0x5a838a,
        metalness: 0.4,
        roughness: 0.16,
        transparent: true,
        depthWrite: false,
        opacity: 0.21,
        envMap: tex.env,
      }),
    )
    windows.position.y = 2.18
    const door = movable(doors)
    coach.add(door, people, windows)
    coach.userData = { door, people }
    return coach
  }
  const tram = coach(true),
    bus = coach(false)
  function aircraft(heli) {
    const b = batch()
    b.put('ball', 0, 0, 0, heli ? 2.38 : 9.8, heli ? 1.13 : 1.21, 1.14, cream)
    b.put(
      'ball',
      heli ? 1.24 : 7.51,
      0.22,
      0,
      heli ? 1.35 : 1.73,
      0.834,
      1.109,
      night,
      'metal',
    )
    b.box(-5, 0.21, 0, heli ? 7 : 6, 0.47, 0.54, red)
    b.box(-8, 1.13, 0, 1.05, 2.77, 0.21, red)
    b.box(-7.19, 0.66, 0, 1.31, 0.17, heli ? 1.78 : 6.7, cream)
    for (let s of [-1, 1])
      if (!heli) {
        b.box(-0.38, 0, s * 4.34, 2.63, 0.27, 9, cream, 'solids', s * -0.27)
        b.put('ball', 1, -0.72, s * 3.76, 1.47, 0.71, 0.68, night)
        for (let j = -6; j <= 6; j++)
          b.box(j, 0.26, s * 1.1, 0.31, 0.29, 0.09, night)
      } else b.box(0, -1.15, s * 0.91, 4, 0.09, 0.12, night)
    return movable(b)
  }
  const aircraft1 = aircraft(false),
    heli = aircraft(true)
  const rotors = new T.Mesh(
    new T.BoxGeometry(10, 0.07, 0.24),
    new T.MeshStandardMaterial({ color: night }),
  )
  rotors.position.y = 1.55
  heli.add(rotors)
  const models=[bus,tram]
  const label=document.createElement('button')
  label.style.cssText='position:absolute;left:50%;bottom:7%;z-index:10;transform:translateX(-50%);border-radius:16px;padding:10px 16px;background:#102321ed;color:#ffe1a0;border:1px solid #ffe2a560;max-width:74%;pointer-events:auto;font:600 14px system-ui'
  label.hidden=true;document.querySelector('#hud').append(label)
  const air=[aircraft1,heli],audio=[]
  for(const o of [...models,...air]){scene.add(o);o.visible=false}
  const state=i=>(g.services61??=[])[i]??=grid.serviceState(grid.transitLines[i])
  const riding=()=>Number.isInteger(g.passenger61)&&g.passenger61>=0&&g.passenger61<2
  function findStop(){
    if(g.drive||g.cruise)return
    for(const [i,l] of grid.transitLines.entries()){
      if(Math.abs(Math.abs(g.z-l.z)-12.7)>3)continue
      const index=l.stops.findIndex(p=>Math.abs(p[0]-g.x)<6)
      if(index!==-1){
        const v=state(i)
        return {i,l,v,index,ready:v.index===index&&v.door>.7&&(v.z-l.z)*(g.z-l.z)>0}
      }
    }
  }
  function alight(v,line){
    g.x=line.stops[v.index][0]-2.15*v.dir;g.z=line.z+v.dir*12.7
    delete g.passenger61;delete g.stopRequest61
    toast('Остановка «'+line.stops[v.index][1]+'»')
    save()
  }
  function interact(){
    if(riding()){
      const i=g.passenger61,v=state(i)
      if(v.door>.7)alight(v,grid.transitLines[i])
      else {g.stopRequest61=v.arrivals+1;toast('Выйти на следующей остановке')}
      return true
    }
    const stop=findStop()
    if(!stop)return false
    const {i,v,l,ready}=stop
    if(!ready)toast('Дождись открытых дверей на этой стороне')
    else if(g.money<l.price)toast('Не хватает денег на билет')
    else {
      g.money-=l.price;g.passenger61=i;g.x=v.x;g.z=v.z+.72*v.dir
      toast(l.name+' · билет '+l.price+' ₽');save()
    }
    return true
  }
  label.onclick=interact
  function advance(dt){
    for(const [i,l] of grid.transitLines.entries()){
      const v=state(i)
      let gap=Infinity
      function yieldTo(x,z,r){
        if(Math.abs(z-v.z)>1.35+r)return
        const d=(x-v.x)*v.dir
        if(d>0)gap=Math.min(gap,d-(i?6.25:4.7)-r-.5)
      }
      if(!riding())yieldTo(g.x,g.z,g.drive?2.4:.38)
      for(const c of traffic)if(c.id)yieldTo(c.a.position.x,c.a.position.z,2.25)
      grid.serviceStep(v,l,dt,gap)
      if(g.passenger61===i){
        if(g.stopRequest61<=v.arrivals&&v.door>.7)alight(v,l)
        else {g.x=v.x+Math.sin(v.angle)*.72;g.z=v.z+Math.cos(v.angle)*.72;g.angle=Math.PI/2-v.angle}
      }
    }
  }
  function blocked(x,z,r){
    if(riding())return false
    for(let i=0;i<2;i++){
      const v=state(i),dx=x-v.x,dz=z-v.z
      if(Math.abs(dx)>8+r||Math.abs(dz)>8+r)continue
      const c=Math.cos(v.angle),s=Math.sin(v.angle)
      if(Math.abs(c*dx-s*dz)<(i?6.25:4.7)+r&&Math.abs(s*dx+c*dz)<1.2+r)return true
    }
    return false
  }
  function render(t){
    for(let i=0;i<2;i++){
      const m=models[i],v=state(i)
      m.visible=Math.hypot(g.x-v.x,g.z-v.z)<400
      m.position.set(v.x,.025,v.z);m.rotation.y=v.angle
      m.userData.door.position.x=-v.door*1.12
    }
    let text=''
    if(riding()){
      const v=state(g.passenger61),l=grid.transitLines[g.passenger61]
      const next=l.stops[v.index+v.dir]||l.stops[v.index]
      text=l.name+' · '+(v.door>.7?'E · выйти у «'+l.stops[v.index][1]+'»':(g.stopRequest61?'Выход заказан':'E · выйти')+' — '+next[1])
    }else{
      const stop=findStop()
      if(stop){
        const {l,v,index,ready}=stop
        text=l.name+' · '+l.stops[index][1]+' · '+(ready?'E · сесть за '+l.price+' ₽':Math.round(Math.hypot(g.x-v.x,g.z-v.z))+' м до транспорта')
      }
    }
    if(label.textContent!==text)label.textContent=text
    label.hidden=!text
    const time=(g.day-1)*1440+g.time
    air.forEach((o,i)=>{
      const q=(time/.68+(i?76:48))%(i?152:212)
      if(q<1||!o.userData.flight){
        const z=Math.round(g.z/320)*320-110
        o.userData.flight={x:Math.round(g.x/400)*400,z}
      }
      const a=o.userData.flight
      o.position.set(a.x+(q-(i?73:54))*(i?17:68),i?79+7*Math.sin(q*.14):135,a.z+(i?50*Math.cos(q*.16):0))
      const dx=o.position.x-g.x,dz=o.position.z-g.z,d=Math.hypot(dx,dz)
      o.visible=d<690
      const vol=Math.max(0,1-d/420)
      audio[i]={volume:vol*vol,pan:Math.max(-1,Math.min(1,(dx*Math.cos(g.yaw)+dz*Math.sin(g.yaw))/Math.max(100,d))),frequency:(i?55:82)-dx/Math.max(130,d)*(i?3:11)}
    })
    rotors.rotation.y=t*34
  }
  return {advance,render,riding,blocked,interact,audio,models}
}
