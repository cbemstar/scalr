/**
 * Spot illustrations for /nz-small-business-statistics: original flat SVGs in the site palette
 * (navy accent, mint, cream, sticky-note yellow). Decorative only (aria-hidden).
 */
const C = {
  navy: "#4a5f86",
  navyDark: "#3e5075",
  navyLight: "#9fb0cc",
  mint: "#eaf5df",
  cream: "#fff4e0",
  note: "#fdebb4",
  noteBand: "#f9dc92",
  line: "#d9d9d9",
  ink: "#111212",
  white: "#ffffff",
}

type Props = { className?: string }

function Frame({ children, className, bg }: Props & { children: React.ReactNode; bg: string }) {
  return (
    <svg viewBox="0 0 200 150" className={className} aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="200" height="150" rx="24" fill={bg} />
      {children}
    </svg>
  )
}

/** A row of small shopfronts. */
export function ShopsIllustration({ className }: Props) {
  return (
    <Frame className={className} bg={C.cream}>
      <rect x="20" y="118" width="160" height="4" rx="2" fill={C.navyLight} />
      {[
        { x: 26, w: 44, h: 58, awn: C.navy },
        { x: 78, w: 50, h: 72, awn: C.noteBand },
        { x: 136, w: 38, h: 48, awn: C.navyLight },
      ].map((s) => (
        <g key={s.x}>
          <rect x={s.x} y={118 - s.h} width={s.w} height={s.h} rx="4" fill={C.white} stroke={C.navy} strokeWidth="2" />
          <path
            d={`M${s.x - 3} ${118 - s.h + 14} h${s.w + 6} l-4 10 h${-(s.w - 2)} z`}
            fill={s.awn}
            stroke={C.navy}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x={s.x + s.w / 2 - 7} y={100} width="14" height="18" rx="2" fill={C.navy} />
          <rect x={s.x + 6} y={118 - s.h + 30} width="10" height="9" rx="2" fill={C.mint} stroke={C.navy} strokeWidth="1.5" />
        </g>
      ))}
      <circle cx="160" cy="34" r="10" fill={C.note} />
    </Frame>
  )
}

/** A browser window with a page layout and a cursor. */
export function BrowserIllustration({ className }: Props) {
  return (
    <Frame className={className} bg={C.mint}>
      <rect x="28" y="26" width="144" height="100" rx="10" fill={C.white} stroke={C.navy} strokeWidth="2.5" />
      <path d="M28 44 h144" stroke={C.navy} strokeWidth="2.5" />
      {[40, 50, 60].map((x) => (
        <circle key={x} cx={x} cy="35" r="3" fill={x === 40 ? C.noteBand : C.navyLight} />
      ))}
      <rect x="72" y="31" width="80" height="8" rx="4" fill={C.mint} />
      <rect x="40" y="54" width="62" height="10" rx="3" fill={C.navy} />
      <rect x="40" y="70" width="52" height="6" rx="3" fill={C.navyLight} />
      <rect x="40" y="81" width="44" height="6" rx="3" fill={C.navyLight} />
      <rect x="40" y="96" width="34" height="14" rx="7" fill={C.noteBand} />
      <rect x="112" y="54" width="48" height="56" rx="6" fill={C.cream} stroke={C.navyLight} strokeWidth="1.5" />
      <path d="M120 98 l10 -14 l8 9 l6 -6 l10 11 z" fill={C.navyLight} />
      <circle cx="146" cy="68" r="5" fill={C.noteBand} />
      <path d="M150 104 l0 22 l6 -6 l5 10 l5 -2 l-5 -10 l8 -1 z" fill={C.ink} stroke={C.white} strokeWidth="1.5" strokeLinejoin="round" />
    </Frame>
  )
}

/** A phone with an ad card and a megaphone. */
export function MarketingIllustration({ className }: Props) {
  return (
    <Frame className={className} bg={C.cream}>
      <rect x="104" y="18" width="62" height="114" rx="12" fill={C.white} stroke={C.navy} strokeWidth="2.5" />
      <rect x="126" y="24" width="18" height="4" rx="2" fill={C.navyLight} />
      <rect x="112" y="36" width="46" height="36" rx="6" fill={C.mint} />
      <path d="M116 66 l10 -13 l8 8 l6 -5 l12 10 z" fill={C.navyLight} />
      <rect x="112" y="78" width="38" height="6" rx="3" fill={C.navy} />
      <rect x="112" y="89" width="30" height="5" rx="2.5" fill={C.navyLight} />
      <rect x="112" y="102" width="46" height="12" rx="6" fill={C.noteBand} />
      <path
        d="M30 80 l40 -22 v56 l-40 -22 z"
        fill={C.navy}
        stroke={C.navy}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="22" y="78" width="14" height="16" rx="4" fill={C.navyDark} />
      <path d="M36 94 l6 18 h8 l-4 -15" fill={C.navyLight} />
      <path d="M80 70 q10 16 0 32 M88 62 q16 24 0 48" fill="none" stroke={C.noteBand} strokeWidth="3" strokeLinecap="round" />
    </Frame>
  )
}

/** A chat bubble with a sparkle. */
export function AiIllustration({ className }: Props) {
  return (
    <Frame className={className} bg={C.mint}>
      <path
        d="M30 34 h96 a12 12 0 0 1 12 12 v38 a12 12 0 0 1 -12 12 h-58 l-18 16 v-16 h-20 a12 12 0 0 1 -12 -12 v-38 a12 12 0 0 1 12 -12 z"
        fill={C.white}
        stroke={C.navy}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect x="34" y="50" width="70" height="7" rx="3.5" fill={C.navy} />
      <rect x="34" y="63" width="88" height="7" rx="3.5" fill={C.navyLight} />
      <rect x="34" y="76" width="56" height="7" rx="3.5" fill={C.navyLight} />
      <path d="M156 40 l6 16 l16 6 l-16 6 l-6 16 l-6 -16 l-16 -6 l16 -6 z" fill={C.noteBand} stroke={C.navy} strokeWidth="2" strokeLinejoin="round" />
      <path d="M150 100 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 z" fill={C.navy} />
    </Frame>
  )
}

/** A shopping bag and a card. */
export function ShoppingIllustration({ className }: Props) {
  return (
    <Frame className={className} bg={C.cream}>
      <rect x="40" y="52" width="74" height="76" rx="8" fill={C.navy} />
      <path d="M58 52 v-10 a19 19 0 0 1 38 0 v10" fill="none" stroke={C.navyDark} strokeWidth="4" strokeLinecap="round" />
      <rect x="52" y="74" width="50" height="8" rx="4" fill={C.navyLight} />
      <circle cx="77" cy="102" r="10" fill={C.noteBand} />
      <rect x="104" y="70" width="64" height="42" rx="7" fill={C.white} stroke={C.navy} strokeWidth="2.5" transform="rotate(-10 136 91)" />
      <rect x="108" y="78" width="56" height="8" fill={C.navyLight} transform="rotate(-10 136 91)" />
      <rect x="114" y="96" width="20" height="6" rx="3" fill={C.noteBand} transform="rotate(-10 136 91)" />
    </Frame>
  )
}

/** A shield with a padlock. */
export function SecurityIllustration({ className }: Props) {
  return (
    <Frame className={className} bg={C.mint}>
      <path
        d="M100 18 l52 18 v34 c0 32 -22 52 -52 62 c-30 -10 -52 -30 -52 -62 v-34 z"
        fill={C.white}
        stroke={C.navy}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M100 30 l40 14 v26 c0 25 -17 41 -40 49 z" fill={C.mint} />
      <rect x="80" y="70" width="40" height="32" rx="6" fill={C.navy} />
      <path d="M88 70 v-8 a12 12 0 0 1 24 0 v8" fill="none" stroke={C.navy} strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="84" r="4" fill={C.noteBand} />
      <rect x="98" y="86" width="4" height="8" rx="2" fill={C.noteBand} />
      <path d="M30 40 l12 4 m-6 -10 l0 12" stroke={C.noteBand} strokeWidth="3" strokeLinecap="round" />
      <path d="M164 108 l12 4 m-6 -10 l0 12" stroke={C.navyLight} strokeWidth="3" strokeLinecap="round" />
    </Frame>
  )
}

/** Hero: a report card with a bar chart, a pie and a magnifier. */
export function HeroIllustration({ className }: Props) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="320" height="240" rx="32" fill={C.mint} />
      <rect x="36" y="36" width="170" height="170" rx="16" fill={C.white} stroke={C.navy} strokeWidth="2.5" />
      <rect x="54" y="54" width="80" height="9" rx="4.5" fill={C.navy} />
      <rect x="54" y="70" width="56" height="6" rx="3" fill={C.navyLight} />
      <path d="M54 184 h134" stroke={C.line} strokeWidth="2" />
      {[
        { x: 60, h: 52 },
        { x: 86, h: 78 },
        { x: 112, h: 40 },
        { x: 138, h: 92 },
        { x: 164, h: 64 },
      ].map((b, i) => (
        <rect key={b.x} x={b.x} y={184 - b.h} width="18" height={b.h} rx="4" fill={i === 3 ? C.navy : C.navyLight} />
      ))}
      <rect x="196" y="28" width="94" height="94" rx="16" fill={C.cream} stroke={C.navy} strokeWidth="2.5" />
      <circle cx="243" cy="75" r="30" fill={C.navyLight} />
      <path d="M243 75 v-30 a30 30 0 0 1 28.5 39.3 z" fill={C.navy} />
      <circle cx="243" cy="75" r="13" fill={C.cream} />
      <rect x="208" y="140" width="96" height="62" rx="12" fill={C.note} stroke={C.navy} strokeWidth="2.5" />
      <text x="256" y="174" textAnchor="middle" fontSize="22" fontWeight="700" fill={C.navyDark}>
        97.2%
      </text>
      <rect x="226" y="184" width="60" height="5" rx="2.5" fill={C.noteBand} />
      <circle cx="122" cy="112" r="24" fill="none" stroke={C.navyDark} strokeWidth="6" />
      <path d="M139 129 l20 20" stroke={C.navyDark} strokeWidth="8" strokeLinecap="round" />
    </svg>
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
