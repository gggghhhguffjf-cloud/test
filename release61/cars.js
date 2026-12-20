function coach61(color, env, kind = 'sedan', live = false) {
  if (kind==='gt' && globalThis.Harbour61?.has('gt')) return Harbour61.sport(color,env,live)
  const root = new T.Group(),
    Coat = live && (T.MeshPhysicalMaterial || globalThis.Avenue61?.coat) || T.MeshStandardMaterial,
    body = new Coat({
      ...(Coat !== T.MeshStandardMaterial ? { clearcoat: .79, clearcoatRoughness: .18 } : {}),
      color,
      roughness: 0.19,
      metalness: 0.48,
      envMap: env,
      envMapIntensity: 0.94,
    })
  const glass = new T.MeshStandardMaterial({
    color: 0x789cb3,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    roughness: 0.11,
    metalness: 0.51,
    envMap: env,
    envMapIntensity: 0.48,
  })
  const black = new T.MeshLambertMaterial({ color: 0x18191c }),
    metal = new T.MeshStandardMaterial({
      color: 0xa4a9ad,
      metalness: 0.52,
      roughness: 0.32,
      envMap: env,
    }),
    red = new T.MeshBasicMaterial({ color: 0xf03522 }),
    white = new T.MeshBasicMaterial({ color: 0xfff3d5 })
  function mesh(geo, mat, x = 0, y = 0, z = 0, parent = root) {
    let m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    parent.add(m)
    m.castShadow = parent === root
    m.receiveShadow = true
    return m
  }
  if (live && env?.polish) {
    env.polish(glass, 0.91)
    env.polish(body, 0.55)
    env.polish(metal, 0.51)
  }
  const rear = new T.MeshStandardMaterial({
    color: 0x4f0504,
    metalness: 0.32,
    roughness: 0.22,
    envMap: env,
  })
  const indicator = [-1, 1].map(
    () => new T.MeshBasicMaterial({ color: 0x813410 }),
  )
  const cub = new T.BoxGeometry()
  function box(m, x, y, z, w, h, d, p = root) {
    let o = mesh(cub, m, x, y, z, p)
    o.scale.set(w, h, d)
    return o
  }
  if (kind === 'ion') {
    const pod = (m, y, z, w, h, d) => {
      let o = mesh(new T.SphereGeometry(1, 20, 14), m, 0, y, z)
      o.scale.set(w, h, d)
      return o
    }
    for (let s of [-1, 1]) {
      let wheel = new T.Group()
      root.add(wheel)
      wheel.name = 'wheel'
      wheel.userData.restY = r
      wheel.position.set(0, 0.36, s * 0.87)
      mesh(
        new T.TorusGeometry(0.268, 0.092, 10, 40),
        black,
        0,
        0,
        0,
        wheel,
      ).rotation.y = Math.PI / 2
      mesh(
        new T.CylinderGeometry(0.205, 0.205, 0.12, 24),
        metal,
        0,
        0,
        0,
        wheel,
      ).rotation.z = Math.PI / 2
      for (let a of [-1, 1])
        mesh(
          new T.TorusGeometry(0.197, 0.013, 8, 32),
          white,
          0.066 * a,
          0,
          0,
          wheel,
        ).rotation.y = Math.PI / 2
      box(metal, s * 0.14, 0.728, 0.69, 0.053, 0.95, 0.07).rotation.x = -0.4
      box(black, s * 0.14, 0.43, -0.58, 0.074, 0.12, 0.74).rotation.x = 0.24
      box(body, s * 0.184, 0.626, 0.1, 0.12, 0.48, 0.81).rotation.x = -0.32
      box(white, s * 0.247, 0.63, 0.14, 0.023, 0.027, 0.65).rotation.x = -0.32
    }
    pod(body, 0.78, 0.23, 0.292, 0.32, 0.58)
    pod(black, 0.78, -0.233, 0.24, 0.134, 0.593)
    pod(body, 0.744, -0.73, 0.19, 0.136, 0.39)
    pod(red, 0.789, -1.05, 0.18, 0.047, 0.04)
    pod(white, 0.956, 0.79, 0.165, 0.09, 0.083)
    pod(glass, 1.09, 0.67, 0.245, 0.31, 0.046).rotation.x = -0.44
    box(black, 0, 1.1, 0.46, 0.89, 0.062, 0.076)
    box(black, 0, 0.39, 0, 0.38, 0.4, 0.69)
    root.userData.paint = body
    root.userData.lights = (brake) => red.color.set(brake ? 0xffad92 : 0xc13b39)
    return root
  }
  const kit = coachwork[kind],
    tracker = kind === 'tracker',
    sport = ['gt', 'coupe', 'roadster', 'rally'].includes(kind)
  const luxury = ['touring', 'luxe'].includes(kind)
  const stretch = {
    hatch: 0.84,
    rally: 0.86,
    tracker: 0.935,
    van: 1.05,
    pickup: 1.06,
    luxe: 1.055,
    coupe: 0.97,
    touring: 1.04,
    wagon: 1.036,
  }
  root.scale.z = stretch[kind] || 1
  const wheelbase = 1.445
  const chrome = new T.MeshStandardMaterial({
    color: 0x383c44,
    roughness: 0.25,
    metalness: 0.6,
    envMap: env,
  })
  const gold = new T.MeshStandardMaterial({
    color: 0xd3a044,
    roughness: 0.24,
    metalness: 0.6,
    envMap: env,
  })
  const cabin = new T.MeshLambertMaterial({
    color: luxury ? 0x815b45 : 0x292930,
  })
  glass.opacity = live?.192:.23
  glass.side = T.DoubleSide
  glass.forceSinglePass = true
  glass.color.set(0x7899a8)
  glass.metalness=.08;glass.roughness=.079;glass.envMapIntensity=.45
  const trim = (m, p, q, w, h) => {
    const a = new T.Vector3(...p),
      b = new T.Vector3(...q)
    const o = box(
      m,
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      (a.z + b.z) / 2,
      w,
      h,
      a.distanceTo(b),
    )
    o.quaternion.setFromUnitVectors(
      new T.Vector3(0, 0, 1),
      b.sub(a).normalize(),
    )
    return o
  }
  // Rounded section through each shoulder. Common longitudinal datum keeps the
  // place of the driver, contact patch and collision hull independent of wheel style.
  function skin(m, rows, closed = true) {
    const geom = new T.BufferGeometry(),
      pos = [],
      indices = []
    // Sample the straight sections as well as the bends. This keeps the
    // central door and bonnet vertices available for local impacts.
    const steps = live ? 9 : 5, lateral=live?16:6, longitudinal=live?34:12
    const n=4*steps+2*(lateral+longitudinal)
    for (const [y, w, f, b, r] of rows) {
      const start = pos.length / 3
      function point(x,z,yy=y) {
        const side=Math.min(1,Math.pow(Math.abs(x)/w,5))
        const wheel=Math.exp(-((Math.abs(z)-wheelbase)**2)/.117)
        const waist=Math.exp(-((y-.61)**2)/.022)
        if(m===body&&y<1.04){
          x+=Math.sign(x)*side*(wheel*.058-.021*waist+.01*Math.sin(2*z+1))
          yy+=side*wheel*.037*Math.min(1,y/.55)
          if(z>1&&y>.735)yy+=.052*(1-side)*Math.min(1,(y-.735)*6)*Math.sin((z-1)*2.53)
        }
        pos.push(x,yy,z)
      }
      for (let j=0;j<4;j++){
        for(let i=0;i<steps;i++){
          const a=(j+i/steps)*Math.PI*.5
          point((j===0||j===3?w-r:r-w)+r*Math.cos(a),(j<2?f-r:b+r)+r*Math.sin(a))
        }
        const N=j%2?longitudinal:lateral
        for(let k=0;k<N;k++){
          const u=k/N,v=4*u*(1-u),arc=m===glass?.037:m===body?.014:.004
          if(j%2)point((j===1?-1:1)*(w+arc*v),j===1?f-r-(f-b-2*r)*u:b+r+(f-b-2*r)*u)
          else point((j===0?1:-1)*(w-r)*(1-2*u),j===0?f+v*arc:b-v*arc)
        }
      }
      if (start)
        for (let i = 0; i < n; i++) {
          const a = start + i,
            b = start + ((i + 1) % n)
          indices.push(a - n, a, b, b, b - n, a - n)
        }
    }
    const end = pos.length / 3 - n
    if (closed){
      const [height,width,front,rear]=rows.at(-1),centre=pos.length/3
      pos.push(0,height+(height>1.17?.048:.009),(front+rear)*.5)
      for(let j=0;j<n;j++)indices.push(centre,end+(j+1)%n,end+j)
    }
    geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geom.setIndex(indices)
    geom.computeVertexNormals()
    mesh(geom, m)
  }
  if (kit) {
    // Imported chassis have indexed hard edges. Keep the paint as the first
    // deformable section. Each instance gets private buffers for collision damage.
    const [v, batches] = kit,
      attrs = new T.Float32BufferAttribute(v, 3)
    for (let j = 0; j < attrs.array.length; j++) attrs.array[j] *= 0.001
    const palette = {
      paint: body,
      trim: black,
      window: glass,
      grille: chrome,
      metal,
      lamp: white,
    }
    for (const [key, ix] of Object.entries(batches)) {
      const geo = new T.BufferGeometry().setAttribute('position', attrs)
      geo.setIndex(ix)
      geo.computeVertexNormals()
      mesh(geo, palette[key])
    }
    // Integrate the custom lamps with the imported nose and rear panels.
    skin(body, [
      [0.278, 0.861, 2.216, -2.242, 0.182],
      [0.438, 0.892, 2.257, -2.263, 0.24],
      [0.7, 0.884, 2.223, -2.231, 0.275],
      [0.775, 0.784, 2.041, -2.045, 0.224],
    ])
    for (const s of [-1, 1]) {
      trim(
        chrome,
        [0.807 * s, 0.945, 1.004],
        [0.807 * s, 0.945, kind === 'pickup' ? -0.27 : -1.07],
        0.034,
        0.032,
      )
      if (kind !== 'pickup' && kind !== 'van')
        trim(
          chrome,
          [0.797 * s, 0.954, -0.116],
          [0.691 * s, kind === 'suv' ? 1.747 : 1.383, -0.21],
          0.049,
          0.079,
        )
    }
    if (kind === 'pickup') {
      box(black, 0, 0.75, -1.19, 1.48, 0.12, 1.56)
      for (let i = -6; i <= 6; i++)
        box(chrome, i * 0.11, 0.817, -1.2, 0.024, 0.017, 1.56)
      for (const s of [-1, 1])
        trim(
          metal,
          [0.73 * s, 1.29, -0.33],
          [0.73 * s, 0.91, -0.94],
          0.076,
          0.076,
        )
      box(metal, 0, 1.29, -0.33, 1.52, 0.077, 0.077)
    }
    if (kind === 'taxi') {
      for (let s of [-1, 1])
        for (let j = 0; j < 10; j++)
          box(
            black,
            s * 0.822,
            0.695 + (j % 2) * 0.095,
            (j - 5) * 0.131,
            0.035,
            0.09,
            0.132,
          )
    }
    if (kind === 'suv' || kind === 'touring') {
      for (const s of [-1, 1])
        box(
          metal,
          s * 0.55,
          kind === 'suv' ? 1.87 : 1.76,
          -0.74,
          0.065,
          0.061,
          2.16,
        )
    }
  } else {
    const [height, front, rear, tail, edge, width] = {
      tracker: [1.612, 0.102, -1.351, -2.043, 0.989, 0.938],
      wagon: [1.525, 0.18, -1.696, -2.18, 0.931, 0.965],
      coupe: [1.39, 0.035, -0.89, -1.926, 0.88, 0.979],
      gt: [1.36, -0.068, -0.944, -2.135, 0.859, 0.997],
      luxe: [1.496, 0.244, -1.07, -1.716, 0.956, 0.968],
      hatch: [1.525, 0.312, -1.582, -2.154, 0.921, 0.913],
      patrol: [1.48, 0.17, -1.021, -1.61, 0.953, 0.944],
    }[kind] || [1.483, 0.125, -1.095, -1.75, 0.915, 0.936]
    const w = width,
      e = edge,
      h = height,
      roof = w - (sport ? 0.297 : 0.203),
      nose = sport ? 1.28 : tracker ? 1.184 : 1.045
    skin(black, [
      [0.149, w - 0.119, 2.147, -2.16, 0.27],
      [0.227, w - 0.017, 2.279, -2.26, 0.24],
      [0.286, w, 2.256, -2.258, 0.246],
    ])
    skin(body, [
      [0.222, w - 0.03, 2.231, -2.224, 0.231],
      [0.286, w - 0.009, 2.264, -2.268, 0.25],
      [0.392, w - 0.028, 2.236, -2.286, 0.26],
      [0.551, w - 0.015, 2.265, -2.286, 0.27],
      [0.697, w + 0.007, 2.246, -2.265, 0.269],
      [0.754, w, 2.175, -2.218, 0.224],
      [e - 0.09, w - 0.025, sport ? 1.82 : 2.084, -2.185, 0.239],
      [e - 0.046, w - 0.05, 1.654, -2.141, 0.272],
      [e, w - 0.083, nose, tail, 0.213],
    ])
    const rb = rear - 0.19,
      rf = front + 0.18
    skin(
      glass,
      [
        [e - 0.006, w - 0.084, nose, tail, 0.203],
        [
          e + (h - e) * 0.48,
          w - 0.129,
          (nose + rf) / 2 + 0.049,
          (tail + rb) / 2 - 0.055,
          0.219,
        ],
        [h - 0.095, roof + 0.046, rf, rb, 0.163],
        [h - 0.035, roof, front, rear, 0.142],
      ],
      false,
    )
    skin(body, [
      [h - 0.104, roof + 0.051, rf + 0.012, rb - 0.016, 0.18],
      [h - 0.059, roof + 0.04, rf - 0.043, rb + 0.05, 0.176],
      [h - 0.012, roof - 0.03, front, rear, 0.198],
      [h, roof - 0.17, front - 0.174, rear + 0.15, 0.176],
    ])
    for (const s of [-1, 1]) {
      const a = s * (w - 0.096),
        b = s * (roof + 0.045)
      trim(
        body,
        [a, e - 0.012, nose - 0.131],
        [b, h - 0.071, rf - 0.124],
        0.086,
        0.087,
      )
      trim(black, [a, e, -0.264], [b, h - 0.088, -0.38], 0.064, 0.108)
      trim(
        body,
        [a, e - 0.018, tail + 0.132],
        [b, h - 0.069, rb + 0.106],
        0.143,
        sport ? 0.19 : 0.153,
      )
      trim(
        luxury || tracker ? metal : chrome,
        [a, e, nose - 0.146],
        [a, e, tail + 0.165],
        0.045,
        0.035,
      )
      trim(
        body,
        [s * (w - 0.018), e - 0.095, 1.28],
        [s * (w - 0.012), e - 0.061, -1.56],
        0.027,
        0.032,
      )
      trim(
        chrome,
        [s * (w - 0.012), 0.36, 0.988],
        [s * (w - 0.012), 0.406, -1.05],
        0.025,
        0.031,
      )
      if (tracker) {
        // Deep rear quarters. Fixed C-pillars, kick-up and lower rocker panel.
        trim(body,[s*.862,.97,-1.7],[s*.75,1.53,-1.391],.133,.29)
        trim(metal,[s*.884,.99,-1.23],[s*.833,1.113,-1.792],.036,.036)
        trim(black,[s*.957,.27,-1.08],[s*.952,.22,1.05],.095,.143)
        trim(metal,[s*1.003,.276,-.991],[s*.998,.238,.959],.012,.032)
        trim(
          black,
          [s * 0.777, 1.053, -1.893],
          [s * 0.726, 1.519, -1.528],
          0.101,
          0.206,
        )
        trim(
          black,
          [s * 0.751, 1.483, 0.119],
          [s * 0.748, 1.485, -1.435],
          0.065,
          0.04,
        )
      }
      trim(
        luxury ? metal : black,
        [b, h - 0.096, rf - 0.123],
        [b, h - 0.096, rb + 0.122],
        0.03,
        0.031,
      )
      if (tracker || kind === 'wagon') {
        trim(black, [a, e, -1.327], [b, h - 0.083, -1.211], 0.059, 0.084)
        box(metal, s * 0.584, h + 0.023, -0.73, 0.06, 0.053, 1.828)
        for (const z of [-1.47, 0.04])
          box(black, s * 0.583, h - 0.01, z, 0.083, 0.069, 0.153)
      }
      if (sport) {
        box(chrome, s * 0.505, 0.195, 0.049, 0.72, 0.083, 2.25)
        box(black, s * 0.727, 0.971, -2.087, 0.073, 0.252, 0.113).rotation.x =
          -0.317
      }
      for (const d of [-1, 1])
        trim(
          metal,
          [s * (w + 0.016), 0.298, d * 1.01],
          [s * (w + 0.016), 0.298, 0],
          0.028,
          0.018,
        )
    }
    if (sport)
      box(kind === 'gt' ? black : body, 0, 1.09, -2.12, 1.861, 0.056, 0.23)
    if (tracker || kind === 'wagon' || kind === 'hatch')
      box(body, 0, h - 0.076, rb - 0.036, 1.45, 0.047, 0.31)
    if (live)
      for (let i = 1; i <= 5; i++) {
        let a = i / 6
        box(
          black,
          0,
          e + (h - e - 0.095) * a,
          tail + (rb - tail) * a - 0.046,
          1.26,
          0.005,
          0.016,
        )
      }
  }
  // Upholstery and panels are folded into the same material batches as the shell.
  const heightOffset = tracker ? .038 : sport ? -.074 : kind==='van'?.086:0
  const interiorTone=luxury?0x9c603c:tracker?0x555961:sport?0x4b3537:0x474747
  cabin.color.set(interiorTone)
  const oval=(mat,x,y,z,rx,ry,rz)=>{
    const o=mesh(new T.SphereGeometry(1,live?14:8,live?9:5),mat,x,y,z)
    o.scale.set(rx,ry,rz);return o
  }
  const sill=.93+heightOffset, top=1.206+heightOffset
  // Sloped fascia, binnacle, console, door inserts and mirror.
  box(black,0,sill-.095,.631,1.532,.216,.372).rotation.x=.13
  box(chrome,0,sill-.023,.426,1.45,.017,.014)
  oval(black,.405,sill,.596,.267,.112,.162)
  box(black,0,.712,.084,.246,.176,.85)
  box(chrome,0,.806,.094,.146,.025,.179)
  trim(metal,[0,.814,.09],[0,.87,.12],.025,.025)
  oval(black,0,.88,.13,.048,.04,.049)
  box(black,0,sill+.06,.544,.294,.162,.036)
  box(chrome,0,sill+.062,.524,.269,.136,.011)
  box(black,0,top+.097,.443,.232,.074,.035)
  box(metal,0,top+.097,.421,.209,.058,.008)
  trim(black,[0,top+.12,.44],[0,top+.186,.412],.021,.021)
  for(const s of [-1,1]){
    const x=s*.401
    box(cabin,x,.596,-.082,.478,.134,.486).rotation.x=.08
    box(cabin,x,.878+heightOffset,-.328,.432,.511,.146).rotation.x=-.167
    for(const j of [-1,1]){
      oval(cabin,x+j*.198,.885+heightOffset,-.282,.061,.253,.113).rotation.x=-.184
      box(metal,x+j*.068,top-.11,-.379,.016,.135,.017)
    }
    oval(cabin,x,top,-.38,.151,.111,.088)
    box(black,s*.747,.715,-.032,.053,.319,1.297)
    box(cabin,s*.709,.716,-.038,.071,.068,.434)
    box(metal,s*.707,.857,.146,.023,.021,.128)
    if(kind!=='pickup'&&!sport&&kind!=='van'){
       box(cabin,x,.874,-1.178,.661,.335,.137).rotation.x=-.19
       oval(cabin,x,top-.106,-1.24,.125,.081,.063)
    }
    if(live){
      for(let k=-2;k<=2;k++)box(chrome,x+k*.056,.9+heightOffset,-.248,.004,.302,.009).rotation.x=-.167
      for(let k=0;k<4;k++)box(black,s*.586,sill-.076+.014*k,.412,.137,.008,.017)
      for(const j of [-1,1])trim(chrome,[x+j*.142,1.075+heightOffset,-.301],[x+j*.142,.718,-.238],.008,.011)
    }
  }
  const sy=sill+.053
  mesh(new T.TorusGeometry(.162,.016,live?9:5,live?36:18),black,.405,sy,.302).rotation.x=-.45
  oval(black,.405,sy,.302,.075,.061,.044)
  for(const j of [-1,1])trim(chrome,[.405,sy-.027,.309],[.405+j*.154,sy+.016,.291],.038,.027)
  if(live){
    const dial=new T.MeshBasicMaterial({color:0x84ccdf})
    for(const j of [-1,1]){
      mesh(new T.TorusGeometry(.045,.004,5,25),dial,.405+.059*j,sill,.46)
      trim(red,[.405+.059*j,sill,.453],[.426+.059*j,sill+.031,.453],.004,.004)
    }
    for(let k=0;k<3;k++)box(dial,-.024,sill+.028+k*.031,.515,.159+.022*k,.007,.008)
    for(let k=0;k<2;k++)trim(black,[-.65+k*.63,sill+.014,1.006],[k*.63,sill+.043,1.018],.015,.012)
  }
  root.userData.cabin61={seats:kind==='pickup'||sport||kind==='van'?2:4,kind}

  root.userData.paint = body
  // Front fascia and lighting signatures. Recessed grille with a double contour.
  const gl = tracker ? 0.554 : luxury ? 0.575 : sport ? 0.346 : 0.503
  const gw = tracker ? 1.207 : luxury ? 0.915 : sport ? 1.343 : 0.963
  const gh = tracker ? 0.384 : luxury ? 0.411 : sport ? 0.178 : 0.247
  box(chrome, 0, gl, 2.253, gw + 0.059, gh + 0.049, 0.067)
  box(black, 0, gl, 2.29, gw, gh, 0.022)
  for (let i = -2; i <= 2; i++)
    box(
      luxury ? metal : chrome,
      0,
      gl + gh * i * 0.19,
      2.307,
      gw - 0.015,
      0.011,
      0.018,
    )
  if (luxury)
    for (let i = -6; i <= 6; i++)
      box(metal, i * 0.067, gl, 2.317, 0.017, gh, 0.014)
  if (tracker) {
    box(metal, 0, 0.646, 2.316, 1.252, 0.043, 0.021)
    for (const s of [-1, 1]) {
      box(gold, 0, s === 1 ? 0.651 : 0.817, s * 2.336, 0.225, 0.047, 0.022)
      box(gold, 0, s === 1 ? 0.651 : 0.817, s * 2.339, 0.092, 0.087, 0.024)
    }
  }
  if (kind === 'rally')
    for (const x of [-0.31, -0.115, 0.115, 0.31]) {
      mesh(
        new T.CylinderGeometry(0.097, 0.097, 0.065, 12),
        black,
        x,
        0.742,
        2.31,
      ).rotation.x = Math.PI * 0.5
      mesh(new T.CircleGeometry(0.077, 12), white, x, 0.742, 2.348)
    }
  const spokes =
    {
      classic: 3,
      taxi: 4,
      gt: 6,
      luxe: 8,
      van: 4,
      tracker: 5,
      wagon: 7,
      pickup: 3,
    }[kind] || 5
  for (const s of [-1, 1]) {
    const a = tracker ? 0.727 : sport ? 0.66 : 0.702
    const span = tracker ? 0.34 : sport ? 0.519 : 0.43
    const lamp = (m, x, y, z, w, h, d, r = 0) => {
      const o = box(m, s * x, y, z, w, h, d)
      o.rotation.y = s * 0.314
      o.rotation.z = s * r
      return o
    }
    if(live){
      for(let j=0;j<2;j++){
        const x=.636+j*.116
        oval(black,s*x,a-.012,2.252-j*.037,.061,.055,.046)
        oval(metal,s*x,a-.009,2.269-j*.037,.052,.04,.033)
        oval(glass,s*x,a-.008,2.284-j*.037,.047,.034,.029)
      }
      for(let i=0;i<4;i++)lamp(chrome,.729,.312+i*.036,2.273,.189,.012,.02)
      if(tracker)for(let i=0;i<8;i++)box(chrome,s*(.04+i*.072),.54,2.304,.009,.33,.011)
    }
    lamp(chrome, 0.694, a, 2.191, span + 0.044, 0.142, 0.099, 0.113)
    lamp(white, 0.694, a + 0.016, 2.248, span, 0.032, 0.021, 0.113)
    lamp(
      white,
      0.541 + (tracker ? 0.076 : 0),
      a - 0.024,
      2.287,
      0.086,
      0.06,
      0.036,
    )
    lamp(black, 0.726, 0.377, 2.186, 0.262, 0.17, 0.14)
    lamp(white, 0.724, 0.335, 2.264, 0.187, 0.024, 0.025)
    if (tracker) {
      lamp(chrome, 0.746, 0.49, 2.228, 0.224, 0.184, 0.066)
      lamp(white, 0.747, 0.526, 2.267, 0.153, 0.036, 0.033)
      lamp(white, 0.67, 0.765, 2.256, 0.368, 0.017, 0.024, 0.127)
      trim(
        red,
        [s * 0.781, 0.793, -2.288],
        [s * 0.922, 0.849, -2.078],
        0.039,
        0.04,
      )
      box(red, s * 0.605, 0.819, -2.267, 0.396, 0.026, 0.053)
    }
    if (kind === 'gt' || kind === 'wagon')
      box(red, s * 0.377, 0.747, -2.31, 0.757, 0.019, 0.025)
    if (kind === 'classic' || kind === 'roadster')
      for (let x of [0.57, 0.76]) {
        mesh(
          new T.CylinderGeometry(0.098, 0.099, 0.106, 14),
          chrome,
          s * x,
          0.682,
          2.218,
        ).rotation.x = Math.PI / 2
        mesh(new T.CircleGeometry(0.076, 14), white, s * x, 0.682, 2.275)
      }
    box(rear, s * 0.648, 0.716, -2.246, 0.459, 0.151, 0.101).rotation.y =
      -s * 0.17
    for (const y of [0.672, 0.747])
      box(red, s * 0.628, y, -2.309, 0.423, 0.021, 0.018).rotation.y = -s * 0.17
    box(red, s * 0.818, 0.708, -2.275, 0.033, 0.091, 0.018)
    box(black, s * 0.691, 0.272, -2.207, 0.358, 0.108, 0.109)
    if (live) {
      for (const end of [-1, 1])
        box(
          indicator[(s + 1) / 2],
          s * 0.795,
          0.725,
          end * (end === 1 ? 2.224 : 2.291),
          0.133,
          0.028,
          0.029,
        )
      mesh(
        new T.CylinderGeometry(0.057, 0.058, 0.193, 14),
        metal,
        s * 0.629,
        0.223,
        -2.216,
      ).rotation.x = Math.PI / 2
      mesh(
        new T.CircleGeometry(0.044, 14),
        black,
        s * 0.629,
        0.223,
        -2.316,
      ).rotation.y = Math.PI
    }
    if (!kit) {
      box(black, s * 0.907, 1.007, 0.655, 0.188, 0.056, 0.064)
      const mirror = mesh(
        new T.SphereGeometry(1, 10, 6),
        body,
        s * 1.009,
        1.047,
        0.633,
      )
      mirror.scale.set(0.138, 0.073, 0.112)
      box(metal, s * 1.015, 1.041, 0.543, 0.181, 0.072, 0.022)
    }
    if(live&&!kit){
      const width=tracker?.948:sport?.982:kind==='wagon'?.966:.953
      for(const z of [-.98,-.203,.955]){
        trim(black,[s*width,.331,z-.067],[s*width,.715,z],.008,.009)
      }
    }
    const side = kit ? 0.825 : tracker ? 0.948 : sport ? 0.978 : 0.943
    for (const z of sport || kind === 'pickup' ? [0.015] : [-0.998, 0.065]) {
      box(chrome, s * side, 0.784, z, 0.049, 0.045, 0.203)
      box(metal, s * (side + 0.017), 0.794, z, 0.047, 0.021, 0.161)
    }
    if (!kit) box(black, s * side, 0.616, -0.284, 0.021, 0.689, 0.014)
    box(black, s * 0.91, 0.23, 0, 0.112, 0.102, 2.28)
    box(chrome, s * 0.923, 0.184, 0, 0.094, 0.051, 2.18)
    for (const z of [-wheelbase, wheelbase]) {
      const r = sport ? 0.36 : 0.351
      const arch = mesh(
        new T.TorusGeometry(
          r + 0.034,
          0.039,
          live ? 6 : 3,
          live ? 26 : 14,
          Math.PI * 1.18,
        ),
        tracker || kit ? black : body,
        s * (kit ? 0.94 : 0.964),
        0.332,
        z,
      )
      arch.rotation.order = 'YXZ'
      arch.rotation.y = Math.PI / 2
      arch.rotation.z = -0.28
      // Wheels rotate independently and remain outside the skin even on the wide GT.
      const wheel = new T.Group()
      wheel.name = 'wheel'
      wheel.userData.restY = r
      root.add(wheel)
      wheel.position.set(0.91 * s, r, z)
      wheel.scale.z = 1 / root.scale.z
      function disk(m, x, rad, d) {
        mesh(
          new T.CylinderGeometry(rad, rad, d, live ? 24 : 14),
          m,
          x * s,
          0,
          0,
          wheel,
        ).rotation.z = Math.PI / 2
      }
      if(live){
        // Rounded tyre shoulders and machined lip, centred on the spinning hub.
        const ring=(mat,rr,tube,ax)=>mesh(new T.TorusGeometry(rr,tube,10,44),mat,s*ax,0,0,wheel).rotation.y=Math.PI/2
        ring(black,r-.062,.062,.041)
        ring(black,r-.062,.062,-.041)
        ring(metal,r*.685,.012,.111)
        ring(chrome,r*.492,.011,.125)
        ring(black,r*.806,.005,.102)
        disk(metal,.129,r*.489,.006)
        for(let j=0;j<18;j++){
          const k=j*Math.PI/9
          mesh(new T.CylinderGeometry(.007,.007,.006,6),chrome,s*.133,Math.sin(k)*.142,Math.cos(k)*.142,wheel).rotation.z=Math.PI/2
        }
        box(sport?red:chrome,s*1.041,r+.008,z-.134,.025,.126,.062)
        for(let j=0;j<5;j++){
          const k=j*Math.PI*.4
          mesh(new T.CylinderGeometry(.009,.01,.013,7),chrome,s*.149,Math.sin(k)*.044,Math.cos(k)*.044,wheel).rotation.z=Math.PI/2
        }
      }
      disk(black, 0, r-(live?.025:0), 0.201)
      disk(metal, 0.111, r * 0.71, 0.014)
      disk(chrome, 0.121, r * 0.633, 0.011)
      disk(metal, 0.132, 0.061, 0.023)
      for (let i = 0; i < spokes; i++) {
        const p = box(
          metal,
          s * 0.138,
          0,
          0,
          0.019,
          luxury ? 0.019 : 0.033,
          r * 1.32,
          wheel,
        )
        p.rotation.x = (Math.PI * i) / spokes
      }
    }
  }
  box(black, 0, 0.255, -2.235, 1.571, 0.119, 0.105)
  box(metal, 0, 0.491, -2.287, 1.451, 0.021, 0.041)
  if (!live)
    for (const s of [1, -1]) box(metal, 0, 0.499, s * 2.314, 0.54, 0.126, 0.018)
  if (live) {
    const c = document.createElement('canvas')
    c.width = 448
    c.height = 98
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#e8e7dc'
    ctx.fillRect(0, 0, 448, 98)
    ctx.fillStyle = ctx.strokeStyle = '#151819'
    ctx.lineWidth = 7
    ctx.strokeRect(5, 5, 438, 88)
    ctx.font = 'bold 74px Arial'
    ctx.fillText(
      ['А 824 МР', 'Т 241 АС', 'В 395 ЕА', 'К 515 СК', 'Н 376 АО', 'С 256 АА'][
        ['sedan', 'taxi', 'hatch', 'van', 'suv', 'patrol'].indexOf(kind)
      ] || 'А 824 МР',
      21,
      76,
      304,
    )
    ctx.fillRect(332, 6, 4, 84)
    ctx.font = 'bold 45px Arial'
    ctx.fillText('08', 363, 57)
    ctx.font = 'bold 18px Arial'
    ctx.fillText('АЙСУ', 364, 79)
    const plateTex = new T.CanvasTexture(c)
    plateTex.colorSpace = T.SRGBColorSpace
    plateTex.anisotropy = 4
    let plate = new T.MeshStandardMaterial({
      map: plateTex,
      emissiveMap: plateTex,
      emissive: 0x69635a,
      roughness: 0.52,
    })
    for (let s of [-1, 1]) {
      box(black, 0, 0.496, s * 2.302, 0.598, 0.16, 0.023)
      const m = mesh(
        new T.PlaneGeometry(0.557, 0.128),
        plate,
        0,
        0.499,
        2.34 * s,
      )
      m.rotation.y = s > 0 ? 0 : Math.PI
    }
    function group(node) {
      const materials = new Map()
      for (const m of [...node.children]) {
        if (!m.isMesh) continue
        const mat = m.material
        if (!materials.has(mat)) materials.set(mat, [])
        const geo = m.geometry.index
          ? m.geometry.toNonIndexed()
          : m.geometry.clone()
        if (!geo.attributes.uv)
          geo.setAttribute(
            'uv',
            new T.BufferAttribute(
              new Float32Array(geo.attributes.position.count * 2),
              2,
            ),
          )
        m.updateMatrix()
        geo.applyMatrix4(m.matrix)
        materials.get(mat).push(geo)
        node.remove(m)
      }
      for (let [mat, geos] of materials)
        mesh(mergeGeometries(geos), mat, 0, 0, 0, node)
    }
    for (let wheel of root.children.filter((o) => o.name === 'wheel'))
      group(wheel)
    group(root)
    for(const m of root.children){
      if(m.material===body)m.userData.damageable=true
      if(m.material===plate)m.userData.plate61=true
      if(m.material===white||m.material===red)m.userData.light61=true
      if(m.material===glass){m.name='glazing';m.castShadow=false}
      if([chrome,gold,plate,metal,black,white,red,rear,...indicator].includes(m.material))m.userData.trim61=true
    }
    root.userData.lights = (brake, dir, t, day) => {
      red.color
        .set(brake ? 0xff2609 : 0xb31209)
        .multiplyScalar(brake ? 2.5 : 1 + 0.75 * (1 - day))
      white.color.setScalar(1.25 - 0.58 * day)
      indicator.forEach((a, i) =>
        a.color.set(
          dir === (i === 0 ? 1 : -1) && t % 0.81 < 0.42 ? 0xffad08 : 0x57200f,
        ),
      )
    }
  }
  return root
}
