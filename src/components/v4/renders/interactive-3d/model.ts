/**
 * Reads the townhouses' own compact model file and builds the three.js meshes. Sun, shadows, sky
 * light and bounced light are worked out ahead of time and stored with the model (a light map for
 * the big surfaces, vertex colours for the small ones), so a phone only has to draw it.
 *
 * File (gzipped): "SC3D", header length, JSON header, then the arrays each batch points into.
 */
import * as THREE from "three"

type Batch = {
  group: "homes" | "site" | "land"
  mat: string
  /** 1 when the batch uses the light map, 0 when its light is in the vertex colours. */
  lit: 0 | 1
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

const TILED = ["brick", "clad", "fence", "floor", "aggregate", "concrete", "asphalt", "grass", "mulch", "bark"]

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

export type Homes = {
  homes: THREE.Group
  site: THREE.Group
  sky: THREE.Texture
  dispose: () => void
}

/** `base` is the folder that holds the model, its light map and its surface pictures. */
export async function loadHomes(base: string, anisotropy: number): Promise<Homes> {
  const loader = new THREE.TextureLoader()
  const picture = async (name: string) => {
    const texture = await loader.loadAsync(`${base}/${name}.webp`)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = anisotropy
    return texture
  }
  const fetchModel = async () => {
    const res = await fetch(`${base}/townhouses-v2.sc3d`)
    if (!res.ok) throw new Error(`Model: ${res.status}`)
    return unzip(await res.arrayBuffer())
  }
  const [file, light, sky, leaf, ...tiled] = await Promise.all([
    fetchModel(),
    picture("light-v2"),
    picture("sky"),
    picture("leaf"),
    ...TILED.map(picture),
  ])

  light.channel = 1
  light.generateMipmaps = false
  light.minFilter = THREE.LinearFilter
  sky.mapping = THREE.EquirectangularReflectionMapping
  sky.generateMipmaps = false
  sky.minFilter = THREE.LinearFilter
  const maps = new Map<string, THREE.Texture>([["leaf", leaf]])
  TILED.forEach((name, i) => {
    tiled[i].wrapS = THREE.RepeatWrapping
    tiled[i].wrapT = THREE.RepeatWrapping
    maps.set(name, tiled[i])
  })

  const { header, data } = readModel(file)
  const materials = new Map<string, THREE.Material>()
  const material = (batch: Batch) => {
    const key = `${batch.mat}-${batch.lit}`
    let made = materials.get(key)
    if (!made) {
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
          map: leaf,
          vertexColors: true,
          alphaTest: 0.38,
          alphaToCoverage: true,
          side: THREE.DoubleSide,
        })
      } else {
        made = new THREE.MeshBasicMaterial({
          map: maps.get(batch.mat) ?? null,
          vertexColors: true,
          lightMap: batch.lit ? light : null,
          // The basic material divides light by pi.
          lightMapIntensity: Math.PI * header.lightScale,
        })
      }
      materials.set(key, made)
    }
    return made
  }

  const homes = new THREE.Group()
  const site = new THREE.Group()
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
    ;(batch.group === "homes" ? homes : site).add(new THREE.Mesh(geometry, material(batch)))
  }

  return {
    homes,
    site,
    sky,
    dispose: () => {
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      ;[light, sky, leaf, ...tiled].forEach((t) => t.dispose())
    },
  }
}
