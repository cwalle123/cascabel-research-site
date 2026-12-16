#!/usr/bin/env python3
"""Build garage/uno/ (drone engineering page): index.html (default design P1 + compare table embedded) and data/<id>.json per design.
Inputs: ../eng/out/*.json (python3 ../eng/run_all.py), ../eng/cfd_*.f32 slices (../eng/lbm.c)."""
import json, pathlib, base64, io, numpy as np
H = pathlib.Path(__file__).resolve().parent; A = H.parent / 'eng'; ROOT = H.parent.parent.parent
HOME = 'https://cwalle123.github.io/cascabel-research-site/'
MATLBL = {'Arms': 'CFRP tube', 'Centre plates': 'CFRP 3K plate 2 mm', '3D prints': 'PETG', 'Motor mounts': 'Al clamp + CFRP plate', 'Landing gear skids': 'CFRP tube',
 'Landing gear tees': 'Aluminium 6061', 'Landing gear tabs': 'CFRP plate', 'Motors': 'Cu / Nd magnets / steel', 'ESCs': 'Electronics', 'Propellers': 'Polymer + carbon fibre', 'Battery pack': 'LiPo / Li-ion cells',
 'Flight controller': 'Electronics', 'GNSS': 'Electronics', 'Remote ID': 'Electronics + PETG case', 'LTE modem': 'Electronics', 'Companion': 'Electronics', 'Camera': 'Electronics', 'Power distribution': 'Copper, silicone',
 'Automatic box release': 'Aluminium 6061 pin + servo', 'Box guides': 'PETG + aluminium angle', 'Box strapping': 'PP band + nylon ties', 'Manual quick-release battery tray': 'Kevlar straps', 'Down cameras': 'Electronics + PETG mount'}
PIDS = {'Arms': ['arm', 'down'], 'Centre plates': ['plate_bot', 'plate_top'], '3D prints': ['prints'], 'Motor mounts': ['mount', 'hardware'], 'Landing gear skids': ['skid'], 'Landing gear tees': ['tee'],
 'Landing gear tabs': ['tab'], 'Motors': ['motor'], 'ESCs': ['esc'], 'Propellers': ['prop'], 'Battery pack': ['bat'], 'Flight controller': ['fc'], 'GNSS': ['gps'], 'Remote ID': ['rid'], 'LTE modem': ['lte'],
 'Companion': ['pi'], 'Camera': ['cam'], 'Power distribution': ['pdb', 'wiring'], 'Automatic box release': ['release'], 'Box guides': ['guides'], 'Box strapping': ['box'], 'Manual quick-release battery tray': ['straps'], 'Down cameras': ['downcam']}
key = lambda pid: pid.rstrip('0123456789').replace('_left', '').replace('_right', '').replace('_centre', '')
def enrich(U, des):
    parts = U['mass']['parts']; bom = []
    def fos(keys):
        c = [x['fos'] for x in U['structures']['cases'] if key(x['part_id']) in keys and not x['lc'].startswith('LC6')]; return min(c) if c else None
    for b in U['cost']['bom']:
        k = next((k for k in PIDS if b['part'].startswith(k)), None); keys = PIDS.get(k, [])
        grp = [p for p in parts if key(p['id']) in keys]; pid = grp[0]['id'] if grp else None
        bom.append(dict(part=b['part'], name=b['name'], qty=b['qty'], total_eu=b['total_eu'], shop=b['shop'], pid=pid, material=MATLBL.get(k, ''), mass_g=round(sum(p['m'] for p in grp) * 1000) if grp else None, fos=fos(keys)))
    U['bom'] = bom; U['design']['parts'] = des.get('parts', {}); U['design']['status'] = des.get('status')
    return U
# CFD slice images
def slice_png(f, nx, ny, title):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    d = np.fromfile(f, dtype=np.float32).reshape(ny, nx); m = np.ma.masked_less(d, -.5)
    fig = plt.figure(figsize=(7.5, 7.5 * ny / nx), dpi=110); ax = fig.add_axes([0, 0, 1, 1]); ax.set_axis_off()
    cmap = matplotlib.colormaps['viridis'].copy(); cmap.set_bad('#ff8a1f')
    ax.imshow(m, origin='lower', cmap=cmap, vmin=0, vmax=1.5, interpolation='bilinear')
    ax.text(6, ny - 8, title, color='white', fontsize=10, va='top'); ax.text(6, 6, 'colour = |u| / U  (0 dark … 1.5 yellow) · orange = solid', color='white', fontsize=8)
    b = io.BytesIO(); fig.savefig(b, format='jpeg', pil_kwargs={'quality': 82}); plt.close(fig); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
imgs = []
for k, lab in (('p0', 'level'), ('p15', '15° nose-down (cruise)')):
    for v, nm in (('side', 'side view, centre plane'), ('top', 'top view through the box')):
        f = A / f'cfd_{k}_{v}.f32'
        if f.exists(): imgs.append(dict(src=slice_png(f, 200, 108, f'{lab}: {nm}, flow from left'), alt=f'CFD velocity, {lab}, {nm}', cap=f'{lab}, {nm}. Wind from the left; the drone faces into it.'))
CFDI = imgs
model = (H / 'model.js').read_text().replace('export function', 'function').replace('export const', 'const')
ui = (H / 'ui.js').read_text().replace("import * as M3 from './model.js';", 'const M3 = { fosCls, fosOf, setMode, select, setExplode, showCams, resetView, showSlice, showArrows, exportSTL, setSpin, setBox, load };')
VER = json.load(open(ROOT / 'version.json', encoding='utf-8'))
upjs = (H.parent / 'update.js').read_text().replace('__HOME_JSON__', json.dumps(HOME)).replace("HOME + 'garage/'", "HOME + 'garage/uno/'")
snippet = '<style>#upPanel{position:fixed;top:64px;right:12px;width:230px;padding:12px 14px;z-index:7;font:13px Inter,sans-serif}#upPanel h4{font:600 14px "Chakra Petch";margin:0 0 6px}#upPanel p{margin:0 0 8px}#upPanel .uf{color:var(--mut);font-size:11px;margin:8px 0 0}.upb{padding:7px 10px;border-radius:9px;background:var(--ac);color:#111;font:600 13px "Chakra Petch";margin:0 4px 4px 0}</style>'
snippet += '<script>const BUILD = ' + json.dumps({'version': VER['version'], 'built': VER['built']}) + ';\n' + upjs.replace('</', '<\\/') + '</script>'
CMP = json.load(open(A / 'out/compare.json')); out = ROOT / 'garage/uno'; (out / 'data').mkdir(parents=True, exist_ok=True)
for f in sorted((A / 'out').glob('*.json')):
    if f.stem == 'compare': continue
    U = enrich(json.load(open(f)), json.load(open(A / 'designs' / f'{f.stem}.json')))
    if U['aero'].get('cfd_own'): U['cfd_img'] = CFDI
    (out / 'data' / f'{f.stem}.json').write_text(json.dumps(U, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
U = json.loads((out / 'data' / 'N2c.json').read_text()); U.pop('cfd_img', None)   # default design = current Santanero Uno
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
page = (H / 'app.html').read_text().replace('__DATA__', J(U) + ';window.UNO_CMP = ' + J(CMP) + ';window.UNO_CFD = ' + J(CFDI)).replace('__CODE__', model + '\n' + ui).replace('__HOME__', HOME).replace('__UPDATE__', snippet)
(out / 'index.html').write_text(page, encoding='utf-8')
print('wrote', out / 'index.html', len(page) // 1024, 'kB')
