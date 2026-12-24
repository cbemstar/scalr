/**
 * The three.js half of the /renders 3D demo: loads the townhouses, lines the elevation drawing up
 * with their front walls and draws only when something changes. Loaded on demand by index.tsx, so
 * three.js never reaches visitors who don't open the model.
 *
 * `build` runs from 0 (the flat drawing) to 1 (the finished homes): the front walls start pressed
 * flat behind the drawing and pull back to their real depth as the drawing fades.
 */
import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"

import {
  FOV,
  cameraPosition,
  clamp,
  DRAWING,
  drawingPlane,
  drawingPose,
  mixPose,
  nearestTurn,
  orbit,
  ramp,
  viewPose,
  zoom,
  type Pose,
  type ViewId,
} from "./camera"

export type HomesScene = {
  /** Plays the drawing into the finished homes. */
  play: () => void
  setBuild: (build: number) => void
  goTo: (view: ViewId) => void
  /** Turns the model by this many degrees. */
  turn: (degrees: number) => void
  /** Below 1 moves closer, above 1 moves away. */
  zoomBy: (factor: number) => void
  dispose: () => void
}

type Options = {
  canvas: HTMLCanvasElement
  modelSrc: string
  drawingSrc: string
  reducedMotion: boolean
  onBuild: (build: number) => void
  /** The visitor turned or zoomed the model, so it is no longer on one of the set views. */
  onMoved: () => void
  onLost: () => void
}

const PLAY_MS = 2600
const MOVE_MS = 900

/** The SVG has only a viewBox; some browsers won't draw one to a canvas without a set size. */
async function loadDrawing(src: string): Promise<THREE.CanvasTexture> {
  const res = await fetch(src)
  if (!res.ok) throw new Error(`Drawing: ${res.status}`)
  const scale = 1.5
  const width = DRAWING.width * scale
  const height = DRAWING.height * scale
  const svg = (await res.text()).replace("<svg ", `<svg width="${width}" height="${height}" `)
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const sheet = document.createElement("canvas")
    sheet.width = width
    sheet.height = height
    const ctx = sheet.getContext("2d")
    if (!ctx) throw new Error("Drawing: no 2D canvas")
    ctx.drawImage(img, 0, 0, width, height)
    const texture = new THREE.CanvasTexture(sheet)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function createHomesScene(options: Options): Promise<HomesScene> {
  const { canvas, reducedMotion, onBuild, onMoved, onLost } = options

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false

  const [gltf, drawingTexture] = await Promise.all([
    new GLTFLoader().loadAsync(options.modelSrc),
    loadDrawing(options.drawingSrc),
  ]).catch((error: unknown) => {
    renderer.dispose()
    throw error
  })

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400)

  const homes = gltf.scene.getObjectByName("homes")
  const site = gltf.scene.getObjectByName("site")
  if (!homes || !site) {
    renderer.dispose()
    throw new Error("Model: homes or site missing")
  }

  // Matt surfaces, like a card model; the windows let the curtains show through.
  const materials = new Map<string, THREE.Material>()
  gltf.scene.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return
    const source = node.material as THREE.MeshStandardMaterial
    const isGlass = source.name === "glass"
    let material = materials.get(source.name)
    if (!material) {
      material = isGlass
        ? new THREE.MeshLambertMaterial({ color: "#7f9dab", transparent: true, opacity: 0.45, depthWrite: false })
        : new THREE.MeshLambertMaterial({ color: source.color })
      materials.set(source.name, material)
    }
    node.material = material
    node.castShadow = !isGlass
    node.receiveShadow = !isGlass
  })

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(36.4, 0.5, 22.9),
    new THREE.MeshLambertMaterial({ color: "#dfe2da" })
  )
  base.position.set(0, -0.25, -3.95)
  base.receiveShadow = true
  site.add(base)
  scene.add(gltf.scene)

  const drawing = new THREE.Mesh(
    new THREE.PlaneGeometry(drawingPlane.width, drawingPlane.height),
    new THREE.MeshBasicMaterial({ map: drawingTexture, transparent: true, depthTest: false, depthWrite: false })
  )
  drawing.position.set(drawingPlane.x, drawingPlane.y, 0.02)
  drawing.renderOrder = 10
  scene.add(drawing)

  scene.add(new THREE.HemisphereLight("#ffffff", "#dcd8ce", 2))
  const sun = new THREE.DirectionalLight("#fffaf2", 2.1)
  sun.position.set(-20, 34, 22)
  sun.target.position.set(0, 0, -4)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.03
  sun.shadow.bias = -0.0005
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 5, far: 90 })
  scene.add(sun, sun.target)

  // ─── State ────────────────────────────────────────────────
  let aspect = 1
  let build = 0
  let view: ViewId = "street"
  let baseDistance = 1
  let pose: Pose = viewPose(view, aspect)
  let move: { from: Pose; to: Pose; start: number } | null = null
  let playStart: number | null = null
  let frame = 0
  let disposed = false

  function applyBuild() {
    homes!.scale.z = Math.max(0.002, ramp(build, 0.12, 0.7))
    const grown = ramp(build, 0.55, 0.95)
    site!.visible = grown > 0
    site!.scale.y = Math.max(0.002, grown)
    const paper = 1 - ramp(build, 0.1, 0.5)
    drawing.visible = paper > 0
    drawing.material.opacity = paper
    renderer.shadowMap.needsUpdate = true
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
    const shown = build < 1 ? mixPose(drawingPose(aspect), nearestTurn(0, pose), ramp(build, 0.15, 1)) : pose
    camera.position.set(...cameraPosition(shown))
    camera.lookAt(...shown.target)
    renderer.render(scene, camera)
    if (playStart !== null || move) invalidate()
  }

  function invalidate() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw)
  }

  function resize() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return
    const zoomed = pose.distance / baseDistance
    aspect = width / height
    renderer.setSize(width, height, false)
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    move = null
    baseDistance = viewPose(view, aspect).distance
    pose = { ...pose, distance: baseDistance * zoomed }
    invalidate()
  }

  function setBuild(next: number) {
    playStart = null
    build = clamp(next, 0, 1)
    applyBuild()
    invalidate()
  }

  function play(from = 0) {
    if (reducedMotion) {
      setBuild(1)
      onBuild(1)
      return
    }
    playStart = performance.now() - from * PLAY_MS
    invalidate()
  }

  function goTo(next: ViewId) {
    view = next
    const to = viewPose(next, aspect)
    baseDistance = to.distance
    if (reducedMotion || build < 1) {
      move = null
      pose = to
    } else {
      move = { from: pose, to: nearestTurn(pose.azimuth, to), start: performance.now() }
    }
    // A set view is a view of the finished homes, so carry the build on to the end.
    if (build < 1 && playStart === null) play(build)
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

  // ─── Drag to turn, pinch to zoom ──────────────────────────
  // `touch-action: pan-y` on the canvas keeps an up or down swipe scrolling the page.
  const pointers = new Map<number, { x: number; y: number }>()
  const spread = () => {
    const [a, b] = [...pointers.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }

  function onPointerDown(e: PointerEvent) {
    if (e.pointerType === "mouse" && e.button !== 0) return
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    canvas.setPointerCapture(e.pointerId)
  }
  function onPointerMove(e: PointerEvent) {
    const last = pointers.get(e.pointerId)
    if (!last) return
    const before = spread()
    const dx = e.clientX - last.x
    const dy = e.clientY - last.y
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 1) {
      if (dx || dy) byHand((p) => orbit(p, -dx * 0.3, dy * 0.2))
    } else if (pointers.size === 2 && before > 0) {
      const after = spread()
      if (after > 0) byHand((p) => zoom(p, before / after, baseDistance))
    }
  }
  function onPointerEnd(e: PointerEvent) {
    pointers.delete(e.pointerId)
  }
  /** A plain scroll wheel keeps scrolling the page; pinching a trackpad arrives as ctrl + wheel. */
  function onWheel(e: WheelEvent) {
    if (!e.ctrlKey) return
    e.preventDefault()
    byHand((p) => zoom(p, Math.exp(clamp(e.deltaY, -40, 40) * 0.01), baseDistance))
  }
  function onContextLost(e: Event) {
    e.preventDefault()
    if (!disposed) onLost()
  }

  canvas.addEventListener("pointerdown", onPointerDown)
  canvas.addEventListener("pointermove", onPointerMove)
  canvas.addEventListener("pointerup", onPointerEnd)
  canvas.addEventListener("pointercancel", onPointerEnd)
  canvas.addEventListener("wheel", onWheel, { passive: false })
  canvas.addEventListener("webglcontextlost", onContextLost)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)

  baseDistance = pose.distance
  resize()
  applyBuild()
  // First picture now, so the canvas can replace the drawing under it without a blink.
  if (frame) cancelAnimationFrame(frame)
  draw(performance.now())

  return {
    play: () => play(),
    setBuild,
    goTo,
    turn: (degrees) => {
      if (reducedMotion || build < 1) return byHand((p) => orbit(p, degrees, 0))
      move = { from: pose, to: orbit(move?.to ?? pose, degrees, 0), start: performance.now() }
      onMoved()
      invalidate()
    },
    zoomBy: (factor) => byHand((p) => zoom(p, factor, baseDistance)),
    dispose: () => {
      disposed = true
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerup", onPointerEnd)
      canvas.removeEventListener("pointercancel", onPointerEnd)
      canvas.removeEventListener("wheel", onWheel)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      scene.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return
        node.geometry.dispose()
        for (const m of Array.isArray(node.material) ? node.material : [node.material]) m.dispose()
      })
      drawingTexture.dispose()
      sun.shadow.map?.dispose()
      renderer.dispose()
    },
  }
}
