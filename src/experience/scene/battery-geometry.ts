import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { components, type PartName } from '../content'

function engraving() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 320
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 1024, 320)
  ctx.strokeStyle = '#18201d'
  ctx.lineWidth = 5
  ctx.textAlign = 'center'
  ctx.font = '800 160px Barlow'
  ctx.strokeText('VIBRATION', 510, 165)
  ctx.fillStyle = '#202a26'
  ctx.font = '800 73px Barlow'
  ctx.fillText('AUDIO', 510, 250)
  ctx.strokeStyle = '#26342e'
  ctx.lineWidth = 3
  ctx.beginPath()
  for (let x = 180; x < 850; x++) {
    const y = 285 + Math.sin(x * 0.15) * 7
    if (x === 180) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** The user's photograph is an open CMAX bank, not an enclosed automotive battery. */
export function buildReferencedBattery(mobileDetail = false) {
  const root = new THREE.Group(),
    groups = new Map<PartName, THREE.Group>()
  components.forEach(({ name }) => {
    const group = new THREE.Group()
    group.name = name
    groups.set(name, group)
    root.add(group)
  })
  const black = new THREE.MeshStandardMaterial({
    color: 0x101410,
    metalness: 0.25,
    roughness: 0.65,
  })
  const dark = new THREE.MeshStandardMaterial({ color: 0x232b25, metalness: 0.65, roughness: 0.35 })
  const silver = new THREE.MeshPhysicalMaterial({
    color: 0xd4dcda,
    metalness: 1,
    roughness: 0.16,
    clearcoat: 0.22,
    clearcoatRoughness: 0.12,
  })
  const foil = new THREE.MeshStandardMaterial({ color: 0x4f5a53, metalness: 0.72, roughness: 0.32 })
  const green = new THREE.MeshStandardMaterial({
    color: 0x1f7050,
    metalness: 0.25,
    roughness: 0.46,
  })
  const wireMat = new THREE.MeshStandardMaterial({
    color: 0xa12631,
    metalness: 0.2,
    roughness: 0.36,
  })
  const yellowWireMat = new THREE.MeshStandardMaterial({
    color: 0xc7a92d,
    metalness: 0.12,
    roughness: 0.4,
  })
  const holeMat = new THREE.MeshStandardMaterial({
    color: 0x111715,
    metalness: 0.75,
    roughness: 0.31,
    side: THREE.BackSide,
  })
  const etched = new THREE.MeshBasicMaterial({
    map: engraving(),
    transparent: true,
    opacity: 0.98,
    depthWrite: false,
    alphaTest: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    toneMapped: false,
  })
  function box(
    group: THREE.Group,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    r = 0.018,
  ) {
    const geometry = mobileDetail
      ? new THREE.BoxGeometry(w, h, d)
      : new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 4, h / 4, d / 4))
    const mesh = new THREE.Mesh(geometry, mat)
    mesh.position.set(x, y, z)
    group.add(mesh)
    return mesh
  }
  function cylinder(
    group: THREE.Group,
    r: number,
    h: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    sides = 12,
  ) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, sides), mat)
    mesh.position.set(x, y, z)
    group.add(mesh)
    return mesh
  }
  function bolt(group: THREE.Group, x: number, y: number, z: number, large = false) {
    cylinder(group, large ? 0.08 : 0.047, 0.035, x, y, z, silver, 6)
    cylinder(group, large ? 0.039 : 0.025, 0.012, x, y + 0.021, z, dark, 6)
    const washer = new THREE.Mesh(
      new THREE.TorusGeometry(large ? 0.079 : 0.046, 0.007, 4, 12),
      silver,
    )
    washer.rotation.x = Math.PI / 2
    washer.position.set(x, y - 0.018, z)
    group.add(washer)
  }
  function drilledBar(
    group: THREE.Group,
    x: number,
    width: number,
    depth: number,
    y: number,
    twoRows: boolean,
  ) {
    const shape = new THREE.Shape(),
      r = 0.07,
      w = width / 2,
      d = depth / 2
    shape.moveTo(-w + r, -d)
    shape.lineTo(w - r, -d)
    shape.quadraticCurveTo(w, -d, w, -d + r)
    shape.lineTo(w, d - r)
    shape.quadraticCurveTo(w, d, w - r, d)
    shape.lineTo(-w + r, d)
    shape.quadraticCurveTo(-w, d, -w, d - r)
    shape.lineTo(-w, -d + r)
    shape.quadraticCurveTo(-w, -d, -w + r, -d)
    const rows = twoRows ? [-width * 0.33, width * 0.33] : [0]
    for (const row of rows)
      for (let i = 0; i < 9; i++) {
        const z = -0.84 + i * 0.21,
          rad = twoRows ? 0.046 : 0.072
        const hole = new THREE.Path()
        hole.absarc(row, z, rad, 0, Math.PI * 2, true)
        shape.holes.push(hole)
        const bore = new THREE.Mesh(
          new THREE.CylinderGeometry(rad, rad, 0.24, mobileDetail ? 8 : 16, 1, true),
          holeMat,
        )
        bore.position.set(x + row, y + 0.11, -z)
        group.add(bore)
        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(rad, 0.008, mobileDetail ? 3 : 5, mobileDetail ? 8 : 16),
          silver,
        )
        rim.rotation.x = Math.PI / 2
        rim.position.set(x + row, y + 0.229, -z)
        group.add(rim)
        if (twoRows && i % 2 === 0) bolt(group, x + row, y + 0.249, -z)
      }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: mobileDetail ? 1 : 2,
      steps: 1,
      curveSegments: 6,
    })
    geo.rotateX(-Math.PI / 2)
    const mesh = new THREE.Mesh(geo, silver)
    mesh.position.set(x, y, 0)
    group.add(mesh)
  }
  const base = groups.get('01_Base')!
  base.position.y = -0.4
  box(base, 5.92, 0.1, 2.35, 0, 0, 0, black, 0.03)
  for (const x of [-2.7, 2.7])
    for (const z of [-1.21, 1.21]) {
      box(base, 0.42, 0.065, 0.28, x, -0.015, z, black)
      cylinder(base, 0.04, 0.006, x, 0.022, z, dark)
    }
  const frame = groups.get('02_Case')!
  frame.position.y = -0.08
  for (const z of [-1.08, 1.08]) box(frame, 5.86, 0.48, 0.085, 0, -0.03, z, black, 0.015)
  for (const x of [-2.85, 2.85]) box(frame, 0.075, 0.65, 2.2, x, 0.02, 0, black, 0.025)
  // Parallel silver compression rods and end nuts, clearly visible in the reference.
  for (const x of [-2.73, 2.73]) {
    const rod = cylinder(frame, 0.035, 2.24, x, 0.09, 0, silver, 12)
    rod.rotation.x = Math.PI / 2
    for (const z of [-1.15, 1.15]) {
      const nut = cylinder(frame, 0.071, 0.05, x, 0.09, z, silver, 6)
      nut.rotation.x = Math.PI / 2
    }
    for (let i = 0; i < 24; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.003, 3, 8), silver)
      ring.position.set(x, 0.09, -1.02 + i * 0.089)
      frame.add(ring)
    }
  }
  // The photographed cradle uses large cross-frame threaded compression rods.
  for (const z of [-1.18, 1.18]) {
    const rod = cylinder(frame, 0.047, 6.08, 0, -0.03, z, silver, 16)
    rod.rotation.z = Math.PI / 2
    for (const x of [-3.08, 3.08]) {
      const nut = cylinder(frame, 0.09, 0.08, x, -0.03, z, silver, 6)
      nut.rotation.z = Math.PI / 2
    }
    const threadCount = mobileDetail ? 12 : 30
    for (let i = 0; i < threadCount; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0035, 3, 8), silver)
      ring.rotation.y = Math.PI / 2
      ring.position.set(-2.76 + (i * 5.52) / (threadCount - 1), -0.03, z)
      frame.add(ring)
    }
  }
  const cells = groups.get('03_Cells')!
  cells.position.y = -0.02
  const centers = [-2.08, -1.04, 0, 1.04, 2.08]
  for (const x of centers)
    for (let i = 0; i < 9; i++) {
      const z = -0.76 + i * 0.19
      box(cells, 0.96, 0.64, 0.15, x, 0, z, foil, 0.012)
      box(cells, 0.93, 0.045, 0.155, x, 0.31, z, dark, 0.004)
      for (const end of [-1, 1])
        box(cells, 0.06, 0.026, 0.09, x + end * 0.43, 0.343, z, silver, 0.003)
    }
  // Green cell jackets and black retaining ribs remain visible at the bank ends.
  for (const x of centers)
    for (const z of [-0.855, 0.855]) {
      box(cells, 0.86, 0.51, 0.024, x, -0.03, z, green, 0.006)
      for (const dx of [-0.3, 0, 0.3])
        box(cells, 0.035, 0.52, 0.03, x + dx, -0.03, z * 1.002, black, 0.004)
    }
  const plates = groups.get('04_Plates')!
  plates.position.y = -0.01
  // Green separator edges are exposed; these are not luminous cosmetic panels.
  for (const x of centers) {
    for (const z of [-0.885, 0.885]) {
      box(plates, 0.98, 0.04, 0.024, x, -0.29, z, green, 0.005)
      box(plates, 0.98, 0.04, 0.024, x, 0.29, z, green, 0.005)
    }
    for (const dx of [-0.48, 0.48]) box(plates, 0.024, 0.67, 1.79, x + dx, 0, 0, green, 0.005)
  }
  const rails = groups.get('06_Cover')!
  rails.position.y = 0.347
  for (const x of [-2.6, -1.56, -0.52, 0.52, 1.56, 2.6]) {
    box(rails, 0.06, 0.055, 1.83, x, 0, 0, black, 0.006)
    for (let i = 0; i < 9; i++)
      box(rails, 0.095, 0.025, 0.047, x, 0.033, -0.76 + i * 0.19, dark, 0.003)
  }
  const bars = groups.get('05_Bus_Bars')!
  bars.position.y = 0.39
  const barCenters = [-1.56, -0.52, 0.52, 1.56]
  for (const x of barCenters) drilledBar(bars, x, 0.76, 1.99, 0, true)
  const terminals = groups.get('07_Terminals')!
  terminals.position.y = 0.395
  for (const x of [-2.58, 2.58]) {
    drilledBar(terminals, x, 0.5, 1.99, 0, false)
    for (let i = 0; i < 9; i++)
      bolt(terminals, x + (x < 0 ? -0.105 : 0.105), 0.275, -0.84 + i * 0.21, true)
  }
  // A restrained red balance lead follows the photographed bank's outer edge.
  const wirePoints = [
    new THREE.Vector3(-2.58, 0.6, -0.8),
    new THREE.Vector3(-1.85, 0.64, -1.0),
    new THREE.Vector3(-0.52, 0.59, -1.04),
    new THREE.Vector3(0.52, 0.6, -1.03),
    new THREE.Vector3(1.78, 0.56, -1.0),
    new THREE.Vector3(2.58, 0.57, -0.8),
  ]
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(wirePoints),
      mobileDetail ? 28 : 55,
      0.016,
      mobileDetail ? 4 : 6,
      false,
    ),
    wireMat,
  )
  wire.position.y = -terminals.position.y
  terminals.add(wire)
  const yellowPoints = wirePoints.map((point, i) =>
    point.clone().add(new THREE.Vector3(0, 0.018, i % 2 ? 0.035 : 0.025)),
  )
  const yellowWire = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(yellowPoints),
      mobileDetail ? 28 : 55,
      0.008,
      mobileDetail ? 3 : 5,
      false,
    ),
    yellowWireMat,
  )
  yellowWire.position.y = -terminals.position.y
  terminals.add(yellowWire)
  const branding = groups.get('08_Branding')!
  branding.position.y = 0.618
  for (const x of barCenters) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.41), etched)
    decal.rotation.set(-Math.PI / 2, 0, Math.PI / 2)
    decal.position.set(x, 0.002, 0)
    branding.add(decal)
  }
  // Batch immutable mesh details while keeping all eight groups separately addressable.
  for (const group of groups.values()) {
    const batches = new Map<THREE.Material, THREE.BufferGeometry[]>()
    for (const child of [...group.children]) {
      if (!(child instanceof THREE.Mesh) || Array.isArray(child.material)) continue
      child.updateMatrix()
      const geometry = (
        child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone()
      ).applyMatrix4(child.matrix)
      const bucket = batches.get(child.material) || []
      bucket.push(geometry)
      batches.set(child.material, bucket)
      child.geometry.dispose()
      group.remove(child)
    }
    for (const [mat, geometries] of batches) {
      const merged = mergeGeometries(geometries)
      if (merged) group.add(new THREE.Mesh(merged, mat))
      geometries.forEach((g) => g.dispose())
    }
  }
  return root
}
