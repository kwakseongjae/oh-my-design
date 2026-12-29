
import os, re, sys, json, statistics, yaml, collections
R = sys.argv[1]
reg = open(f"{R}/web/src/data/registry.generated.ts", encoding="utf-8").read()
country = dict(re.findall(r'\{ id: "([^"]+)", name: .*?country: "([A-Z]+)"', reg))
cat = dict(re.findall(r'\{ id: "([^"]+)", name: .*?category: "([^"]*)"', reg))
q = open(f"{R}/web/src/data/reference-quality.generated.ts", encoding="utf-8").read()
status = dict(re.findall(r'"?id"?: ?"([^"]+)",\s*"?status"?: ?"([a-z_0-9]+)"', q))
def px(v):
    if v is None: return None
    if isinstance(v,(int,float)): return float(v)
    m = re.match(r'^\s*(-?[\d.]+)\s*(px|rem|em)?\s*$', str(v))
    if not m: return None
    n = float(m.group(1)); u = m.group(2)
    if u == 'rem': return n*16
    if u == 'em': return None
    return n
rows = []
refs = sorted(d for d in os.listdir(f"{R}/web/references") if os.path.isfile(f"{R}/web/references/{d}/DESIGN.md"))
for rid in refs:
    t = open(f"{R}/web/references/{rid}/DESIGN.md", encoding="utf-8").read()
    if not t.startswith('---\n'): rows.append(dict(id=rid, err='nofm')); continue
    end = t.find('\n---\n', 4)
    try: fm = yaml.safe_load(t[4:end]) or {}
    except Exception as e: rows.append(dict(id=rid, err=str(e)[:60])); continue
    r = dict(id=rid, country=country.get(rid,'?'), status=status.get(rid,'?'), cat=cat.get(rid,''))
    colors = fm.get('colors') or {}
    r['n_colors'] = len(colors) if isinstance(colors, dict) else 0
    r['primary'] = isinstance(colors, dict) and ('primary' in colors)
    r['primary_any'] = isinstance(colors, dict) and any(re.search(r'primary|brand|accent', k) for k in colors)
    typ = fm.get('typography') or {}
    body = None
    if isinstance(typ, dict):
        for k in ['body','body-md','body-medium','body1','text','paragraph','body-default','body-base','body-regular']:
            if isinstance(typ.get(k), dict): body = typ[k]; break
        if body is None:
            for k,v in typ.items():
                if isinstance(v, dict) and re.match(r'^body', k): body = v; break
    r['n_typo'] = len(typ) if isinstance(typ, dict) else 0
    fs = px(body.get('fontSize')) if body else None
    r['body_fs'] = fs
    lh = body.get('lineHeight') if body else None
    ratio = None
    if lh is not None:
        s = str(lh).strip()
        if s.endswith('px') and fs: ratio = float(s[:-2])/fs
        elif s.endswith('%'): ratio = float(s[:-1])/100
        else:
            try:
                f = float(s); ratio = f if f < 5 else (f/fs if fs else None)
            except: pass
    r['body_lh'] = round(ratio,3) if ratio else None
    ls = body.get('letterSpacing') if body else None
    r['body_ls_present'] = ls is not None
    lsem = None
    if ls is not None:
        s = str(ls).strip()
        try:
            if s.endswith('em') and not s.endswith('rem'): lsem = float(s[:-2])
            elif s.endswith('px') and fs: lsem = float(s[:-2])/fs
            elif s in ('0','normal'): lsem = 0.0
            else: lsem = float(s)/fs if fs else None
        except: pass
    r['body_ls_em'] = round(lsem,4) if lsem is not None else None
    r['body_fw'] = body.get('fontWeight') if body else None
    r['any_ls'] = isinstance(typ, dict) and any(isinstance(v, dict) and 'letterSpacing' in v for v in typ.values())
    # heading: largest fontSize role
    hs = [px(v.get('fontSize')) for v in typ.values() if isinstance(v, dict)] if isinstance(typ, dict) else []
    hs = [h for h in hs if h]
    r['max_fs'] = max(hs) if hs else None
    r['n_sizes'] = len(set(hs))
    rd = fm.get('rounded') or {}
    r['n_rounded'] = len(rd) if isinstance(rd, dict) else 0
    sp = fm.get('spacing')
    spv = []
    if isinstance(sp, dict): spv = [px(v) for v in sp.values()]
    elif isinstance(sp, list): spv = [px(v) for v in sp]
    spv = [v for v in spv if v is not None]
    r['n_spacing'] = len(spv)
    r['sp_min'] = min([v for v in spv if v > 0], default=None)
    r['sp_all4'] = bool(spv) and all(v % 4 == 0 for v in spv)
    r['sp_all8'] = bool(spv) and all(v % 8 == 0 or v == 4 for v in spv)
    comps = fm.get('components') or {}
    r['n_comp'] = len(comps) if isinstance(comps, dict) else 0
    btns = [v for v in comps.values() if isinstance(v, dict) and v.get('type') == 'button'] if isinstance(comps, dict) else []
    r['n_btn'] = len(btns)
    b0 = btns[0] if btns else {}
    r['btn_radius'] = px(b0.get('rounded'))
    r['btn_h'] = px(b0.get('height'))
    r['btn_bg'] = b0.get('backgroundColor')
    r['btn_pressed'] = any('pressed' in b for b in btns)
    r['btn_focus'] = any('focus' in b for b in btns)
    r['btn_hover'] = any('hover' in b for b in btns)
    types = collections.Counter(v.get('type') for v in comps.values() if isinstance(v, dict)) if isinstance(comps, dict) else {}
    r['types'] = dict(types)
    fonts = fm.get('fonts') or {}
    r['fonts'] = bool(fonts)
    roles = (fonts.get('roles') or {}) if isinstance(fonts, dict) else {}
    r['font_sans'] = roles.get('sans') if isinstance(roles, dict) else None
    faces = (fonts.get('faces') or {}) if isinstance(fonts, dict) else {}
    r['has_subst'] = isinstance(faces, dict) and any(isinstance(f, dict) and f.get('substitutes') for f in faces.values())
    r['motion'] = 'motion' in fm
    r['shadow'] = any(k in fm for k in ('shadow','shadows','elevation'))
    r['omitted'] = 'omitted' in fm
    body_md = t[end+5:]
    r['has_motion_section'] = bool(re.search(r'(?im)^#+ .*motion', body_md))
    r['has_transition_val'] = bool(re.search(r'\b\d{2,4}ms\b|cubic-bezier', body_md))
    r['has_shadow_val'] = bool(re.search(r'box-shadow|rgba\([^)]*\)\s*\d|0 \d+px \d+px', body_md))
    r['proof'] = bool(re.search(r'(?m)^## Proof', body_md))
    r['body_chars'] = len(body_md)
    rows.append(r)
json.dump(rows, open(sys.argv[2],'w'), ensure_ascii=False)
ok = [r for r in rows if 'err' not in r]
print('refs', len(rows), 'errors', [(r['id'], r['err']) for r in rows if 'err' in r][:10])
print('status', collections.Counter(r['status'] for r in ok))
groups = ['KR','JP','TW','US','CN','HK','OTHER','ALL']
def g(r):
    c = r['country']; return c if c in ('KR','JP','TW','US','CN','HK') else 'OTHER'
def cnt(pred):
    out = {}
    for G in groups:
        rs = ok if G=='ALL' else [r for r in ok if g(r)==G]
        out[G] = sum(1 for r in rs if pred(r))
    return out
metrics = [
 ('total', lambda r: True),
 ('verified_v2', lambda r: r['status']=='verified_v2'),
 ('colors.primary', lambda r: r['primary']),
 ('colors primary/brand/accent key', lambda r: r['primary_any']),
 ('typography body role', lambda r: r['body_fs'] is not None),
 ('body line-height (ratio derivable)', lambda r: r['body_lh'] is not None),
 ('body letter-spacing present', lambda r: r['body_ls_present']),
 ('any role letter-spacing', lambda r: r['any_ls']),
 ('>=3 distinct type sizes', lambda r: r['n_sizes']>=3),
 ('spacing scale (>=3 values)', lambda r: r['n_spacing']>=3),
 ('rounded scale (>=1)', lambda r: r['n_rounded']>=1),
 ('>=1 button component', lambda r: r['n_btn']>=1),
 ('button radius', lambda r: r['btn_radius'] is not None),
 ('button height', lambda r: r['btn_h'] is not None),
 ('button pressed state', lambda r: r['btn_pressed']),
 ('button focus state', lambda r: r['btn_focus']),
 ('fonts block', lambda r: r['fonts']),
 ('fonts.roles.sans named', lambda r: bool(r['font_sans'])),
 ('labelled substitute', lambda r: r['has_subst']),
 ('motion in frontmatter', lambda r: r['motion']),
 ('ms/cubic-bezier value in prose', lambda r: r['has_transition_val']),
 ('Proof block', lambda r: r['proof']),
]
print('| metric | ' + ' | '.join(groups) + ' |'); print('|---|' + '---:|'*len(groups))
for name, p in metrics:
    c = cnt(p); print(f'| {name} | ' + ' | '.join(str(c[G]) for G in groups) + ' |')
def med(vals):
    vals = [v for v in vals if v is not None]
    if not vals: return '—'
    qs = statistics.quantiles(vals, n=4) if len(vals) >= 4 else [min(vals), statistics.median(vals), max(vals)]
    return f"{statistics.median(vals):g} (p25 {qs[0]:g}, p75 {qs[2]:g}, n={len(vals)})"
print()
print('| distribution | ' + ' | '.join(groups) + ' |'); print('|---|' + '---|'*len(groups))
for name, key in [('body px','body_fs'),('body LH ratio','body_lh'),('body ls em','body_ls_em'),('button radius px','btn_radius'),('button height px','btn_h'),('largest type px','max_fs'),('smallest spacing px','sp_min')]:
    cells = []
    for G in groups:
        rs = ok if G=='ALL' else [r for r in ok if g(r)==G]
        cells.append(med([r[key] for r in rs]))
    print(f'| {name} | ' + ' | '.join(cells) + ' |')
print()
for G in ['KR','JP','TW','US']:
    rs = [r for r in ok if g(r)==G]
    print(G, 'body px', sorted(collections.Counter(r['body_fs'] for r in rs if r['body_fs']).items()))
    print(G, 'btn radius', sorted(collections.Counter(r['btn_radius'] for r in rs if r['btn_radius'] is not None).items()))
    print(G, 'sans top', collections.Counter(r['font_sans'] for r in rs if r['font_sans']).most_common(8))
    print(G, 'ls: neg', sum(1 for r in rs if r['body_ls_em'] is not None and r['body_ls_em']<0), 'zero', sum(1 for r in rs if r['body_ls_em']==0), 'pos', sum(1 for r in rs if r['body_ls_em'] is not None and r['body_ls_em']>0))
    print(G, 'spacing all mult of 4:', sum(1 for r in rs if r['sp_all4']), 'of', sum(1 for r in rs if r['n_spacing']>=3))
alltypes = collections.Counter()
for r in ok:
    for k,v in r['types'].items(): alltypes[k]+=1
print('component types (refs carrying):', alltypes.most_common(15))
