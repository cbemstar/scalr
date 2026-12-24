/**
 * Pictures for the service pages. Each service has a wide opening pair (Main 640×480 + Side
 * 480×480, shown side by side on one grey panel) and a tall one (480×560) beside the practical
 * advice. They show the kind of work, never real results, so there are no figures in them.
 */
import type { ServicePageSlug } from "@/content/v4/service-pages"

import { Bar, Box, C, Card, Cross, Cursor, Envelope, Hills, Label, Note, PhoneIcon, Pill, Scene, SearchBox, Tick, type SceneProps } from "./parts"

/* ─── Small shared drawings ─── */

function Phone({ x, y, w = 220, h = 420, children }: { x: number; y: number; w?: number; h?: number; children: React.ReactNode }) {
  return (
    <g>
      <rect x={x + 6} y={y + 12} width={w - 12} height={h} rx="34" fill={C.ink} opacity="0.07" />
      <rect x={x} y={y} width={w} height={h} rx="34" fill={C.ink} />
      <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} rx="27" fill={C.card} />
      <rect x={x + w / 2 - 26} y={y + 18} width="52" height="12" rx="6" fill={C.ink} />
      {children}
    </g>
  )
}

function Toast({ x, y, w, title, bar = 90 }: { x: number; y: number; w: number; title: string; bar?: number }) {
  return (
    <g>
      <Card x={x} y={y} w={w} h={72} r={20} />
      <Tick cx={x + 38} cy={y + 36} r={18} />
      <Label x={x + 70} y={y + 33} size={15} fill={C.ink}>
        {title}
      </Label>
      <Bar x={x + 70} y={y + 44} w={bar} h={8} />
    </g>
  )
}

/* ─── Website design ─── */

function WebMain({ className }: SceneProps) {
  return (
    <Scene w={640} h={480} className={className}>
      <Card x={48} y={56} w={564} h={460} r={22} />
      {[78, 96, 114].map((x) => (
        <circle key={x} cx={x} cy="86" r="5.5" fill={C.grey} />
      ))}
      <Box x={150} y={70} w={330} h={32} r={16} fill={C.panel} />
      <Label x={170} y={91} size={14}>YOURBUSINESS.CO.NZ</Label>
      <path d="M48 118 H612" stroke={C.panel} strokeWidth="2" />
      <Bar x={80} y={156} w={214} h={22} fill={C.ink} />
      <Bar x={80} y={188} w={160} h={22} fill={C.ink} />
      <Bar x={80} y={230} w={196} />
      <Bar x={80} y={248} w={172} />
      <Pill x={80} y={278} w={156} h={46}>GET A QUOTE</Pill>
      <Hills x={326} y={142} w={254} h={192} />
      <Cursor x={208} y={302} />
      {[80, 252, 424].map((x, i) => (
        <g key={x}>
          <Box x={x} y={362} w={156} h={150} r={14} fill={C.panel} />
          <circle cx={x + 30} cy="394" r="14" fill={i === 0 ? C.ink : C.grey} />
          <Bar x={x + 16} y={424} w={96} h={10} fill={C.ink} />
          <Bar x={x + 16} y={444} w={120} h={8} />
          <Bar x={x + 16} y={460} w={84} h={8} />
        </g>
      ))}
    </Scene>
  )
}

function WebSide({ className }: SceneProps) {
  return (
    <Scene w={480} h={480} className={className}>
      <Phone x={64} y={40}>
        <Hills x={84} y={86} w={180} h={106} />
        <Bar x={84} y={212} w={150} h={16} fill={C.ink} />
        <Bar x={84} y={236} w={104} h={16} fill={C.ink} />
        <Bar x={84} y={270} w={176} h={8} />
        <Bar x={84} y={286} w={150} h={8} />
        <Bar x={84} y={302} w={164} h={8} />
        <Box x={84} y={330} w={84} h={44} r={12} fill={C.panel} />
        <Box x={180} y={330} w={84} h={44} r={12} fill={C.panel} />
        <Pill x={84} y={396} w={180} h={44} size={14}>CALL NOW</Pill>
      </Phone>
      <Toast x={212} y={120} w={236} title="NEW ENQUIRY" />
      <Note x={300} y={262} w={160} rotate={5} lines={["easy to read", "on a phone"]} />
    </Scene>
  )
}

/** The questions a service page answers, pointed out on the page itself. */
function WebGuide({ className }: SceneProps) {
  const tag = (y: number, w: number, text: string) => (
    <g>
      <path d={`M250 ${y} H${436 - w}`} stroke={C.ink} strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
      <circle cx="250" cy={y} r="6" fill={C.ink} />
      <Pill x={448 - w} y={y - 20} w={w} size={14}>{text}</Pill>
    </g>
  )
  return (
    <Scene w={480} h={560} className={className}>
      <Card x={40} y={44} w={250} h={560} r={20} />
      <Bar x={64} y={74} w={150} h={18} fill={C.ink} />
      <Bar x={64} y={100} w={108} h={18} fill={C.ink} />
      <Bar x={64} y={134} w={186} h={8} />
      <Bar x={64} y={150} w={160} h={8} />
      <Hills x={64} y={184} w={202} h={106} r={12} />
      {[64, 116, 168].map((x) => (
        <Tick key={x} cx={x + 16} cy={330} r={15} fill={C.soft} color={C.ink} />
      ))}
      <Bar x={64} y={362} w={186} h={8} />
      <Bar x={64} y={378} w={134} h={8} />
      <Pill x={64} y={412} w={202} h={46} size={14}>GET IN TOUCH</Pill>
      <Bar x={64} y={492} w={120} h={12} fill={C.ink} />
      <Bar x={64} y={516} w={186} h={8} />
      <Bar x={64} y={532} w={150} h={8} />
      {tag(92, 168, "DO YOU DO THIS?")}
      {tag(238, 118, "NEAR ME?")}
      {tag(330, 176, "CAN I TRUST YOU?")}
      {tag(434, 160, "WHAT’S NEXT?")}
    </Scene>
  )
}

/* ─── Websites for tradies ─── */

function Wheel({ cx }: { cx: number }) {
  return (
    <g>
      <circle cx={cx} cy="372" r="42" fill={C.ink} />
      <circle cx={cx} cy="372" r="22" fill={C.grey} />
      <circle cx={cx} cy="372" r="7" fill={C.ink} />
    </g>
  )
}

function TradiesMain({ className }: SceneProps) {
  return (
    <Scene w={640} h={480} className={className}>
      <path d="M0 414 H640" stroke={C.grey} strokeWidth="3" />
      <ellipse cx="318" cy="416" rx="262" ry="9" fill={C.ink} opacity="0.09" />
      {/* ladder on the roof rack */}
      <g stroke={C.ink} strokeWidth="6" strokeLinecap="round">
        <path d="M78 122 H404 M78 142 H404" />
        <path d="M108 122 V142 M148 122 V142 M188 122 V142 M228 122 V142 M268 122 V142 M308 122 V142 M348 122 V142 M382 122 V142" strokeWidth="4" />
        <path d="M118 142 V162 M362 142 V162" />
      </g>
      {/* van */}
      <path
        d="M56 372 V186 Q56 160 82 160 H396 Q420 160 434 178 L486 250 L560 270 Q586 278 586 304 V360 Q586 372 574 372 Z"
        fill={C.card}
      />
      <path d="M56 338 H586 V360 Q586 372 574 372 H56 Z" fill={C.soft} />
      <path d="M404 182 Q414 182 420 191 L462 250 H372 V182 Z" fill={C.ink} />
      <path d="M352 176 V338 M478 256 V338" stroke={C.soft} strokeWidth="3" />
      <Bar x={376} y={276} w={26} h={7} fill={C.mid} />
      <rect x="566" y="296" width="20" height="20" rx="6" fill={C.note} />
      <rect x="574" y="344" width="22" height="16" rx="6" fill={C.ink} />
      {/* sign on the side */}
      <text x="84" y="226" fontSize="34" fontWeight="600" fill={C.ink} letterSpacing="-1.2" style={{ fontFamily: "var(--sk-font-sans)" }}>
        Your business
      </text>
      <Label x={86} y={256} size={15}>YOURBUSINESS.CO.NZ</Label>
      <rect x="84" y="276" width="150" height="42" rx="21" fill={C.ink} />
      <PhoneIcon x={100} y={286} s={0.92} />
      <Label x={132} y={302} size={15} fill="#fff">CALL US</Label>
      <Wheel cx={152} />
      <Wheel cx={492} />
      <Toast x={360} y={44} w={248} title="NEW QUOTE REQUEST" bar={110} />
    </Scene>
  )
}

function TradiesSide({ className }: SceneProps) {
  const field = (y: number, text: string, fill: number, h = 50) => (
    <g>
      <Box x={92} y={y} w={272} h={h} r={12} fill={C.panel} />
      <Label x={108} y={y + 21} size={12}>{text}</Label>
      <Bar x={108} y={y + 31} w={fill} h={9} fill={C.ink} />
    </g>
  )
  return (
    <Scene w={480} h={480} className={className}>
      <Card x={64} y={44} w={328} h={400} r={24} />
      <Label x={92} y={84} size={17} fill={C.ink}>GET A QUOTE</Label>
      {field(104, "NAME", 96)}
      {field(162, "PHONE", 120)}
      {field(220, "SUBURB", 84)}
      {field(278, "WHAT NEEDS DOING?", 176, 72)}
      <Bar x={108} y={326} w={130} h={9} fill={C.ink} />
      <Pill x={92} y={370} w={272} h={50}>SEND</Pill>
      <Cursor x={318} y={392} />
      <Note x={318} y={148} w={150} rotate={6} lines={["four boxes,", "that’s plenty"]} />
    </Scene>
  )
}

/** Before and after of the same house from the same spot. */
function TradiesGuide({ className }: SceneProps) {
  const house = (roof: string, wall: string, path: string, door: string) => (
    <g>
      <path d="M24 92 L92 44 L160 92 Z" fill={roof} />
      <rect x="36" y="92" width="112" height="62" fill={wall} />
      <rect x="52" y="106" width="26" height="24" rx="3" fill={door} />
      <rect x="100" y="108" width="26" height="46" rx="3" fill={door} />
      <path d="M100 154 h26 l22 34 h-70 z" fill={path} />
    </g>
  )
  return (
    <Scene w={480} h={560} className={className}>
      <g transform="rotate(-5 160 170)">
        <Card x={36} y={48} w={248} h={262} r={14} />
        <Box x={52} y={64} w={216} h={190} r={8} fill={C.grey} />
        <g transform="translate(68 66)">
          {house("#8d8d8d", "#b0b0b0", "#a3a3a3", "#7b7b7b")}
          <g fill="#828282" opacity="0.75">
            <circle cx="50" cy="146" r="7" />
            <circle cx="62" cy="150" r="5" />
            <circle cx="88" cy="100" r="6" />
            <circle cx="140" cy="140" r="8" />
            <circle cx="112" cy="174" r="8" />
            <circle cx="130" cy="180" r="5" />
          </g>
        </g>
        <Label x={56} y={288} size={17} fill={C.ink}>BEFORE</Label>
      </g>
      <g transform="rotate(4 310 360)">
        <Card x={186} y={214} w={260} h={276} r={14} />
        <Box x={202} y={230} w={228} h={202} r={8} fill={C.noteSoft} />
        <g transform="translate(224 238)">
          {house(C.ink, "#ffffff", "#f4f4f4", C.ink)}
          <path d="M172 30 l5 13 l13 5 l-13 5 l-5 13 l-5 -13 l-13 -5 l13 -5 z" fill="#fff" />
        </g>
        <Label x={316} y={468} size={17} fill={C.ink} anchor="middle">AFTER</Label>
      </g>
      <Pill x={40} y={480} w={196} h={44} size={14}>TAKEN ON SITE</Pill>
    </Scene>
  )
}

/* ─── Google Ads ─── */

function AdsMain({ className }: SceneProps) {
  return (
    <Scene w={640} h={480} className={className}>
      <SearchBox x={48} y={44} w={470}>HOUSE WASHING NEAR ME</SearchBox>
      <Card x={48} y={132} w={544} h={178} r={22} />
      <Pill x={76} y={156} w={118} h={30} size={13}>SPONSORED</Pill>
      <Bar x={76} y={204} w={308} h={18} fill={C.ink} />
      <Bar x={76} y={236} w={342} />
      <Bar x={76} y={254} w={280} />
      <Box x={76} y={276} w={92} h={12} r={6} fill={C.soft} />
      <Box x={180} y={276} w={116} h={12} r={6} fill={C.soft} />
      <Hills x={448} y={156} w={120} h={130} />
      <g opacity="0.75">
        <Box x={48} y={332} w={544} h={88} r={20} fill="#f6f6f6" />
        <Bar x={76} y={356} w={210} h={12} />
        <Bar x={76} y={380} w={330} h={8} fill={C.soft} />
        <Bar x={76} y={396} w={262} h={8} fill={C.soft} />
        <Box x={48} y={438} w={544} h={88} r={20} fill="#f6f6f6" />
        <Bar x={76} y={460} w={180} h={12} />
      </g>
      <Cursor x={350} y={212} />
      <Note x={466} y={78} w={148} rotate={6} lines={["ready to book"]} />
    </Scene>
  )
}

function AdsSide({ className }: SceneProps) {
  return (
    <Scene w={480} h={480} className={className}>
      <Phone x={116} y={30} w={232} h={430}>
        <Label x={232} y={92} size={14} anchor="middle">INCOMING CALL</Label>
        <circle cx="232" cy="182" r="76" fill={C.panel} />
        <circle cx="232" cy="182" r="56" fill={C.soft} />
        <circle cx="232" cy="182" r="38" fill={C.ink} />
        <PhoneIcon x={212} y={162} s={1.65} />
        <Bar x={172} y={284} w={120} h={14} fill={C.ink} />
        <Label x={232} y={326} size={14} anchor="middle">FROM YOUR AD</Label>
        <Pill x={146} y={372} w={172} h={50} size={15}>ANSWER</Pill>
      </Phone>
      <g>
        <Card x={286} y={226} w={176} h={64} r={18} />
        <Tick cx={320} cy={258} r={16} />
        <Label x={346} y={263} size={14} fill={C.ink}>COUNTED</Label>
      </g>
    </Scene>
  )
}

/** Search terms: the ones worth paying for, and the ones to block. */
function AdsGuide({ className }: SceneProps) {
  const rows: [string, boolean][] = [
    ["HOUSE WASHING CHCH", true],
    ["HOUSE WASH QUOTE", true],
    ["HOUSE WASHING JOBS", false],
    ["DIY HOUSE WASH", false],
    ["WASHER HIRE", false],
  ]
  return (
    <Scene w={480} h={560} className={className}>
      <Card x={40} y={52} w={400} h={452} r={24} />
      <Label x={72} y={98} size={16} fill={C.ink}>WHAT PEOPLE TYPED</Label>
      <path d="M40 124 H440" stroke={C.panel} strokeWidth="2" />
      {rows.map(([text, keep], i) => {
        const y = 170 + i * 70
        return (
          <g key={text}>
            {keep ? <Tick cx={88} cy={y} r={18} /> : <Cross cx={88} cy={y} r={18} />}
            <Label x={124} y={y + 6} size={17} fill={keep ? C.ink : "#8a8a8a"}>{text}</Label>
            {keep ? null : <path d={`M122 ${y} H${124 + text.length * 10.7}`} stroke="#8a8a8a" strokeWidth="2" />}
            {i < rows.length - 1 ? <path d={`M72 ${y + 35} H408`} stroke={C.panel} strokeWidth="2" /> : null}
          </g>
        )
      })}
      <Note x={290} y={462} w={158} rotate={-5} lines={["blocked"]} />
    </Scene>
  )
}

/* ─── Local SEO ─── */

function Pin({ x, y, s = 1, fill = C.ink, dot = "#fff" }: { x: number; y: number; s?: number; fill?: string; dot?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="12" ry="4" fill={C.ink} opacity="0.15" />
      <path d="M0 0 C-7 -16 -24 -27 -24 -46 A24 24 0 0 1 24 -46 C24 -27 7 -16 0 0 Z" fill={fill} />
      <circle cx="0" cy="-46" r="9" fill={dot} />
    </g>
  )
}

/** Central Christchurch, simplified: the four avenues, Hagley Park and the Avon. */
function SeoMain({ className }: SceneProps) {
  return (
    <Scene w={640} h={480} className={className}>
      <defs>
        <clipPath id="seo-map">
          <rect x="48" y="44" width="544" height="392" rx="24" />
        </clipPath>
      </defs>
      <rect x="54" y="54" width="532" height="392" rx="24" fill={C.ink} opacity="0.04" />
      <g clipPath="url(#seo-map)">
        <rect x="48" y="44" width="544" height="392" fill="#f7f7f7" />
        <path d="M48 130 H196 Q214 130 214 150 V380 H48 Z" fill="#d9e2d2" />
        <g stroke="#e4e4e4" strokeWidth="5" fill="none">
          {[262, 310, 358, 406, 454, 502].map((x) => (
            <path key={x} d={`M${x} 110 V400`} />
          ))}
          {[150, 190, 230, 270, 310, 350].map((y) => (
            <path key={y} d={`M214 ${y} H544`} />
          ))}
          <path d="M214 150 L262 110 M358 270 L470 400" />
        </g>
        <path
          d="M48 214 C96 196 116 252 158 240 S196 176 226 206 S250 300 286 292 S318 214 356 214 S400 172 440 176 S520 150 592 172"
          fill="none"
          stroke="#c4d3de"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <g stroke="#cfcfcf" strokeWidth="11" fill="none">
          <path d="M48 110 H592 M48 400 H592 M214 44 V436 M544 44 V436" />
        </g>
        <g>
          <Label x={74} y={306} size={13}>HAGLEY</Label>
          <Label x={74} y={324} size={13}>PARK</Label>
        </g>
        <Pin x={300} y={342} s={0.72} fill={C.mid} />
        <Pin x={500} y={246} s={0.72} fill={C.mid} />
        <Pin x={476} y={376} s={0.72} fill={C.mid} />
        <circle cx="388" cy="262" r="46" fill={C.note} opacity="0.45" />
        <Pin x={388} y={262} s={1.35} />
      </g>
      <SearchBox x={78} y={74} w={384}>ELECTRICIAN NEAR ME</SearchBox>
      <Card x={414} y={268} w={150} h={46} r={23} />
      <Label x={489} y={296} size={14} fill={C.ink} anchor="middle">YOU’RE HERE</Label>
    </Scene>
  )
}

function SeoSide({ className }: SceneProps) {
  return (
    <Scene w={480} h={480} className={className}>
      <Card x={48} y={44} w={350} h={392} r={24} />
      <Hills x={64} y={60} w={318} h={132} r={16} />
      <text x="76" y="236" fontSize="27" fontWeight="600" fill={C.ink} letterSpacing="-0.8" style={{ fontFamily: "var(--sk-font-sans)" }}>
        Your business
      </text>
      <Label x={76} y={262} size={14}>ELECTRICIAN · OPEN NOW</Label>
      {["CALL", "MAP", "SITE"].map((t, i) => (
        <Pill key={t} x={76 + i * 100} y={282} w={90} h={42} fill={i === 0 ? C.ink : C.panel} color={i === 0 ? "#fff" : C.ink} size={14}>
          {t}
        </Pill>
      ))}
      {["SERVICES", "HOURS", "PHOTOS"].map((t, i) => (
        <g key={t}>
          <Tick cx={88} cy={352 + i * 28} r={10} />
          <Label x={108} y={357 + i * 28} size={13}>{t}</Label>
          <Bar x={204} y={348 + i * 28} w={[128, 104, 146][i]} h={8} />
        </g>
      ))}
      <Note x={322} y={150} w={146} rotate={6} lines={["every part", "filled in"]} />
    </Scene>
  )
}

/** The three things Google says decide local results. */
function SeoGuide({ className }: SceneProps) {
  return (
    <Scene w={480} h={560} className={className}>
      <g fill="#fff" fillOpacity="0.6">
        <circle cx="240" cy="196" r="126" />
        <circle cx="166" cy="326" r="126" />
        <circle cx="314" cy="326" r="126" />
      </g>
      <g fill="none" stroke={C.ink} strokeWidth="2.5">
        <circle cx="240" cy="196" r="126" />
        <circle cx="166" cy="326" r="126" />
        <circle cx="314" cy="326" r="126" />
      </g>
      <Label x={240} y={136} size={17} fill={C.ink} anchor="middle">RELEVANCE</Label>
      <Bar x={204} y={150} w={72} h={7} />
      <Label x={118} y={364} size={17} fill={C.ink} anchor="middle">DISTANCE</Label>
      <Bar x={84} y={378} w={68} h={7} />
      <Label x={362} y={364} size={17} fill={C.ink} anchor="middle">WELL KNOWN</Label>
      <Bar x={326} y={378} w={72} h={7} />
      <circle cx="240" cy="282" r="38" fill={C.note} />
      <Pin x={240} y={306} s={0.8} />
      <Label x={240} y={504} size={15} anchor="middle">WHAT DECIDES THE MAP RESULTS</Label>
    </Scene>
  )
}

/* ─── Email marketing ─── */

function EmailMain({ className }: SceneProps) {
  return (
    <Scene w={640} h={480} className={className}>
      <ellipse cx="320" cy="452" rx="236" ry="10" fill={C.ink} opacity="0.07" />
      {/* envelope back, letter, envelope front */}
      <path d="M96 250 L300 112 Q320 100 340 112 L544 250 V430 H96 Z" fill={C.grey} />
      <Card x={144} y={40} w={352} h={380} r={20} />
      <Label x={172} y={76} size={14} fill={C.ink}>YOUR BUSINESS</Label>
      <Bar x={420} y={66} w={48} h={8} />
      <Hills x={172} y={94} w={296} h={96} />
      <Bar x={217} y={208} w={206} h={16} fill={C.ink} />
      <Bar x={190} y={236} w={260} h={8} />
      <Bar x={220} y={252} w={200} h={8} />
      <Pill x={238} y={276} w={164} h={44} size={14}>BOOK AGAIN</Pill>
      <path d="M96 250 L300 372 Q320 382 340 372 L544 250 V426 Q544 450 520 450 H120 Q96 450 96 426 Z" fill="#fff" />
      <path d="M100 440 L272 356 M540 440 L368 356" stroke={C.soft} strokeWidth="3" strokeLinecap="round" />
      <Note x={462} y={104} w={148} rotate={7} lines={["sounds", "like you"]} />
    </Scene>
  )
}

function EmailSide({ className }: SceneProps) {
  const rows = [
    ["WELCOME", "WHEN THEY JOIN"],
    ["FOLLOW-UP", "WHEN A QUOTE GOES QUIET"],
    ["THANK YOU", "AFTER THE JOB"],
  ]
  return (
    <Scene w={480} h={480} className={className}>
      <path d="M78 96 V384" stroke={C.mid} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      {rows.map(([title, when], i) => {
        const y = 48 + i * 134
        return (
          <g key={title}>
            <circle cx="78" cy={y + 52} r="34" fill={i === 0 ? C.ink : "#fff"} stroke={C.ink} strokeWidth="2.5" />
            <Envelope x={62} y={y + 41} w={32} stroke={i === 0 ? "#fff" : C.ink} />
            <Card x={136} y={y} w={308} h={104} r={20} />
            <Label x={160} y={y + 36} size={17} fill={C.ink}>{title}</Label>
            <Label x={160} y={y + 59} size={13}>{when}</Label>
            <Bar x={160} y={y + 76} w={[210, 168, 190][i]} h={8} />
          </g>
        )
      })}
    </Scene>
  )
}

/** Domain records checked on the way to the inbox. */
function EmailGuide({ className }: SceneProps) {
  return (
    <Scene w={480} h={560} className={className}>
      <path d="M240 100 V420" stroke={C.ink} strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
      <circle cx="240" cy="82" r="46" fill={C.ink} />
      <Envelope x={217} y={66} w={46} stroke="#fff" />
      {["SPF", "DKIM", "DMARC"].map((t, i) => (
        <g key={t}>
          <Card x={136} y={158 + i * 78} w={208} h={60} r={30} />
          <Tick cx={170} cy={188 + i * 78} r={17} />
          <Label x={204} y={194 + i * 78} size={18} fill={C.ink}>{t}</Label>
        </g>
      ))}
      <Card x={56} y={408} w={368} h={150} r={22} />
      <Label x={84} y={444} size={16} fill={C.ink}>INBOX</Label>
      <Box x={76} y={460} w={328} h={44} r={12} fill={C.noteSoft} />
      <circle cx="98" cy="482" r="8" fill={C.ink} />
      <Bar x={118} y={477} w={104} h={10} fill={C.ink} />
      <Bar x={236} y={478} w={140} h={8} fill="#dcc88a" />
      <circle cx="98" cy="528" r="8" fill={C.soft} />
      <Bar x={118} y={523} w={90} h={10} />
      <Bar x={236} y={524} w={118} h={8} fill={C.soft} />
    </Scene>
  )
}

type Art = Record<"Main" | "Side" | "Guide", (props: SceneProps) => React.ReactNode>

export const serviceArt: Record<ServicePageSlug, Art> = {
  "web-design-christchurch": { Main: WebMain, Side: WebSide, Guide: WebGuide },
  "websites-for-tradies": { Main: TradiesMain, Side: TradiesSide, Guide: TradiesGuide },
  "google-ads-christchurch": { Main: AdsMain, Side: AdsSide, Guide: AdsGuide },
  "seo-christchurch": { Main: SeoMain, Side: SeoSide, Guide: SeoGuide },
  "email-marketing": { Main: EmailMain, Side: EmailSide, Guide: EmailGuide },
}
