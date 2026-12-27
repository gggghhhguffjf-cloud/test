function coach61(color, env, kind = 'sedan', live = false) {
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
  // Each legacy model ID owns one set of measured section controls, in local metres.
  const [id,name,length,height,front,rearGlass,tail,edge,width,split,nose]=coachwork[kind]||coachwork.sedan
  const tracker=kind==='tracker',sport=kind==='gt',luxury=['luxe','touring'].includes(kind)
  const van=kind==='van',flatbed=kind==='pickup',flat=van||flatbed
  const high=tracker||['suv','wagon','touring'].includes(kind)
  const longRoof=high||van||kind==='hatch'
  root.name=name
  root.userData.uz07={id,name,length,kind}
  root.scale.z=length/4.69
  // Model-specific posture: bonnet roll-off, flank inset, glass sweep,
  // rear shoulder rise and roof camber. Cobalt taxi and YPX share a stamping.
  const family=kind==='patrol'?'taxi':kind
  const [drop,tuck,bow,rise,camber]=({
    taxi:[.113,.070,.086,.064,.055],hatch:[.166,.104,.16,.103,.076],
    van:[.021,.021,.043,.004,.029],pickup:[.025,.022,.042,.004,.027],
    tracker:[.101,.086,.153,.11,.071],suv:[.084,.071,.129,.068,.066],
    rally:[.119,.084,.10,.041,.053],classic:[.083,.061,.093,.035,.046],
    coupe:[.124,.107,.152,.093,.066],luxe:[.138,.109,.195,.078,.071],
    gt:[.061,.116,.142,.083,.041],wagon:[.096,.078,.142,.092,.061],
    touring:[.033,.052,.086,.018,.039],roadster:[.102,.082,.14,.061,.055],
    sedan:[.089,.074,.091,.027,.047]
  })[family]||[.084,.07,.105,.046,.048]
  const tyreRadius=flat?.307:high?.371:kind==='hatch'?.314:.344
  function contour(x,y,z,roof){
    const sx=Math.min(1,Math.abs(x)/width)
    const hood=Math.max(0,Math.min(1,(z-.91)/1.4))
    const stern=Math.max(0,Math.min(1,(-z-.57)/1.6))
    const cabin=Math.max(0,Math.min(1,(y-edge+.015)/(height-edge)))
    const shoulder=Math.min(1,Math.max(0,1-Math.abs(y-edge)*3.9))
    const lip=Math.min(1,Math.max(0,(y-.62)*3.7))
    if(roof){
      y+=camber*(.93-1.18*sx*sx)*cabin
      const arc=Math.sin(Math.PI*cabin)
      x*=1+.023*arc
      y-=Math.pow(Math.min(1,Math.abs(z)/2),3)*cabin*(high?.047:.113)
      z+=(z>0?1:-1)*bow*(.4-sx*sx)*cabin
    }else{
      const perimeter=Math.max(hood,stern)
      x*=1-tuck*perimeter**3*(.23+.26*lip)
      y-=drop*lip*hood**1.66*(.37+.49*sx*sx)
      const crease=Math.sin(Math.PI*hood)
      if(y>.71&&hood>0){
        y+=crease*(.043*Math.exp(-((sx-.59)**2)/.006)-.037*sx**3)*lip
      }
      y+=shoulder*(.038-.052*sx**2)*Math.min(1,hood*2.+stern)
      // Break the flat slab below the window line into the belt, door and sill.
      x*=1+sx**4*(.017*Math.exp(-((y-.74)**2)/.012)-.024*Math.exp(-((y-.39)**2)/.018))
      z+=(-hood+.58*stern)*sx*sx*tuck*.35
    }
    y+=rise*shoulder*stern
    return [x,y,z]
  }
  const wheelbase=flat?1.536:kind==='hatch'?1.493:high?1.411:1.391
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
  glass.color.set(0x54798b)
  glass.metalness=.08;glass.roughness=.064;glass.envMapIntensity=.79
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
    const steps=live?9:4,lateral=live?18:6,longitudinal=live?42:16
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
        const roof=rows[0][0]>edge-.015
        if(!roof&&side>.2){
          // Retract the lower flange behind the tyre. The remaining wing
          // follows the wheel travel envelope even on the short-wheelbase cars.
          const offset=(Math.abs(z)-wheelbase)*root.scale.z
          const radius=Math.hypot(offset,Math.max(0,yy-tyreRadius))
          const diff=radius-tyreRadius
          const liner=Math.min(1,Math.max(0,(.071-diff)/.095))
          x-=Math.sign(x)*side*(.296*liner-.018*Math.exp(-((diff-.094)**2)/.004))
        }
        pos.push(...contour(x,yy,z,roof))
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
      pos.push(0,height+(height>1.17?camber+.025:.009),(front+rear)*.5)
      for(let j=0;j<n;j++)indices.push(centre,end+(j+1)%n,end+j)
    }
    geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geom.setIndex(indices)
    geom.computeVertexNormals()
    mesh(geom, m)
  }
  {
    const rear=rearGlass
    const w = width,
      e = edge,
      h = height,
      roof = w - (flat?.112:high?.166:sport?.285:.212)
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
      [e - 0.09, w - 0.025, flat?2.192:sport?1.96:kind==='hatch'?1.83:high?2.071:1.962, flatbed?-.31:-2.185, 0.239],
      [e - 0.046, w - 0.05, flat?2.14:kind==='hatch'?1.461:high?1.82:1.548, flatbed?-.302:-2.141, 0.272],
      [e, w - 0.083, nose, tail, 0.213],
    ],false)
    // Leave the cabin open below the glazing. Close the painted deck only
    // behind the rear bench; the dashboard is below the windscreen.
    box(black,0,.336,-.125,w*1.65,.064,flatbed?1.03:2.36)
    if(!flatbed)box(cabin,0,e-.064,(tail-1.01)*.5,w*1.62,.051,Math.max(.13,-tail-1.02))
    for(const s of [-1,1])box(black,s*(w-.147),.641,-.047,.082,Math.max(.265,e-.43),flatbed?.65:1.99)
    box(black,0,e-.073,(nose+.52)*.5,w*1.65,.092,Math.max(.19,nose-.462))
    const rb = rear - (flat?.033:sport?.245:.19),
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
      if(!flatbed)trim(black, [a, e, -0.264], [b, h - 0.088, -0.38], 0.064, 0.108)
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
      if (high) {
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
    if(sport)for(const side of [-1,1]){
      trim(body,[side*.699,edge-.045,tail+.082],[side*.609,h-.079,rb+.128],.237,.285)
      trim(body,[side*.745,edge-.015,nose-.149],[side*.606,h-.073,rf-.115],.101,.114)
    }
    if (sport)
      box(kind === 'gt' ? black : body, 0, 1.09, -2.12, 1.861, 0.056, 0.23)
    if (longRoof)
      box(body, 0, h - 0.076, rb - 0.036, 1.45, 0.047, 0.31)
    if (live&&!flatbed)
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
  if (flatbed) {
    box(black,0,.731,-1.26,1.675,.14,1.949)
    for(let i=-7;i<=7;i++)box(chrome,i*.109,.812,-1.26,.014,.02,1.85)
    for(const s of [-1,1]){
      box(body,.875*s,.939,-1.281,.074,.361,1.945)
      for(let i=0;i<3;i++)box(metal,.91*s,.835+i*.091,-1.281,.016,.023,1.884)
      for(let i=0;i<3;i++)box(chrome,.918*s,.964,-.418-i*.855,.025,.304,.046)
    }
    box(body,0,.953,-2.252,1.76,.326,.065)
    for(const x of [-.77,-.41,0,.41,.77])box(chrome,x,1.28,-.34,.032,.963,.054)
    box(metal,0,1.767,-.34,1.59,.05,.054)
  }
  if(van){
    const band=new T.MeshStandardMaterial({color:0xdd7929,roughness:.4})
    for(const side of [-1,1]){
       trim(band,[side*.927,.799,-1.95],[side*.927,.799,.914],.02,.062)
       trim(black,[side*.929,.744,-1.95],[side*.929,.744,.914],.02,.033)
       trim(band,[side*.927,.799,.914],[side*.927,.932,1.34],.022,.063)
    }
    for(const s of [-1,1]){
      trim(black,[s*.807,edge,-1.06],[s*.817,height-.06,-1.06],.054,.08)
      box(chrome,s*.905,.79,-.72,.043,.05,1.45)
      box(black,s*.902,.647,-.157,.022,.56,.018)
      for(let j=0;j<3;j++)box(chrome,s*.912,.58+.04*j,-1.99,.03,.017,.29)
    }
  }
  if(kind==='taxi'){
    box(black,0,height+.067,-.26,.545,.061,.221)
    box(gold,0,height+.14,-.26,.464,.142,.175)
    for(let i=-4;i<=4;i++)box(black,i*.046,height+.14+.021*(i%2),-.165,.031,.041,.014)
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
  // Individually tapered intake surrounds, upper bridge and inset mesh.
  const grilleW=flat?.838:kind==='touring'?1.452:sport?1.363:tracker?1.27:high?1.22:kind==='hatch'?.821:luxury?1.24:1.024
  const upper=flat?.682:kind==='touring'?.816:high?.736:sport?.666:.693
  const low=flat?.417:sport?.256:high?.291:.337
  const taper=flat?.93:kind==='touring'?.92:sport?.94:luxury?.76:.708
  function fascia(material,outline,depth){
    const geo=new T.BufferGeometry(),positions=[0,0,0],tr=[]
    for(const [x,y] of outline){positions.push(x,y,0);positions[0]+=x/outline.length;positions[1]+=y/outline.length}
    for(let j=0;j<outline.length;j++)tr.push(0,j+1,(j+1)%outline.length+1)
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setIndex(tr);geo.computeVertexNormals()
    return mesh(geo,material,0,0,depth)
  }
  function opening(mat,w,b,t,z){
    const x=w*.5,r=x*taper
    return fascia(mat,[[-r+.044,b],[r-.044,b],[r,b+.02],[x,(b+t)*.5+.031],[x-.03,t-.025],
      [x*.79,t],[-x*.79,t],[-x+.03,t-.025],[-x,(b+t)*.5+.031],[-r,b+.02]],z)
  }
  opening(metal,grilleW+.034,low-.018,upper+.018,2.288)
  opening(black,grilleW,low,upper,2.294)
  const rows=flat?3:high?7:sport?4:5
  for(let j=0;j<rows;j++){
    const u=(j+.5)/rows
    box(luxury?metal:chrome,0,low+(upper-low)*u,2.297,grilleW*(taper+(1-taper)*Math.sin(Math.PI*u))-.083,luxury?.012:.009,.012)
  }
  if(live&&!flat)for(let j=-7;j<=7;j++)box(chrome,grilleW*taper*j/16,(low+upper)/2,2.296,.008,upper-low-.022,.009)
  const bridge=low+(upper-low)*(flat?.84:sport?.96:.734)
  box(sport?body:metal,0,bridge,2.308,grilleW+.084,flat?.039:.049,.023)
  // Two interlocking, slanted bars with a raised metallic rim on both ends.
  function badge(sign,y,size){
    for(const [mat,scale,d] of [[metal,size,2.342],[gold,size*.827,2.348]]){
      const o=fascia(mat,[[-.047,-.05],[.047,-.05],[.047,-.023],[.112,-.023],[.133,.023],
        [.047,.023],[.047,.05],[-.047,.05],[-.047,.023],[-.112,.023],[-.133,-.023],[-.047,-.023]],d*sign)
      o.scale.setScalar(scale);o.position.y=y;if(sign<0)o.rotation.y=Math.PI
    }
  }
  badge(1,bridge,flat?.755:high?1.13:.957)
  badge(-1,flatbed?.95:.749,.744)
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
    const a=flat?.696:kind==='touring'?.789:high?.757:sport?.681:.699
    const lamp = (m, x, y, z, w, h, d, r = 0) => {
      const o = box(m, s * x, y, z, w, h, d)
      o.rotation.y = s * (flat?.195:.426)
      o.rotation.z = s * r
      return o
    }
    // All lens layers share the same curved footprint on the front wing.
    // u follows the plan view and v follows the taper of each light.
    const tall=kind==='hatch',wide=kind==='taxi'||kind==='patrol'
    const housing=tall?.195:flat?.173:wide?.163:sport?.093:luxury?.108:tracker?.089:.141
    const left=flat?.505:Math.min(.635,Math.max(.411,grilleW*.47-.031))
    const reach=width-left-(flat?.032:.008)
    const lift=tall?.189:flat?.008:wide?.082:high?.098:sport?.047:.075
    const sweep=tall?.376:flat?.093:high?.273:sport?.306:.228
    function lensPoint(u,v,offset){
      const corner=u*u*u,round=Math.min(1,Math.min(u,1-u)*14)
      const thickness=housing*(flat?1:.84+.23*Math.sin(Math.PI*u)-.16*u)*(.65+.35*round)
      return [s*(left+reach*(u+.44*u*(1-u))+offset*u),
        a+lift*u*u+thickness*v,
        2.299-.058*u-sweep*corner+offset*(1.-.55*u)-.016*v*v]
    }
    function ribbon(mat,u0,u1,low,high,offset,segments=live?10:5){
      const geo=new T.BufferGeometry(),pos=[],idx=[]
      for(let j=0;j<=segments;j++){
        const u=u0+(u1-u0)*j/segments
        pos.push(...lensPoint(u,low,offset),...lensPoint(u,high,offset))
        if(!j)continue
        const i=2*j
        if(s>0)idx.push(i-2,i,i-1,i-1,i,i+1)
        else idx.push(i-2,i-1,i,i-1,i+1,i)
      }
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setIndex(idx);geo.computeVertexNormals()
      mesh(geo,mat)
    }
    ribbon(metal,0,1,-.55,.54,0)
    ribbon(black,.024,.986,-.46,.46,.003)
    ribbon(chrome,.055,.897,-.39,.297,.006)
    ribbon(white,.065,.932,.275,.404,.012)
    ribbon(indicator[(s+1)/2],.878,.969,-.338,.245,.011,2)
    if(live){
      for(const u of [.25,.568]){
        const [x,y,z]=lensPoint(u,-.055,.012)
        const r=Math.min(.054,housing*.285)*(u<.5?1:.85)
        oval(metal,x,y,z,r*1.26,r,.016)
        oval(black,x+s*.002,y,z+.006,r*1.08,r*.87,.015)
        oval(white,x+s*.005,y,z+.013,r*.76,r*.64,.011)
        oval(glass,x+s*.009,y,z+.018,r*.91,r*.78,.015)
      }
      ribbon(glass,.035,.975,-.41,.44,.033)
    }else ribbon(white,.104,.586,-.23,.11,.013,3)
    if(tall||sport||luxury)ribbon(white,.793,.833,-.265,.327,.014,2)
    if(!flat){
      const tip=lensPoint(.97,0,0)
      trim(body,[s*(width-.158),a-.035,2.153],[tip[0]*.945,tip[1]-.047,tip[2]],.126,housing*1.16)
    }
    lamp(black, 0.726, 0.377, 2.186, 0.262, 0.17, 0.14)
    lamp(white, 0.724, 0.335, 2.264, 0.187, 0.024, 0.025)
    if (tracker) {
      lamp(chrome, 0.746, 0.49, 2.228, 0.224, 0.184, 0.066)
      lamp(white, 0.747, 0.526, 2.267, 0.153, 0.036, 0.033)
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
    if(high||kind==='hatch') {
      trim(rear,[s*.802,.759,-2.286],[s*(width-.126),edge-.047,tail-.038],.085,.092)
      trim(red,[s*.811,.72,-2.328],[s*(width-.11),edge-.053,tail-.072],.035,.048)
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
    {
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
    if(live){
      const surface=width+.008
      for(const z of [-.98,-.203,.955]){
        trim(black,[s*surface,.331,z-.067],[s*surface,.715,z],.008,.009)
      }
    }
    const side=width+.011
    for (const z of sport || kind === 'pickup' ? [0.015] : [-0.998, 0.065]) {
      box(chrome, s * side, 0.784, z, 0.049, 0.045, 0.203)
      box(metal, s * (side + 0.017), 0.794, z, 0.047, 0.021, 0.161)
    }
    if (!flatbed) box(black, s * side, 0.616, -0.284, 0.021, 0.689, 0.014)
    box(black, s * 0.91, 0.23, 0, 0.112, 0.102, 2.28)
    box(chrome, s * 0.923, 0.184, 0, 0.094, 0.051, 2.18)
    for (const z of [-wheelbase, wheelbase]) {
      const r=tyreRadius
      const arch = mesh(
        new T.TorusGeometry(
          r + 0.034,
          0.039,
          live ? 6 : 3,
          live ? 26 : 14,
          Math.PI * 1.18,
        ),
        high || flat ? black : body,
        s*(width+.043),
        r,
        z,
      )
      arch.scale.x=1/root.scale.z;arch.rotation.order = 'YXZ'
      arch.rotation.y = Math.PI / 2
      arch.rotation.z = -0.28
      // Wheels rotate independently and remain outside the skin even on the wide GT.
      const wheel = new T.Group()
      wheel.name = 'wheel'
      wheel.userData.restY = r
      root.add(wheel)
      wheel.position.set((width-.062) * s, r, z)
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
        // A single turned tyre replaces overlapping hoops, with a shoulder,
        // sidewall bead, rain channels and a recessed alloy rim.
        const p=[],tri=[],N=36
        const profile=[[-.106,.60],[-.107,.82],[-.096,.956],[-.074,.994],
         [-.032,1.],[-.026,.982],[-.021,1.],[.022,1.],[.027,.982],[.032,1.],
         [.073,.994],[.097,.956],[.108,.866],[.113,.778],[.111,.684],[.101,.629]]
        for(const [j,[offset,fr]] of profile.entries())for(let u=0;u<N;u++){
          const angle=u*2*Math.PI/N
          p.push(offset,Math.sin(angle)*r*fr,Math.cos(angle)*r*fr)
          if(j){
            const a=j*N+u,b=j*N+(u+1)%N
            tri.push(a-N,a,b-N,b-N,a,b)
          }
        }
        const rubber=new T.BufferGeometry()
        rubber.setAttribute('position',new T.Float32BufferAttribute(p,3))
        rubber.setIndex(tri);rubber.computeVertexNormals()
        mesh(rubber,black,0,0,0,wheel)
        mesh(new T.TorusGeometry(r*.674,.009,5,34),metal,s*.119,0,0,wheel).rotation.y=Math.PI/2
        disk(chrome,.109,r*.565,.015)
        for(let j=0;j<5;j++){
          const k=j*Math.PI*.4
          mesh(new T.CylinderGeometry(.011,.011,.013,6),chrome,s*.149,Math.sin(k)*.044,Math.cos(k)*.044,wheel).rotation.z=Math.PI/2
        }
      }else disk(black,0,r,.2)
      disk(metal, 0.111, r * 0.672, 0.014)
      disk(black, 0.121, r * 0.632, 0.011)
      disk(metal, 0.132, 0.061, 0.023)
      for (let i = 0; i < spokes; i++) {
        const p = box(
          metal,
          s * 0.138,
          0,
          0,
          0.019,
          luxury ? 0.016 : 0.028,
          r * 1.29,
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
    ctx.fillStyle='#192229';ctx.font='bold 59px Arial'
    ctx.fillText(['01','10','20','30','40','50','60','70','80','90','95'][id%11],10,72,73)
    ctx.fillRect(92,8,4,82)
    ctx.font='bold 63px Arial'
    ctx.fillText('ABCEFKLMPSTUVXYZH'[id]+' '+(104+id*47)+' '+'AKBCDLMNORPSTVXZH'[id],109,73,265)
    for(const [y,c] of [[13,'#2587bf'],[24,'#fafafa'],[35,'#319344']]){
      ctx.fillStyle=c;ctx.fillRect(390,y,42,10)
    }
    ctx.fillStyle='#1466af';ctx.font='bold 26px Arial';ctx.fillText('UZ',390,75)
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
