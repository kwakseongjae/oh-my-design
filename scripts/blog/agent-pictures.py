"""Pictures and colours of the article "karrot-style-with-agents".

    python3 scripts/blog/agent-pictures.py <folder with poster-muse.jpg, poster-dots.jpg, muse-screen.jpg>

The three pictures are what Muse and ChatGPT's dots made on 2026-12-29 (record: 6-muse-dots-by-hand.md). This lays them out for
the page and prints the oranges the article names: the median of the orange pixels (hue 10 to 35, saturation over .6,
value over .7) inside a fixed box, the awning or the title.
"""
import colorsys, os, sys
from PIL import Image, ImageDraw

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../web/public/blog-assets/karrot-style-with-agents")
PLATE = (243, 243, 249)
open_ = lambda name: Image.open(os.path.join(SRC, name + ".jpg")).convert("RGB")

def rounded(im, radius):
    mask = Image.new("L", (im.width * 4, im.height * 4), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width * 4 - 1, im.height * 4 - 1), radius * 4, fill=255)
    return im, mask.resize(im.size, Image.LANCZOS)

def put(sheet, im, xy, radius=20):
    im, mask = rounded(im, radius)
    sheet.paste(im, xy, mask)

def fit(im, height):
    return im.resize((round(im.width * height / im.height), height), Image.LANCZOS)

def posters():
    a, b = fit(open_("poster-muse"), 900), fit(open_("poster-dots"), 900)
    gap = 40
    sheet = Image.new("RGB", (1440, 1000), PLATE)
    x = (1440 - a.width - b.width - gap) // 2
    put(sheet, a, (x, 50)); put(sheet, b, (x + a.width + gap, 50))
    sheet.save(os.path.join(OUT, "posters.webp"), quality=84, method=6)

def screen():
    im = open_("muse-screen")
    whole = fit(im.crop((10, 12, 850, 1600)), 900)
    words = im.crop((24, 1238, 836, 1552)); green = im.crop((24, 930, 836, 1048))
    w = 780
    words, green = (p.resize((w, round(p.height * w / p.width)), Image.LANCZOS) for p in (words, green))
    sheet = Image.new("RGB", (1440, 1000), PLATE)
    x = (1440 - whole.width - 40 - w) // 2
    put(sheet, whole, (x, 50), 28)
    y = (1000 - words.height - 40 - green.height) // 2
    put(sheet, green, (x + whole.width + 40, y)); put(sheet, words, (x + whole.width + 40, y + green.height + 40))
    sheet.save(os.path.join(OUT, "muse-screen.webp"), quality=84, method=6)
    s = im.crop((10, 12, 850, 1546)); s = s.resize((640, round(s.height * 640 / s.width)), Image.LANCZOS)
    small = Image.new("RGB", (720, s.height + 80), PLATE)
    put(small, s, (40, 40), 38)
    small.save(os.path.join(OUT, "muse-screen-narrow.webp"), quality=84, method=6)
    return sheet.size, small.size

def orange(name, box):
    im = open_(name).crop(box)
    keep = [p for p in (im.getpixel((x, y)) for y in range(im.height) for x in range(im.width))
            if 10 <= (h := colorsys.rgb_to_hsv(*(c / 255 for c in p)))[0] * 360 <= 35 and h[1] > .6 and h[2] > .7]
    mid = [sorted(p[i] for p in keep)[len(keep) // 2] for i in range(3)]
    return "#%02x%02x%02x" % tuple(mid), len(keep)

os.makedirs(OUT, exist_ok=True)
posters()
print("muse-screen", screen())
print("Muse poster, awning", *orange("poster-muse", (0, 760, 900, 850)))
print("dots poster, awning", *orange("poster-dots", (130, 310, 870, 500)))
print("dots poster, title", *orange("poster-dots", (385, 100, 895, 215)))
