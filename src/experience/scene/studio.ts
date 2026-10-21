import * as THREE from 'three'

/** A compact procedural studio gives machined metal distinct reflection bands. */
export function createStudio() {
  const studio = new THREE.Scene()
  studio.background = new THREE.Color(0.035, 0.045, 0.038)
  const panels: THREE.Mesh[] = []
  const panel = (w: number, h: number, position: [number, number, number], brightness: number) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(brightness, brightness, brightness),
        side: THREE.DoubleSide,
      }),
    )
    mesh.position.set(...position)
    mesh.lookAt(0, 0, 0)
    studio.add(mesh)
    panels.push(mesh)
  }
  panel(9, 2.2, [-2, 5, 2], 5)
  panel(3, 8, [5, 1, 2], 3)
  panel(10, 1.3, [0, 3, -5], 4)
  panel(6, 6, [-5, 1, -1], 0.8)
  return {
    scene: studio,
    dispose: () =>
      panels.forEach((mesh) => {
        mesh.geometry.dispose()
        ;(mesh.material as THREE.Material).dispose()
      }),
  }
}
