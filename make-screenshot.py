#!/usr/bin/env python3
"""Preview image for ADIN Earthquake Lab.
Every number is computed here with the same formulas the page uses
(and that tests/run-tests.js checks against textbook values)."""
import math
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 760
BG = (11, 18, 32); CARD = (19, 28, 48); CARD2 = (15, 23, 41); LINE = (38, 53, 90)
INK = (232, 238, 251); MUTED = (157, 176, 208)
GREEN = (76, 195, 138); AMBER = (245, 184, 76); ORANGE = (245, 158, 92)
BLUE = (90, 169, 230); RED = (239, 111, 111); VIOLET = (177, 140, 255)

def font(size, bold=False, mono=False):
    name = ("DejaVuSansMono-Bold.ttf" if bold else "DejaVuSansMono.ttf") if mono else \
           ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf")
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)

def energy(m): return 10 ** (1.5 * m + 4.8)
def tnt_t(m): return energy(m) / 4.184e9

assert abs(energy(6) - 6.31e13) / 6.31e13 < 0.01
assert abs(10 ** 1.5 - 31.62) < 0.01
assert abs(10 ** (1.5 * 1.5) - 177.8) < 0.1          # M7.8 vs M6.3
assert abs(10 ** (1.5 * 3.5) - 177828) < 10          # Chile 9.5 in M6s
gap120 = 120 / 3.5 - 120 / 6.0
assert abs(gap120 - 14.3) < 0.05

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)
d.text((48, 32), "ADIN Earthquake Lab", font=font(38, True), fill=INK)
d.text((48, 84), "Magnitude is multiplication in disguise — energy, waves, depth and the giants, in simple words.",
       font=font(19), fill=MUTED)

# magnitude scale bar M0..M10
colors = [(142,202,230),(142,202,230),(167,216,167),(167,216,167),(245,224,140),
          (245,200,110),(245,158,92),(239,125,92),(232,93,93),(214,69,69),(185,28,28)]
x0, bw = 48, (1104 - 10 * 4) / 11
for i, c in enumerate(colors):
    x = x0 + i * (bw + 4)
    d.rounded_rectangle([x, 128, x + bw, 168], 8, fill=c)
    t = str(i); tw = d.textlength(t, font=font(17, True))
    d.text((x + (bw - tw) / 2, 137), t, font=font(17, True), fill=(11, 18, 32))
d.text((48, 178), "each step: wave height ×10 · energy ×32", font=font(16, True), fill=AMBER)

# left card: compare
d.rounded_rectangle([48, 216, 592, 470], 16, fill=CARD, outline=LINE, width=2)
d.text((72, 236), "HOW MUCH BIGGER?", font=font(14, True), fill=ORANGE)
d.text((72, 266), "M7.8 vs M6.3", font=font(30, True), fill=INK)
d.text((72, 312), "= 178× the energy", font=font(30, True), fill=AMBER)
lines = ["wave height 31.6× bigger",
         f"M7.8 ≈ {tnt_t(7.8)/1000:,.0f} kilotonnes of TNT",
         f"M6.3 ≈ {tnt_t(6.3)/1000:,.1f} kilotonnes of TNT",
         "one M7 = 1,000 × M5 in energy"]
for i, ln in enumerate(lines):
    d.text((72, 368 + i * 26), ln, font=font(17), fill=MUTED)

# right card: largest
d.rounded_rectangle([616, 216, 1152, 470], 16, fill=CARD, outline=LINE, width=2)
d.text((640, 236), "LARGEST EVER RECORDED", font=font(14, True), fill=RED)
rows = [("9.5", "Valdivia, Chile · 1960"), ("9.2", "Alaska, USA · 1964"),
        ("9.1", "Sumatra · 2004"), ("9.1", "Tōhoku, Japan · 2011"),
        ("8.8", "Kamchatka · 2025")]
for i, (m, where) in enumerate(rows):
    y = 270 + i * 34
    d.text((640, y), "M" + m, font=font(20, True), fill=ORANGE)
    d.text((716, y + 2), where, font=font(18), fill=INK)
d.text((640, 442), "Chile 1960 = 177,828 × M6 in energy", font=font(16, True), fill=AMBER)

# bottom cards
cards = [
    ("Waves & distance",
     ["P fast (~6 km/s), S slower", "(~3.5 km/s) and stronger.",
      "120 km away: P at 20 s,", "S at 34 s — gap 14.3 s."], BLUE),
    ("Depth is distance",
     ["Shallow M6 under a city can", "beat a deep M7 offshore.",
      "Energy density falls as", "1 ÷ distance²."], GREEN),
    ("Honest limits",
     ["Education, not prediction.", "Nobody can name the day.",
      "Drop, Cover, Hold On —", "and follow local alerts."], VIOLET),
]
for i, (title, lines, color) in enumerate(cards):
    x = 48 + i * 368
    d.rounded_rectangle([x, 494, x + 344, 648], 16, fill=CARD, outline=LINE, width=2)
    d.text((x + 24, 514), title, font=font(20, True), fill=color)
    for j, ln in enumerate(lines):
        d.text((x + 24, 546 + j * 24), ln, font=font(16), fill=MUTED)

d.text((48, 684), "Free · offline · one HTML file · Built by ADIN — adin-company.netlify.app",
       font=font(17), fill=MUTED)
img.save("screenshot.png")
print("screenshot.png written; M6 energy", f"{energy(6):.3g}", "gap120", round(gap120, 1))
