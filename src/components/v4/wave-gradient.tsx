"use client"

/**
 * Hero “Wave Gradient” — a raw WebGL2 port of the STORCK hero shader (spec §a.1: blend .54,
 * mask softness .74, seed 32, amplitude 2.1, angle 105°, freqX .9, freqY 6, speed 1.5),
 * recoloured from greys to Scalr navy. The only live WebGL piece on the site.
 *
 * - Renders at half resolution (it is a soft gradient) and stops when offscreen or the tab is
 *   hidden. Reduced motion: one still frame.
 * - The CSS gradient underneath is the fallback (no WebGL2, no JS, or before the first frame).
 */
import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { useSkReducedMotion } from "./motion"

export const WAVE_COLORS = ["#0c111b", "#172133", "#4a5f86", "#93a6c8"] as const

const VERT = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`

const FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec4 u_colors[4];
uniform int u_colors_length;
uniform float u_seed;
uniform float u_blendAmount;
uniform float u_maskSoftness;
uniform float u_waveAmplitude;
uniform float u_waveAngle;
uniform float u_waveFreqX;
uniform float u_waveFreqY;
uniform float u_waveSpeed;

#define S(a,b,t) smoothstep(a,b,t)

mat2 Rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

vec2 hash(vec2 p) {
  float s = u_seed;
  vec2 k1 = vec2(2127.1 + s * 13.37, 81.17 + s * 7.31);
  vec2 k2 = vec2(1269.5 + s * 11.13, 283.37 + s * 5.79);
  p = vec2(dot(p, k1), dot(p, k2));
  return fract(sin(p) * (43758.5453 + s * 1.618));
}

float noise(in vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float n = mix(
    mix(dot(-1.0 + 2.0 * hash(i), f), dot(-1.0 + 2.0 * hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(-1.0 + 2.0 * hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(-1.0 + 2.0 * hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y);
  return 0.5 + 0.5 * n;
}

vec3 getColor(int idx) {
  int safeIdx = clamp(idx, 0, u_colors_length - 1);
  return u_colors[safeIdx].rgb;
}

float seedF(float base) { return base * (1.0 + 0.5 * sin(u_seed * 3.17 + base)); }

vec2 warpUV(vec2 uv) {
  float t = u_time * u_waveSpeed;
  float angleOffset = sin(u_seed * 2.73) * 30.0;
  mat2 dirRot = Rot(radians(u_waveAngle + angleOffset));
  vec2 ruv = dirRot * uv;
  float fxMod = seedF(u_waveFreqX);
  float fyMod = seedF(u_waveFreqY);
  float phaseX = fract(sin(u_seed * 7.19) * 437.58) * 6.2832;
  float phaseY = fract(cos(u_seed * 3.41) * 291.37) * 6.2832;
  float harmonic = sin(u_seed * 1.23) * 0.5;
  float a = fyMod * ruv.y - sin(ruv.x * fxMod + ruv.y - t + phaseX);
  a += harmonic * sin(ruv.x * fxMod * 2.0 + ruv.y * 0.5 + t * 0.7 + phaseY);
  a = smoothstep(cos(a) * u_maskSoftness, sin(a) * u_maskSoftness + 3., cos(a - fyMod * ruv.y) - sin(a - fxMod * ruv.x));
  a *= u_waveAmplitude;
  uv = cos(a) * uv + sin(a) * vec2(-uv.y, uv.x);
  return uv;
}

void main() {
  vec2 fragCoord = v_uv * u_resolution;
  vec2 uv = fragCoord / u_resolution.xy;
  float ratio = u_resolution.x / u_resolution.y;
  float t = u_time * u_waveSpeed;
  vec2 tuv = uv - 0.5;
  vec2 seedShift = vec2(sin(u_seed * 4.37), cos(u_seed * 5.91)) * 100.0;
  float degree = noise(vec2(t * 0.1, tuv.x * tuv.y) + seedShift);
  tuv.y *= 1.0 / ratio;
  tuv *= Rot(radians((degree - 0.5) * 720.0 + 180.0));
  tuv.y *= ratio;
  vec2 uv2 = (fragCoord * 2.0 - u_resolution.xy) / (u_resolution.x + u_resolution.y) * 2.0;
  float preRotAngle = fract(sin(u_seed * 5.63) * 173.29) * 6.2832;
  uv2 *= Rot(preRotAngle);
  vec2 warped = warpUV(uv2) * 0.5 + 0.5;
  vec2 blendUV = mix(tuv, warped - 0.5, u_blendAmount);
  float layerRot1 = -5.0 + sin(u_seed * 1.83) * 20.0;
  float layerRot2 = 10.0 + cos(u_seed * 2.47) * 20.0;
  vec3 c0 = getColor(0);
  vec3 c1 = getColor(1);
  vec3 c2 = getColor(2);
  vec3 c3 = getColor(3);
  vec3 layer1 = mix(c0, c2, S(-0.3, 0.3, (blendUV * Rot(radians(layerRot1))).x));
  vec3 layer2 = mix(c3, c1, S(-0.3, 0.3, (blendUV * Rot(radians(layerRot2))).x));
  vec3 col = mix(layer1, layer2, S(0.3, -0.3, blendUV.y));
  col = mix(col, col * col + 0.5 * sqrt(col), 0.3);
  fragColor = vec4(col, 1.0);
}`

const PARAMS = {
  u_seed: 32,
  u_blendAmount: 0.54,
  u_maskSoftness: 0.74,
  u_waveAmplitude: 2.1,
  u_waveAngle: 105,
  u_waveFreqX: 0.9,
  u_waveFreqY: 6,
  u_waveSpeed: 1.5,
}
/** Seconds → shader time. The Framer component runs slowly; this matches its drift. */
const TIME_SCALE = 0.12
/** Render scale (the gradient is soft, so half resolution is indistinguishable). */
const RES_SCALE = 0.5

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s)
    return null
  }
  return s
}

export function WaveGradient({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useSkReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" })
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return
    const prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "a_pos")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const u = (name: string) => gl.getUniformLocation(prog, name)
    for (const [k, v] of Object.entries(PARAMS)) gl.uniform1f(u(k), v)
    gl.uniform1i(u("u_colors_length"), WAVE_COLORS.length)
    gl.uniform4fv(u("u_colors"), new Float32Array(WAVE_COLORS.flatMap((c) => [...hexToRgb(c), 1])))
    const uTime = u("u_time")
    const uRes = u("u_resolution")

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const w = Math.max(1, Math.round(r.width * RES_SCALE))
      const h = Math.max(1, Math.round(r.height * RES_SCALE))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
        gl.uniform2f(uRes, w, h)
      }
    }

    let raf = 0
    let visible = true
    let elapsed = 0
    let last = performance.now()
    const draw = () => {
      resize()
      gl.uniform1f(uTime, elapsed * TIME_SCALE)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now: number) => {
      elapsed += Math.min(0.1, (now - last) / 1000)
      last = now
      draw()
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (raf || reduced || !visible || document.hidden) return
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    draw()
    setReady(true)
    start()

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(canvas)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener("visibilitychange", onVis)
    const ro = new ResizeObserver(() => {
      if (!raf) draw()
    })
    ro.observe(canvas)

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buf)
    }
  }, [reduced])

  return (
    <div aria-hidden="true" className={cn("absolute inset-0", className)}>
      {/* Static fallback in the same palette. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 80% at 30% 20%, #4a5f86 0%, transparent 60%), radial-gradient(50% 70% at 75% 70%, #93a6c8 0%, transparent 55%), linear-gradient(115deg, #0c111b 0%, #172133 45%, #0c111b 100%)",
        }}
      />
      <canvas
        ref={canvasRef}
        className={cn("absolute inset-0 size-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
      />
    </div>
  )
}
