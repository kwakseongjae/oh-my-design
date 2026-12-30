"""Run with python3 figures.py. CSV supplies the data, tables.md checks it before any writes."""
import csv
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[2] / 'web/public/blog-assets/korean-body-text-measured'
TABLES = (HERE / 'tables.md').read_text(encoding='utf-8')
with (HERE / 'rows.csv').open(encoding='utf-8', newline='') as f:
    rows = [r for r in csv.DictReader(f) if r['font_size_px']]

sizes = Counter(float(r['font_size_px']) for r in rows)
groups = [
    ('product', '제품·서비스 화면', '제품 화면'),
    ('marketing', '마케팅·소개 페이지', '소개 페이지'),
    ('corporate', '기업·브랜드 사이트', '회사 사이트'),
]
samples = (12, 14, 15, 16, 18)
shares = (16, 14)


def table(section):
    body = TABLES.split(f'\n## {section}. ', 1)[1].split('\n## ', 1)[0]
    lines = [line for line in body.splitlines() if line.startswith('|')]
    return [[c.strip() for c in line.strip('|').split('|')] for line in lines[2:]]


def check(label, actual, expected):
    if actual != expected:
        raise ValueError(f'{label}: rows.csv {actual} != tables.md {expected}')


def percent(n, total):
    return f'{100 * n / total:.1f}%'


overview = {row[0]: int(row[1]) for row in table(1)}
check('본문 크기 확인', len(rows), overview['본문 크기 확인'])
distribution = {f'{px:g}px': [str(n), percent(n, len(rows))] for px, n in sizes.items()}
check('크기', distribution, {key: values for key, *values in table(3)})
surfaces = {row[0]: row for row in table(6)}
series = []
for key, name, label in groups:
    counts = Counter(float(r['font_size_px']) for r in rows if r['surface_class'] == key)
    total = sum(counts.values())
    ref = surfaces[name]
    check(name, total, int(ref[1]))
    for px, share in zip(shares, ref[3:5]):
        check(f'{name} {px}px', percent(counts[px], total), share)
    series.append((label, total, counts))

INK, MUTED, RULE, GRID = '#13131a', '#5a5a63', '#e5e6eb', '#f3f3f8'
IRIS, BAR = '#6749e2', '#3f3f48'
FONT = "'Wanted Sans Variable', 'Wanted Sans', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif"


def render(width, by_page):
    small = width == 360
    pad = 20 if small else 32
    right = width - pad
    step = (102 if small else 94) if by_page else (48 if small else 50)
    height = (80 if by_page else 92) + step * (len(series) if by_page else len(samples))
    title = '화면별 본문 크기 비율' if by_page else '크기마다 몇 곳이 쓰나'
    svg = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}" role="img" aria-label="{title}" font-family="{FONT}" lang="ko">',
        '<style>text{font-variant-numeric:tabular-nums}</style>',
        f'<rect x="0.5" y="0.5" width="{width-1}" height="{height-1}" rx="16" fill="#ffffff" stroke="{RULE}"/>',
    ]

    def text(x, y, value, size=14, weight=400, color=INK, anchor='start'):
        svg.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" '
                   f'fill="{color}" text-anchor="{anchor}">{value}</text>')

    def bar(x, y, length, ratio, px):
        for fraction, color in [(1, GRID), (ratio, IRIS if px == 16 else BAR)]:
            if fraction:
                svg.append(f'<rect x="{x}" y="{y-6}" width="{length*fraction:.2f}" '
                           f'height="12" rx="3" fill="{color}"/>')

    text(pad, 36, title, 16 if small else 19, 700)
    note = '각 화면에서 해당 크기를 쓴 곳의 비율' if by_page else f'회색 바탕 전체가 {len(rows)}곳'
    text(pad, 58, note, 13 if small else 14, 400, MUTED)
    if by_page:
        for i, (label, total, counts) in enumerate(series):
            y = 90 + step * i
            left = pad if small else pad + 158
            text(pad, y if small else y+25, label, 15, 700)
            text(pad+90 if small else pad, y if small else y+47, f'{total}곳', 13, 400, MUTED)
            for j, px in enumerate(shares):
                cy = y + (24 if small else 18) + j * (26 if small else 32)
                text(left, cy+5, f'{px}px', 14, 550)
                bar(left+46, cy, right-left-110, counts[px]/total, px)
                text(right, cy+5, percent(counts[px], total), 14, 650, anchor='end')
    else:
        left = pad + (140 if small else 210)
        for i, px in enumerate(samples):
            cy = 76 + step*i + step//2
            text(pad, cy+5, f'{px}px', 14, 600, MUTED)
            text(pad+(48 if small else 76), cy+5, '한글 본문', px)
            bar(left, cy, right-left-52, sizes[px]/len(rows), px)
            text(right, cy+5, f'{sizes[px]}곳', 15, 700, anchor='end')
    return '\n'.join(svg + ['</svg>', ''])


OUT.mkdir(parents=True, exist_ok=True)
for stem in ('sizes', 'product-vs-marketing'):
    for w, suffix in [(720, ''), (360, '-narrow')]:
        (OUT / f'figure-{stem}{suffix}.svg').write_text(render(w, stem != 'sizes'), encoding='utf-8')
