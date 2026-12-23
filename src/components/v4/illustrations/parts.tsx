/**
 * Shared pieces for the site's wireframe illustrations: soft grey panel, white UI cards, grey
 * placeholder bars, one ink accent, tiny DM Mono labels, and the sticky-note yellow used once
 * per picture. Everything here is decorative; wrap it in an aria-hidden <svg> (see Scene).
 */
export const C = {
  panel: "#ebebeb",
  card: "#ffffff",
  ink: "#111212",
  dark: "#272727",
  mid: "#b5b5b5",
  grey: "#cccccc",
  soft: "#e3e3e3",
  muted: "#636363",
  note: "#f9dc92",
  noteSoft: "#fdebb4",
} as const

const mono = { fontFamily: "var(--sk-font-mono), ui-monospace, monospace", letterSpacing: "0.03em" } as const
const hand = { fontFamily: "var(--sk-font-hand), cursive" } as const

export type SceneProps = { className?: string }

export function Scene({ w, h, className, children }: SceneProps & { w: number; h: number; children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

type BoxProps = { x: number; y: number; w: number; h: number; r?: number; fill?: string }

export function Box({ x, y, w, h, r = 10, fill = C.card }: BoxProps) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
}

/** White card with a soft, low shadow. */
export function Card({ x, y, w, h, r = 18, fill = C.card }: BoxProps) {
  return (
    <g>
      <rect x={x + 4} y={y + 8} width={w - 8} height={h} rx={r} fill={C.ink} opacity="0.04" />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
    </g>
  )
}

export function Bar({ x, y, w, h = 9, fill = C.grey }: { x: number; y: number; w: number; h?: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />
}

type TextProps = { x: number; y: number; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; children: string }

export function Label({ x, y, size = 15, fill = C.muted, anchor = "start", children }: TextProps) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} style={mono}>
      {children}
    </text>
  )
}

export function Pill({ x, y, w, h = 40, fill = C.ink, color = "#fff", size = 15, children }: { x: number; y: number; w: number; h?: number; fill?: string; color?: string; size?: number; children: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />
      <Label x={x + w / 2} y={y + h / 2 + size * 0.34} size={size} fill={color} anchor="middle">
        {children}
      </Label>
    </g>
  )
}

export function Tick({ cx, cy, r = 16, fill = C.ink, color = "#fff" }: { cx: number; cy: number; r?: number; fill?: string; color?: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <path
        d={`M${cx - r * 0.42} ${cy + r * 0.02} l${r * 0.29} ${r * 0.31} l${r * 0.56} -${r * 0.62}`}
        fill="none"
        stroke={color}
        strokeWidth={r * 0.18}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}

export function Cross({ cx, cy, r = 16 }: { cx: number; cy: number; r?: number }) {
  const d = r * 0.34
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={C.soft} />
      <path
        d={`M${cx - d} ${cy - d} L${cx + d} ${cy + d} M${cx + d} ${cy - d} L${cx - d} ${cy + d}`}
        stroke={C.muted}
        strokeWidth={r * 0.16}
        strokeLinecap="round"
      />
    </g>
  )
}

export function Cursor({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x} ${y} l0 34 l9 -8 l7 15 l8 -4 l-7 -14 l12 -1 z`}
      fill={C.ink}
      stroke="#fff"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  )
}

/** Handwritten sticky note, one or two short lines. */
export function Note({ x, y, w, rotate = -4, lines }: { x: number; y: number; w: number; rotate?: number; lines: string[] }) {
  const h = 34 + lines.length * 30
  return (
    <g transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x + 3} y={y + 7} width={w - 6} height={h} rx="6" fill={C.ink} opacity="0.06" />
      <rect x={x} y={y} width={w} height={h} rx="6" fill={C.noteSoft} />
      <rect x={x} y={y} width={w} height="12" rx="6" fill={C.note} />
      {lines.map((line, i) => (
        <text key={line} x={x + w / 2} y={y + 44 + i * 30} fontSize="28" fill={C.ink} textAnchor="middle" style={hand}>
          {line}
        </text>
      ))}
    </g>
  )
}

export function SearchBox({ x, y, w, children }: { x: number; y: number; w: number; children: string }) {
  return (
    <g>
      <Card x={x} y={y} w={w} h={60} r={30} />
      <circle cx={x + 34} cy={y + 28} r="10" fill="none" stroke={C.ink} strokeWidth="3" />
      <path d={`M${x + 42} ${y + 36} l8 8`} stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <Label x={x + 66} y={y + 36} size={17} fill={C.ink}>
        {children}
      </Label>
    </g>
  )
}

/** Picture placeholder: the Port Hills behind a low sun. */
export function Hills({ x, y, w, h, r = 14 }: BoxProps) {
  const p = (fx: number, fy: number) => `${(x + w * fx).toFixed(1)} ${(y + h * fy).toFixed(1)}`
  const base = `L${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} Z`
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={C.soft} />
      <circle cx={x + w * 0.74} cy={y + h * 0.3} r={Math.min(w, h) * 0.1} fill="#fff" />
      <path
        d={`M${x} ${(y + h * 0.66).toFixed(1)} C${p(0.14, 0.48)} ${p(0.22, 0.44)} ${p(0.34, 0.56)} S${p(0.58, 0.36)} ${p(0.7, 0.52)} S${p(0.92, 0.56)} ${p(1, 0.5)} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} ${base}`}
        fill={C.grey}
      />
      <path
        d={`M${x} ${(y + h * 0.84).toFixed(1)} C${p(0.2, 0.7)} ${p(0.4, 0.74)} ${p(0.56, 0.8)} S${p(0.86, 0.7)} ${p(1, 0.76)} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} ${base}`}
        fill={C.mid}
      />
    </g>
  )
}

export function PhoneIcon({ x, y, s = 1, fill = "#fff" }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"
      fill={fill}
    />
  )
}

export function Envelope({ x, y, w, fill = "none", stroke = C.ink }: { x: number; y: number; w: number; fill?: string; stroke?: string }) {
  const h = w * 0.7
  return (
    <g fill={fill} stroke={stroke} strokeWidth={w * 0.075} strokeLinejoin="round" strokeLinecap="round">
      <rect x={x} y={y} width={w} height={h} rx={w * 0.12} />
      <path d={`M${x + w * 0.1} ${y + h * 0.2} L${x + w / 2} ${y + h * 0.6} L${x + w * 0.9} ${y + h * 0.2}`} fill="none" />
    </g>
  )
}
