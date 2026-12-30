#!/usr/bin/env python3
"""Cut the faces of the New Year posters (/2027) into slices the page fetches one by one.

A visitor writes the greeting, so every Hangul syllable can occur, but a poster needs a few dozen glyphs. Each face
becomes: slice 0 with Latin, punctuation and jamo; slices of 100 syllables for the 2,350 of KS X 1001, the most used
first; and, where the face has them, slices of 400 for the other 8,822 in code order. src/lib/newyear/faces.generated.ts
says which syllable is in which slice and which ones a face lacks, so that the page never draws with a face the browser
picked by itself.

All faces are under the SIL Open Font License 1.1 (OFL-*.txt beside the output). Pretendard is a reserved name, and a
cut font is a modified one, so its files call themselves "OmD Poster Sans" inside.

Sources (sha256 is checked):
  Pretendard 1.3.9       cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/public/variable/PretendardVariable.ttf
  LINE Seed KR Bold      cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_11-01@1.0/LINESeedKR-Bd.woff2
  Inter 4 (variable)     github.com/rsms/inter
  the others             github.com/google/fonts, ofl/<name>

Usage (needs fonttools and brotli: `python3 -m venv v && v/bin/pip install fonttools brotli`):
  v/bin/python web/scripts/newyear/build-fonts.py <folder with the source files>
"""

import base64
import hashlib
import json
import re
import shutil
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

WEB = Path(__file__).resolve().parents[2]
OUT = WEB / "public" / "fonts" / "newyear"
TABLE = WEB / "src" / "lib" / "newyear" / "faces.generated.ts"

# The words the posters start with come first, so that a poster nobody has changed needs one or two slices.
DEFAULTS = "새해 복 보냈어요 나눔합니다 많이 받아 받으세요 너도 올해도 잘 부탁해 부탁드립니다 부탁드려요 역대 가장 떡국은 곱빼기 나이는 반 그릇 떡국 개시 한 살 무료 추가 새해다아 메에에 우리가 맞은 첫 아침 건강이 최고입니다 사랑합니다 건강하세요 엄마 아빠 삼가 새해를 축하드립니다 근하신년 정미년 붉은 양의 해 우리 동네 월 일 년 읽음 오전 완료 진행 중 할 일 받기 운동 주 회 여행 가기 양은 사람에 따라 다를 수 있습니다 그린 그림 개로"
EXTRA = "·…–—‘’“”♡♥★☆「」《》※♪♬₩←→°×©●○✓、。"
HANJA = "謹賀新年福"

FACES = {
    "pretendard": ("PretendardVariable.ttf", "3090ccde0442bb34", {"wght": (500, 800)}),
    "lineseed": ("LINESeedKR-Bd.woff2", "1e011314c73dc50c", None),
    "gowun": ("GowunBatang-Bold.ttf", "dbfcaa646e5831e7", None),
    "blackhan": ("BlackHanSans-Regular.ttf", "3196080928402668", None),
    "dohyeon": ("DoHyeon-Regular.ttf", "35644be7f28e0a68", None),
    "jua": ("Jua-Regular.ttf", "769677aef240bfc3", None),
    "inter": ("Inter-Variable.ttf", "29160a80ff49ddca", {"wght": (500, 600)}),
    "yuji": ("YujiBoku-Regular.ttf", "94fda16384f3bdac", None),
}


def common_first() -> str:
    """KS X 1001's syllables: ours, then in the order of the site's own Wanted Sans slices, which end with the most used."""
    ks = {bytes([a, b]).decode("euc-kr") for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)}
    css = (WEB / "src" / "styles" / "wanted-sans-cjk.css").read_text()
    slices = [re.findall(r"U\+([0-9a-fA-F]+)(?:-([0-9a-fA-F]+))?", line) for line in css.splitlines() if "unicode-range:" in line]
    used = [chr(c) for ranges in reversed(slices) for a, b in ranges for c in range(int(a, 16), int(b or a, 16) + 1)]
    ordered = "".join(dict.fromkeys(c for c in [*DEFAULTS, *used] if c in ks))
    assert len(ordered) == 2350, len(ordered)
    return ordered


def cut(job: tuple[Path, str, Path]) -> None:
    source, chars, target = job
    font = TTFont(source)
    options = subset.Options()
    options.hinting = False
    options.notdef_outline = True
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    cutter = subset.Subsetter(options)
    cutter.populate(text=chars)
    cutter.subset(font)
    font.flavor = "woff2"
    font.save(target)


def prepared(path: Path, axes, rename: bool, folder: Path) -> Path:
    """The face with only the weights the posters use, under the name it may carry."""
    font = TTFont(path)
    if axes:
        font = instancer.instantiateVariableFont(font, axes)
    if rename:
        for record in list(font["name"].names):
            if record.nameID in (1, 3, 4, 6, 16):
                font["name"].setName("OmDPosterSans" if record.nameID == 6 else "OmD Poster Sans", record.nameID, record.platformID, record.platEncID, record.langID)
    font.flavor = None
    font.save(folder / f"{path.stem}.ttf")
    return folder / f"{path.stem}.ttf"


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sources = Path(sys.argv[1])
    common = common_first()
    rare = "".join(chr(c) for c in range(0xAC00, 0xD7A4) if chr(c) not in set(common))
    groups = [common[i : i + 100] for i in range(0, len(common), 100)] + [rare[i : i + 400] for i in range(0, len(rare), 400)]
    latin = "".join(chr(c) for c in [*range(0x20, 0x7F), *range(0x3131, 0x3164)]) + EXTRA
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    table, jobs = {}, []
    with tempfile.TemporaryDirectory() as temporary:
        for name, (file, digest, axes) in FACES.items():
            path = sources / file
            found = hashlib.sha256(path.read_bytes()).hexdigest()
            if not found.startswith(digest):
                sys.exit(f"{file}: sha256 {found[:16]}, expected {digest}")
            source = prepared(path, axes, name == "pretendard", Path(temporary))
            cmap = {chr(c) for c in TTFont(source).getBestCmap()}
            other = "".join(c for c in (HANJA if name == "yuji" else latin) if c in cmap)
            has = [c in cmap for c in map(chr, range(0xAC00, 0xD7A4))]
            slices = [other, *("".join(c for c in group if c in cmap) for group in groups)]
            jobs += [(source, chars, OUT / f"{name}-{number}.woff2") for number, chars in enumerate(slices) if chars]
            bits = bytearray(len(has) // 8 + 1)
            for at, yes in enumerate(has):
                if yes:
                    bits[at >> 3] |= 1 << (at & 7)
            table[name] = {"other": other, "hangul": "all" if all(has) else base64.b64encode(bytes(bits)).decode() if any(has) else "none"}
        with ProcessPoolExecutor() as pool:
            list(pool.map(cut, jobs))
    for name in FACES:
        files = list(OUT.glob(f"{name}-*.woff2"))
        print(f"{name}: {len(files)} slices, {sum(f.stat().st_size for f in files) // 1024} KB")
    lines = [
        "// Written by scripts/newyear/build-fonts.py. Do not edit.",
        "/** KS X 1001's 2,350 syllables, the most used first: 100 to a slice. The other 8,822 follow in code order, 400 to a slice. */",
        f'export const COMMON = "{common}";',
        "/** What each face can draw: `other` is all of slice 0; `hangul` is one bit for each syllable from 가, in base64. */",
        "export const FACES = {",
        *(f'  {name}: {{ other: {json.dumps(face["other"], ensure_ascii=False)}, hangul: "{face["hangul"]}" }},' for name, face in table.items()),
        "} as const;",
        "",
    ]
    TABLE.write_text("\n".join(lines))
    for licence in sources.glob("OFL-*.txt"):
        shutil.copy(licence, OUT / licence.name)


if __name__ == "__main__":
    main()
