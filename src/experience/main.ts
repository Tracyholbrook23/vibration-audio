import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { chapters } from './content'
import { measureBounds, clamp, mix, smooth, type ChapterBounds } from './scroll/bounds'
import type { BatteryStage } from './scene/stage'
import { getPose, interpolatePose } from './scroll/poses'
gsap.registerPlugin(ScrollTrigger)
const main = document.querySelector<HTMLElement>('#experience')!,
  sections = [...document.querySelectorAll<HTMLElement>('.chapter')],
  motionQuery = matchMedia('(prefers-reduced-motion: reduce)')
let reduced = motionQuery.matches,
  stage: BatteryStage | undefined,
  lenis: Lenis | undefined,
  bounds: ChapterBounds[] = [],
  total = 1,
  dirty = true,
  pulse = 0,
  lastP = -1,
  pulseTween: gsap.core.Tween | undefined,
  lastY = -1
const playhead = { p: 0 },
  params = new URLSearchParams(location.search)
const frame =
  import.meta.env.DEV && params.has('frame') ? clamp(Number(params.get('frame')) || 0) : null
const atmosphere = [
  { color: [7, 10, 8], gridX: 72, gridY: 46, gridSize: 74, bloomX: 74, bloomY: 44, bloom: 0.18, trace: 0.05 },
  { color: [12, 15, 13], gridX: 54, gridY: 48, gridSize: 58, bloomX: 62, bloomY: 47, bloom: 0.13, trace: 0.1 },
  { color: [14, 17, 14], gridX: 50, gridY: 42, gridSize: 44, bloomX: 50, bloomY: 52, bloom: 0.16, trace: 0.08 },
  { color: [5, 14, 9], gridX: 40, gridY: 56, gridSize: 68, bloomX: 68, bloomY: 55, bloom: 0.28, trace: 0.72 },
  { color: [7, 9, 8], gridX: 64, gridY: 50, gridSize: 82, bloomX: 70, bloomY: 48, bloom: 0.2, trace: 0.16 },
] as const
const status = document.querySelector<HTMLOutputElement>('.dev-status')!
const inlineIcon = (name: string) =>
  `<svg class="icon" aria-hidden="true"><use href="/icons.svg#${name}"></use></svg>`
function navigateTo(target: HTMLElement) {
  if (frame !== null) {
    location.hash = target.id
    return
  }
  if (lenis) lenis.scrollTo(target, { duration: 1.35, offset: 0 })
  else target.scrollIntoView({ behavior: 'instant' })
  history.replaceState(null, '', `#${target.id}`)
}
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) =>
  link.addEventListener('click', (event) => {
    const target = document.querySelector<HTMLElement>(link.hash)
    if (!target) return
    event.preventDefault()
    navigateTo(target)
    if (link.classList.contains('skip-link')) {
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
  }),
)
document.querySelectorAll<HTMLButtonElement>('[data-scroll-target]').forEach((button) =>
  button.addEventListener('click', () => {
    const target = document.querySelector<HTMLElement>(`#${button.dataset.scrollTarget}`)
    if (target) navigateTo(target)
  }),
)
function configureMotion() {
  lenis?.destroy()
  lenis = undefined
  reduced = motionQuery.matches
  document.documentElement.classList.toggle('reduced-motion', reduced)
  if (!reduced && frame === null) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true, anchors: false })
    lenis.on('scroll', ScrollTrigger.update)
  }
  dirty = true
}
configureMotion()
motionQuery.addEventListener('change', () => {
  configureMotion()
  measure()
  ScrollTrigger.refresh()
})
function measure() {
  total = Math.max(1, main.offsetHeight - innerHeight)
  bounds = measureBounds(sections, total)
  stage?.resize()
  dirty = true
}
measure()
const timeline = gsap.timeline({
  scrollTrigger: {
    trigger: main,
    start: 'top top',
    end: () => `+=${total}`,
    scrub: true,
    invalidateOnRefresh: true,
    onRefresh: () => {
      measure()
      dirty = true
    },
  },
})
timeline.to(playhead, { p: 1, ease: 'none', duration: 1 })
function apply() {
  const p = frame ?? playhead.p,
    position = p * total
  // GSAP rounds numeric tween values. A one-pixel tolerance preserves exact anchor landings.
  let index = bounds.findLastIndex((b) => p + 1 / total >= b.start)
  if (index < 0) index = chapters.length - 1
  const boundary = bounds[index],
    hold = clamp((p - boundary.start) / Math.max(0.001, boundary.holdEnd - boundary.start)),
    transition = clamp((p - boundary.holdEnd) / Math.max(0.001, boundary.end - boundary.holdEnd)),
    mobile = innerWidth < 700
  let pose = getPose(index, reduced ? 1 : hold, mobile)
  if (transition > 0 && index < chapters.length - 1 && !reduced)
    pose = interpolatePose(pose, getPose(index + 1, 0, mobile), smooth(transition))
  const atmosphereFrom = atmosphere[index],
    atmosphereTo = atmosphere[Math.min(index + 1, atmosphere.length - 1)],
    atmosphereMix = reduced ? 0 : smooth(transition),
    sceneColor = atmosphereFrom.color.map((value, channel) =>
      Math.round(mix(value, atmosphereTo.color[channel], atmosphereMix)),
    )
  stage?.render(pose, pulse)
  document.documentElement.style.setProperty('--progress', String(p))
  document.documentElement.style.setProperty('--energy', String(pose.energy))
  document.documentElement.style.setProperty('--scene-color', sceneColor.join(' '))
  document.documentElement.style.setProperty('--grid-x', `${mix(atmosphereFrom.gridX, atmosphereTo.gridX, atmosphereMix)}%`)
  document.documentElement.style.setProperty('--grid-y', `${mix(atmosphereFrom.gridY, atmosphereTo.gridY, atmosphereMix)}%`)
  document.documentElement.style.setProperty('--grid-size', `${mix(atmosphereFrom.gridSize, atmosphereTo.gridSize, atmosphereMix)}px`)
  document.documentElement.style.setProperty('--bloom-x', `${mix(atmosphereFrom.bloomX, atmosphereTo.bloomX, atmosphereMix)}%`)
  document.documentElement.style.setProperty('--bloom-y', `${mix(atmosphereFrom.bloomY, atmosphereTo.bloomY, atmosphereMix)}%`)
  document.documentElement.style.setProperty('--bloom-opacity', String(mix(atmosphereFrom.bloom, atmosphereTo.bloom, atmosphereMix)))
  document.documentElement.style.setProperty('--trace-opacity', String(mix(atmosphereFrom.trace, atmosphereTo.trace, atmosphereMix) + pose.energy * 0.18 + pulse * 0.2))
  document.documentElement.style.setProperty('--trace-offset', String(1160 - p * 980 - pulse * 180))
  document.body.classList.toggle('past-experience', main.getBoundingClientRect().bottom < innerHeight * 0.6)
  document.body.dataset.chapter = chapters[index].id
  document.querySelector('.chapter-current')!.textContent =
    `${chapters[index].number} / ${chapters[index].short}`
  document.querySelectorAll<HTMLAnchorElement>('.chapter-rail a').forEach((link, i) => {
    link.classList.toggle('is-active', i === index)
    if (i === index) link.setAttribute('aria-current', 'step')
    else link.removeAttribute('aria-current')
  })
  sections.forEach((section, i) => {
    section
      .querySelectorAll<HTMLAnchorElement | HTMLButtonElement>('a,button')
      .forEach((control) => {
        control.tabIndex = i === index ? 0 : -1
      })
    section.style.opacity = String(i === index && !reduced ? 1 - smooth(transition) * 0.9 : 1)
  })
  const points = Array.from({ length: 241 }, (_, i) => {
    const x = i * 5,
      envelope = Math.exp(-Math.pow((x - (320 + hold * 520 + pulse * 140)) / 150, 2))
    return `${i ? 'L' : 'M'}${x} ${(50 - Math.sin(x * 0.072 - hold * 9) * envelope * 34).toFixed(2)}`
  }).join(' ')
  document.querySelector('.wave-path')!.setAttribute('d', points)
  const dot = document.querySelector('.wave-point')!
  dot.setAttribute('cx', String(320 + hold * 520))
  dot.setAttribute('cy', '50')
  if (frame !== null) {
    status.hidden = false
    status.value = `p=${p.toFixed(3)} / ${chapters[index].id} / y=${Math.round(position)} / ${bounds.map((b) => b.start.toFixed(3)).join(', ')}`
  }
  lastP = p
  dirty = false
  if (import.meta.env.DEV) {
    const info = stage?.renderer.info
    Object.assign(window, {
      __CMAX__: {
        progress: p,
        chapter: chapters[index].id,
        reduced,
        bounds,
        drawCalls: info?.render.calls,
        triangles: info?.render.triangles,
        parts: stage?.rig ? [...stage.rig.parts.keys()] : [],
        transforms: stage?.rig
          ? [...stage.rig.parts].map(([name, part]) => [name, ...part.position.toArray()])
          : [],
      },
    })
  }
}
function tick(time: number) {
  lenis?.raf(time * 1000)
  if (document.hidden) return
  if (dirty || lastP !== playhead.p || scrollY !== lastY) {
    lastY = scrollY
    apply()
  }
}
gsap.ticker.lagSmoothing(0)
gsap.ticker.add(tick)
document.querySelector<HTMLButtonElement>('.pulse-button')!.addEventListener('click', () => {
  pulseTween?.kill()
  if (reduced) {
    document.querySelector('.pulse-button')!.innerHTML =
      `SIGNAL DELIVERED <span aria-hidden="true">${inlineIcon('check')}</span>`
    return
  }
  const state = { value: 0 }
  pulseTween = gsap.to(state, {
    value: 1,
    duration: 1.6,
    ease: 'none',
    onUpdate: () => {
      pulse = Math.sin(state.value * Math.PI)
      dirty = true
    },
    onComplete: () => {
      pulse = 0
      dirty = true
    },
  })
})
document.querySelectorAll<HTMLButtonElement>('[data-component]').forEach((button) =>
  button.addEventListener('click', () => {
    stage?.selectPart(Number(button.dataset.component))
    dirty = true
  }),
)
document.addEventListener('cmax:part', () => {
  dirty = true
})
window.addEventListener('resize', () => {
  measure()
  ScrollTrigger.refresh()
})
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) dirty = true
})
async function boot() {
  try {
    if (import.meta.env.DEV && params.has('fallback'))
      throw new Error('Intentional fallback preview')
    const { BatteryStage } = await import('./scene/stage')
    stage = new BatteryStage(document.querySelector<HTMLCanvasElement>('#stage')!)
    await stage.init()
    document.querySelector('#stage')!.addEventListener('webglcontextlost', (event) => {
      event.preventDefault()
      document.body.classList.add('webgl-fallback')
    })
    document.querySelector('#stage')!.addEventListener('webglcontextrestored', () => {
      document.body.classList.remove('webgl-fallback')
      dirty = true
    })
  } catch (error) {
    stage?.dispose()
    stage = undefined
    document.body.classList.add('webgl-fallback')
    if (!params.has('fallback')) console.warn('CMAX: static fallback active.', error)
  }
  await document.fonts.ready
  measure()
  ScrollTrigger.refresh()
  if (frame !== null) {
    timeline.scrollTrigger?.disable()
    lenis?.destroy()
    lenis = undefined
    window.scrollTo(0, frame * total)
    playhead.p = frame
    gsap.ticker.remove(tick)
  } else if (location.hash) {
    document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' })
    ScrollTrigger.update()
  }
  apply()
  if (import.meta.env.DEV)
    Object.assign(window, {
      __CMAX_CAPTURE__: () => {
        if (!stage) return null
        const pose = getPose(0, 0, false)
        Object.assign(pose, { x: 0, y: 0, width: 0.9, height: 0.88 })
        stage.render(pose)
        const data = stage.renderer.domElement.toDataURL('image/png')
        dirty = true
        return data
      },
    })
  document.body.classList.add('is-ready')
  document.querySelector('.loading-state')?.remove()
  document.dispatchEvent(new Event('cmax:ready'))
}
void boot()
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    gsap.ticker.remove(tick)
    timeline.kill()
    timeline.scrollTrigger?.kill()
    pulseTween?.kill()
    lenis?.destroy()
    stage?.dispose()
  })
