"""Compose the /v4 visuals (public/v4/visuals) from the Craftwork UI/Business 3D icon pack
(Mili3DArt, Craftwork Commercial Licence; raw pack files are not committed) and real screenshots
of live client sites. Run: VISUALS_SRC=/path/to/src python3 scripts/v4-visuals.py"""
import sys, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
import os
SC = os.environ.get("VISUALS_SRC", "./.visuals-src")  # uib/png/Craftwork/*.png + shots2/*.png
ICONS = SC + "/uib/png/Craftwork/"
SHOTS = SC + "/shots2/"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "v4", "visuals") + "/"
random.seed(7)

PAL = {
  "light": ((233, 237, 243), (200, 210, 225), (255, 255, 255)),
  "slate": ((168, 184, 208), (110, 131, 166), (210, 222, 240)),
  "navy":  ((58, 76, 110), (22, 30, 46), (95, 120, 165)),
}

def bg(w, h, v="light"):
    a, b, glow = PAL[v]
    g = Image.new("RGB", (w, h))
    px = g.load()
    for y in range(h):
        for x in range(0, w, 4):
            t = (x / w * 0.45 + y / h * 0.55)
            c = tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
            for k in range(4):
                if x + k < w: px[x + k, y] = c
    # soft glow top-left-ish
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).ellipse((-w * 0.2, -h * 0.5, w * 0.7, h * 0.8), fill=150)
    m = m.filter(ImageFilter.GaussianBlur(min(w, h) * 0.25))
    g = Image.composite(Image.new("RGB", (w, h), glow), g, m)
    # grain
    n = Image.effect_noise((w, h), 18).convert("RGB")
    g = ImageChops.blend(g, ImageChops.overlay(g, n), 0.12)
    return g.convert("RGBA")

def icon(name, size, rot=0):
    im = Image.open(ICONS + name + ".png").convert("RGBA")
    im = im.crop(im.getbbox())
    im.thumbnail((size, size), Image.LANCZOS)
    if rot: im = im.rotate(rot, Image.BICUBIC, expand=True)
    return im

def shadow_paste(canvas, im, xy, blur=None, off=None, alpha=110):
    w, h = im.size
    blur = blur or max(8, int(max(w, h) * 0.06))
    off = off if off is not None else int(max(w, h) * 0.07)
    sh = Image.new("RGBA", (w + blur * 4, h + blur * 4), (0, 0, 0, 0))
    mask = im.split()[3].point(lambda p: p * alpha // 255)
    sh.paste(Image.new("RGBA", (w, h), (15, 22, 40, 255)), (blur * 2, blur * 2), mask)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh, (int(xy[0] - blur * 2 + off * 0.3), int(xy[1] - blur * 2 + off)))
    canvas.alpha_composite(im, (int(xy[0]), int(xy[1])))

def place(canvas, name, cx, cy, size, rot=0, **kw):
    im = icon(name, size, rot)
    shadow_paste(canvas, im, (cx - im.width / 2, cy - im.height / 2), **kw)

def rounded(im, r):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    out = im.convert("RGBA"); out.putalpha(m); return out

def font(sz):
    for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        try: return ImageFont.truetype(f, sz)
        except Exception: pass
    return ImageFont.load_default()

def browser(shot, width, domain):
    s = Image.open(SHOTS + shot).convert("RGB")
    bar = int(width * 0.045)
    s = s.resize((width, int(s.height * width / s.width)), Image.LANCZOS)
    win = Image.new("RGBA", (width, s.height + bar), (250, 251, 253, 255))
    d = ImageDraw.Draw(win)
    for i, c in enumerate([(237, 106, 94), (245, 191, 79), (98, 197, 84)]):
        r = bar * 0.16; cx = bar * 0.6 + i * bar * 0.5; cy = bar / 2
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=c)
    pw = width * 0.34; px0 = (width - pw) / 2
    d.rounded_rectangle((px0, bar * 0.22, px0 + pw, bar * 0.78), bar * 0.28, fill=(233, 236, 241))
    f = font(int(bar * 0.34)); tw = d.textlength(domain, font=f)
    d.text(((width - tw) / 2, bar * 0.5), domain, font=f, fill=(90, 98, 112), anchor="lm")
    win.paste(s, (0, bar))
    return rounded(win, int(width * 0.014))

def phone(shot, height):
    s = Image.open(SHOTS + shot).convert("RGB")
    w = int(height * 0.48); bez = int(w * 0.035)
    s = s.resize((w - 2 * bez, int(s.height * (w - 2 * bez) / s.width)), Image.LANCZOS).crop((0, 0, w - 2 * bez, height - 2 * bez))
    body = Image.new("RGBA", (w, height), (18, 20, 26, 255))
    body = rounded(body, int(w * 0.15))
    body.alpha_composite(rounded(s, int(w * 0.12)), (bez, bez))
    d = ImageDraw.Draw(body)
    iw = w * 0.28; d.rounded_rectangle(((w - iw) / 2, bez + w * 0.03, (w + iw) / 2, bez + w * 0.1), w * 0.04, fill=(10, 10, 12))
    return body

def save(c, name):
    c.convert("RGB").save(OUT + name, quality=86, optimize=True, progressive=True)
    print("saved", name, c.size)

# ---------- compositions ----------
def ai_admin(w=2000, h=1200, v="light", name="ai-admin.jpg"):
    c = bg(w, h, v); s = min(w, h)
    place(c, "Document", w * 0.33, h * 0.55, s * 0.42, -8)
    place(c, "Gears", w * 0.55, h * 0.47, s * 0.50, 0)
    place(c, "Chat", w * 0.74, h * 0.36, s * 0.27, 8)
    place(c, "Check", w * 0.72, h * 0.70, s * 0.20, -6)
    save(c, name)

def website(w=2000, h=1200, name="websites.jpg"):
    c = bg(w, h, "light")
    b1 = browser("signature.png", int(w * 0.62), "signature.co.nz")
    shadow_paste(c, b1, (w * 0.08, h * 0.16), blur=40, off=30, alpha=90)
    ph = phone("madeofgold-m.png", int(h * 0.78))
    shadow_paste(c, ph, (w * 0.70, h * 0.12), blur=40, off=30, alpha=110)
    save(c, name)

def ads(w=900, h=1200, name="google-ads.jpg"):
    c = bg(w, h, "light")
    place(c, "Analytic", w * 0.52, h * 0.60, w * 0.66, 0)
    place(c, "Search", w * 0.38, h * 0.33, w * 0.48, -10)
    save(c, name)

def email(w=900, h=1200, name="email.jpg"):
    c = bg(w, h, "light")
    place(c, "Message2", w * 0.50, h * 0.60, w * 0.62, -6)
    place(c, "Send", w * 0.62, h * 0.30, w * 0.42, 6)
    save(c, name)

def admin_portrait(w=900, h=1200, name="ai-admin-portrait.jpg"):
    c = bg(w, h, "light")
    place(c, "Document", w * 0.34, h * 0.52, w * 0.34, -8)
    place(c, "Gears", w * 0.56, h * 0.46, w * 0.42, 0)
    place(c, "Chat", w * 0.74, h * 0.36, w * 0.22, 8)
    save(c, name)

def articles(w=1800, h=1200, name="articles.jpg"):
    c = bg(w, h, "light"); s = min(w, h)
    place(c, "Document", w * 0.44, h * 0.52, s * 0.56, -6)
    place(c, "Edit", w * 0.62, h * 0.55, s * 0.42, -25)
    place(c, "Search", w * 0.27, h * 0.33, s * 0.26, -12)
    save(c, name)

def report(w=2000, h=1200, name="report.jpg"):
    c = bg(w, h, "light"); s = min(w, h)
    place(c, "Analytic", w * 0.40, h * 0.52, s * 0.55, 0)
    place(c, "Document", w * 0.62, h * 0.55, s * 0.42, 8)
    place(c, "Video Camera", w * 0.74, h * 0.28, s * 0.24, -6)
    save(c, name)

def call(w=2000, h=1200, name="intro-call.jpg"):
    c = bg(w, h, "slate"); s = min(w, h)
    place(c, "Calendar", w * 0.40, h * 0.52, s * 0.52, -6)
    place(c, "Video Camera", w * 0.62, h * 0.46, s * 0.42, 6)
    place(c, "Clock", w * 0.70, h * 0.74, s * 0.22, -8)
    save(c, name)

def approval(w=2000, h=1200, name="approval.jpg"):
    c = bg(w, h, "slate"); s = min(w, h)
    place(c, "Chat", w * 0.43, h * 0.46, s * 0.40, -6)
    place(c, "Shield", w * 0.57, h * 0.55, s * 0.42, 4)
    save(c, name)

def audit(w=2000, h=1200, name="time-audit.jpg"):
    c = bg(w, h, "light"); s = min(w, h)
    place(c, "Clock", w * 0.42, h * 0.50, s * 0.46, -8)
    place(c, "Search", w * 0.58, h * 0.44, s * 0.40, 10)
    place(c, "Document", w * 0.62, h * 0.68, s * 0.22, 8)
    save(c, name)

def navy_scene(w, h, name, items):
    c = bg(w, h, "navy"); s = min(w, h)
    for n, x, y, sz, r in items: place(c, n, w * x, h * y, s * sz, r, alpha=160)
    save(c, name)

def cover(name, items, v="light", w=1800, h=1200):
    c = bg(w, h, v); s = min(w, h)
    for n, x, y, sz, r in items: place(c, n, w * x, h * y, s * sz, r)
    save(c, name)

ai_admin(); website(); ads(); email(); admin_portrait(); articles(); report(); call(); approval(); audit()
navy_scene(2133, 1200, "founder.jpg", [("Briefcase", .30, .55, .40, -8), ("Analytic", .52, .45, .42, 0), ("Message", .72, .58, .30, 8), ("Gears", .82, .30, .22, 0)])
navy_scene(2000, 1200, "contact.jpg", [("Video Camera", .28, .50, .36, -8), ("Calendar", .50, .42, .40, 4), ("Chat", .72, .55, .30, 8)])
cover("article-ai-consultant.jpg", [("Lightbulb", .40, .48, .55, -8), ("Gears", .62, .56, .46, 0)])
cover("article-claude-business.jpg", [("Chat", .40, .46, .48, -6), ("Shield", .62, .56, .46, 6), ("Padlock closed", .78, .30, .20, 10)])
cover("article-ai-week.jpg", [("Calendar", .38, .52, .50, -6), ("Clock", .60, .48, .42, 8), ("Check", .76, .72, .22, -6)])
