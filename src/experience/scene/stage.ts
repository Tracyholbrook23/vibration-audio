import * as THREE from 'three'
import { createStudio } from './studio'
import { loadBattery, type BatteryRig } from './model'
import { components } from '../content'
import { mix } from '../scroll/bounds'
import type { Pose } from '../scroll/poses'

export class BatteryStage {
  renderer: THREE.WebGLRenderer
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
  pivot = new THREE.Group()
  rig!: BatteryRig
  environment: THREE.WebGLRenderTarget
  light = new THREE.PointLight(0xa7ff2f, 0, 12, 2)
  private box = new THREE.Box3()
  private size = new THREE.Vector3()
  private center = new THREE.Vector3()
  private anchor = new THREE.Vector3()
  private labelEls: HTMLButtonElement[] = []
  private lines: SVGPathElement[] = []
  private active = 2
  private energyLines: THREE.Line[] = []
  private energyDots: THREE.Mesh[] = []
  private lineSvg = document.querySelector<SVGSVGElement>('#callout-lines')!
  private measurePath = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  private measureText = document.createElementNS('http://www.w3.org/2000/svg', 'text')
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.2
    this.camera.position.set(0, 0, 12)
    const room = createStudio(),
      pmrem = new THREE.PMREMGenerator(this.renderer)
    this.environment = pmrem.fromScene(room.scene, 0.04)
    this.scene.environment = this.environment.texture
    this.scene.environmentIntensity = 1.5
    room.dispose()
    pmrem.dispose()
    this.scene.add(this.pivot, new THREE.HemisphereLight(0xeefff1, 0x272d25, 0.8))
    const key = new THREE.DirectionalLight(0xffffff, 4.1)
    key.position.set(-3, 5, 7)
    const rim = new THREE.DirectionalLight(0xc6d7cb, 3)
    rim.position.set(5, 2, -3)
    const top = new THREE.DirectionalLight(0xffffff, 2.2)
    top.position.set(0, 8, 1)
    this.light.position.set(1, 2, 3)
    this.scene.add(key, rim, top, this.light)
    this.createCallouts()
    this.createEnergy()
    this.resize()
    this.measurePath.classList.add('measurement-path')
    this.measureText.classList.add('measurement-text')
    this.lineSvg.append(this.measurePath, this.measureText)
  }
  async init() {
    this.rig = await loadBattery(
      import.meta.env.DEV && new URLSearchParams(location.search).has('simple'),
    )
    this.pivot.add(this.rig.root)
  }
  resize() {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2))
    this.renderer.setSize(innerWidth, innerHeight)
    this.camera.aspect = innerWidth / innerHeight
    this.camera.updateProjectionMatrix()
    this.lineSvg.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`)
  }
  selectPart(index: number) {
    this.active = index
    document.querySelector('#component-number')!.textContent =
      `${String(index + 1).padStart(2, '0')} / ${components[index].label.toUpperCase()}`
    document.querySelector('#component-description')!.textContent = components[index].detail
    document
      .querySelectorAll<HTMLButtonElement>('[data-component]')
      .forEach((button) =>
        button.setAttribute('aria-pressed', String(Number(button.dataset.component) === index)),
      )
    this.labelEls.forEach((element, i) => element.classList.toggle('is-selected', i === index))
    document.dispatchEvent(new Event('cmax:part'))
  }
  render(pose: Pose, pulse = 0) {
    if (!this.rig) return
    const mobile = innerWidth < 700
    this.rig.explode(pose.explode)
    this.camera.fov = pose.fov
    this.camera.updateProjectionMatrix()
    this.pivot.position.set(0, 0, 0)
    this.pivot.scale.setScalar(1)
    this.pivot.rotation.set(pose.tilt, pose.rotation, pose.roll)
    this.pivot.updateMatrixWorld(true)
    this.box.setFromObject(this.pivot)
    this.box.getSize(this.size)
    this.box.getCenter(this.center)
    const viewHeight = 24 * Math.tan(THREE.MathUtils.degToRad(pose.fov / 2)),
      viewWidth = viewHeight * this.camera.aspect
    const scale = Math.min(
      (viewWidth * pose.width) / this.size.x,
      (viewHeight * pose.height) / this.size.y,
    )
    this.pivot.scale.setScalar(scale)
    this.pivot.position.set(
      viewWidth * pose.x - this.center.x * scale,
      viewHeight * pose.y - this.center.y * scale,
      -this.center.z * scale,
    )
    this.pivot.updateMatrixWorld(true)
    this.camera.updateMatrixWorld(true)
    this.light.intensity = pose.energy * (10 + 18 * pulse)
    this.energyLines.forEach((line, i) => {
      line.visible = pose.energy > 0.01
      ;(line.material as THREE.LineBasicMaterial).opacity = pose.energy * (0.13 + 0.09 * i)
      line.position.y = mobile ? -1.4 : -1.1
      const dot = this.energyDots[i],
        phase = (pose.energy * 0.75 + pulse + i * 0.18) % 1
      dot.visible = line.visible
      dot.position.set(
        mix(-7, 7, phase),
        line.position.y + Math.sin(phase * Math.PI * 4) * 0.17 + i * 0.14,
        -1,
      )
      ;(dot.material as THREE.MeshBasicMaterial).opacity = pose.energy
    })
    this.projectLabels(pose.labels, mobile)
    this.projectMeasurements(pose.measures, mobile)
    this.renderer.render(this.scene, this.camera)
  }
  private projectMeasurements(amount: number, mobile: boolean) {
    this.measurePath.style.opacity = String(amount * 0.65)
    this.measureText.style.opacity = String(amount)
    if (amount < 0.001) return
    this.box.setFromObject(this.pivot)
    const points = []
    for (const x of [this.box.min.x, this.box.max.x])
      for (const y of [this.box.min.y, this.box.max.y])
        for (const z of [this.box.min.z, this.box.max.z]) {
          this.anchor.set(x, y, z).project(this.camera)
          points.push({
            x: (this.anchor.x * 0.5 + 0.5) * innerWidth,
            y: (-0.5 * this.anchor.y + 0.5) * innerHeight,
          })
        }
    const l = Math.min(...points.map((p) => p.x)),
      r = Math.max(...points.map((p) => p.x)),
      t = Math.min(...points.map((p) => p.y)),
      b = Math.max(...points.map((p) => p.y)),
      gap = mobile ? 12 : 25
    let d = `M${l} ${b + gap}H${r}M${l} ${b + gap - 5}v10M${r} ${b + gap - 5}v10`
    if (!mobile) d += `M${r + gap} ${t}V${b}M${r + gap - 5} ${t}h10M${r + gap - 5} ${b}h10`
    for (let i = 1; i < 10; i++) d += `M${l + ((r - l) * i) / 10} ${b + gap}v${i === 5 ? 5 : 3}`
    this.measurePath.setAttribute('d', d)
    this.measureText.setAttribute('x', String((l + r) / 2))
    this.measureText.setAttribute('y', String(b + gap + 17))
    this.measureText.textContent = 'CMAX / OPEN BANK ASSEMBLY'
  }
  private createCallouts() {
    const layer = document.querySelector('#callout-labels')!
    components.forEach((part, i) => {
      const button = document.createElement('button')
      button.className = 'part-label'
      button.type = 'button'
      button.dataset.component = String(i)
      button.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b><span>${part.label}</span>`
      button.addEventListener('click', () => this.selectPart(i))
      layer.append(button)
      this.labelEls.push(button)
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.classList.add('callout-path')
      this.lineSvg.append(path)
      this.lines.push(path)
    })
    this.selectPart(2)
  }
  private projectLabels(amount: number, mobile: boolean) {
    const positions = components.map((part, index) => {
      this.box.setFromObject(this.rig.parts.get(part.name)!).getCenter(this.anchor)
      this.anchor.project(this.camera)
      return {
        index,
        x: (this.anchor.x * 0.5 + 0.5) * innerWidth,
        y: (-0.5 * this.anchor.y + 0.5) * innerHeight,
      }
    })
    const rowY = new Map<number, number>()
    for (const side of [0, 1]) {
      const rail = positions.filter((p) => p.index % 2 === side).sort((a, b) => a.y - b.y)
      let y = innerHeight * 0.35
      for (const point of rail) {
        y = Math.max(point.y, y)
        rowY.set(point.index, y)
        y += mobile ? 33 : 47
      }
      const excess = Math.max(0, y - innerHeight * 0.83)
      if (excess) for (const point of rail) rowY.set(point.index, rowY.get(point.index)! - excess)
    }
    positions.forEach(({ index, x, y }) => {
      const left = index % 2 === 0,
        labelX = innerWidth * (mobile ? (left ? 0.045 : 0.91) : left ? 0.13 : 0.74),
        labelY = rowY.get(index)!,
        button = this.labelEls[index]
      button.style.transform = `translate(${labelX}px,${labelY}px)`
      button.style.opacity = String(amount)
      button.style.pointerEvents = amount > 0.8 ? 'auto' : 'none'
      button.tabIndex = amount > 0.8 ? 0 : -1
      button.setAttribute('aria-hidden', String(amount < 0.8))
      const endX = mobile ? labelX + 8 : labelX + (left ? 170 : 0),
        elbow = left ? endX + 18 : endX - 18
      this.lines[index].setAttribute('d', `M${x} ${y}H${elbow}V${labelY + 10}H${endX}`)
      this.lines[index].style.opacity = String(amount * (this.active === index ? 0.95 : 0.38))
      this.lines[index].classList.toggle('is-selected', this.active === index)
    })
  }
  private createEnergy() {
    for (let i = 0; i < 3; i++) {
      const points = Array.from(
        { length: 100 },
        (_, j) =>
          new THREE.Vector3(
            -7 + (j / 99) * 14,
            Math.sin((j / 99) * Math.PI * 4) * 0.17 + i * 0.14,
            -1,
          ),
      )
      const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(points),
          new THREE.LineBasicMaterial({ color: 0xa7ff2f, transparent: true, opacity: 0 }),
        ),
        dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.027, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xd4ff9e, transparent: true }),
        )
      this.energyLines.push(line)
      this.energyDots.push(dot)
      this.scene.add(line, dot)
    }
  }
  dispose() {
    this.rig?.dispose()
    this.environment.dispose()
    this.energyLines.forEach((line) => {
      line.geometry.dispose()
      ;(line.material as THREE.Material).dispose()
    })
    this.energyDots.forEach((dot) => {
      dot.geometry.dispose()
      ;(dot.material as THREE.Material).dispose()
    })
    this.renderer.dispose()
  }
}
