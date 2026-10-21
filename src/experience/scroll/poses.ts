import { mix, smooth } from './bounds'
export interface Pose {
  rotation: number
  tilt: number
  roll: number
  explode: number
  x: number
  y: number
  width: number
  height: number
  fov: number
  labels: number
  energy: number
  measures: number
}
export function getPose(chapter: number, local: number, mobile: boolean): Pose {
  const pose: Pose = {
    rotation: -0.46,
    tilt: 0.7,
    roll: -0.2,
    explode: 0,
    x: mobile ? 0 : 0.22,
    y: mobile ? -0.115 : 0.03,
    width: mobile ? 0.86 : 0.46,
    height: mobile ? 0.28 : 0.44,
    fov: 35,
    labels: 0,
    energy: 0,
    measures: 0,
  }
  if (chapter === 0) pose.rotation += local * 0.14
  if (chapter === 1) {
    pose.rotation = -0.35 + smooth(local) * 0.55
    pose.tilt = 0.85
    pose.roll = -0.08
    pose.width = mobile ? 0.84 : 0.45
    pose.height = mobile ? 0.26 : 0.44
    pose.y = mobile ? -0.16 : 0.03
    pose.measures = smooth(local / 0.3)
  }
  if (chapter === 2) {
    pose.rotation = -0.4
    pose.tilt = 0.28
    pose.roll = 0
    pose.explode = smooth(local / 0.52)
    pose.x = 0
    pose.y = mobile ? -0.07 : -0.11
    pose.width = mobile ? 0.66 : 0.37
    pose.height = mobile ? 0.43 : 0.48
    pose.fov = 25
    pose.labels = smooth((local - 0.5) / 0.2)
  }
  if (chapter === 3) {
    pose.rotation = -0.5
    pose.tilt = 0.72
    pose.energy = smooth(local / 0.2)
    pose.height = mobile ? 0.26 : 0.44
    pose.y = mobile ? -0.13 : 0.03
  }
  if (chapter === 4) {
    pose.rotation = -0.42 + local * 0.18
    pose.tilt = 0.74
    pose.height = mobile ? 0.235 : 0.44
    pose.y = mobile ? -0.13 : 0.015
  }
  return pose
}
export function interpolatePose(a: Pose, b: Pose, t: number): Pose {
  return Object.fromEntries(
    Object.keys(a).map((key) => [key, mix(a[key as keyof Pose], b[key as keyof Pose], t)]),
  ) as unknown as Pose
}
