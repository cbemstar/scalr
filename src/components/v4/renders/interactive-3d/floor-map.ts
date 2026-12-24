/**
 * Where a visitor can stand inside a home: a grid of 5 cm squares, blocked wherever a wall or a
 * piece of furniture is at body height, with room to spare around it. No three.js in here, so it
 * can be tested on its own. Metres, Y up.
 */

type Solid = { position: Float32Array; index: ArrayLike<number> }

export type FloorMap = {
  /** The nearest free place to this point, or null when there's none close by. */
  near: (x: number, z: number) => { x: number; z: number } | null
  /** How far someone can walk from here in this direction (a unit vector), up to `far`. */
  ahead: (x: number, z: number, dx: number, dz: number, far: number) => number
}

const CELL = 0.05
/** Anything between a doorstep and head height is in the way. */
const LOW = 0.15
const HIGH = 1.8
/** Half a person's width: narrow enough to pass through a door. */
const SPACE = 0.28
const REACH = 1.6

export function makeFloorMap(solids: Solid[], half: { x: number; z: number }): FloorMap {
  const across = Math.ceil((half.x * 2) / CELL)
  const down = Math.ceil((half.z * 2) / CELL)
  const solid = new Uint8Array(across * down)
  const column = (x: number) => Math.floor((x + half.x) / CELL)
  const row = (z: number) => Math.floor((z + half.z) / CELL)

  for (const { position: p, index } of solids) {
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i] * 3
      const b = index[i + 1] * 3
      const c = index[i + 2] * 3
      const top = Math.max(p[a + 1], p[b + 1], p[c + 1])
      const bottom = Math.min(p[a + 1], p[b + 1], p[c + 1])
      if (top < LOW || bottom > HIGH) continue
      const long = Math.max(
        Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]),
        Math.hypot(p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]),
        Math.hypot(p[c] - p[b], p[c + 1] - p[b + 1], p[c + 2] - p[b + 2])
      )
      // Points across the triangle, closer together than the squares are wide.
      const steps = Math.max(1, Math.ceil(long / (CELL * 0.8)))
      for (let u = 0; u <= steps; u++)
        for (let v = 0; v <= steps - u; v++) {
          const s = u / steps
          const t = v / steps
          const y = p[a + 1] + (p[b + 1] - p[a + 1]) * s + (p[c + 1] - p[a + 1]) * t
          if (y < LOW || y > HIGH) continue
          const m = column(p[a] + (p[b] - p[a]) * s + (p[c] - p[a]) * t)
          const n = row(p[a + 2] + (p[b + 2] - p[a + 2]) * s + (p[c + 2] - p[a + 2]) * t)
          if (m >= 0 && n >= 0 && m < across && n < down) solid[n * across + m] = 1
        }
    }
  }

  // Grow every blocked square by half a person's width.
  const blocked = new Uint8Array(solid)
  const wide = Math.round(SPACE / CELL)
  for (let n = 0; n < down; n++)
    for (let m = 0; m < across; m++) {
      if (!solid[n * across + m]) continue
      for (let j = -wide; j <= wide; j++)
        for (let i = -wide; i <= wide; i++) {
          if (i * i + j * j > wide * wide) continue
          const x = m + i
          const y = n + j
          if (x >= 0 && y >= 0 && x < across && y < down) blocked[y * across + x] = 1
        }
    }

  const free = (x: number, z: number) => {
    const m = column(x)
    const n = row(z)
    return m >= 0 && n >= 0 && m < across && n < down && !blocked[n * across + m]
  }

  return {
    near: (x, z) => {
      if (free(x, z)) return { x, z }
      let best: { x: number; z: number } | null = null
      let away = REACH
      const far = Math.ceil(REACH / CELL)
      for (let j = -far; j <= far; j++)
        for (let i = -far; i <= far; i++) {
          const d = Math.hypot(i, j) * CELL
          if (d < away && free(x + i * CELL, z + j * CELL)) {
            away = d
            best = { x: x + i * CELL, z: z + j * CELL }
          }
        }
      return best
    },
    ahead: (x, z, dx, dz, far) => {
      let gone = 0
      while (gone + CELL <= far && free(x + dx * (gone + CELL), z + dz * (gone + CELL))) gone += CELL
      return gone
    },
  }
}
