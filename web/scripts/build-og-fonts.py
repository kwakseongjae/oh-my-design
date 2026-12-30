# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools==4.60.1", "brotli==1.1.0"]
# ///
"""The faces of the brand share card (src/app/og/brand/route.tsx): static Wanted Sans at the weights it draws in.

    uv run web/scripts/build-og-fonts.py

satori reads neither woff2 nor variable fonts, and the site's copy of Wanted Sans (OFL 1.1, public/fonts/wanted-sans)
is a variable font cut into about a hundred files. This takes from them Latin with its accents and the 2,350 syllables
of KS X 1001, pins the weight, and writes one file per weight. A name with a letter outside them fails share-card.test.ts:
add the letter to EXTRA, or to CHINESE if it is a Chinese character, and run this again. Those come from Noto Sans TC
(OFL 1.1), as the Traditional Chinese pages use it, cut by Google Fonts to the letters asked for: that needs the network.
"""
import re
import urllib.parse
import urllib.request
from pathlib import Path
from fontTools.merge import Merger
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

WEB = Path(__file__).resolve().parents[1]
WEIGHTS = (600, 700)
EXTRA = "–—‘’“”…·•×"
CHINESE = "購物網"

def ks_x_1001():
    out = set()
    for lead in range(0xB0, 0xC9):
        for trail in range(0xA1, 0xFF):
            try: out.add(ord(bytes([lead, trail]).decode("euc-kr")))
            except UnicodeDecodeError: pass
    return out

wanted = set(range(0x20, 0x7F)) | set(range(0xA0, 0x180)) | {ord(c) for c in EXTRA} | ks_x_1001()

css = "".join((WEB / "src/styles" / name).read_text() for name in ("wanted-sans-latin.css", "wanted-sans-cjk.css"))
faces = []
for block in re.findall(r"@font-face\s*\{(.*?)\}", css, re.S):
    file = re.search(r'url\("([^"]+\.woff2)"\)', block).group(1)
    codes = set()
    for part in re.search(r"unicode-range:\s*([^;}]+)", block).group(1).split(","):
        lo, _, hi = part.strip()[2:].partition("-")
        codes.update(range(int(lo, 16), int(hi or lo, 16) + 1))
    faces.append((WEB / "public" / file.lstrip("/"), codes))

for weight in WEIGHTS:
    parts, left = [], set(wanted)
    work = WEB / "node_modules/.cache/og-fonts"
    work.mkdir(parents=True, exist_ok=True)
    for i, (path, codes) in enumerate(faces):
        take = codes & left
        if not take: continue
        font = TTFont(path)
        have = take & set(font.getBestCmap())
        if not have: continue
        font.flavor = None
        instantiateVariableFont(font, {"wght": weight}, inplace=True)
        options = Options(layout_features=["kern"], name_IDs=["*"], notdef_outline=True, hinting=False)
        subsetter = Subsetter(options)
        subsetter.populate(unicodes=have)
        subsetter.subset(font)
        for tag in ("GSUB", "GDEF", "STAT", "vhea", "vmtx", "VORG", "BASE") + (() if any(c < 0x250 for c in have) else ("GPOS",)):
            if tag in font: del font[tag]
        part = work / f"{weight}-{i}.ttf"
        font.save(part)
        parts.append(str(part))
        left -= have
    merged = Merger().merge(parts)
    out = WEB / f"assets/og/WantedSans-{weight}.ttf"
    merged.save(out)
    print(out.name, len(merged.getBestCmap()), "characters", out.stat().st_size, "bytes; not in the font:", "".join(map(chr, sorted(left)))[:60])

query = urllib.parse.urlencode({"family": "Noto Sans TC:wght@700", "text": CHINESE})
sheet = urllib.request.urlopen(f"https://fonts.googleapis.com/css2?{query}").read().decode()
data = urllib.request.urlopen(re.search(r"url\((https://fonts\.gstatic\.com/[^)]+)\)", sheet).group(1)).read()
out = WEB / "assets/og/NotoSansTC-names.ttf"
out.write_bytes(data)
print(out.name, "".join(map(chr, sorted(TTFont(out).getBestCmap()))), len(data), "bytes")
