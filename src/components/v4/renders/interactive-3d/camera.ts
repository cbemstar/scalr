/**
 * Camera maths for the /renders 3D demo. No three.js in here, so the page can use it before the
 * 3D library has loaded. Metres, Y up, the homes' front wall on z = 0 facing +z.
 */

export type Vec3 = [number, number, number]
type Box = { min: Vec3; max: Vec3 }

/** Where the camera sits around its target: degrees, metres. */
export type Pose = { azimuth: number; elevation: number; distance: number; target: Vec3 }

export type ViewId = "street" | "aerial" | "garden"

export const FOV = 28

/** The elevation drawing at the model's scale: 285 px on the drawing is one 5.1 m wide home. */
export const PX_PER_M = 285 / 5.1
export const DRAWING = { width: 1520, height: 820, centreX: 700, groundY: 640 }
export const drawingPlane = {
  width: DRAWING.width / PX_PER_M,
  height: DRAWING.height / PX_PER_M,
  x: (DRAWING.width / 2 - DRAWING.centreX) / PX_PER_M,
  y: (DRAWING.groundY - DRAWING.height / 2) / PX_PER_M,
}

const VIEWS: Record<ViewId, { azimuth: number; elevation: number; box: Box; margin: number }> = {
  street: { azimuth: 30, elevation: 8, margin: 1.04, box: { min: [-10.4, 0, -11.2], max: [10.4, 8.6, 1] } },
  aerial: { azimuth: 36, elevation: 38, margin: 1, box: { min: [-15.5, 0, -14], max: [15.5, 7, 7] } },
  garden: { azimuth: 152, elevation: 24, margin: 1.05, box: { min: [-10.4, 0, -15], max: [10.4, 8.6, 0] } },
}

export const ELEVATION_LIMITS = [3, 78] as const
/** How close and how far the visitor can zoom, as a share of the current view's distance. */
const ZOOM_LIMITS = [0.35, 1.35] as const

const rad = (deg: number) => (deg * Math.PI) / 180

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** 0 before `from`, 1 after `to`, eased between. */
export function ramp(v: number, from: number, to: number) {
  const t = clamp((v - from) / (to - from), 0, 1)
  return t * t * (3 - 2 * t)
}

/** Unit vector from the target to the camera. */
function direction(azimuth: number, elevation: number): Vec3 {
  const a = rad(azimuth)
  const e = rad(elevation)
  return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]
}

export function cameraPosition(p: Pose): Vec3 {
  const d = direction(p.azimuth, p.elevation)
  return [p.target[0] + d[0] * p.distance, p.target[1] + d[1] * p.distance, p.target[2] + d[2] * p.distance]
}

/** The shortest distance that keeps every corner of `box` in frame. */
function fitDistance(box: Box, target: Vec3, azimuth: number, elevation: number, aspect: number) {
  const back = direction(azimuth, elevation)
  const a = rad(azimuth)
  const right: Vec3 = [Math.cos(a), 0, -Math.sin(a)]
  const up: Vec3 = [
    back[1] * right[2] - back[2] * right[1],
    back[2] * right[0] - back[0] * right[2],
    back[0] * right[1] - back[1] * right[0],
  ]
  const dot = (u: Vec3, v: Vec3) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
  const tanV = Math.tan(rad(FOV / 2))
  const tanH = tanV * aspect
  let distance = 0
  for (const x of [box.min[0], box.max[0]])
    for (const y of [box.min[1], box.max[1]])
      for (const z of [box.min[2], box.max[2]]) {
        const c: Vec3 = [x - target[0], y - target[1], z - target[2]]
        distance = Math.max(
          distance,
          dot(c, back) + Math.abs(dot(c, right)) / tanH,
          dot(c, back) + Math.abs(dot(c, up)) / tanV
        )
      }
  return distance
}

const centre = (b: Box): Vec3 => [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2]

export function viewPose(id: ViewId, aspect: number): Pose {
  const v = VIEWS[id]
  const target = centre(v.box)
  const distance = fitDistance(v.box, target, v.azimuth, v.elevation, aspect) * v.margin
  return { azimuth: v.azimuth, elevation: v.elevation, target, distance }
}

/** Straight on to the drawing, filling the frame exactly as `object-fit: contain` does. */
export function drawingPose(aspect: number): Pose {
  const { width, height, x, y } = drawingPlane
  const tanV = Math.tan(rad(FOV / 2))
  return { azimuth: 0, elevation: 0, target: [x, y, 0], distance: Math.max(height / 2 / tanV, width / 2 / (tanV * aspect)) }
}

/** `p` seen from the same place, with its azimuth written as the short way round from `from`. */
export function nearestTurn(from: number, p: Pose): Pose {
  const turn = ((((p.azimuth - from) % 360) + 540) % 360) - 180
  return { ...p, azimuth: from + turn }
}

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  const mix = (u: number, v: number) => u + (v - u) * t
  return {
    azimuth: mix(a.azimuth, b.azimuth),
    elevation: mix(a.elevation, b.elevation),
    distance: mix(a.distance, b.distance),
    target: [mix(a.target[0], b.target[0]), mix(a.target[1], b.target[1]), mix(a.target[2], b.target[2])],
  }
}

export function orbit(p: Pose, turnDeg: number, tiltDeg: number): Pose {
  return { ...p, azimuth: p.azimuth + turnDeg, elevation: clamp(p.elevation + tiltDeg, ...ELEVATION_LIMITS) }
}

/** `base` is the distance of the view the visitor started from. */
export function zoom(p: Pose, factor: number, base: number): Pose {
  return { ...p, distance: clamp(p.distance * factor, base * ZOOM_LIMITS[0], base * ZOOM_LIMITS[1]) }
}
