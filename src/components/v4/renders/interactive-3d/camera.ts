/**
 * Camera maths for the 3D homes. No three.js in here, so it can be tested on its own.
 * Metres, Y up. Each home's own views and limits are in setup.ts.
 */

export type Vec3 = [number, number, number]
export type Box = { min: Vec3; max: Vec3 }

/** Where the camera sits around its target: degrees, metres. */
export type Pose = { azimuth: number; elevation: number; distance: number; target: Vec3 }

/** Frames `box` from an angle. `margin` below 1 lets the surroundings run out of frame. */
export type View = { azimuth: number; elevation: number; box: Box; margin: number }

export type Rig = {
  views: Record<string, View>
  /** The view a home opens on. */
  start: string
  /** Space the camera stays out of. */
  keepOut?: Box
  /** Eye height the camera can drop to on the street side; without it, `lowest` holds all round. */
  eyeLevel?: number
  /** Lowest and highest angle to look from, in degrees. From the street side, `eyeLevel` wins. */
  lowest: number
  highest: number
  /** The closest the camera gets to its target. */
  nearest: number
  /** The view whose distance sets how far out the visitor can go. Defaults to the current one. */
  farthestFrom?: string
  /** The drawing's sheet: its size in the file, and where it lies in the model. */
  drawing: {
    width: number
    height: number
    metres: { width: number; height: number }
    centre: Vec3
    /** An elevation stands up; a floor plan lies on the ground. */
    lies: "upright" | "flat"
  }
}

/** A walk through the rooms: places to stand, each looking at something. Metres on the floor. */
export type Walk = {
  start: string
  eye: number
  /** Half the size of the floor, to keep the visitor indoors. */
  half: { x: number; z: number }
  spots: Record<string, { at: [x: number, z: number]; look: [x: number, z: number] }>
}

/** Where the visitor stands and which way they face, in degrees; 0 looks towards -z. */
export type Stand = { x: number; z: number; yaw: number; pitch: number }

export const FOV = 38
/** How far the visitor can move back, as a share of the view's distance. */
const FARTHEST = 1.25

const rad = (deg: number) => (deg * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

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

/** Keeps the camera above the ground and the neighbours, and out of the home. */
export function settle(rig: Rig, p: Pose): Pose {
  let lowest = rig.lowest
  if (rig.eyeLevel !== undefined) {
    const fromStreet = Math.abs((((p.azimuth % 360) + 540) % 360) - 180)
    const eye = deg(Math.asin(clamp((rig.eyeLevel - p.target[1]) / p.distance, -1, 1)))
    lowest = eye + (rig.lowest - eye) * ramp(fromStreet, 44, 72)
  }
  const elevation = clamp(p.elevation, lowest, rig.highest)
  let nearest = rig.nearest
  if (rig.keepOut) {
    const d = direction(p.azimuth, elevation)
    let exit = Infinity
    for (let i = 0; i < 3; i++) {
      const wall = d[i] > 0 ? rig.keepOut.max[i] : rig.keepOut.min[i]
      if (Math.abs(d[i]) > 1e-6) exit = Math.min(exit, (wall - p.target[i]) / d[i])
    }
    nearest = Math.max(nearest, exit)
  }
  return { ...p, elevation, distance: Math.max(p.distance, nearest) }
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

export function viewPose(rig: Rig, id: string, aspect: number): Pose {
  const v = rig.views[id] ?? rig.views[rig.start]
  const target = centre(v.box)
  const distance = fitDistance(v.box, target, v.azimuth, v.elevation, aspect) * v.margin
  return settle(rig, { azimuth: v.azimuth, elevation: v.elevation, target, distance })
}

/** The furthest the visitor can move back from this view. */
export const farthest = (rig: Rig, view: string, aspect: number) =>
  viewPose(rig, rig.farthestFrom ?? view, aspect).distance * FARTHEST

/** Straight on to the drawing, filling the frame exactly as `object-fit: contain` does. */
export function drawingPose(rig: Rig, aspect: number): Pose {
  const { metres, centre: target, lies } = rig.drawing
  const tanV = Math.tan(rad(FOV / 2))
  return {
    azimuth: 0,
    // A hair off straight down, so "up" on the screen stays defined.
    elevation: lies === "flat" ? 89.9 : 0,
    target,
    distance: Math.max(metres.height / 2 / tanV, metres.width / 2 / (tanV * aspect)),
  }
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

export function orbit(rig: Rig, p: Pose, turnDeg: number, tiltDeg: number): Pose {
  return settle(rig, { ...p, azimuth: p.azimuth + turnDeg, elevation: p.elevation + tiltDeg })
}

export function zoom(rig: Rig, p: Pose, factor: number, limit: number): Pose {
  return settle(rig, { ...p, distance: Math.min(p.distance * factor, limit) })
}

// ─── Standing inside ────────────────────────────────────────

/** How far up or down the visitor can look, in degrees. */
const PITCH = 38

/** Rooms need a wider lens than a street does, and an upright phone a wider one still. */
export const insideFov = (aspect: number) => clamp(66 / Math.max(aspect, 0.72) ** 0.35, 54, 76)

export function standAt(walk: Walk, id: string): Stand {
  const { at, look } = walk.spots[id] ?? walk.spots[walk.start]
  return { x: at[0], z: at[1], yaw: deg(Math.atan2(at[0] - look[0], at[1] - look[1])), pitch: -7 }
}

export const lookAround = (s: Stand, turnDeg: number, tiltDeg: number): Stand => ({
  ...s,
  yaw: s.yaw + turnDeg,
  pitch: clamp(s.pitch + tiltDeg, -PITCH, PITCH),
})

/** The point one metre in front of the visitor's eyes. */
export function lookTarget(s: Stand, eye: number): Vec3 {
  const p = rad(s.pitch)
  return [s.x - Math.sin(rad(s.yaw)) * Math.cos(p), eye + Math.sin(p), s.z - Math.cos(rad(s.yaw)) * Math.cos(p)]
}

/** One step forwards (or back, when negative), level with the floor. */
export const stepBy = (s: Stand, metres: number): Stand => ({
  ...s,
  x: s.x - Math.sin(rad(s.yaw)) * metres,
  z: s.z - Math.cos(rad(s.yaw)) * metres,
})

export function mixStand(a: Stand, b: Stand, t: number): Stand {
  const turn = ((((b.yaw - a.yaw) % 360) + 540) % 360) - 180
  const mix = (u: number, v: number) => u + (v - u) * t
  return { x: mix(a.x, b.x), z: mix(a.z, b.z), yaw: a.yaw + turn * t, pitch: mix(a.pitch, b.pitch) }
}
