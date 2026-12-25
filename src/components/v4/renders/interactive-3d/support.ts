/** Whether this browser can draw 3D at all. Some can't: old devices, or 3D switched off by a work computer. */
export function canDraw3d(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2")
    if (!gl) return false
    // Browsers only keep a few of these open at once, so hand it straight back.
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    return true
  } catch {
    return false
  }
}
