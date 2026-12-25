/**
 * How each scene of a sample home is staged: camera views and limits, where its drawing sits, how it
 * grows out of that drawing, and which way its parts move when it's taken apart. The finishes and
 * choices themselves are in src/content/v4/homes-3d.ts.
 */
import type { HomeId, SceneId } from "@/content/v4/homes-3d"

import type { Rig, Walk } from "./camera"

export type Surface = { map?: string; color?: string }

export type Stage = {
  /** Looking at the home from around it, or standing inside it. */
  rig?: Rig
  walk?: Walk
  /** The axis the home grows along: towards the street for an elevation, upwards for a plan. */
  grows: "y" | "z"
  /** A street scene has sky and haze; a home on its own sits on the paper. */
  outdoors: boolean
  /** Metres each material moves when the home is taken apart: up, then out from its own side. */
  apart?: Record<string, [up: number, out: number]>
}

/** 285 px on the townhouse elevation is one 5.1 m wide home. */
const TOWNHOUSE_SCALE = 285 / 5.1
/** The floor plan is drawn at 60 px to the metre. */
const PLAN = 60

const PLAN_SHEET: Rig["drawing"] = {
  width: 980,
  height: 740,
  metres: { width: 980 / PLAN, height: 740 / PLAN },
  centre: [0, 0, 0],
  lies: "flat",
}

/** An elevation sheet: 1520 by 820, with the ground line at 640. `middle` is x = 0 on the sheet. */
function elevation(pxPerMetre: number, middle = 760): Rig["drawing"] {
  return {
    width: 1520,
    height: 820,
    metres: { width: 1520 / pxPerMetre, height: 820 / pxPerMetre },
    centre: [(760 - middle) / pxPerMetre, (640 - 410) / pxPerMetre, 0],
    lies: "upright",
  }
}

type Size = { half: number; depth: number; height: number; garden: number; out?: number }

/** Views around a home on its street, worked out from its size. The front wall is at z = 0. */
function onStreet({ half, depth, height, garden, out = 1.5 }: Size, drawing: Rig["drawing"]): Rig {
  return {
    start: "street",
    views: {
      street: { azimuth: -32, elevation: -3, margin: 1.08, box: { min: [-half - 0.2, 0, -4], max: [half + 0.2, height, out] } },
      aerial: { azimuth: -36, elevation: 31, margin: 1.02, box: { min: [-half - 1.4, 0, -depth], max: [half + 1.4, height * 0.9, 5.5] } },
      garden: { azimuth: -154, elevation: 26, margin: 1, box: { min: [-half - 0.6, 0, -garden + 2], max: [half + 0.6, height * 0.9, -depth * 0.5] } },
      apart: { azimuth: -38, elevation: 16, margin: 1, box: { min: [-half - 0.8, 0, -depth - 1], max: [half + 0.8, height + 5.5, 4] } },
    },
    keepOut: { min: [-half - 1.6, 0, -depth - 1.4], max: [half + 1.6, height + 0.9, 3.4] },
    eyeLevel: 1.6,
    // From the side and the back the camera stays above the neighbours' roofs and trees.
    lowest: 20,
    highest: 78,
    nearest: 0,
    drawing,
  }
}

const lift = (up: number): Stage["apart"] => ({
  roof: [up, 0],
  solar: [up + 0.5, 0],
  trim: [up * 0.72, 0],
  clad: [up * 0.42, 0],
  joinery: [0, 2.4],
  glass: [0, 2.4],
  garage: [0, 3],
  door: [0, 3],
})

/** Standing eye height for the walk through the rooms. */
const EYE = 1.52

export const STAGES: Partial<Record<`${HomeId}-${SceneId}`, Stage>> = {
  "townhouses-outside": {
    grows: "z",
    outdoors: true,
    apart: lift(5.4),
    rig: {
      ...onStreet({ half: 10.4, depth: 11.2, height: 8.6, garden: 17.6, out: 1 }, elevation(TOWNHOUSE_SCALE, 700)),
      views: {
        street: { azimuth: -34, elevation: -3, margin: 1.04, box: { min: [-10.4, 0, -4], max: [10.4, 8.6, 1] } },
        aerial: { azimuth: -36, elevation: 31, margin: 1, box: { min: [-11.5, 0, -11.2], max: [11.5, 8, 6] } },
        garden: { azimuth: -158, elevation: 27, margin: 1, box: { min: [-10.6, 0, -17.6], max: [10.6, 7.5, -6] } },
        apart: { azimuth: -38, elevation: 16, margin: 1, box: { min: [-11, 0, -12], max: [11, 14, 5] } },
      },
    },
  },
  "family-outside": { grows: "z", outdoors: true, apart: lift(4.6), rig: onStreet({ half: 6.4, depth: 9, height: 7.5, garden: 20, out: 1.9 }, elevation(64)) },
  "duplex-outside": { grows: "z", outdoors: true, apart: lift(4.4), rig: onStreet({ half: 7.2, depth: 11.9, height: 6.4, garden: 20.5, out: 0.6 }, elevation(64)) },
  "small-outside": { grows: "z", outdoors: true, apart: lift(3.2), rig: onStreet({ half: 5.2, depth: 6, height: 4.4, garden: 14, out: 2.4 }, elevation(84)) },
  "apartments-outside": { grows: "z", outdoors: true, apart: { ...lift(3.6), clad: [2.6, 0], timber: [0, 2.4] }, rig: onStreet({ half: 10.7, depth: 11, height: 9.8, garden: 19, out: 1.7 }, elevation(46)) },
  "home-outside": {
    // The plan's bottom wall faces the street, so the sheet lies with its middle under the home's.
    grows: "y",
    outdoors: true,
    apart: lift(3.6),
    rig: onStreet({ half: 8.4, depth: 10, height: 4.9, garden: 19, out: 0.8 }, { ...PLAN_SHEET, centre: [0, 0, -5] }),
  },
  "home-open": {
    grows: "y",
    outdoors: false,
    apart: { wall: [2.4, 0], render: [2.4, 0], cap: [2.4, 0], skirt: [2.4, 0], joinery: [2.4, 0], glass: [2.4, 0], idoor: [2.4, 0] },
    rig: {
      start: "whole",
      views: {
        whole: { azimuth: -28, elevation: 52, margin: 1.02, box: { min: [-7.2, 0, -5.2], max: [7.2, 1.5, 5.2] } },
        plan: { azimuth: 0, elevation: 89, margin: 1.04, box: { min: [-7.2, 0, -5.2], max: [7.2, 1.5, 5.2] } },
        kitchen: { azimuth: -52, elevation: 38, margin: 1, box: { min: [-4.4, 0, -4.6], max: [1, 1, 0.9] } },
        bath: { azimuth: -14, elevation: 60, margin: 1.05, box: { min: [0.9, 0, -0.1], max: [4.1, 0.8, 2.6] } },
        room3: { azimuth: 20, elevation: 56, margin: 1.05, box: { min: [-2.1, 0, 1], max: [1.1, 1, 5] } },
        apart: { azimuth: -28, elevation: 36, margin: 1.02, box: { min: [-7.2, 0, -5.2], max: [7.2, 4, 5.2] } },
      },
      lowest: 14,
      highest: 89,
      nearest: 3,
      farthestFrom: "whole",
      drawing: PLAN_SHEET,
    },
  },
  "home-inside": {
    grows: "y",
    outdoors: true,
    walk: {
      start: "living",
      eye: EYE,
      half: { x: 7, z: 5 },
      // Where to stand and what to look at, in metres from the middle of the home.
      spots: {
        living: { at: [-2.2, 0.55], look: [-5.6, -3.6] },
        kitchen: { at: [-4.4, -0.3], look: [0.4, -2.3] },
        room1: { at: [6.4, -0.6], look: [2.6, -3.8] },
        room2: { at: [-2.6, 4.5], look: [-6, 2] },
        room3: { at: [0.5, 4.6], look: [-1.4, 1.8] },
        bath: { at: [3.6, 0.35], look: [1.6, 2.2] },
        entry: { at: [6.3, 3.9], look: [2.6, 3.0] },
      },
    },
  },
}

/** Surfaces the buyer can't change. A material not listed uses the picture with its own name. */
export const FIXED: Record<string, Surface> = {
  timber: { map: "fence" },
  deck: { map: "floor", color: "#bfa58c" },
  solar: { color: "#161e2c" },
  render: { color: "#e2dfd8" },
  ground: { color: "#ececea" },
  cap: { color: "#4a4b4b" },
  skirt: { color: "#f1eee7" },
  ceiling: { color: "#f6f4ef" },
}

/** Colour is in the vertices, so these have no picture. */
export const PLAIN = new Set(["plain", "glass"])
