/**
 * Reads a home's own compact model file and builds the three.js meshes. Sun, shadows, sky light and
 * bounced light are worked out ahead of time and stored with the model (a light map for the big
 * surfaces, vertex colours for the small ones), so a phone only has to draw it. Light is kept
 * apart from colour, which is what lets a buyer change a finish without lighting the home again.
 *
 * File (gzipped): "SC3D", header length, JSON header, then the arrays each batch points into.
 */
import * as THREE from "three"

import { FIXED, PLAIN, type Surface } from "./setup"

type Batch = {
  group: "homes" | "site" | "land"
  mat: string
  /** 1 when the batch uses the light map, 0 when its light is in the vertex colours. */
  lit: 0 | 1
  /** "option:choice" when the batch belongs to one choice, else "". */
  alt: string
  /** 1 front, -1 back, 0 not split. */
  side: -1 | 0 | 1
  verts: number
  count: number
  center: [number, number, number]
  scale: number
  uvScale: number
  colorScale: number
  position: number
  uv: number
  uv1?: number
  color: number
  wide: 0 | 1
  index: number
}

type Header = { lightScale: number; batches: Batch[] }

export type Piece = { mesh: THREE.Mesh; mat: string; alt: string; side: number; moves: boolean }

export type HomeModel = {
  homes: THREE.Group
  site: THREE.Group
  pieces: Piece[]
  sky: THREE.Texture
  /** Puts a finish on a material. Resolves once its picture is on screen. */
  setSurface: (mat: string, surface: Surface) => Promise<void>
  /** Turns a material into plain card (1), so the others stand out, or back to its finish (0). */
  setFade: (mat: string, fade: number) => void
  dispose: () => void
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

/** The host doesn't compress this file type on the way out, so the file is stored gzipped. */
async function unzip(file: ArrayBuffer): Promise<ArrayBuffer> {
  const start = new Uint8Array(file, 0, 2)
  if (start[0] !== 0x1f || start[1] !== 0x8b) return file
  return new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()
}

function readModel(file: ArrayBuffer): { header: Header; data: number } {
  const view = new DataView(file)
  if (view.getUint32(0, false) !== 0x53433344) throw new Error("Model: not a model file")
  const length = view.getUint32(4, true)
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 8, length))) as Header
  return { header, data: 8 + length }
}

type Fade = { value: number }

/**
 * Adds the "plain card" fade to a material. Where the finish is separate from the light, only the
 * finish fades; where both are in the vertex colours, the colour drains out instead.
 */
function fadeable(material: THREE.Material, colourInVertices: boolean): Fade {
  const fade: Fade = { value: 0 }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFade = fade
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uFade;")
    shader.fragmentShader = colourInVertices
      ? shader.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) * 0.5 + 0.175), uFade);`
        )
      : shader.fragmentShader.replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62), uFade);`
        )
  }
  material.customProgramCacheKey = () => `fade-${colourInVertices}`
  return fade
}

/**
 * `base` is the folder that holds the models and their surface pictures. `surfaces` gives the
 * finish each changeable material starts with; other pictures load when they're chosen.
 */
export async function loadHome(
  base: string,
  name: string,
  surfaces: Record<string, Surface>,
  anisotropy: number
): Promise<HomeModel> {
  const loader = new THREE.TextureLoader()
  const textures = new Map<string, Promise<THREE.Texture>>()
  let disposed = false

  function picture(file: string, tiled: boolean) {
    let made = textures.get(file)
    if (!made) {
      made = loader.loadAsync(`${base}/${file}.webp`).then((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = anisotropy
        if (tiled) {
          texture.wrapS = THREE.RepeatWrapping
          texture.wrapT = THREE.RepeatWrapping
        }
        if (disposed) texture.dispose()
        return texture
      })
      // A picture that failed can be asked for again.
      made.catch(() => textures.delete(file))
      textures.set(file, made)
    }
    return made
  }

  const surfaceOf = (mat: string): Surface => surfaces[mat] ?? FIXED[mat] ?? { map: mat }

  const fetchModel = async () => {
    const res = await fetch(`${base}/${name}.sc3d`)
    if (!res.ok) throw new Error(`Model: ${res.status}`)
    return unzip(await res.arrayBuffer())
  }
  const [file, light, sky] = await Promise.all([fetchModel(), picture(`${name}-light`, false), picture("sky", false)])

  light.channel = 1
  light.generateMipmaps = false
  light.minFilter = THREE.LinearFilter
  sky.mapping = THREE.EquirectangularReflectionMapping
  sky.generateMipmaps = false
  sky.minFilter = THREE.LinearFilter

  // One white dot stands in where a finish is a flat colour, so changing finish never rebuilds a shader.
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
  white.colorSpace = THREE.SRGBColorSpace
  white.needsUpdate = true

  const { header, data } = readModel(file)
  const mats = [...new Set(header.batches.map((b) => b.mat))]
  const maps = new Map<string, THREE.Texture>()
  await Promise.all(
    mats
      .filter((mat) => !PLAIN.has(mat))
      .map(async (mat) => {
        const { map } = surfaceOf(mat)
        maps.set(mat, map ? await picture(map, mat !== "leaf") : white)
      })
  )

  const materials = new Map<string, THREE.Material>()
  const byMat = new Map<string, { material: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial; fade: Fade | null }[]>()

  const material = (batch: Batch) => {
    const key = `${batch.mat}-${batch.lit}`
    const known = materials.get(key)
    if (known) return known
    let made: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial
    let fade: Fade | null = null
    if (batch.mat === "glass") {
      made = new THREE.MeshStandardMaterial({
        color: "#ffffff",
        metalness: 1,
        roughness: 0.02,
        envMap: sky,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    } else if (batch.mat === "leaf") {
      made = new THREE.MeshBasicMaterial({
        map: maps.get("leaf"),
        vertexColors: true,
        alphaTest: 0.38,
        alphaToCoverage: true,
        side: THREE.DoubleSide,
      })
      fade = fadeable(made, true)
    } else {
      made = new THREE.MeshBasicMaterial({
        map: maps.get(batch.mat) ?? null,
        color: surfaceOf(batch.mat).color ?? "#ffffff",
        vertexColors: true,
        lightMap: batch.lit ? light : null,
        // The basic material divides light by pi.
        lightMapIntensity: Math.PI * header.lightScale,
      })
      fade = fadeable(made, batch.mat === "plain")
    }
    materials.set(key, made)
    byMat.set(batch.mat, [...(byMat.get(batch.mat) ?? []), { material: made, fade }])
    return made
  }

  const homes = new THREE.Group()
  const site = new THREE.Group()
  const pieces: Piece[] = []
  const geometries: THREE.BufferGeometry[] = []
  for (const batch of header.batches) {
    const at = (offset: number) => data + offset
    const geometry = new THREE.BufferGeometry()

    const packed = new Int16Array(file, at(batch.position), batch.verts * 3)
    const position = new Float32Array(packed.length)
    for (let i = 0; i < packed.length; i++) position[i] = (packed[i] / 32767) * batch.scale + batch.center[i % 3]
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3))

    const packedUv = new Uint16Array(file, at(batch.uv), batch.verts * 2)
    const uv = new Float32Array(packedUv.length)
    for (let i = 0; i < uv.length; i++) uv[i] = (packedUv[i] / 65535) * batch.uvScale
    geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2))

    if (batch.uv1 !== undefined) {
      geometry.setAttribute("uv1", new THREE.BufferAttribute(new Uint16Array(file, at(batch.uv1), batch.verts * 2), 2, true))
    }

    const packedColor = new Uint8Array(file, at(batch.color), batch.verts * 3)
    const color = new Float32Array(packedColor.length)
    for (let i = 0; i < color.length; i++) color[i] = toLinear(packedColor[i] / 255) * batch.colorScale
    geometry.setAttribute("color", new THREE.BufferAttribute(color, 3))

    const index = batch.wide
      ? new Uint32Array(file, at(batch.index), batch.count)
      : new Uint16Array(file, at(batch.index), batch.count)
    geometry.setIndex(new THREE.BufferAttribute(index, 1))
    if (batch.mat === "glass") geometry.computeVertexNormals()

    geometries.push(geometry)
    const mesh = new THREE.Mesh(geometry, material(batch))
    const moves = batch.group === "homes"
    ;(moves ? homes : site).add(mesh)
    pieces.push({ mesh, mat: batch.mat, alt: batch.alt, side: batch.side, moves })
  }

  /** The latest finish asked for on each material, so a slow picture can't replace a newer choice. */
  const wanted = new Map<string, Surface>()

  return {
    homes,
    site,
    pieces,
    sky,
    setSurface: async (mat, surface) => {
      wanted.set(mat, surface)
      const map = surface.map ? await picture(surface.map, true) : white
      if (disposed || wanted.get(mat) !== surface) return
      for (const { material: m } of byMat.get(mat) ?? []) {
        m.map = map
        m.color.set(surface.color ?? "#ffffff")
      }
    },
    setFade: (mat, value) => {
      for (const { material: m, fade } of byMat.get(mat) ?? []) {
        if (fade) fade.value = value
        else m.opacity = 0.24 - 0.16 * value
      }
    },
    dispose: () => {
      disposed = true
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      white.dispose()
      textures.forEach((t) => t.then((texture) => texture.dispose()).catch(() => {}))
    },
  }
}
