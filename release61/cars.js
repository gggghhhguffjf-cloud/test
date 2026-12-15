function coach61(color, env, kind = 'sedan', live = false) {
  const root = new T.Group(),
    body = new T.MeshStandardMaterial({
      color,
      roughness: 0.23,
      metalness: 0.48,
      envMap: env,
      envMapIntensity: 0.7,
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
  glass.opacity = 0.49
  glass.side = T.DoubleSide
  glass.forceSinglePass = true
  glass.color.set(0x35495b)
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
    const steps = live ? 5 : 3,
      n = 4 * (steps + 1)
    for (const [y, w, f, b, r] of rows) {
      const start = pos.length / 3
      for (let j = 0; j < 4; j++)
        for (let i = 0; i <= steps; i++) {
          const a = (j + i / steps) * Math.PI * 0.5
          pos.push(
            (j === 0 || j === 3 ? w - r : r - w) + r * Math.cos(a),
            y,
            (j < 2 ? f - r : b + r) + r * Math.sin(a),
          )
        }
      if (start)
        for (let i = 0; i < n; i++) {
          const a = start + i,
            b = start + ((i + 1) % n)
          indices.push(a - n, a, b, b, b - n, a - n)
        }
    }
    const end = pos.length / 3 - n
    if (closed)
      for (let j = 1; j < n - 1; j++) indices.push(end, end + j + 1, end + j)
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
      tracker: [1.626, 0.16, -1.46, -2.11, 0.978, 0.932],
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
      nose = sport ? 1.28 : 1.045
    skin(black, [
      [0.149, w - 0.119, 2.147, -2.16, 0.27],
      [0.227, w - 0.017, 2.279, -2.26, 0.24],
      [0.286, w, 2.256, -2.258, 0.246],
    ])
    skin(body, [
      [0.222, w - 0.03, 2.231, -2.224, 0.231],
      [0.286, w - 0.009, 2.264, -2.268, 0.25],
      [0.42, w - 0.018, 2.236, -2.286, 0.26],
      [0.558, w - 0.012, 2.265, -2.286, 0.27],
      [0.697, w + 0.007, 2.246, -2.265, 0.269],
      [0.773, w, 2.175, -2.218, 0.224],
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
  // Cabin, head restraints and a stitched centre strip on each seat.
  box(black, 0, 0.879, 0.613, 1.421, 0.128, 0.342)
  box(black, 0, 0.58, -0.109, 1.46, 0.326, 1.38)
  for (const s of [-1, 1]) {
    box(cabin, 0.4 * s, 0.917, -0.342, 0.463, 0.542, 0.159).rotation.x = -0.163
    box(cabin, 0.4 * s, 1.211, -0.409, 0.265, 0.176, 0.153)
    if (live)
      box(black, 0.4 * s, 0.926, -0.261, 0.162, 0.45, 0.019).rotation.x = -0.163
  }
  if (live)
    mesh(
      new T.TorusGeometry(0.17, 0.018, 5, 20),
      black,
      0.405,
      0.961,
      0.315,
    ).rotation.x = -0.48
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
    const side = kit ? 0.825 : tracker ? 0.925 : sport ? 0.978 : 0.943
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
      disk(black, 0, r, 0.217)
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
    for(const m of root.children) if(m.material===body) m.userData.damageable=true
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
