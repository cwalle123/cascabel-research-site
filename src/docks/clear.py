#!/usr/bin/env python3
"""Clearance checker for dock concepts (physical sanity).
Usage: python3 -I clear.py                -> the 6 headline docks (W01 K01 K18 K16 K13 V01)
       python3 -I clear.py K01 K13 -n 300 -> chosen ids, 300 samples
Per sample of the timeline (+ every step end) it computes world OBBs and checks:
  PROP-S  dock mesh within 3 cm of a prop disc while props spin
  PROP-P  dock mesh within 5 cm of a prop disc while parked (deck too small / walls above props)
  BODY    drone body/legs/arms/skid cross-section pierced > 1 cm by a dock mesh (skid rails: > 2 cm)
  SKID    skids resting but < 3 of 5 sample points per skid over a dock surface, or sunk > 1.5 cm
  CLIP    parcel / battery (payload) penetrates a solid dock mesh by > 1.5 cm
  FLOAT   payload touches nothing (no dock, drone or hook within 2 cm); a deliberate drop sets parcel.userData.free=1
Ignored: ground, person, sand particles, air-knife sheets, glass / transparent meshes, invisible meshes."""
import sys, asyncio, pathlib, subprocess, json
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).resolve().parent
TH = H / 'node_modules/three'
args = sys.argv[1:]; N = 200
if '-n' in args: i = args.index('-n'); N = int(args[i + 1]); del args[i:i + 2]
IDS = args or ['W01', 'K01', 'K18', 'K16', 'K13', 'V01']
fams = ''.join(sorted(set(i[0] for i in IDS)))
subprocess.run([sys.executable, '-I', str(H / 'build.py'), fams], check=True, stdout=subprocess.DEVNULL)
src = (H / 'out' / f'test_{fams}.html').read_text()
src = src.replace('window.__DL = {', 'window.__SC=scene; window.__DR=drone; window.__THREE=THREE; window.__DL = {', 1)
src = src.replace('return { world, steps, T, at, dispose };', 'window.__W=world; return { world, steps, T, at, dispose };', 1)
HTML = H / 'out' / f'clear_{fams}.html'; HTML.write_text(src)

JS = r"""
async ({cid, N}) => {
const T3 = window.__THREE, D = window.__DR, DL = window.__DL;
DL.show(cid);
const W = window.__W, TT = DL.total(), steps = DL.steps();
const stepAt = t => { let s = steps[0]; for (const x of steps) if (t >= x[1] - 1e-9) s = x; return s[0]; };
const IGN = new Set([0x5d6b7c, 0xd9bf7a]);
const SOLIDGEO = new Set(['BoxGeometry','CylinderGeometry','SphereGeometry','ExtrudeGeometry','PlaneGeometry']);
const issues = new Map(); const MIN = { g: 9, d: '', t: 0 };
const note = (key, cat, desc, t, val) => {
  let e = issues.get(key);
  if (!e) { e = { cat, desc, t0: t, t1: t, steps: new Set(), worst: val, n: 0 }; issues.set(key, e); }
  e.t1 = t; e.n++; e.steps.add(stepAt(t)); if (val < e.worst) e.worst = val;
};
const vis = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const under = (o, r) => { for (; o; o = o.parent) if (o === r) return true; return false; };
const kindOf = o => { for (; o; o = o.parent) if (o.userData && (o.userData.kind === 'cassette' || o.userData.kind === 'parcel')) return o; return null; };
const f3 = v => v.toFixed(2);
const desc = m => { const p = new T3.Vector3(); m.getWorldPosition(p); const g = m.geometry; g.computeBoundingBox(); const s = new T3.Vector3(); g.boundingBox.getSize(s); const ws = new T3.Vector3(); m.getWorldScale(ws); return g.type.replace('Geometry','') + `[${f3(s.x*ws.x)}x${f3(s.y*ws.y)}x${f3(s.z*ws.z)}]@(${f3(p.x)},${f3(p.y)},${f3(p.z)})`; };
const obbOf = m => {
  const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
  const bb = g.boundingBox, c = bb.getCenter(new T3.Vector3()), h = bb.getSize(new T3.Vector3()).multiplyScalar(.5);
  const e = m.matrixWorld.elements, ax = [], hs = [];
  for (let i = 0; i < 3; i++) { const v = new T3.Vector3(e[i*4], e[i*4+1], e[i*4+2]); const L = v.length(); hs.push((i===0?h.x:i===1?h.y:h.z) * L); ax.push(v.divideScalar(L || 1)); }
  return { c: c.applyMatrix4(m.matrixWorld), ax, h: hs };
};
const satDepth = (A, B, infl) => { // min penetration depth (>0 overlap) with A inflated by infl
  const ax = [...A.ax, ...B.ax]; for (const a of A.ax) for (const b of B.ax) { const x = new T3.Vector3().crossVectors(a, b); if (x.lengthSq() > 1e-6) ax.push(x.normalize()); }
  const d = B.c.clone().sub(A.c); let best = 1e9;
  for (const L of ax) {
    let ra = infl, rb = 0; for (let i = 0; i < 3; i++) { ra += A.h[i] * Math.abs(A.ax[i].dot(L)); rb += B.h[i] * Math.abs(B.ax[i].dot(L)); }
    const o = ra + rb - Math.abs(d.dot(L)); if (o <= 0) return -1; if (o < best) best = o;
  }
  return best;
};
// ---- classify meshes ----
const props = D.props.map(p => p), propSet = new Set(); props.forEach(p => p.traverse(o => propSet.add(o)));
const all = []; W.traverse(o => { if (o.isMesh) all.push(o); }); D.root.traverse(o => { if (o.isMesh) all.push(o); });
const info = new Map();
for (const m of all) {
  const mat = m.material, col = mat && mat.color ? mat.color.getHex() : 0;
  const isDrone = under(m, D.root), pay = kindOf(m);
  let cls = 'dock';
  if (isDrone && !pay) cls = propSet.has(m) ? 'prop' : 'drone';
  else if (pay) cls = 'pay';
  else if (m.geometry.type === 'PlaneGeometry' && m.rotation.x < -1.5 && m.geometry.parameters.width >= 20) cls = 'ground';
  else if (mat.transparent && col === 0x9fd3ff) cls = 'glass';
  else if (IGN.has(col) || (mat.transparent && (mat.opacity < .5 || col === 0xffffff)) || mat.opacity < .05) cls = 'ign';
  info.set(m, cls);
}
const solidPays = () => all.filter(m => info.get(m) === 'pay' && vis(m));
const sample = (t) => {
  window.__SC.updateMatrixWorld(true);
  const stp = stepAt(t), spin = D.spin, margin = spin > .05 ? .03 : .05, cat = spin > .05 ? 'PROP-S' : 'PROP-P';
  const docks = all.filter(m => (info.get(m) === 'dock' || info.get(m) === 'glass') && vis(m)), drones = all.filter(m => info.get(m) === 'drone' && vis(m)), pays = all.filter(m => info.get(m) === 'pay' && vis(m) && m.parent.children[0] === m);
  docks.forEach(m => { m.userData._o = SOLIDGEO.has(m.geometry.type) ? obbOf(m) : null; });
  // props vs dock + payload
  props.forEach((pg, pi) => {
    if (!pg.visible) return;
    const c = pg.getWorldPosition(new T3.Vector3()); const nrm = new T3.Vector3(0, 1, 0).transformDirection(pg.matrixWorld), u = new T3.Vector3(1, 0, 0), w = new T3.Vector3().crossVectors(nrm, u);
    if (w.lengthSq() < .01) w.set(0, 0, 1); w.normalize(); u.crossVectors(w, nrm).normalize();
    const R = .203, pts = []; for (const r of [0, .06, .12, .18, R]) for (let k = 0; k < (r ? 20 : 1); k++) { const a = k / 20 * Math.PI * 2; pts.push(c.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r)); }
    for (const m of docks.concat(pays.filter(x => !under(x, D.root)))) {
      let hit = 1e9;
      const o = m.userData._o || (SOLIDGEO.has(m.geometry.type) ? obbOf(m) : null);
      if (o) {
        for (const p of pts) { const q = p.clone().sub(o.c); let g = -1e9; for (let i = 0; i < 3; i++) g = Math.max(g, Math.abs(q.dot(o.ax[i])) - o.h[i]); if (g < hit) hit = g; }
      } else {
        const pa = m.geometry.attributes.position, v = new T3.Vector3();
        for (let i = 0; i < pa.count; i += 1) { v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld); const q = v.clone().sub(c), ax = Math.abs(q.dot(nrm)), rad = Math.sqrt(Math.max(0, q.lengthSq() - ax * ax)); const g = Math.max(ax, rad - R); if (g < hit) hit = g; }
      }
      if (info.get(m) !== 'pay' && hit < MIN.g) { MIN.g = hit; MIN.d = desc(m); MIN.t = t; }
      if (hit < (info.get(m) === 'pay' ? Math.min(margin, .03) : margin)) note(cat + '|' + m.uuid, cat, (info.get(m) === 'pay' ? 'payload ' : '') + desc(m), t, hit);
    }
  });
  // drone body vs dock
  for (const dm of drones) {
    if (!SOLIDGEO.has(dm.geometry.type)) continue; const A = obbOf(dm), isSkid = dm.geometry.type === 'CylinderGeometry' && dm.geometry.parameters.radiusTop < .02;
    const sk = dm.geometry.parameters && dm.geometry.parameters.height > .5 && dm.geometry.parameters.radiusTop < .02;
    for (const m of docks) { const B = m.userData._o; if (!B) continue; const dep = satDepth(B, A, 0); if (dep > (sk ? .02 : .01)) note('BODY|' + m.uuid + '|' + (sk ? 'skid' : dm.uuid), 'BODY', desc(m) + ' vs drone ' + desc(dm), t, -dep); }
  }
  // cables (r<=4.5 mm) through solid dock meshes
  for (const cb of docks) { if (cb.geometry.type !== 'CylinderGeometry' || cb.geometry.parameters.radiusTop > .0045 || !cb.userData._o) continue;
    for (const m of docks) { const B = m.userData._o; if (!B || m === cb) continue; const dep = satDepth(B, cb.userData._o, 0); if (dep > .012) note('CABLE|' + cb.uuid + '|' + m.uuid, 'CABLE', 'cable ' + desc(cb) + ' through ' + desc(m), t, -dep); } }
  // payload vs dock / floating
  for (const pm of pays) {
    const A = obbOf(pm); let touch = false; const gp = kindOf(pm);
    for (const m of docks) { const B = m.userData._o; if (!B) continue; const gl = info.get(m) === 'glass'; const dep = satDepth(B, A, 0); if (gl ? (dep > .005 && Math.min(...B.h) < .008) : dep > .015) note('CLIP|' + pm.parent.uuid + '|' + m.uuid, 'CLIP', gp.userData.kind + ' vs ' + desc(m), t, -dep); if (!touch && !gl && satDepth(B, A, .02) > 0) touch = true; }
    if (!touch && !under(pm, D.root)) for (const dm of drones) { if (SOLIDGEO.has(dm.geometry.type) && satDepth(obbOf(dm), A, .02) > 0) { touch = true; break; } }
    if (!touch && !under(pm, D.root)) { const gy = pm.getWorldPosition(new T3.Vector3()).y - A.h[1]; if (gy < .02) touch = true; }
    if (!touch && !under(pm, D.root)) { for (const m2 of pays) { if (m2 !== pm && m2.parent !== pm.parent && satDepth(obbOf(m2), A, .02) > 0) { touch = true; break; } } }
    if (!touch && !under(pm, D.root) && !gp.userData.free) note('FLOAT|' + pm.parent.uuid, 'FLOAT', gp.userData.kind + ' @' + f3(A.c.x) + ',' + f3(A.c.y) + ',' + f3(A.c.z), t, 0);
  }
  // skids resting
  const rays = new T3.Raycaster(), skm = drones.filter(m => m.geometry.type === 'CylinderGeometry' && m.geometry.parameters.height > .5 && m.geometry.parameters.radiusTop < .02);
  if (skm.length) {
    const solid = docks.filter(m => m.geometry.type !== 'SphereGeometry'); let minD = 1e9; const res = [];
    for (const s of skm) {
      const pts = []; for (let k = 0; k < 5; k++) pts.push(new T3.Vector3(0, (k - 2) / 4 * .56, 0).applyMatrix4(s.matrixWorld)); // rod local axis is y
      const ds = pts.map(p => { rays.set(new T3.Vector3(p.x, p.y + .02, p.z), new T3.Vector3(0, -1, 0)); const h = rays.intersectObjects(solid, false); return h.length ? h[0].distance - .02 - .012 : 1e9; });
      res.push(ds); minD = Math.min(minD, ...ds);
    }
    const lowY = Math.min(...skm.map(s => new T3.Vector3(0, 0, 0).applyMatrix4(s.matrixWorld).y));
    if (minD < .008 && lowY > .03) res.forEach((ds, i) => { const ok = ds.filter(x => x < .015).length; if (ok < 3) note('SKID|off|' + i, 'SKID', 'skid ' + i + ' only ' + ok + '/5 on a surface (gaps cm ' + ds.map(x => Math.round(x * 100)).join(',') + ')', t, ok); if (Math.min(...ds) < -.015) note('SKID|sink|' + i, 'SKID', 'skid ' + i + ' sunk ' + (-Math.min(...ds)).toFixed(3) + ' m', t, Math.min(...ds)); });
  }
};
for (let i = 0; i <= N; i++) { const t = Math.min(TT * .9999, TT * (i + .5) / (N + 1)); DL.frac(t / TT); sample(t); }
steps.forEach(s => { const t = Math.min(TT * .9999, s[1] + s[2] - 1e-3); DL.frac(t / TT); sample(t); });
return { min: MIN, id: cid, T: TT, errs: DL.errors.slice(), out: [...issues.values()].map(e => ({ cat: e.cat, desc: e.desc, t0: e.t0, t1: e.t1, steps: [...e.steps], worst: e.worst, n: e.n })) };
}
"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 600, 'height': 400})
        logs = []
        pg.on('pageerror', lambda e: logs.append('PAGEERR ' + str(e)))
        async def rt(route):
            u = route.request.url.split('three@0.160.0/')[1]
            await route.fulfill(path=str(TH / u), content_type='application/javascript')
        await pg.route('**/three@0.160.0/**', rt)
        await pg.route('**/fonts.g*/**', lambda r: r.abort())
        await pg.add_init_script('window.__TEST__=1')
        await pg.goto(HTML.as_uri())
        await pg.wait_for_function('window.__DL', timeout=40000)
        tot = 0
        for cid in IDS:
            r = await pg.evaluate(JS, {'cid': cid, 'N': N})
            out = sorted(r['out'], key=lambda e: (e['cat'], e['t0']))
            tot += len(out); m = r['min']
            print(f"== {cid}  T={r['T']:.1f}s  issues={len(out)}" + ('  JSERR ' + '; '.join(r['errs'][:3]) if r['errs'] else '') + f"  minPropGap={r['min']['g']*100:.1f}cm ({r['min']['d'][:58]} t={r['min']['t']:.1f})")
            for e in out:
                print(f"  {e['cat']:7s} {e['desc'][:110]}  worst={e['worst']:+.3f}  t={e['t0']:.1f}-{e['t1']:.1f}s [{', '.join(e['steps'][:4])}]")
        for l in logs: print(l)
        print('TOTAL', tot)
        await b.close()
asyncio.run(main())
