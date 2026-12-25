/**
 * Draws a sample home, with nothing around it, on a see-through canvas over a picture of a real
 * place: the visitor's own photo or Google Street View. The home is to scale; the camera is set to
 * match the picture (height, tilt, lens and, in Street View, the way it faces).
 */
import * as THREE from "three"

import { finishOf, homes3dBase, sceneOf, type HomeDesign, type Selection } from "@/content/v4/homes-3d"

import { loadHome } from "./model"
import type { Surface } from "./setup"

/** Where the home stands, seen from the camera. Metres, and degrees to the right. */
export type Place = { ahead: number; across: number; turn: number }

/** How the picture was taken. `heading` is a compass bearing; `towards` is the bearing "ahead" means. */
export type Lens = { height: number; pitch: number; fov: number; heading: number; towards: number }

export type Overlay = {
  setPlace: (place: Place) => void
  setLens: (lens: Lens) => void
  setSelection: (selection: Selection) => Promise<void>
  /** The place on the ground under this point of the canvas, or null above the horizon. */
  groundAt: (clientX: number, clientY: number) => { ahead: number; across: number } | null
  /** The picture with the home drawn on it. */
  save: (picture: HTMLImageElement) => Promise<Blob>
  dispose: () => void
}

const rad = THREE.MathUtils.degToRad

function surfacesFor(home: HomeDesign, selection: Selection): Record<string, Surface> {
  const surfaces: Record<string, Surface> = {}
  for (const part of home.parts) {
    const { map, color } = finishOf(part, selection)
    for (const mat of part.mats) surfaces[mat] = { map, color }
  }
  return surfaces
}

/** A soft dark patch, so the home sits on the ground instead of floating over it. */
function groundShadow(box: THREE.Box3) {
  const size = 96
  const width = box.max.x - box.min.x
  const depth = box.max.z - box.min.z
  const spread = 1.8
  const data = new Uint8Array(size * size * 4)
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = Math.max(0, Math.abs((i + 0.5) / size - 0.5) * (width + spread * 2) - width / 2 + 0.3)
      const z = Math.max(0, Math.abs((j + 0.5) / size - 0.5) * (depth + spread * 2) - depth / 2 + 0.3)
      const t = Math.min(1, Math.hypot(x, z) / spread)
      data[(j * size + i) * 4 + 3] = Math.round(150 * (1 - t) ** 2)
    }
  const texture = new THREE.DataTexture(data, size, size)
  texture.magFilter = THREE.LinearFilter
  texture.needsUpdate = true
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width + spread * 2, depth + spread * 2),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set((box.max.x + box.min.x) / 2, 0.005, (box.max.z + box.min.z) / 2)
  mesh.renderOrder = -1
  return mesh
}

export async function createOverlay(canvas: HTMLCanvasElement, home: HomeDesign, selection: Selection): Promise<Overlay> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)

  let surfaces = surfacesFor(home, selection)
  const model = await loadHome(homes3dBase, sceneOf(home, "outside").model, surfaces, Math.min(8, renderer.capabilities.getMaxAnisotropy())).catch(
    (error: unknown) => {
      renderer.dispose()
      throw error
    }
  )
  // The home and its driveway only: the street around it is the picture's.
  for (const piece of model.pieces) if (!piece.moves) piece.mesh.visible = piece.mat === "drive"

  const scene = new THREE.Scene()
  const stand = new THREE.Group()
  const shadow = groundShadow(new THREE.Box3().setFromObject(model.homes))
  stand.add(shadow, model.homes, model.site)
  scene.add(stand)
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 600)
  camera.rotation.order = "YXZ"

  let place: Place = { ahead: 20, across: 0, turn: 0 }
  let lens: Lens = { height: 1.6, pitch: 0, fov: 50, heading: 0, towards: 0 }
  let frame = 0
  let disposed = false

  function showChoices(next: Selection) {
    for (const { mesh, alt, moves } of model.pieces) {
      if (!alt || !moves) continue
      const [option, choice] = alt.split(":")
      mesh.visible = next.options[option] === choice
    }
  }

  function draw() {
    frame = 0
    if (disposed) return
    // x is east and -z is north, so a compass bearing turns clockwise.
    const t = rad(lens.towards)
    stand.position.set(
      Math.sin(t) * place.ahead + Math.cos(t) * place.across,
      0,
      -Math.cos(t) * place.ahead + Math.sin(t) * place.across
    )
    stand.rotation.y = rad(place.turn) - t
    camera.position.set(0, lens.height, 0)
    camera.rotation.set(rad(lens.pitch), -rad(lens.heading), 0)
    camera.fov = lens.fov
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  const invalidate = () => {
    if (!frame && !disposed) frame = requestAnimationFrame(draw)
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    if (frame) cancelAnimationFrame(frame)
    draw()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  showChoices(selection)
  resize()

  return {
    setPlace: (next) => {
      place = next
      invalidate()
    },
    setLens: (next) => {
      lens = next
      invalidate()
    },
    setSelection: async (next) => {
      const wanted = surfacesFor(home, next)
      const changed = Object.keys(wanted).filter((m) => wanted[m].map !== surfaces[m].map || wanted[m].color !== surfaces[m].color)
      surfaces = wanted
      showChoices(next)
      invalidate()
      await Promise.all(changed.map((m) => model.setSurface(m, wanted[m])))
      invalidate()
    },
    groundAt: (clientX, clientY) => {
      const box = canvas.getBoundingClientRect()
      const point = new THREE.Vector3(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2, 0.5)
      camera.updateMatrixWorld()
      const way = point.unproject(camera).sub(camera.position)
      if (way.y > -0.004 * way.length()) return null
      const far = camera.position.y / -way.y
      const t = rad(lens.towards)
      const x = way.x * far
      const z = way.z * far
      return { ahead: Math.sin(t) * x - Math.cos(t) * z, across: Math.cos(t) * x + Math.sin(t) * z }
    },
    save: async (picture) => {
      const sheet = document.createElement("canvas")
      sheet.width = picture.naturalWidth
      sheet.height = picture.naturalHeight
      const ctx = sheet.getContext("2d")
      if (!ctx) throw new Error("Save: no 2D canvas")
      ctx.drawImage(picture, 0, 0)
      // Drawn and copied in one go: the canvas is cleared once the browser shows it.
      draw()
      ctx.drawImage(canvas, 0, 0, sheet.width, sheet.height)
      return new Promise((resolve, reject) =>
        sheet.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Save: no picture"))), "image/jpeg", 0.92)
      )
    },
    dispose: () => {
      disposed = true
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect()
      shadow.geometry.dispose()
      shadow.material.map?.dispose()
      shadow.material.dispose()
      model.dispose()
      renderer.dispose()
    },
  }
}
