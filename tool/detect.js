// Runs in the page. Returns layout problems at the current width.
window.__detect = function () {
  const vw = document.documentElement.clientWidth, out = [], phone = vw <= 480
  const desc = (el) => {
    const p = []
    for (let e = el, i = 0; e && e !== document.body && i < 4; e = e.parentElement, i++) {
      const c = typeof e.className === "string" ? e.className.split(/\s+/).filter((x) => x && !/[\[:]/.test(x)).slice(0, 3).join(".") : ""
      p.unshift(e.tagName.toLowerCase() + (e.id && !/[:«_]/.test(e.id) ? "#" + e.id : c ? "." + c : ""))
    }
    return p.join(" > ")
  }
  const secOf = (el) => { const s = el.closest("section[id],section[aria-labelledby],section[aria-label],header,footer,[role=dialog]"); return s ? s.getAttribute("aria-label") || s.id || s.getAttribute("aria-labelledby") || s.tagName.toLowerCase() : "" }
  const add = (type, el, text, by) => out.push({ type, sec: secOf(el), el: desc(el), text: (text || "").trim().replace(/\s+/g, " ").slice(0, 90), by: Math.round(by || 0) })
  const cs = new Map(), style = (e) => { let s = cs.get(e); if (!s) cs.set(e, (s = getComputedStyle(e))); return s }
  const skipSel = ".sr-only,[inert],.sk-marquee-track,.sk-preloader,script,style,noscript,nextjs-portal,[aria-hidden=true]"
  const info = new Map()
  const chain = (el) => {
    if (info.has(el)) return info.get(el)
    let clip = null, scroll = null, fixed = false, abs = false, painted = null, rot = false, clamp = false, faded = false
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const s = style(e)
      if (!painted && s.display !== "inline" && (s.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(s.borderLeftWidth) > 0 || s.backgroundImage !== "none") && !e.classList.contains("storck")) painted = e
      if (!scroll && /auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) scroll = e
      if (s.webkitLineClamp && s.webkitLineClamp !== "none") clamp = true
      if (parseFloat(s.opacity) < 1) faded = true
      if (!clip && /hidden|clip|auto|scroll/.test(s.overflowX) && !e.classList.contains("storck") && e !== document.body) clip = e
      if (s.position === "fixed" || s.position === "sticky") fixed = true
      if (s.position === "absolute") abs = true
      if (s.transform !== "none" && !/matrix\(1, 0, 0, 1/.test(s.transform)) rot = true
    }
    const r = { clip, scroll, fixed, abs, painted, rot, clamp, faded }
    info.set(el, r)
    return r
  }
  if (document.documentElement.scrollWidth > vw + 1) add("page-scrolls-sideways", document.body, "", document.documentElement.scrollWidth - vw)
  const lines = [], range = document.createRange()
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const blocks = new Map()
  while (tw.nextNode()) {
    const n = tw.currentNode, t = n.nodeValue
    if (!t.trim()) continue
    const el = n.parentElement
    if (!el || el.closest(skipSel) || !el.checkVisibility({ visibilityProperty: true })) continue
    const sr = el.getBoundingClientRect(); if (sr.width <= 1 && sr.height <= 1) continue
    const c = chain(el)
    range.selectNodeContents(n)
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5)
    if (!rects.length) continue
    const svg = el instanceof SVGElement
    const cr = c.clip && c.clip.getBoundingClientRect()
    if (cr && cr.height < 2) continue // closed panel
    let vs = null; for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(style(e).overflowY) && e.scrollHeight > e.clientHeight + 1) { vs = e.getBoundingClientRect(); break }
    for (const r of rects) {
      if (style(el).textOverflow === "ellipsis") break
      if (!c.scroll && (r.right > vw + 1 || r.left < -1) && !(c.clip && c.abs)) { add("text-off-screen", el, t, Math.max(r.right - vw, -r.left)); break }
      if (cr && !c.scroll && (r.right > cr.right + 1 || r.left < cr.left - 1)) { add("text-cut-off", el, t, Math.max(r.right - cr.right, cr.left - r.left)); break }
      if (cr && !c.clamp && !c.scroll && !/auto|scroll/.test(style(c.clip).overflowY) && (r.bottom - cr.bottom > r.height * 0.35 || cr.top - r.top > r.height * 0.35)) { add("text-cut-off-vertically", el, t, Math.max(r.bottom - cr.bottom, cr.top - r.top)); break }
      if (c.painted && !svg && !c.rot && !c.scroll) { const b = c.painted.getBoundingClientRect(); if (r.right > b.right + 1 || r.left < b.left - 1) { add("text-out-of-its-box", el, t, Math.max(r.right - b.right, b.left - r.left)); break }
        const pr = parseFloat(style(c.painted).paddingRight); if (pr >= 8 && b.right - r.right < 3 && !c.scroll) { add("text-touches-edge", el, t, b.right - r.right); break } }
    }
    if (phone && rects[0].height < 10 && !c.rot) add("tiny-text", el, t, rects[0].height)
    if (!svg && style(el).textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1) add("ellipsis", el, t, el.scrollWidth - el.clientWidth)
    // Words split across lines
    if (rects.length > 1) {
      const re = /[^\s\-/–—]{4,}/g; let m
      while ((m = re.exec(t))) {
        range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length)
        const w = [...range.getClientRects()].filter((r) => r.width > 0.5)
        if (w.length > 1 && Math.abs(w[0].top - w[w.length - 1].top) > 4) add("word-broken", el, m[0] + " … " + t, 0)
      }
    }
    let blk = el; while (blk.parentElement && style(blk).display.startsWith("inline") && style(blk).display === "inline") blk = blk.parentElement
    if (!svg) { if (!blocks.has(blk)) blocks.set(blk, []); blocks.get(blk).push(...rects) }
    if (!c.fixed && !c.clamp && !c.faded && !c.scroll) for (const r of rects) if (!vs || (r.top >= vs.top - 2 && r.bottom <= vs.bottom + 2)) lines.push({ r, el, t, c, svg })
  }
  for (const [b, rs] of blocks) {
    const tops = []; for (const r of [...rs].sort((a, z) => a.top - z.top)) if (!tops.length || r.top - tops[tops.length - 1].top > r.height * 0.5) tops.push({ top: r.top, l: r.left, r: r.right }); else { const l = tops[tops.length - 1]; l.l = Math.min(l.l, r.left); l.r = Math.max(l.r, r.right) }
    const w = b.getBoundingClientRect().width, n = tops.length, txt = b.textContent
    const fs = parseFloat(style(b).fontSize), lh = parseFloat(style(b).lineHeight) / fs
    if (n >= 2 && lh < 1.15 && fs < 24) add("tight-lines", b, txt, lh * 100)
    if (vw >= 480 && n >= 2 && b.closest(".sk-roll")) add("button-wraps-wide", b, txt, n)
    if (n >= 4 && w < 110) add("squeezed", b, txt, w)
    if (n >= 2 && b.closest("button,a.sk-label,.sk-roll-trigger,[role=tab]") && txt.trim().length < 40 && style(b).fontSize < "18px") add("label-wraps", b, txt, n)
    if (n >= 2 && /^H[1-6]$/.test(b.tagName)) { const last = tops[n - 1], widest = Math.max(...tops.map((x) => x.r - x.l)); const lw = txt.trim().split(/\s+/).pop(); if ((last.r - last.l) < widest * 0.3 && txt.trim().split(/\s+/).length > 3) add("heading-orphan", b, lw + " … " + txt, (last.r - last.l)) }
  }
  // Text on top of other text
  lines.sort((a, b) => a.r.top - b.r.top)
  const seen = new Set()
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length && lines[j].r.top < lines[i].r.bottom - 4; j++) {
    const a = lines[i], b = lines[j]
    if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue
    const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
    if (x > 4 && y > Math.min(a.r.height, b.r.height) * 0.35) {
      if ([a, b].some((q) => parseFloat(style(q.el).opacity) === 0 || q.el.closest(".sk-roll,.sk-giant"))) continue
      const k = desc(a.el) + desc(b.el); if (seen.has(k)) continue; seen.add(k); add("text-overlaps", a.el, a.t.trim().slice(0, 40) + " × " + b.t.trim().slice(0, 40), x)
    }
  }
  // Boxes, images and controls
  for (const el of document.querySelectorAll("img,svg,video,iframe,canvas,input,select,textarea,button,a,table,pre,div,section,ul,li,p,h1,h2,h3")) {
    if (el.closest(skipSel) || !el.checkVisibility({ visibilityProperty: true })) continue
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue
    if (r.right > vw + 1 || r.left < -1) {
      const c = chain(el)
      if (!c.scroll && !c.clip && !(el.parentElement && (el.parentElement.getBoundingClientRect().right > vw + 1 || el.parentElement.getBoundingClientRect().left < -1) && !el.parentElement.classList.contains("storck"))) add("box-off-screen", el, el.textContent, Math.max(r.right - vw, -r.left))
    }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && phone && !/checkbox|radio|hidden|range/.test(el.type) && parseFloat(style(el).fontSize) < 16) add("input-zooms-on-iphone", el, el.id || el.placeholder, parseFloat(style(el).fontSize))
    if (el.tagName === "SELECT") { const o = el.selectedOptions[0]; if (o) { const cv = (window.__cv ||= document.createElement("canvas").getContext("2d")); cv.font = style(el).font; const need = cv.measureText(o.text).width + parseFloat(style(el).paddingLeft) + 24; if (need > r.width) add("select-cut-off", el, o.text, need - r.width) } }
    if (phone && /^(A|BUTTON)$/.test(el.tagName) && (r.height < 28 || r.width < 28)) { const d = style(el).display; const inText = d === "inline" && el.parentElement && el.parentElement.textContent.trim().length > el.textContent.trim().length + 3; if (!inText) add("small-tap-target", el, el.textContent || el.getAttribute("aria-label"), Math.min(r.height, r.width)) }
  }
  return out
}
