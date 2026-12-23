/**
 * Pictures for the About page fact cards. Decorative: the card repeats the fact in text.
 * NZ outline: Natural Earth 1:10m (public domain), Mercator, simplified.
 */
import { C, Label, Scene, type SceneProps } from "./parts"

const NZ_PATH =
  "M208.3 129.7L211.6 131.2L206.5 143.5L202.9 147.0L201.9 151.9L197.8 155.6L188.7 172.5L174.2 182.4L173.1 177.0L170.2 176.0L168.1 177.7L166.9 177.1L167.3 171.9L165.3 172.6L165.8 174.8L161.8 173.7L161.8 172.2L166.9 168.7L166.4 167.1L172.3 157.4L174.3 147.5L173.2 143.3L168.9 137.7L160.9 135.4L156.0 129.9L146.7 126.0L144.9 121.8L146.7 117.5L153.9 113.4L157.9 113.2L161.5 109.5L163.8 91.4L166.5 92.6L168.4 91.2L165.4 90.9L167.3 87.9L165.3 88.3L165.4 85.5L169.1 83.8L169.1 82.4L166.6 82.8L164.1 75.1L166.3 71.1L163.7 72.3L160.8 65.2L162.9 65.4L164.4 69.8L164.3 68.1L165.7 67.8L163.9 67.5L166.7 65.6L168.5 66.2L165.3 63.9L166.2 62.2L162.9 62.3L161.8 64.1L159.6 64.5L157.8 57.7L153.4 51.3L153.4 49.6L153.7 50.8L154.8 50.0L157.4 53.3L156.8 54.5L158.6 54.9L158.9 48.1L156.2 48.6L155.0 47.3L160.0 45.2L155.7 45.9L156.9 45.9L158.4 42.4L157.5 42.0L156.3 44.6L155.3 41.9L154.2 41.8L153.5 43.3L156.0 44.9L154.5 45.5L149.6 41.8L147.8 35.8L147.3 38.0L153.7 47.5L151.2 48.8L137.9 28.5L138.9 25.2L140.6 25.6L142.9 22.2L141.6 21.7L141.6 22.7L141.0 21.2L141.0 23.3L137.9 24.1L137.3 27.3L135.2 24.1L136.1 21.9L134.7 23.6L133.8 22.4L134.9 21.4L131.8 19.9L133.4 18.3L133.5 14.7L123.3 2.0L123.9 0.3L126.3 1.2L131.1 0.0L130.6 3.0L129.2 1.7L128.0 3.5L129.7 4.0L129.9 6.1L130.5 3.7L131.2 7.3L133.4 9.6L133.5 10.6L132.2 9.9L135.7 12.4L135.1 14.7L137.1 13.8L136.9 11.4L138.5 9.6L139.8 11.4L138.0 11.8L138.1 13.1L141.4 14.9L141.2 12.8L144.3 13.6L144.9 16.9L147.5 14.6L149.5 17.4L152.2 17.9L152.7 19.0L150.8 18.2L150.0 19.8L151.5 19.9L152.7 23.5L154.7 22.4L152.7 21.2L156.7 19.4L156.4 22.1L158.1 23.6L156.3 22.6L161.0 29.0L160.9 30.4L159.1 30.2L161.7 35.1L159.5 33.3L157.3 33.8L156.8 31.9L156.7 35.1L159.7 34.8L159.5 38.7L162.0 40.0L166.0 45.8L165.7 47.2L167.2 47.6L164.6 47.7L165.1 51.0L163.9 49.1L164.0 53.6L166.7 54.0L164.0 54.5L165.9 59.3L163.6 57.7L162.0 58.6L163.2 58.8L163.2 61.4L164.6 59.8L167.1 60.0L167.4 62.6L168.2 59.6L168.8 62.0L170.1 60.6L171.4 62.9L174.3 62.2L176.0 63.9L176.8 68.8L180.7 68.2L181.6 69.9L178.2 60.3L180.2 58.4L179.4 54.5L176.6 51.1L180.1 51.5L182.0 57.8L186.4 56.7L183.5 59.8L184.2 60.9L184.7 59.3L186.4 59.7L188.9 75.4L192.7 78.8L188.3 76.7L189.4 79.6L193.6 81.7L193.7 79.1L195.3 81.0L204.5 86.0L211.2 87.8L212.2 89.3L212.2 88.3L214.9 89.1L220.3 86.5L223.9 80.6L229.0 78.4L229.0 77.2L235.1 77.8L240.4 81.2L236.1 88.8L235.1 102.2L230.7 106.7L227.8 106.5L226.8 116.3L229.1 117.4L227.4 120.7L226.5 121.5L226.0 120.0L226.2 116.4L217.5 115.6L210.6 119.2L208.0 123.0ZM124.8 227.1L124.8 234.9L126.5 235.9L123.5 236.9L126.9 236.7L127.3 237.7L127.7 236.2L128.4 238.2L131.1 237.1L131.6 242.8L129.7 243.8L128.8 240.0L129.1 244.2L126.2 243.6L125.1 241.1L118.3 242.8L122.8 240.8L118.2 239.6L117.4 243.1L96.9 254.5L93.5 262.0L94.1 272.0L88.6 281.4L87.4 288.3L82.6 294.7L85.3 296.7L81.3 300.1L85.6 296.8L85.7 299.5L76.8 302.5L74.5 308.0L68.2 312.9L67.2 316.5L63.4 317.2L65.3 317.4L64.9 318.4L60.3 321.0L54.7 322.0L53.9 320.7L51.0 322.7L48.1 321.9L47.2 319.1L43.7 319.7L44.6 319.2L42.7 318.8L43.3 320.3L42.2 320.7L38.8 320.3L41.7 319.9L37.7 318.6L38.0 320.9L35.8 318.2L38.1 317.4L37.8 315.0L36.5 316.8L33.9 312.7L27.3 314.3L25.3 312.3L26.3 311.5L24.8 308.7L22.3 307.6L19.6 307.3L18.7 310.2L16.5 310.9L5.9 309.3L4.1 307.4L9.7 301.4L6.7 302.8L5.7 305.0L5.3 304.0L3.0 305.6L3.8 303.0L6.8 301.0L4.5 301.3L5.5 299.1L0.3 303.3L0.5 297.5L8.4 296.7L11.0 294.4L6.1 295.0L8.4 293.0L6.2 293.2L6.3 291.5L10.4 290.9L9.7 290.1L11.7 288.6L4.9 290.9L6.0 286.2L9.7 287.0L6.8 284.8L7.1 283.6L8.4 282.7L9.3 284.7L11.5 284.9L10.8 286.7L12.5 285.5L14.7 288.2L11.5 283.9L14.2 282.7L16.7 283.5L15.5 281.8L11.5 282.3L10.8 278.4L14.0 279.9L11.7 277.5L13.0 275.8L14.4 278.5L16.1 277.3L13.6 274.9L17.3 275.7L14.6 273.7L18.3 270.3L19.7 274.5L20.8 274.5L19.7 268.8L21.6 268.7L21.9 271.4L21.5 267.2L24.1 268.1L23.0 267.0L22.6 265.8L26.1 263.3L29.1 266.2L27.2 260.8L31.0 255.7L33.0 255.6L32.5 254.0L36.6 250.9L37.8 247.9L43.3 245.9L46.4 246.8L58.7 237.2L64.6 235.1L72.3 226.5L74.9 225.9L75.9 222.3L87.3 215.2L94.5 204.6L99.4 186.3L102.8 186.0L107.1 183.6L111.3 176.9L112.7 173.7L112.1 163.0L120.0 155.2L121.7 155.6L122.4 154.6L121.0 154.6L122.7 153.1L129.7 153.5L124.7 153.4L123.0 156.7L123.7 159.4L126.9 161.9L130.1 160.6L131.0 165.0L129.7 166.4L131.9 174.1L134.0 173.9L141.5 167.5L143.5 168.6L144.6 167.0L143.4 166.4L146.8 164.0L147.2 165.3L149.3 163.4L150.4 164.2L145.3 166.3L145.3 168.8L148.8 167.5L146.1 170.1L147.2 170.9L145.5 173.7L148.4 172.2L147.4 171.7L152.3 170.6L147.6 171.0L148.6 168.1L149.2 169.9L150.6 168.4L150.3 166.4L149.7 167.4L148.6 166.3L149.6 165.2L151.5 166.5L153.3 165.3L153.8 167.8L156.1 166.2L154.8 169.3L153.0 169.0L154.0 171.0L148.4 173.3L156.1 171.7L154.5 174.5L152.3 174.4L150.7 177.5L150.8 179.6L151.7 180.8L152.0 179.4L155.4 185.9L149.7 193.3L147.5 198.9L143.8 202.6L144.2 204.2L142.8 203.7L140.9 205.7L135.5 218.2L128.1 222.2ZM34.4 333.3L35.5 334.5L34.3 333.8L28.5 337.4L25.8 335.9L22.9 338.1L25.0 337.9L23.9 339.5L20.9 339.9L21.4 337.4L23.1 336.5L23.1 333.8L25.0 333.1L26.1 330.4L26.0 323.5L28.9 322.7L34.3 328.3L30.6 328.8L29.8 331.1L31.4 329.9L33.1 331.7L35.0 331.1ZM145.4 163.5L145.4 161.7L146.6 162.6L146.3 159.6L147.8 160.1L149.1 158.7L148.1 162.5ZM180.2 45.9L179.9 47.6L176.6 45.0L176.2 42.2L177.9 40.7L180.1 43.3Z"

/** New Zealand with a dot on Christchurch (43.53° S, 172.64° E, same projection as the outline). */
export function NzMap({ className }: SceneProps) {
  return (
    <Scene w={400} h={400} className={className}>
      <g transform="translate(72 30)">
        <path d={NZ_PATH} fill={C.ink} stroke={C.ink} strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="122.6" cy="233.9" r="22" fill={C.note} opacity="0.35" />
        <circle cx="122.6" cy="233.9" r="9" fill={C.note} stroke={C.ink} strokeWidth="3" />
        <path d="M136 236 H176" stroke={C.ink} strokeWidth="2" />
        <Label x={182} y={241} size={15} fill={C.ink}>
          CHRISTCHURCH
        </Label>
      </g>
      <Label x={28} y={48} size={13}>43.5° S</Label>
      <Label x={28} y={68} size={13}>172.6° E</Label>
    </Scene>
  )
}

const START_YEAR = 2018
const RINGS = 8

/** Slightly uneven closed ring, like tree growth. Same output on every render. */
function ring(radius: number, seed: number) {
  const points: string[] = []
  for (let a = 0; a < 360; a += 6) {
    const t = (a * Math.PI) / 180
    const r = radius * (1 + 0.028 * Math.sin(2 * t + 0.7) + 0.02 * Math.sin(3 * t + seed * 0.35) + 0.009 * Math.sin(5 * t + seed))
    points.push(`${(200 + r * Math.cos(t)).toFixed(1)} ${(200 + r * Math.sin(t)).toFixed(1)}`)
  }
  return `M${points.join("L")}Z`
}

/** Tree rings: one for each year since 2018, and a dashed one still growing. */
export function YearRings({ className }: SceneProps) {
  const radius = (i: number) => 64 + i * 12.6
  return (
    <Scene w={400} h={400} className={className}>
      {Array.from({ length: RINGS }, (_, i) => (
        <path
          key={i}
          d={ring(radius(i), i)}
          fill="none"
          stroke="#fff"
          strokeWidth={[2, 3.5, 2, 5, 2.5, 3, 2, 4][i]}
          opacity={0.32 + i * 0.07}
        />
      ))}
      <path d={ring(radius(RINGS) + 2, RINGS)} fill="none" stroke={C.note} strokeWidth="3.5" strokeDasharray="2 10" strokeLinecap="round" />
      <text
        x="200"
        y="224"
        textAnchor="middle"
        fontSize="72"
        fontWeight="600"
        fill="#fff"
        letterSpacing="-4"
        style={{ fontFamily: "var(--sk-font-sans)" }}
      >
        8+
      </text>
      <Label x={24} y={40} size={13} fill="#b5b5b5">{`SINCE ${START_YEAR}`}</Label>
      <Label x={376} y={380} size={13} fill={C.note} anchor="end">
        STILL GROWING
      </Label>
    </Scene>
  )
}

const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"]
const PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"]

/** The bars for a 13-digit number (EAN-13 pattern, which is the length of an NZBN). */
function barcode(number: string) {
  const digits = number.split("").map(Number)
  const flip = (s: string) => s.replace(/[01]/g, (b) => (b === "0" ? "1" : "0"))
  const left = digits
    .slice(1, 7)
    .map((d, i) => (PARITY[digits[0]][i] === "L" ? L[d] : flip(L[d]).split("").reverse().join("")))
    .join("")
  const right = digits
    .slice(7)
    .map((d) => flip(L[d]))
    .join("")
  return `101${left}01010${right}101`
}

/** An ID tag with Scalr's own NZBN drawn as bars. Not the official NZBN logo. */
export function NzbnTag({ number, className }: SceneProps & { number: string }) {
  const bars = barcode(number)
  const unit = 2.5
  const x0 = 200 - (bars.length * unit) / 2
  return (
    <Scene w={400} h={400} className={className}>
      <path d="M200 -300 V0 C196 30 204 44 200 78" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      <g transform="rotate(-4 200 80)">
        <rect x="52" y="64" width="296" height="288" rx="26" fill={C.ink} opacity="0.06" />
        <rect x="48" y="54" width="304" height="288" rx="26" fill={C.card} />
        <rect x="172" y="70" width="56" height="16" rx="8" fill={C.panel} />
        <Label x={76} y={126} size={14}>NZ BUSINESS NUMBER</Label>
        <text x="76" y="164" fontSize="34" fontWeight="600" fill={C.ink} letterSpacing="-1.4" style={{ fontFamily: "var(--sk-font-sans)" }}>
          Scalr
        </text>
        {[...bars.matchAll(/1+/g)].map((run) => (
          <rect key={run.index} x={x0 + run.index * unit} y="188" width={run[0].length * unit} height="84" fill={C.ink} />
        ))}
        <Label x={200} y={302} size={18} fill={C.ink} anchor="middle">
          {`${number[0]} ${number.slice(1, 7)} ${number.slice(7)}`}
        </Label>
        <rect x="76" y="318" width="248" height="3" rx="1.5" fill={C.note} />
      </g>
    </Scene>
  )
}

/** Five speech cards in a fan, one per recommendation. */
export function QuoteStack({ className }: SceneProps) {
  const fan = [-19, -11, -3, 5]
  return (
    <Scene w={400} h={400} className={className}>
      {fan.map((deg, i) => (
        <g key={deg} transform={`rotate(${deg} 200 380)`}>
          <rect x="102" y={74 + i * 5} width="196" height="210" rx="24" fill={["#cccccc", "#d9d9d9", "#e6e6e6", "#ffffff"][i]} />
        </g>
      ))}
      <g transform="rotate(14 200 380)">
        <path d="M126 96 h148 a24 24 0 0 1 24 24 v142 a24 24 0 0 1 -24 24 h-98 l-34 34 v-34 h-16 a24 24 0 0 1 -24 -24 v-142 a24 24 0 0 1 24 -24 z" fill={C.ink} />
        <path d="M130 152 q0 -26 24 -30 v11 q-10 3 -10 12 h10 v23 h-24 z M164 152 q0 -26 24 -30 v11 q-10 3 -10 12 h10 v23 h-24 z" fill={C.note} />
        <text x="128" y="262" fontSize="96" fontWeight="600" fill="#fff" letterSpacing="-5" style={{ fontFamily: "var(--sk-font-sans)" }}>
          5
        </text>
      </g>
    </Scene>
  )
}
