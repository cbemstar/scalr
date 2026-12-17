/**
 * Wireframe spot illustrations for /nz-small-business-statistics, drawn in the same language as
 * the site's service visuals: a soft grey panel holding white UI cards, grey placeholder bars,
 * one ink accent and tiny DM Mono uppercase labels. Monochrome only. Decorative (aria-hidden).
 */
const C = {
  panel: "#ebebeb",
  card: "#ffffff",
  ink: "#111212",
  grey: "#cccccc",
  soft: "#e3e3e3",
  muted: "#636363",
}

const mono = { fontFamily: "var(--sk-font-mono), ui-monospace, monospace", letterSpacing: "0.04em" } as const

type Props = { className?: string }

function Panel({ children, className }: Props & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden="true" focusable="false">
      <rect width="320" height="240" rx="28" fill={C.panel} />
      {children}
    </svg>
  )
}

function Label({ x, y, children, fill = C.muted, size = 9 }: { x: number; y: number; children: string; fill?: string; size?: number }) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} style={mono}>
      {children}
    </text>
  )
}

function Check({ cx, cy, r = 11 }: { cx: number; cy: number; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={C.ink} />
      <path
        d={`M${cx - r * 0.4} ${cy} l${r * 0.28} ${r * 0.3} l${r * 0.55} -${r * 0.6}`}
        fill="none"
        stroke="#fff"
        strokeWidth={r * 0.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}

/** Hero: a one-page report card with three KPI tiles and a bar chart. */
export function HeroIllustration({ className }: Props) {
  const bars = [44, 58, 52, 70, 64, 82, 120]
  return (
    <Panel className={className}>
      <rect x="28" y="28" width="264" height="184" rx="18" fill={C.card} />
      <Label x={46} y={52}>NZ SMALL BUSINESS</Label>
      <Label x={246} y={52}>2026</Label>
      {[46, 124, 202].map((x, i) => (
        <g key={x}>
          <rect x={x} y="64" width="72" height="44" rx="10" fill={C.panel} />
          <rect x={x + 10} y="78" width={[44, 34, 26][i]} height="8" rx="4" fill={C.ink} />
          <rect x={x + 10} y="92" width="40" height="5" rx="2.5" fill={C.grey} />
        </g>
      ))}
      <path d="M46 196 h228" stroke={C.soft} strokeWidth="2" />
      {bars.map((h, i) => (
        <rect key={i} x={50 + i * 32} y={194 - h * 0.62} width="20" height={h * 0.62} rx="5" fill={i === bars.length - 1 ? C.ink : C.grey} />
      ))}
    </Panel>
  )
}

/** Businesses: a stack of business profile cards, one in front. */
export function ShopsIllustration({ className }: Props) {
  return (
    <Panel className={className}>
      <rect x="64" y="30" width="200" height="72" rx="14" fill={C.soft} />
      <rect x="52" y="48" width="216" height="80" rx="14" fill="#f4f4f4" />
      <rect x="36" y="70" width="248" height="140" rx="18" fill={C.card} />
      <circle cx="74" cy="110" r="20" fill={C.ink} />
      <text x="74" y="114" textAnchor="middle" fontSize="12" fill="#fff" style={mono}>
        ST
      </text>
      <rect x="104" y="98" width="96" height="10" rx="5" fill={C.ink} />
      <Label x={104} y={124}>SOLE TRADER</Label>
      <rect x="56" y="148" width="208" height="7" rx="3.5" fill={C.soft} />
      <rect x="56" y="162" width="160" height="7" rx="3.5" fill={C.soft} />
      <rect x="56" y="182" width="60" height="16" rx="8" fill={C.panel} />
      <Label x={65} y={193} size={8}>0 STAFF</Label>
      <rect x="122" y="182" width="84" height="16" rx="8" fill={C.panel} />
      <Label x={131} y={193} size={8}>CHRISTCHURCH</Label>
    </Panel>
  )
}

/** Websites: a browser window with a hero block and a booking button. */
export function BrowserIllustration({ className }: Props) {
  return (
    <Panel className={className}>
      <rect x="28" y="30" width="264" height="180" rx="16" fill={C.card} />
      {[46, 58, 70].map((x) => (
        <circle key={x} cx={x} cy="48" r="4" fill={C.grey} />
      ))}
      <rect x="88" y="41" width="150" height="14" rx="7" fill={C.panel} />
      <Label x={98} y={51} size={8}>YOURBUSINESS.CO.NZ</Label>
      <path d="M28 66 h264" stroke={C.soft} strokeWidth="1.5" />
      <rect x="48" y="86" width="120" height="14" rx="7" fill={C.ink} />
      <rect x="48" y="108" width="100" height="7" rx="3.5" fill={C.grey} />
      <rect x="48" y="121" width="84" height="7" rx="3.5" fill={C.grey} />
      <rect x="48" y="144" width="82" height="26" rx="13" fill={C.ink} />
      <text x="89" y="160" textAnchor="middle" fontSize="9" fill="#fff" style={mono}>
        BOOK NOW
      </text>
      <rect x="186" y="84" width="88" height="92" rx="12" fill={C.panel} />
      <path d="M196 164 l20 -26 l14 16 l10 -10 l24 20 z" fill={C.grey} />
      <circle cx="252" cy="106" r="8" fill={C.grey} />
      <rect x="48" y="188" width="226" height="6" rx="3" fill={C.soft} />
    </Panel>
  )
}

/** Marketing: a search box over a sponsored result and a social post. */
export function MarketingIllustration({ className }: Props) {
  return (
    <Panel className={className}>
      <rect x="28" y="28" width="264" height="36" rx="18" fill={C.card} />
      <circle cx="52" cy="45" r="7" fill="none" stroke={C.ink} strokeWidth="2.5" />
      <path d="M57 50 l6 6" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />
      <Label x={72} y={49} fill={C.ink}>WEB DESIGN CHRISTCHURCH</Label>
      <rect x="28" y="76" width="160" height="136" rx="16" fill={C.card} />
      <rect x="44" y="92" width="62" height="14" rx="7" fill={C.ink} />
      <text x="75" y="102" textAnchor="middle" fontSize="8" fill="#fff" style={mono}>
        SPONSORED
      </text>
      <rect x="44" y="116" width="120" height="9" rx="4.5" fill={C.ink} />
      <rect x="44" y="132" width="128" height="6" rx="3" fill={C.grey} />
      <rect x="44" y="144" width="104" height="6" rx="3" fill={C.grey} />
      <rect x="44" y="166" width="128" height="6" rx="3" fill={C.soft} />
      <rect x="44" y="178" width="96" height="6" rx="3" fill={C.soft} />
      <rect x="200" y="76" width="92" height="136" rx="16" fill={C.card} />
      <circle cx="218" cy="94" r="8" fill={C.grey} />
      <rect x="232" y="90" width="44" height="7" rx="3.5" fill={C.grey} />
      <rect x="212" y="110" width="68" height="62" rx="10" fill={C.panel} />
      <path d="M220 162 l14 -18 l10 11 l8 -7 l20 14 z" fill={C.grey} />
      <path d="M216 192 c0 -6 8 -6 8 0 c0 -6 8 -6 8 0 c0 6 -8 10 -8 12 c0 -2 -8 -6 -8 -12 z" fill={C.ink} />
      <rect x="240" y="190" width="36" height="7" rx="3.5" fill={C.grey} />
    </Panel>
  )
}

/** AI: a chat thread where AI drafts a reply and a person approves it. */
export function AiIllustration({ className }: Props) {
  return (
    <Panel className={className}>
      <rect x="28" y="28" width="264" height="184" rx="16" fill={C.card} />
      <Label x={46} y={52}>ENQUIRY</Label>
      <rect x="46" y="62" width="150" height="34" rx="12" fill={C.panel} />
      <rect x="58" y="72" width="110" height="6" rx="3" fill={C.grey} />
      <rect x="58" y="83" width="80" height="6" rx="3" fill={C.grey} />
      <Label x={216} y={118}>AI DRAFT</Label>
      <rect x="116" y="126" width="158" height="44" rx="12" fill={C.ink} />
      <rect x="130" y="138" width="116" height="6" rx="3" fill="#5a5a5a" />
      <rect x="130" y="150" width="90" height="6" rx="3" fill="#5a5a5a" />
      <rect x="46" y="182" width="112" height="20" rx="10" fill={C.panel} />
      <Label x={58} y={195} size={8} fill={C.ink}>YOU APPROVE</Label>
      <Check cx={262} cy={192} r={11} />
    </Panel>
  )
}

/** Shopping: a checkout summary with a pay button. */
export function ShoppingIllustration({ className }: Props) {
  return (
    <Panel className={className}>
      <rect x="28" y="28" width="264" height="184" rx="16" fill={C.card} />
      <Label x={46} y={52}>CHECKOUT</Label>
      <Label x={252} y={52}>NZD</Label>
      {[66, 98].map((y) => (
        <g key={y}>
          <rect x="46" y={y} width="24" height="24" rx="6" fill={C.panel} />
          <rect x="80" y={y + 4} width="90" height="7" rx="3.5" fill={C.ink} />
          <rect x="80" y={y + 15} width="56" height="5" rx="2.5" fill={C.grey} />
          <rect x="236" y={y + 8} width="38" height="7" rx="3.5" fill={C.grey} />
        </g>
      ))}
      <path d="M46 136 h228" stroke={C.soft} strokeWidth="1.5" strokeDasharray="4 4" />
      <Label x={46} y={156} fill={C.ink}>TOTAL</Label>
      <rect x="224" y="148" width="50" height="10" rx="5" fill={C.ink} />
      <rect x="46" y="172" width="228" height="26" rx="13" fill={C.ink} />
      <text x="160" y="188" textAnchor="middle" fontSize="9" fill="#fff" style={mono}>
        PAY NOW
      </text>
    </Panel>
  )
}

/** Security: a sign-in card with a padlock and a one-time code. */
export function SecurityIllustration({ className }: Props) {
  return (
    <Panel className={className}>
      <rect x="28" y="28" width="264" height="184" rx="16" fill={C.card} />
      <circle cx="160" cy="64" r="20" fill={C.ink} />
      <rect x="150" y="62" width="20" height="14" rx="3" fill="#fff" />
      <path d="M154 62 v-5 a6 6 0 0 1 12 0 v5" fill="none" stroke="#fff" strokeWidth="2.5" />
      <rect x="64" y="98" width="192" height="22" rx="11" fill={C.panel} />
      <Label x={76} y={112}>EMAIL</Label>
      <rect x="64" y="126" width="192" height="22" rx="11" fill={C.panel} />
      <text x="76" y="141" fontSize="12" fill={C.ink} style={mono}>
        ••••••••
      </text>
      <Label x={64} y={175}>CODE</Label>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={102 + i * 26} y="162" width="20" height="24" rx="6" fill={i < 4 ? C.ink : C.panel} />
      ))}
      <Label x={64} y={202} size={8}>2-STEP SIGN-IN</Label>
      <Check cx={248} cy={198} r={9} />
    </Panel>
  )
}

export const sectionIllustrations = {
  landscape: ShopsIllustration,
  websites: BrowserIllustration,
  marketing: MarketingIllustration,
  ai: AiIllustration,
  shopping: ShoppingIllustration,
  security: SecurityIllustration,
} as const
