/**
 * The three.js half of the 3D homes: grows a home out of its drawing, changes finishes and choices,
 * takes it apart, and draws only when something changes. Loaded on demand by studio.tsx, so
 * three.js never reaches visitors who don't open a model.
 *
 * A scene is either seen from around it (a `rig`) or stood in (a `walk`): there the visitor looks
 * around by dragging and walks by tapping the floor.
 *
 * `build` runs from 0 (the flat drawing) to 1 (the finished home): the home starts pressed flat
 * against its drawing and grows to full depth or height as the drawing fades.
 */
import * as THREE from "three"

import { finishOf, homes3dBase, inScene, type HomeDesign, type HomeScene as SceneEntry, type Selection } from "@/content/v4/homes-3d"

import {
  FOV,
  cameraPosition,
  clamp,
  drawingPose,
  farthest,
  insideFov,
  lookAround,
  lookTarget,
  mixPose,
  mixStand,
  nearestTurn,
  orbit,
  ramp,
  settle,
  standAt,
  stepBy,
  viewPose,
  zoom,
  type Pose,
  type Rig,
  type Stand,
} from "./camera"
import { makeFloorMap, type FloorMap } from "./floor-map"
import { loadHome, type Piece } from "./model"
import { STAGES, type Surface } from "./setup"

/** What the visitor tapped on the model: a part with finishes, or an optional piece. */
export type Picked = { kind: "part" | "option"; id: string }

export type HomeScene = {
  /** Plays the drawing into the finished home. */
  play: () => void
  setBuild: (build: number) => void
  goTo: (view: string) => void
  /** Turns the model by this many degrees. */
  turn: (degrees: number) => void
  /** Below 1 moves closer, above 1 moves away. Inside, that is a step forwards or back. */
  zoomBy: (factor: number) => void
  /** Shows these finishes and choices. Resolves once any new pictures are on screen. */
  setSelection: (selection: Selection) => Promise<void>
  /** 0 whole, 1 fully apart. */
  setApart: (apart: number) => void
  /** Leaves one part in colour and turns the rest to plain card; null brings everything back. */
  showOnly: (partId: string | null) => void
  /** Points out a part for a moment. */
  pointOut: (partId: string) => void
  dispose: () => void
}

type Options = {
  canvas: HTMLCanvasElement
  home: HomeDesign
  scene: SceneEntry
  selection: Selection
  reducedMotion: boolean
  onBuild: (build: number) => void
  /** The visitor turned or zoomed the model, so it is no longer on one of the set views. */
  onMoved: () => void
  onPick: (picked: Picked) => void
  onLost: () => void
}

/** The colour of the drawing's sheet and of the frame around it. */
const PAPER = "#f6f6f4"
const PLAY_MS = 3200
const MOVE_MS = 900
const FADE_MS = 260
const POINT_MS = 520
/** Walking pace between two places, and the longest a walk may take. */
const WALK_MS_PER_METRE = 420
const WALK_MS = 1600
/** A press that moves less than this, in pixels, is a tap and not a turn. */
const TAP = 6

/** The SVG has only a viewBox; some browsers won't draw one to a canvas without a set size. */
async function loadDrawing(src: string, sheet: Rig["drawing"]): Promise<THREE.CanvasTexture> {
  const res = await fetch(src)
  if (!res.ok) throw new Error(`Drawing: ${res.status}`)
  const scale = 2000 / sheet.width
  const width = Math.round(sheet.width * scale)
  const height = Math.round(sheet.height * scale)
  const svg = (await res.text()).replace("<svg ", `<svg width="${width}" height="${height}" `)
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Drawing: no 2D canvas")
    ctx.drawImage(img, 0, 0, width, height)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** The finish on each material that can change in this scene. Inside, built-in timber isn't the front door. */
function surfacesFor(home: HomeDesign, scene: SceneEntry, selection: Selection): Record<string, Surface> {
  const surfaces: Record<string, Surface> = {}
  for (const part of inScene(home.parts, scene.id)) {
    const { map, color } = finishOf(part, selection)
    for (const mat of part.mats) surfaces[mat] = { map, color }
  }
  return surfaces
}

const sameSurface = (a: Surface, b: Surface) => a.map === b.map && a.color === b.color

const INSIDE_RIG: Rig = {
  start: "",
  views: { "": { azimuth: 0, elevation: 20, margin: 1, box: { min: [-7, 0, -5], max: [7, 2, 5] } } },
  lowest: 0,
  highest: 80,
  nearest: 0,
  drawing: { width: 1, height: 1, metres: { width: 1, height: 1 }, centre: [0, 0, 0], lies: "flat" },
}

export async function createHomeScene(options: Options): Promise<HomeScene> {
  const { canvas, home, reducedMotion, onBuild, onMoved, onPick, onLost } = options
  const stage = STAGES[`${home.id}-${options.scene.id}`]
  if (!stage || (!stage.rig && !stage.walk)) throw new Error(`No stage for ${home.id} ${options.scene.id}`)
  const { grows, outdoors, walk } = stage
  // Inside there is nothing to orbit or grow; this stand-in keeps one code path for both.
  const rig: Rig = stage.rig ?? INSIDE_RIG

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(PAPER)

  let surfaces = surfacesFor(home, options.scene, options.selection)
  const [model, drawingTexture] = await Promise.all([
    loadHome(homes3dBase, options.scene.model, surfaces, Math.min(8, renderer.capabilities.getMaxAnisotropy())),
    walk ? null : loadDrawing(home.drawing.src, rig.drawing),
  ]).catch((error: unknown) => {
    renderer.dispose()
    throw error
  })
  const { homes, pieces } = model

  const scene = new THREE.Scene()
  if (outdoors) {
    scene.background = model.sky
    scene.fog = new THREE.Fog("#b0bbb6", 65, 165)
  }
  scene.add(homes, model.site)
  const camera = new THREE.PerspectiveCamera(FOV, 1, walk ? 0.05 : 0.3, 400)

  // The sheet the drawing is on: blank paper out to every edge, then the drawing itself, both
  // painted over everything until they fade.
  const overlay = { transparent: true, depthTest: false, depthWrite: false, fog: false }
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: PAPER, ...overlay }))
  paper.renderOrder = 9
  const drawing = new THREE.Mesh(
    new THREE.PlaneGeometry(rig.drawing.metres.width, rig.drawing.metres.height),
    new THREE.MeshBasicMaterial({ map: drawingTexture, ...overlay })
  )
  drawing.position.set(...rig.drawing.centre)
  drawing.renderOrder = 10
  if (rig.drawing.lies === "flat") {
    paper.rotation.x = -Math.PI / 2
    drawing.rotation.x = -Math.PI / 2
  }
  if (!walk) scene.add(paper, drawing)

  // ─── State ────────────────────────────────────────────────
  let aspect = 1
  let build = walk ? 1 : 0
  let view = rig.start
  let stand: Stand = walk ? standAt(walk, walk.start) : { x: 0, z: 0, yaw: 0, pitch: 0 }
  let stroll: { from: Stand; to: Stand; start: number; ms: number } | null = null
  let limit = 1
  let viewDistance = 1
  let pose: Pose = viewPose(rig, view, aspect)
  let move: { from: Pose; to: Pose; start: number } | null = null
  let playStart: number | null = null
  let frame = 0
  let disposed = false
  let floorMap: FloorMap | null = null

  /** Which part each material belongs to, and how far it is faded towards plain card. */
  const partOf = new Map(inScene(home.parts, options.scene.id).flatMap((p) => p.mats.map((mat) => [mat, p.id] as const)))
  const mats = [...new Set(pieces.map((p) => p.mat))]
  const fades = new Map(mats.map((mat) => [mat, { from: 0, to: 0, now: 0 }]))
  let fadeStart: number | null = null
  let only: string | null = null
  let pointing: ReturnType<typeof setTimeout> | null = null

  function applyBuild() {
    homes.scale[grows] = Math.max(0.002, ramp(build, 0.12, 0.75))
    const sheet = 1 - ramp(build, 0.08, 0.5)
    paper.visible = sheet > 0
    drawing.visible = sheet > 0
    paper.material.opacity = sheet
    drawing.material.opacity = sheet
  }

  function applyChoices(selection: Selection) {
    for (const { mesh, alt } of pieces) {
      if (!alt) continue
      const [option, choice] = alt.split(":")
      mesh.visible = selection.options[option] === choice
    }
    floorMap = null
  }

  function draw(now: number) {
    frame = 0
    if (disposed) return
    if (playStart !== null) {
      build = clamp((now - playStart) / PLAY_MS, 0, 1)
      if (build >= 1) playStart = null
      applyBuild()
      onBuild(build)
    }
    if (move) {
      const t = clamp((now - move.start) / MOVE_MS, 0, 1)
      pose = mixPose(move.from, move.to, ramp(t, 0, 1))
      if (t >= 1) move = null
    }
    if (fadeStart !== null) {
      const t = reducedMotion ? 1 : clamp((now - fadeStart) / FADE_MS, 0, 1)
      for (const [mat, fade] of fades) {
        fade.now = fade.from + (fade.to - fade.from) * t
        model.setFade(mat, fade.now)
      }
      if (t >= 1) fadeStart = null
    }
    if (walk) {
      if (stroll) {
        const t = clamp((now - stroll.start) / stroll.ms, 0, 1)
        stand = mixStand(stroll.from, stroll.to, ramp(t, 0, 1))
        if (t >= 1) stroll = null
      }
      camera.position.set(stand.x, walk.eye, stand.z)
      camera.lookAt(...lookTarget(stand, walk.eye))
      renderer.render(scene, camera)
      if (stroll || fadeStart !== null) invalidate()
      return
    }
    const shown =
      build < 1 ? mixPose(drawingPose(rig, aspect), nearestTurn(0, pose), ramp(build, 0.15, 1)) : settle(rig, pose)
    camera.position.set(...cameraPosition(shown))
    camera.lookAt(...shown.target)
    renderer.render(scene, camera)
    if (playStart !== null || move || fadeStart !== null) invalidate()
  }

  function invalidate() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw)
  }

  function measure() {
    viewDistance = viewPose(rig, view, aspect).distance
    limit = farthest(rig, view, aspect)
  }

  function resize() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return
    const zoomed = pose.distance / viewDistance
    aspect = width / height
    renderer.setSize(width, height, false)
    camera.aspect = aspect
    if (walk) camera.fov = insideFov(aspect)
    camera.updateProjectionMatrix()
    move = null
    measure()
    pose = { ...pose, distance: viewDistance * zoomed }
    // Straight away: the canvas is blank after a resize, and a frame's wait would flash.
    if (frame) cancelAnimationFrame(frame)
    draw(performance.now())
  }

  function setBuild(next: number) {
    playStart = null
    build = clamp(next, 0, 1)
    applyBuild()
    invalidate()
  }

  function play(from = 0) {
    if (reducedMotion || walk) {
      setBuild(1)
      onBuild(1)
      return
    }
    playStart = performance.now() - from * PLAY_MS
    invalidate()
  }

  function strollTo(to: Stand) {
    const far = Math.hypot(to.x - stand.x, to.z - stand.z)
    if (reducedMotion) stand = to
    else stroll = { from: stand, to, start: performance.now(), ms: Math.min(WALK_MS, Math.max(420, far * WALK_MS_PER_METRE)) }
    invalidate()
  }

  function goTo(next: string) {
    if (walk) {
      // A set view can be the other side of a wall, so arrive there rather than walk through it.
      stroll = null
      stand = standAt(walk, next)
      invalidate()
      return
    }
    view = next
    const to = viewPose(rig, next, aspect)
    measure()
    if (reducedMotion || build < 1) {
      move = null
      pose = to
    } else {
      move = { from: pose, to: nearestTurn(pose.azimuth, to), start: performance.now() }
    }
    // A set view is a view of the finished home, so carry the build on to the end.
    if (build < 1 && playStart === null) play(build)
    invalidate()
  }

  /** Moves the visitor inside, by hand. */
  function onFoot(to: Stand, glide = false) {
    onMoved()
    if (glide) return strollTo(to)
    stroll = null
    stand = to
    invalidate()
  }

  /** Any hand on the model finishes the build first, then moves it. */
  function byHand(change: (p: Pose) => Pose) {
    move = null
    if (build < 1) {
      setBuild(1)
      onBuild(1)
    }
    pose = change(pose)
    onMoved()
    invalidate()
  }

  function fadeAllBut(partId: string | null, amount: number) {
    for (const [mat, fade] of fades) {
      fade.from = fade.now
      fade.to = partId === null || partOf.get(mat) === partId ? 0 : amount
    }
    fadeStart = performance.now()
    invalidate()
  }

  function stopPointing() {
    if (pointing) clearTimeout(pointing)
    pointing = null
  }

  // ─── Walking: keep clear of walls and furniture ───────────
  /** Worked out when first needed, and again after a choice moves the furniture. */
  function floor(): FloorMap {
    floorMap ??= makeFloorMap(
      pieces
        .filter((p) => p.moves && p.mesh.visible)
        .map(({ mesh }) => ({
          position: mesh.geometry.getAttribute("position").array as Float32Array,
          index: mesh.geometry.getIndex()?.array ?? [],
        })),
      walk?.half ?? { x: 1, z: 1 }
    )
    return floorMap
  }

  /** Walks forwards (or back, when negative) up to this far, stopping short of what's in the way. */
  function walkAhead(metres: number) {
    const from = stroll?.to ?? stand
    const start = floor().near(from.x, from.z) ?? from
    const way = stepBy({ ...from, x: 0, z: 0 }, Math.sign(metres))
    const free = floor().ahead(start.x, start.z, way.x, way.z, Math.abs(metres))
    if (free > 0.05) onFoot(stepBy({ ...from, ...start }, Math.sign(metres) * free), true)
  }

  // ─── Tap to pick a part ───────────────────────────────────
  const ray = new THREE.Raycaster()
  function pickAt(x: number, y: number): Picked | null {
    const box = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new THREE.Vector2(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2),
      camera
    )
    const seen = new Map<THREE.Object3D, Piece>(pieces.filter((p) => p.mesh.visible).map((p) => [p.mesh, p]))
    for (const hit of ray.intersectObjects([...seen.keys()], false)) {
      const piece = seen.get(hit.object)
      if (walk && piece && (hit.face?.normal.y ?? 0) > 0.9 && hit.point.y < 0.05) {
        const spot = floor().near(hit.point.x, hit.point.z)
        if (spot) onFoot({ ...stand, ...spot }, true)
        return null
      }
      // Look through the glass at what's behind it, or the frame around it.
      if (!piece || piece.mat === "glass") continue
      const part = partOf.get(piece.mat)
      if (part) return { kind: "part", id: part }
      if (piece.alt) return { kind: "option", id: piece.alt.split(":")[0] }
      return null
    }
    return null
  }

  // ─── Drag to turn, pinch to zoom ──────────────────────────
  // `touch-action: pan-y` on the canvas keeps an up or down swipe scrolling the page.
  const pointers = new Map<number, { x: number; y: number }>()
  let press: { x: number; y: number; still: boolean } | null = null
  const spread = () => {
    const [a, b] = [...pointers.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }

  function onPointerDown(e: PointerEvent) {
    if (e.pointerType === "mouse" && e.button !== 0) return
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    press = { x: e.clientX, y: e.clientY, still: pointers.size === 1 }
    canvas.setPointerCapture(e.pointerId)
  }
  function onPointerMove(e: PointerEvent) {
    const last = pointers.get(e.pointerId)
    if (!last) return
    if (press?.still) {
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < TAP) return
      press.still = false
    }
    const before = spread()
    const dx = e.clientX - last.x
    const dy = e.clientY - last.y
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (walk) {
      if (pointers.size === 1 && (dx || dy)) {
        const degrees = camera.fov / Math.max(1, canvas.clientHeight)
        onFoot(lookAround(stand, dx * degrees, dy * degrees))
      }
      return
    }
    if (pointers.size === 1) {
      if (dx || dy) byHand((p) => orbit(rig, p, -dx * 0.3, dy * 0.2))
    } else if (pointers.size === 2 && before > 0) {
      const after = spread()
      if (after > 0) byHand((p) => zoom(rig, p, before / after, limit))
    }
  }
  function onPointerUp(e: PointerEvent) {
    if (press?.still && pointers.has(e.pointerId) && build >= 1) {
      const picked = pickAt(e.clientX, e.clientY)
      if (picked) onPick(picked)
    }
    onPointerCancel(e)
  }
  function onPointerCancel(e: PointerEvent) {
    pointers.delete(e.pointerId)
    if (pointers.size === 0) press = null
  }
  /** A plain scroll wheel keeps scrolling the page; pinching a trackpad arrives as ctrl + wheel. */
  function onWheel(e: WheelEvent) {
    // Full screen has no page behind it to scroll, so there the wheel moves the camera.
    if (!e.ctrlKey && !canvas.closest("[data-full-screen=true]")) return
    e.preventDefault()
    if (walk) return
    byHand((p) => zoom(rig, p, Math.exp(clamp(e.deltaY, -40, 40) * (e.ctrlKey ? 0.01 : 0.003)), limit))
  }
  function onContextLost(e: Event) {
    e.preventDefault()
    if (!disposed) onLost()
  }

  canvas.addEventListener("pointerdown", onPointerDown)
  canvas.addEventListener("pointermove", onPointerMove)
  canvas.addEventListener("pointerup", onPointerUp)
  canvas.addEventListener("pointercancel", onPointerCancel)
  canvas.addEventListener("wheel", onWheel, { passive: false })
  canvas.addEventListener("webglcontextlost", onContextLost)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)

  measure()
  pose = { ...pose, distance: viewDistance }
  applyBuild()
  applyChoices(options.selection)
  // First picture now, so the canvas can replace the drawing under it without a blink.
  resize()

  return {
    play: () => play(),
    setBuild,
    goTo,
    turn: (degrees) => {
      if (walk) return onFoot(lookAround(stroll?.to ?? stand, -degrees, 0), true)
      if (reducedMotion || build < 1) return byHand((p) => orbit(rig, p, degrees, 0))
      move = { from: pose, to: orbit(rig, move?.to ?? pose, degrees, 0), start: performance.now() }
      onMoved()
      invalidate()
    },
    zoomBy: (factor) => (walk ? walkAhead(factor < 1 ? 1.1 : -1.1) : byHand((p) => zoom(rig, p, factor, limit))),
    setSelection: async (selection) => {
      const next = surfacesFor(home, options.scene, selection)
      const changed = Object.keys(next).filter((mat) => !sameSurface(next[mat], surfaces[mat]))
      surfaces = next
      applyChoices(selection)
      invalidate()
      await Promise.all(
        changed.map(async (mat) => {
          await model.setSurface(mat, next[mat])
          invalidate()
        })
      )
    },
    setApart: (apart) => {
      const offsets = stage.apart ?? {}
      for (const { mesh, mat, side, moves } of pieces) {
        const [up, out] = (moves && offsets[mat]) || [0, 0]
        mesh.position.set(0, up * apart, out * (side || 1) * apart)
      }
      invalidate()
    },
    showOnly: (partId) => {
      stopPointing()
      only = partId
      fadeAllBut(partId, 1)
    },
    pointOut: (partId) => {
      if (only !== null || reducedMotion || build < 1) return
      stopPointing()
      fadeAllBut(partId, 0.75)
      pointing = setTimeout(() => {
        pointing = null
        fadeAllBut(null, 0)
      }, POINT_MS)
    },
    dispose: () => {
      disposed = true
      stopPointing()
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerup", onPointerUp)
      canvas.removeEventListener("pointercancel", onPointerCancel)
      canvas.removeEventListener("wheel", onWheel)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      model.dispose()
      for (const sheet of [paper, drawing]) {
        sheet.geometry.dispose()
        sheet.material.dispose()
      }
      drawingTexture?.dispose()
      renderer.dispose()
    },
  }
}
