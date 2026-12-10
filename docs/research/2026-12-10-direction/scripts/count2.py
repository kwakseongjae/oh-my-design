
import json, sys, statistics, collections, os, re
rows = json.load(open(sys.argv[1])); R = sys.argv[2]
ok = [r for r in rows if 'err' not in r]
ev = set(f[:-5] for f in os.listdir(f"{R}/artifacts/reference-evidence") if f.endswith('.json') and 'manifest' not in f)
G = ['KR','JP','TW','US','CN','HK','OTHER','ALL']
def g(r):
    c = r['country']; return c if c in ('KR','JP','TW','US','CN','HK') else 'OTHER'
V = [r for r in ok if r['status']=='verified_v2']
def cnt(rs, pred): return {k: sum(1 for r in rs if (k=='ALL' or g(r)==k) and pred(r)) for k in G}
M = [
 ('verified references', lambda r: True),
 ('primary colour token (colors.primary)', lambda r: r['primary']),
 ('body role with font size', lambda r: r['body_fs'] is not None),
 ('body line-height as ratio', lambda r: r['body_lh'] is not None),
 ('body letter-spacing', lambda r: r['body_ls_present']),
 ('letter-spacing on any role', lambda r: r['any_ls']),
 ('3+ distinct type sizes', lambda r: r['n_sizes']>=3),
 ('named sans face (fonts.roles.sans)', lambda r: bool(r['font_sans'])),
 ('spacing scale, 3+ values', lambda r: r['n_spacing']>=3),
 ('radius scale', lambda r: r['n_rounded']>=1),
 ('button with radius', lambda r: r['btn_radius'] is not None),
 ('button with height', lambda r: r['btn_h'] is not None),
 ('button pressed state recorded', lambda r: r['btn_pressed']),
 ('button focus state recorded', lambda r: r['btn_focus']),
 ('duration/easing value in prose (ms or cubic-bezier)', lambda r: r['has_transition_val']),
 ('capture bundle on this machine', lambda r: r['id'] in ev),
]
print('VERIFIED_V2 ONLY'); print('| value | ' + ' | '.join(G) + ' |'); print('|---|' + '---:|'*len(G))
for n,p in M:
    c = cnt(V,p); print(f'| {n} | ' + ' | '.join(str(c[k]) for k in G) + ' |')
print('evidence bundles total', len(ev), 'by country (all statuses)', collections.Counter(g(r) for r in ok if r['id'] in ev))
def bucket(v):
    if v is None: return None
    if v == 0: return '0'
    if v <= 4: return '1-4'
    if v <= 8: return '5-8'
    if v <= 16: return '9-16'
    if v < 50: return '17-49'
    return 'pill (50+)'
order = ['0','1-4','5-8','9-16','17-49','pill (50+)']
print('BUTTON RADIUS BUCKETS (verified, first button in file)'); print('| country | n | ' + ' | '.join(order) + ' | median of non-pill |'); print('|---|---:|' + '---:|'*len(order) + '---:|')
for k in ['KR','JP','TW','US','OTHER']:
    rs = [r for r in V if g(r)==k and r['btn_radius'] is not None]
    c = collections.Counter(bucket(r['btn_radius']) for r in rs)
    np_ = [r['btn_radius'] for r in rs if r['btn_radius'] < 50]
    print(f'| {k} | {len(rs)} | ' + ' | '.join(f"{c[o]} ({100*c[o]/len(rs):.0f}%)" for o in order) + f' | {statistics.median(np_):g} |')
print('BODY SIZE (verified)')
for k in ['KR','JP','TW','US']:
    rs = [r['body_fs'] for r in V if g(r)==k and r['body_fs']]
    c = collections.Counter(rs); tot = len(rs)
    print(k, 'n', tot, 'median', statistics.median(rs), '14px', c[14.0], '15px', c[15.0], '16px', c[16.0], '>=17', sum(v for s,v in c.items() if s>=17), '<14', sum(v for s,v in c.items() if s<14))
    lh = [r['body_lh'] for r in V if g(r)==k and r['body_lh']]
    q = statistics.quantiles(lh, n=4)
    print(k, 'LH n', len(lh), 'median', statistics.median(lh), 'p25', round(q[0],3), 'p75', round(q[2],3), '>=1.7:', sum(1 for v in lh if v>=1.7), '<1.4:', sum(1 for v in lh if v<1.4))
    bh = [r['btn_h'] for r in V if g(r)==k and r['btn_h']]
    print(k, 'button height n', len(bh), 'median', statistics.median(bh), '<44:', sum(1 for v in bh if v<44))
    sp = [r for r in V if g(r)==k and r['n_spacing']>=3]
    print(k, 'spacing n', len(sp), 'all multiples of 4:', sum(1 for r in sp if r['sp_all4']))
    print(k, 'sans', collections.Counter(r['font_sans'] for r in V if g(r)==k and r['font_sans']).most_common(5))
