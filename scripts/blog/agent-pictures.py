"""Pictures and colours of the article "karrot-style-with-agents".

    python3 scripts/blog/agent-pictures.py <folder>

The folder holds what the agents made for the invented market "토요일 골목장" on 2026-12-30: poster-muse.png (Muse), poster-dots.png
(ChatGPT's dots), site.jpg, site-m.jpg and 제안서-1..6 as deck-1.jpg .. deck-6.jpg (Claude Code). This lays them out for the page and
prints the oranges the article names: the median of the orange pixels (hue 10 to 35, saturation over .6, value over .7)
inside a fixed box, an awning or the title.
"""
import colorsys, os, sys
from PIL import Image, ImageDraw

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../web/public/blog-assets/karrot-style-with-agents")
PLATE = (243, 243, 249)
GIVEN = "#ff6600"
open_ = lambda name: Image.open(os.path.join(SRC, name)).convert("RGB")

def put(sheet, im, xy, radius=20):
    mask = Image.new("L", (im.width * 4, im.height * 4), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width * 4 - 1, im.height * 4 - 1), radius * 4, fill=255)
    sheet.paste(im, xy, mask.resize(im.size, Image.LANCZOS))

def tall(im, height):
    return im.resize((round(im.width * height / im.height), height), Image.LANCZOS)

def wide(im, width):
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)

def save(sheet, name):
    sheet.save(os.path.join(OUT, name), quality=84, method=6)
    print(name, sheet.size)

def posters():
    a, b = tall(open_("poster-muse.png"), 850), tall(open_("poster-dots.png"), 850)
    gap = 40
    x = (1440 - a.width - b.width - gap) // 2
    sheet = Image.new("RGB", (1440, 930), PLATE)
    put(sheet, a, (x, 40)); put(sheet, b, (x + a.width + gap, 40))
    save(sheet, "posters.webp")
    print("  Muse", x, a.width, "dots", x + a.width + gap, b.width)

def site():
    page = wide(open_("site.jpg"), 1000); page = page.crop((0, 0, 1000, min(page.height, 820)))
    phone = wide(open_("site-m.jpg"), 300); phone = phone.crop((0, 0, 300, min(phone.height, 650)))
    sheet = Image.new("RGB", (1440, 900), PLATE)
    put(sheet, page, (40, 40), 16); put(sheet, phone, (1100, 40 + (page.height - phone.height) // 2), 30)
    save(sheet, "site.webp")
    narrow = wide(open_("site-m.jpg"), 640); narrow = narrow.crop((0, 0, 640, min(narrow.height, 1240)))
    small = Image.new("RGB", (720, narrow.height + 80), PLATE)
    put(small, narrow, (40, 40), 36)
    save(small, "site-narrow.webp")

def deck():
    ims = [wide(open_("deck-%d.jpg" % i), 440) for i in range(1, 7)]
    h = ims[0].height
    sheet = Image.new("RGB", (1440, h * 2 + 100), PLATE)
    for i, im in enumerate(ims):
        put(sheet, im, (40 + (i % 3) * 460, 40 + (i // 3) * (h + 20)), 10)
    save(sheet, "deck.webp")
    ims = [wide(im, 310) for im in ims]; h = ims[0].height
    small = Image.new("RGB", (720, h * 3 + 120), PLATE)
    for i, im in enumerate(ims):
        put(small, im, (40 + (i % 2) * 330, 40 + (i // 2) * (h + 20)), 8)
    save(small, "deck-narrow.webp")

def orange(name, box):
    im = open_(name).crop(box)
    keep = [p for p in (im.getpixel((x, y)) for y in range(im.height) for x in range(im.width))
            if 10 <= (h := colorsys.rgb_to_hsv(*(c / 255 for c in p)))[0] * 360 <= 35 and h[1] > .6 and h[2] > .7]
    return "#%02x%02x%02x" % tuple(sorted(p[i] for p in keep)[len(keep) // 2] for i in range(3))

def oranges():
    said = [("given", GIVEN), ("Muse, title", orange("poster-muse.png", (320, 440, 1200, 750))),
            ("Muse, awning", orange("poster-muse.png", (0, 900, 384, 1100))), ("dots, awning", orange("poster-dots.png", (0, 357, 319, 573)))]
    for who, value in said:
        print("orange", who, value)
    bars = "".join('<rect x="%d" width="180" height="132" fill="%s"/>' % (i * 180, v) for i, (_, v) in enumerate(said))
    with open(os.path.join(OUT, "oranges.svg"), "w") as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" width="720" height="132" viewBox="0 0 720 132"><clipPath id="r"><rect width="720" height="132" rx="20"/></clipPath><g clip-path="url(#r)">%s</g></svg>\n' % bars)

os.makedirs(OUT, exist_ok=True)
posters(); site(); deck(); oranges()
