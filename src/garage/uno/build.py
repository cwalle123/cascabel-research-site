#!/usr/bin/env python3
"""Build garage/uno/index.html (Santanero Uno engineering page).
Inputs: analysis/uno_analysis.json (python3 analysis/analysis.py), analysis/cfd_*.f32 slices (analysis/lbm.c), ../data/site_extract.json (BOM)."""
import json, pathlib, base64, io, numpy as np
H = pathlib.Path(__file__).resolve().parent; A = H / 'analysis'; ROOT = H.parent.parent.parent
HOME = 'https://cwalle123.github.io/cascabel-research-site/'
U = json.load(open(A / 'uno_analysis.json'))
site = json.load(open(H.parent / 'data/site_extract.json'))['P1']
BOMMAP = {  # site BOM "part" -> 3D/mass part id + material label
 'Arms (carbon tube, per m)': ('arm0', 'CFRP tube 25/22 mm'), 'Centre plates (carbon sheet, cut in-house)': ('plate_bot', 'CFRP 3K plate 2 mm'),
 '3D prints (non-structural: covers, cassette guides, GPS mast)': ('prints', 'PETG'), 'Motor mounts': ('mount0', 'Al clamp + CFRP plate'),
 'Landing gear skids (16 mm tube)': ('skid_left', 'CFRP tube 16/14 mm'), 'Landing gear tees': ('tee_left', 'Aluminium 6061'), 'Landing gear tabs': ('tab_left', 'CFRP plate'),
 'Motors': ('motor0', 'Cu / Nd magnets / steel'), 'ESCs': ('esc0', 'Electronics'), 'Propellers (pairs)': ('prop0', 'Polymer + carbon fibre'), 'Battery pack': ('bat_left', 'LiPo'),
 'Flight controller': ('fc', 'Electronics'), 'GNSS': ('gps', 'Electronics'), 'Remote ID': ('rid', 'Electronics + PETG case'), 'LTE modem': ('lte', 'Electronics'),
 'Companion (MAVLink-LTE bridge)': ('pi', 'Electronics'), 'Camera': ('cam', 'Electronics'), 'Camera cable': ('cam', 'Flex PCB'), 'Power distribution & wiring': ('pdb', 'Copper, silicone'),
 'Automatic box release (servo pin)': ('release', 'Aluminium 6061 pin + servo'), 'Box guides and release bracket': ('guides', 'PETG + aluminium angle'),
 'Box strapping kit (consumable)': ('box', 'PP band + nylon ties'), 'Manual quick-release battery tray': ('straps', 'Kevlar straps'), 'Camera mount': ('cam', 'CFRP strip + PETG')}
parts = {p['id']: p for p in U['mass']['parts']}
MASSKEYS = {'Arms (carbon tube, per m)': ['arm', 'down'], 'Centre plates (carbon sheet, cut in-house)': ['plate_bot', 'plate_top'], '3D prints (non-structural: covers, cassette guides, GPS mast)': ['prints'],
 'Motor mounts': ['mount', 'hardware'], 'Landing gear skids (16 mm tube)': ['skid'], 'Landing gear tees': ['tee'], 'Landing gear tabs': ['tab'], 'Motors': ['motor'], 'ESCs': ['esc'],
 'Propellers (pairs)': ['prop'], 'Battery pack': ['bat'], 'Flight controller': ['fc'], 'GNSS': ['gps'], 'Remote ID': ['rid'], 'LTE modem': ['lte'], 'Companion (MAVLink-LTE bridge)': ['pi'],
 'Camera': ['cam'], 'Power distribution & wiring': ['pdb', 'wiring'], 'Automatic box release (servo pin)': ['release'], 'Box guides and release bracket': ['guides'],
 'Box strapping kit (consumable)': ['box'], 'Manual quick-release battery tray': ['straps']}
def fos(pid):
    c = [x['fos'] for x in U['structures']['cases'] if x['part_id'] == pid and not x['lc'].startswith('LC6')]; return min(c) if c else None
bom = []
for b in site['bom']:
    pid, mat = BOMMAP.get(b['part'], (None, ''))
    keys = MASSKEYS.get(b['part'], [])
    grp = [p for p in U['mass']['parts'] if p['id'].rstrip('0123456789').replace('_left', '').replace('_right', '') in keys]
    mass = round(sum(p['m'] for p in grp) * 1000) if grp else None
    bom.append(dict(part=b['part'], name=b['name'], qty=b['qty'], total_eu=b['total_eu'], shop=b['shop'], pid=pid, material=mat, mass_g=mass, fos=fos(pid) if pid else None))
U['bom'] = bom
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
U['cfd_img'] = imgs
model = (H / 'model.js').read_text().replace('export function', 'function').replace('export const', 'const')
ui = (H / 'ui.js').read_text().replace("import * as M3 from './model.js';", 'const M3 = { fosCls, fosOf, setMode, select, setExplode, showCams, resetView, showSlice, showArrows, exportSTL, setSpin, setBox };')
VER = json.load(open(ROOT / 'version.json', encoding='utf-8'))
upjs = (H.parent / 'update.js').read_text().replace('__HOME_JSON__', json.dumps(HOME)).replace("HOME + 'garage/'", "HOME + 'garage/uno/'")
snippet = '<style>#upPanel{position:fixed;top:64px;right:12px;width:230px;padding:12px 14px;z-index:7;font:13px Inter,sans-serif}#upPanel h4{font:600 14px "Chakra Petch";margin:0 0 6px}#upPanel p{margin:0 0 8px}#upPanel .uf{color:var(--mut);font-size:11px;margin:8px 0 0}.upb{padding:7px 10px;border-radius:9px;background:var(--ac);color:#111;font:600 13px "Chakra Petch";margin:0 4px 4px 0}</style>'
snippet += '<script>const BUILD = ' + json.dumps({'version': VER['version'], 'built': VER['built']}) + ';\n' + upjs.replace('</', '<\\/') + '</script>'
page = (H / 'app.html').read_text().replace('__DATA__', json.dumps(U, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')).replace('__CODE__', model + '\n' + ui).replace('__HOME__', HOME).replace('__UPDATE__', snippet)
out = ROOT / 'garage/uno'; out.mkdir(parents=True, exist_ok=True); (out / 'index.html').write_text(page, encoding='utf-8')
print('wrote', out / 'index.html', len(page) // 1024, 'kB')
