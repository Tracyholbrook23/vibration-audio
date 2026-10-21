import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { components, type PartName } from '../content'
import { buildReferencedBattery } from './battery-geometry'

export interface BatteryRig {
  root: THREE.Group
  parts: Map<PartName, THREE.Object3D>
  rest: Map<PartName, THREE.Vector3>
  offsets: Map<PartName, THREE.Vector3>
  explode: (amount: number) => void
  dispose: () => void
}

export const MODEL_SOURCE: 'procedural' | 'glb' = 'procedural'
export const MODEL_URL = '/models/cmax.glb'

export function adoptModel(root: THREE.Group): BatteryRig {
  const parts = new Map<PartName, THREE.Object3D>()
  const rest = new Map<PartName, THREE.Vector3>()
  const offsets = new Map<PartName, THREE.Vector3>()
  const remove: THREE.Object3D[] = []
  root.traverse((object) => {
    if (object instanceof THREE.Light || object instanceof THREE.Camera) remove.push(object)
  })
  remove.forEach((object) => object.removeFromParent())
  for (const part of components) {
    const object = root.getObjectByName(part.name)
    if (!object) throw new Error(`CMAX asset missing required group: ${part.name}`)
    parts.set(part.name, object)
  }
  root.updateMatrixWorld(true)
  const bounds = new THREE.Box3().setFromObject(root),
    size = bounds.getSize(new THREE.Vector3())
  root.scale.setScalar(3.6 / size.x)
  const center = bounds.getCenter(new THREE.Vector3())
  root.children.forEach((child) => child.position.sub(center))
  for (const [name, part] of parts) rest.set(name, part.position.clone())
  root.updateMatrixWorld(true)
  const sequence: PartName[] = [
    '01_Base',
    '02_Case',
    '03_Cells',
    '04_Plates',
    '06_Cover',
    '05_Bus_Bars',
    '07_Terminals',
  ]
  let top = 0
  for (const [nameIndex, name] of sequence.entries()) {
    const box = new THREE.Box3().setFromObject(parts.get(name)!)
    const offset = nameIndex === 0 ? 0 : top + 0.3 - box.min.y / root.scale.y
    offsets.set(name, new THREE.Vector3(0, offset, 0))
    top = box.max.y / root.scale.y + offset
  }
  // Etched identification lives on the bus bars, so it follows them exactly.
  offsets.set('08_Branding', offsets.get('05_Bus_Bars')!.clone())
  const explode = (amount: number) => {
    for (const [name, object] of parts) {
      const index = sequence.indexOf(name === '08_Branding' ? '05_Bus_Bars' : name)
      const delay = Math.max(index, 0) * 0.017
      const t = Math.max(0, Math.min(1, (amount - delay) / (1 - delay)))
      object.position.copy(rest.get(name)!).addScaledVector(offsets.get(name)!, t)
    }
  }
  return {
    root,
    parts,
    rest,
    offsets,
    explode,
    dispose: () => {
      const geometries = new Set<THREE.BufferGeometry>(),
        materials = new Set<THREE.Material>(),
        textures = new Set<THREE.Texture>()
      root.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return
        geometries.add(object.geometry)
        for (const material of Array.isArray(object.material)
          ? object.material
          : [object.material]) {
          materials.add(material)
          for (const value of Object.values(material))
            if (value instanceof THREE.Texture) textures.add(value)
        }
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      textures.forEach((texture) => texture.dispose())
    },
  }
}

export async function loadBattery(simple = false): Promise<BatteryRig> {
  if (MODEL_SOURCE === 'glb') return adoptModel((await new GLTFLoader().loadAsync(MODEL_URL)).scene)
  await document.fonts.load('800 100px Barlow')
  return adoptModel(simple ? buildSimpleBattery() : buildReferencedBattery(innerWidth < 700))
}

function buildSimpleBattery() {
  const root = new THREE.Group()
  const sizes: [[number, number, number], number][] = [
    [[5.9, 0.1, 2.35], -0.45],
    [[5.65, 0.55, 2.2], -0.1],
    [[5.3, 0.62, 1.8], 0],
    [[5.4, 0.04, 1.9], 0.32],
    [[4.8, 0.14, 1.85], 0.52],
    [[5.5, 0.06, 1.9], 0.39],
    [[5.3, 0.16, 1.8], 0.64],
    [[4.5, 0.003, 1.45], 0.594],
  ]
  components.forEach((part, i) => {
    const group = new THREE.Group()
    group.name = part.name
    group.position.y = sizes[i][1]
    group.add(
      new THREE.Mesh(
        new THREE.BoxGeometry(...sizes[i][0]),
        new THREE.MeshStandardMaterial({
          color: i === 3 ? 0x386844 : i > 3 ? 0x89958f : 0x202920,
          roughness: 0.4,
          metalness: 0.5,
        }),
      ),
    )
    root.add(group)
  })
  return root
}
