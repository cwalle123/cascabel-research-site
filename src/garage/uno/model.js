// Santanero Uno engineering page: 3D model (three.js r160). Every mesh carries userData.pid = part id from the mass model.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';
let U = window.UNO;
const B2T = (x, y, z) => new THREE.Vector3(x, z + GH, -y);          // body (x fwd, y left, z up; origin bottom plate) -> three (y up, ground 0)
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!window.__TEST__ });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0f1c); scene.fog = new THREE.Fog(0x0a0f1c, 6, 14);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(36, 1, .02, 60); cam.position.set(1.55, 1.05, 1.75);
const ctl = new OrbitControls(cam, canvas); ctl.target.set(0, .28, 0); ctl.enableDamping = true; ctl.minDistance = .5; ctl.maxDistance = 7; ctl.maxPolarAngle = Math.PI * .52;
scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x1a1c22, .7)); const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(2, 4, 1.5); scene.add(sun);
const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 64), new THREE.MeshStandardMaterial({ color: 0x141b2c, roughness: .95 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const grid = new THREE.PolarGridHelper(3, 12, 8, 64, 0x2a3656, 0x1d2640); grid.position.y = .001; scene.add(grid);

const MS = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .1, ...o });
const MAT = {
  carbon: MS(0x1c2027, { roughness: .35, metalness: .25 }), alu: MS(0xb9c0cb, { metalness: .85, roughness: .32 }), aluDark: MS(0x5b616c, { metalness: .8, roughness: .35 }),
  black: MS(0x121418), bell: MS(0x2e333c, { metalness: .7, roughness: .3 }), acc: MS(0xff8a1f), pcb: MS(0x1f6f3a), pcbBlue: MS(0x234f9c), red: MS(0xc9302c),
  bat: MS(0x23272f), batBand: MS(0xe9c43c), box: MS(0xb98a55, { roughness: .9 }), band: MS(0xf2f2ee), prop: MS(0x2a2d33, { roughness: .4 }), petg: MS(0xff8a1f, { roughness: .6 }),
  lens: MS(0x0a0a10, { metalness: .9, roughness: .05 }), kevlar: MS(0xd6b13a, { roughness: .8 }), payload: MS(0x8ab4ff, { transparent: true, opacity: .35 }) };
const drone = new THREE.Group(); scene.add(drone);
const PART = {};                                     // pid -> {meshes:[], home:Vector3 offsets}
function reg(pid, o, mk) { o.traverse(m => { if (m.isMesh) { m.userData.pid = pid; m.userData.base = m.material; m.userData.mk = mk; m.castShadow = true; } }); (PART[pid] ||= { objs: [] }).objs.push(o); drone.add(o); return o; }
function box(pid, s, mk, p, rotY = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), MAT[mk]); m.position.copy(p); m.rotation.y = rotY; return reg(pid, m, mk); }
function cylAt(pid, r1, r2, h, mk, p, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), MAT[mk]); m.position.copy(p); return reg(pid, m, mk); }
function tube(pid, a, b, r, mk, seg = 16) { const d = new THREE.Vector3().subVectors(b, a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), MAT[mk]);
  m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return reg(pid, m, mk); }

let MOT = [], GH = .345, props = [], PL = null;
function build() {
  drone.clear(); for (const k of Object.keys(PART)) delete PART[k]; props = [];
  const G = U.geom || {}; GH = G.gear_h || .345; const parts = U.mass.parts; const pp = id => parts.find(p => p.id === id);
  const T = (x, y, z) => new THREE.Vector3(x, z + GH, -y);
  MOT = parts.filter(p => /^motor\d/.test(p.id)).map(p => [p.pos[0], p.pos[1]]);
  const pw = (G.plate_w || .3) / 2, PD = (G.prop_D || .508), AR = (G.arm_tube || [.025])[0] / 2;
  box('plate_bot', [pw * 2, .002, pw * 2], 'carbon', T(0, 0, 0)); box('plate_top', [pw * 2, .002, pw * 2], 'carbon', T(0, 0, .045));
  for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) cylAt('hardware', .004, .004, .045, 'alu', T(x * (pw - .03), y * (pw - .03), .0225), 8);
  MOT.forEach(([x, y], i) => {
    const r = Math.hypot(x, y), ux = x / r, uy = y / r;
    tube(`arm${i}`, T(ux * .078, uy * .078, .024), T(x, y, .024), AR, 'carbon');
    const cl = cylAt('hardware', .019, .019, .05, 'black', T(ux * (pw * 1.1), uy * (pw * 1.1), .024)); cl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ux, 0, -uy));
    box(`esc${i}`, [.055, .012, .028], 'pcbBlue', T(x * .55, y * .55, .043), Math.atan2(y, x));
    box(`mount${i}`, [.07, .006, .07], 'carbon', T(x, y, .04), Math.PI / 4); cylAt(`mount${i}`, .016, .016, .03, 'aluDark', T(x, y, .026), 16);
    cylAt(`motor${i}`, .033, .033, .022, 'aluDark', T(x, y, .054)); cylAt(`motor${i}`, .036, .035, .03, 'bell', T(x, y, .08)); cylAt(`motor${i}`, .0365, .0365, .004, 'acc', T(x, y, .066));
    const P = new THREE.Group(); P.position.copy(T(x, y, .102)); const bl = PD / 2 - .015;
    for (const s of [0, Math.PI]) { const b = new THREE.Mesh(new THREE.BoxGeometry(bl, .004, .036), MAT.prop); b.position.set(Math.cos(s) * (bl / 2 + .012), 0, Math.sin(s) * (bl / 2 + .012)); b.rotation.y = -s; b.rotation.x = s ? -.12 : .12; P.add(b); }
    P.add(new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .016, 16), MAT.alu)); P.rotation.y = i * .7; reg(`prop${i}`, P, 'prop'); props.push([P, i % 2 ? 1 : -1]);
  });
  parts.filter(p => p.id.startsWith('bat')).forEach(p => { const [a, b, c] = p.size; box(p.id, [a, c, b], 'bat', T(p.pos[0], p.pos[1], p.pos[2])); box(p.id, [a + .002, c + .002, .02], 'batBand', T(p.pos[0], p.pos[1], p.pos[2])); });
  for (const nm of ['left', 'right']) {
    const d = pp(`down_${nm}`), k = pp(`skid_${nm}`), te = pp(`tee_${nm}`); if (!d) continue; const yy = d.pos[1], L = k.size[0], st = (G.skid_tube || [.016])[0] / 2;
    tube(`down_${nm}`, T(0, yy, -.005), T(0, yy, -GH + .016), .0125, 'carbon'); tube(`skid_${nm}`, T(-L / 2, yy, -GH + st), T(L / 2, yy, -GH + st), st, 'carbon');
    box(`tee_${nm}`, [.05, .03, .028], 'alu', T(0, yy, -GH + .012)); box(`tab_${nm}`, [.06, .05, .004], 'carbon', T(0, yy, .002));
    for (const gx of [-.15, .15]) box('guides', [.02, .06, .012], 'petg', T(gx, yy - Math.sign(yy) * .04, -GH + .035));
    const dc = pp(`downcam_${nm}`); if (dc) { const g = new THREE.Group(); g.position.copy(T(dc.pos[0], dc.pos[1], dc.pos[2]));
      const cb = new THREE.Mesh(new THREE.BoxGeometry(.04, .012, .028), MAT.pcb); g.add(cb); const ln = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .012, 12), MAT.lens); ln.position.y = -.01; g.add(ln);
      g.rotation.x = Math.sign(yy) * .14; reg(`downcam_${nm}`, g, 'pcb'); box(`downcam_${nm}`, [.012, .03, .006], 'petg', T(0, yy - Math.sign(yy) * .016, dc.pos[2])); }
  }
  const bp = parts.find(p => p.id.startsWith('bat')), btop = bp ? bp.pos[2] + bp.size[2] / 2 : .112;
  for (const x of [-.06, .06]) box('straps', [.02, .004, .25], 'kevlar', T(x, 0, btop + .002));
  const rs = pp('riser'); if (rs) { const h = rs.size[2]; box('riser', [.2, .003, .18], 'carbon', T(0, 0, .047 + h)); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) cylAt('riser', .004, .004, h, 'alu', T(a * .08, b * .07, .047 + h / 2), 8); }
  box('fc', [.036, .008, .036], 'pcb', T(0, 0, .015)); box('pdb', [.06, .01, .06], 'pcbBlue', T(0, 0, .006)); box('wiring', [.03, .012, .12], 'red', T(-.03, 0, .03));
  box('pi', [.065, .012, .056], 'pcb', T(.08, 0, .055)); box('lte', [.088, .012, .028], 'black', T(.1, -.06, .055));
  tube('gps', T(-.12, 0, .047), T(-.12, 0, .17), .005, 'aluDark'); cylAt('gps', .03, .03, .012, 'black', T(-.12, 0, .176), 24);
  box('rid', [.04, .015, .03], 'petg', T(-.1, .09, .055)); box('prints', [.11, .02, .2], 'petg', T(.09, 0, .07));
  const cm = new THREE.Group(); cm.position.copy(T(.23, 0, -.01)); cm.rotation.z = -Math.PI / 6;
  const cb = new THREE.Mesh(new THREE.BoxGeometry(.012, .025, .025), MAT.pcb); cm.add(cb); const ln = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .01, 12), MAT.lens); ln.rotation.z = Math.PI / 2; ln.position.x = .01; cm.add(ln); reg('cam', cm, 'pcb');
  box('cam', [.09, .003, .025], 'carbon', T(.19, 0, -.004)); box('release', [.05, .03, .03], 'alu', T(0, 0, -.017));
  const BOX = new THREE.Group(); const bx = new THREE.Mesh(new THREE.BoxGeometry(.4, .25, .3), MAT.box); bx.position.copy(T(0, 0, -.155)); BOX.add(bx);
  for (const s of [-1, 1]) { const b1 = new THREE.Mesh(new THREE.BoxGeometry(.405, .255, .012), MAT.band); b1.position.copy(T(0, s * .07, -.155)); BOX.add(b1); }
  reg('box', BOX, 'box');
  PL = new THREE.Mesh(new THREE.BoxGeometry(.3, .15, .2), MAT.payload); PL.position.copy(T(0, 0, -.18)); PL.visible = !boxVis; reg('payload', PL, 'payload'); PART.box.objs.forEach(o => o.visible = boxVis);
    for (const [pid, p] of Object.entries(PART)) { p.v = EXV(pid); p.objs.forEach(o => o.userData.p0 = o.position.clone()); }
  partMat = Object.fromEntries(U.mass.parts.map(p => [p.id, p.mat])); NAME = Object.fromEntries(U.mass.parts.map(p => [p.id, p.name])); ex = exT;
  for (const p of Object.values(PART)) p.objs.forEach(o => o.position.copy(o.userData.p0).addScaledVector(p.v, ex));
  for (const k of Object.keys(matCache)) delete matCache[k]; paint();
}
let boxVis = true;
export function load(data) { U = data; build(); }
/* ---------- colour modes ---------- */
const S = getComputedStyle(document.documentElement);
const col = v => new THREE.Color(S.getPropertyValue(v).trim() || '#888');
const MATCLASS = { cfrp_tube: ['CFRP (tube, plate)', '--s1'], cfrp_plate: ['CFRP (tube, plate)', '--s1'], al6061: ['Aluminium 6061', '--s2'], petg: ['PETG print', '--s3'], lipo: ['LiPo', '--s4'],
  electronics: ['Electronics', null, 0x7b8496], motor: ['Motor (Cu/steel/Nd)', null, 0x9aa3b5], polymer_prop: ['Glass-filled polymer', null, 0xc9ccd4], steel: ['Stainless', null, 0xd0d3da],
  kevlar: ['Kevlar', null, 0xb39b5a], copper: ['Copper', null, 0xb87333], cardboard: ['Cardboard', null, 0x8a6a48], payload: ['Payload', null, 0x6c7a99] };
let partMat = {}, NAME = {};
export function fosOf(pid, lc) {
  const key = p => String(p).replace(/(\d|_left|_right)$/, ''); const k = key(pid);
  const c = U.structures.cases.filter(c => key(c.part_id) === k && (lc ? c.lc === lc : !c.lc.startsWith('LC6'))); return c.length ? Math.min(...c.map(c => c.fos)) : null;
}
export const fosCls = f => f == null ? null : f >= 3 ? 'ok' : f >= 1.5 ? 'warn' : f >= 1 ? 'ser' : 'bad';
const FOSCOL = { ok: '--ok', warn: '--warn', ser: '--ser', bad: '--bad' };
let mode = 'real', lcSel = null, selPid = null;
const matCache = {};
const mAt = (key, c, extra = {}) => matCache[key] ||= MS(c, extra);
function paint() {
  drone.traverse(m => {
    if (!m.isMesh) return; const pid = m.userData.pid; let mat = m.userData.base;
    if (mode === 'mat') { const mc = MATCLASS[partMat[pid]] || ['', null, 0x555555]; mat = mAt('m' + pid, mc[1] ? col(mc[1]) : new THREE.Color(mc[2]), pid === 'payload' ? { transparent: true, opacity: .4 } : {}); }
    if (mode === 'fos') { const c = fosCls(fosOf(pid, lcSel)); mat = mAt('f' + (c || 'none'), c ? col(FOSCOL[c]) : new THREE.Color(0x30374a), c ? { emissive: col(FOSCOL[c]), emissiveIntensity: .25 } : { transparent: true, opacity: .55 }); }
    if (selPid && pid === selPid) mat = mAt('sel' + mode + (mat.uuid), mat.color, { emissive: new THREE.Color(0xff8a1f), emissiveIntensity: .55, transparent: mat.transparent, opacity: mat.opacity });
    m.material = mat;
  });
  const L = document.getElementById('legend3d');
  if (mode === 'mat') { const seen = new Set(Object.values(partMat)), done = new Set(); L.innerHTML = [...seen].filter(k => MATCLASS[k] && !done.has(MATCLASS[k][0]) && done.add(MATCLASS[k][0])).map(k => `<span><i style="background:${MATCLASS[k][1] ? `var(${MATCLASS[k][1]})` : '#' + MATCLASS[k][2].toString(16).padStart(6, '0')}"></i>${MATCLASS[k][0]}</span>`).join(''); }
  else if (mode === 'fos') L.innerHTML = `<span><i style="background:var(--ok)"></i>≥ 3</span><span><i style="background:var(--warn)"></i>1.5–3</span><span><i style="background:var(--ser)"></i>1–1.5</span><span><i style="background:var(--bad)"></i>&lt; 1 fails</span><span><i style="background:#30374a"></i>not loaded / not analysed</span><span>${lcSel ? 'case: ' + lcSel : 'worst over flight + landing cases (LC6 crash: pick it above)'}</span>`;
  else L.innerHTML = '';
}
export function setMode(m, lc) { mode = m; if (lc !== undefined) lcSel = lc; document.querySelectorAll('#colorMode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode)); paint(); }
export function select(pid, fly) {
  selPid = pid; paint();
  if (fly && pid && PART[pid]) { const bb = new THREE.Box3(); PART[pid].objs.forEach(o => bb.expandByObject(o)); const c = bb.getCenter(new THREE.Vector3()); ctl.target.lerp(c, .6); }
  window.dispatchEvent(new CustomEvent('uno:select', { detail: pid }));
}
/* ---------- explode ---------- */
let ex = 0, exT = 0;
const EXV = pid => { if (/^(arm|mount|motor|prop|esc)\d/.test(pid)) { const i = +pid.replace(/\D/g, ''); const [x, y] = MOT[i]; return B2T(x * .55, y * .55, pid.startsWith('prop') ? .3 : pid.startsWith('motor') ? .2 : pid.startsWith('mount') ? .12 : 0).sub(B2T(0, 0, 0)); }
  if (pid.startsWith('bat')) return new THREE.Vector3(0, .35, pid.endsWith('left') ? -.12 : .12); if (pid === 'straps') return new THREE.Vector3(0, .5, 0);
  if (pid === 'plate_top' || pid === 'gps' || pid === 'pi' || pid === 'lte' || pid === 'rid' || pid === 'prints') return new THREE.Vector3(0, .2, 0);
  if (pid === 'box' || pid === 'payload') return new THREE.Vector3(0, -.12, 0).add(new THREE.Vector3(.5, 0, 0));
  if (/^(down|skid|tee|tab|guides)/.test(pid)) return new THREE.Vector3(0, -.12, pid.endsWith('left') ? -.15 : pid.endsWith('right') ? .15 : 0);
  if (pid === 'cam') return new THREE.Vector3(.25, 0, 0); if (pid === 'release') return new THREE.Vector3(0, -.06, 0); if (pid === 'plate_bot') return new THREE.Vector3(0, -.04, 0); return new THREE.Vector3(0, .1, 0); };
export function setExplode(on) { exT = on ? 1 : 0; if (on) { ctl.target.set(0, .4, 0); cam.position.set(2.3, 1.7, 2.6); } }
/* ---------- overlays: camera frustums, CFD slice, thrust arrows ---------- */
const OV = new THREE.Group(); scene.add(OV);
export function showCams(conf, h) {
  OV.clear(); if (!conf) return; const hf = U.cameras.hfov * Math.PI / 180, vf = U.cameras.vfov * Math.PI / 180; const gy = -h;  // three y of ground under hovering drone, relative
  const lift = h; drone.position.y = lift; floor.position.y = 0; grid.position.y = .001;
  conf.cams.forEach((c, k) => {
    const o = B2T(...c.pos).add(new THREE.Vector3(0, lift, 0)); const y = c.yaw * Math.PI / 180, d = c.dep * Math.PI / 180;
    const f = new THREE.Vector3(Math.cos(d) * Math.cos(y), -Math.sin(d), -Math.cos(d) * Math.sin(y));
    let up = Math.abs(c.dep) < 89 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(Math.cos(y), 0, -Math.sin(y)); const r = new THREE.Vector3().crossVectors(f, up).normalize(); const u = new THREE.Vector3().crossVectors(r, f);
    const cs = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => f.clone().addScaledVector(r, a * Math.tan(hf / 2)).addScaledVector(u, b * Math.tan(vf / 2)));
    const hits = cs.map(dv => { const t = dv.y < -1e-3 ? -o.y / dv.y : 6; return o.clone().addScaledVector(dv, Math.min(t, 6 / dv.length())); });
    const color = k === 0 ? 0xff8a1f : 0x3fa9ff; const pos = []; hits.forEach((p, i) => { pos.push(o.x, o.y, o.z, p.x, p.y, p.z); const q = hits[(i + 1) % 4]; pos.push(p.x, p.y, p.z, q.x, q.y, q.z); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); OV.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: .8 })));
    const sh = new THREE.Shape(hits.map(p => new THREE.Vector2(p.x, -p.z))); const fm = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide }));
    fm.rotation.x = -Math.PI / 2; fm.position.y = .004 + k * .001; OV.add(fm);
  });
  ctl.maxDistance = 40; ctl.target.set(0, lift * .62, 0); cam.position.set(2.2 + lift * .9, 1.2 + lift * 1.05, 2.6 + lift * .9); scene.fog.far = 40;
}
export function resetView() { OV.clear(); drone.position.y = 0; ctl.maxDistance = 7; scene.fog.far = 14; ctl.target.set(0, .28, 0); cam.position.set(1.55, 1.05, 1.75); }
export function showSlice(img) {
  OV.clear(); drone.position.y = 0; if (!img) return; const tex = new THREE.TextureLoader().load(img); tex.colorSpace = THREE.SRGBColorSpace;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.62), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: .82, side: THREE.DoubleSide, depthWrite: false }));
  p.position.set(-.5, .395, 0); p.rotation.y = Math.PI; OV.add(p); cam.position.set(-.2, .75, -3.3); ctl.target.set(-.3, .38, 0);
}
export function showArrows(F) {   // F: per motor thrust N
  OV.clear(); drone.position.y = 0; MOT.forEach(([x, y], i) => { const o = B2T(x, y, .12); const L = F[i] / 60; OV.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), o, L, 0xff8a1f, .05, .03)); });
}
/* ---------- STL export ---------- */
export function exportSTL(withProps) {
  const g = new THREE.Group(); drone.updateMatrixWorld(true);
  drone.traverse(m => { if (m.isMesh && m.visible && (withProps || !String(m.userData.pid).startsWith('prop')) && m.userData.pid !== 'payload') { const c = new THREE.Mesh(m.geometry, m.material); c.applyMatrix4(m.matrixWorld); g.add(c); } });
  const data = new STLExporter().parse(g, { binary: true }); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'model/stl' }));
  a.download = withProps ? 'santanero_uno_with_props.stl' : 'santanero_uno_airframe.stl'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* ---------- interaction ---------- */
const ray = new THREE.Raycaster(), mp = new THREE.Vector2(); const tip = document.getElementById('tip3d'); 
function pick(e) { const r = canvas.getBoundingClientRect(); mp.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mp, cam);
  const h = ray.intersectObjects(drone.children, true).find(h => h.object.visible && h.object.userData.pid); return h ? h.object.userData.pid : null; }
let down = null; canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) select(pick(e), false); down = null; });
canvas.addEventListener('pointermove', e => { if (e.buttons) { tip.style.display = 'none'; return; } const pid = pick(e); canvas.style.cursor = pid ? 'pointer' : 'grab';
  if (pid) { tip.textContent = NAME[pid] || pid; tip.style.display = 'block'; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 10 + 'px'; } else tip.style.display = 'none'; });
canvas.addEventListener('pointerleave', () => tip.style.display = 'none');
let spin = false; export function setSpin(s) { spin = s; }
export function setBox(v) { boxVis = v; PART.box.objs.forEach(o => o.visible = v); PL.visible = !v; }
function size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size(); build();
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), .05);
  if (Math.abs(ex - exT) > 1e-3) { ex += (exT - ex) * Math.min(1, dt * 6); for (const p of Object.values(PART)) p.objs.forEach(o => o.position.copy(o.userData.p0).addScaledVector(p.v, ex)); }
  if (spin) props.forEach(([P, s]) => P.rotation.y += s * dt * 40);
  ctl.update(); renderer.render(scene, cam);
}
export function renderOnce() { ctl.update(); renderer.render(scene, cam); }
if (!window.__TEST__) renderer.setAnimationLoop(frame);
document.getElementById('loading').remove();
window.__uno3d = { renderOnce, select, setMode, showCams, setExplode: v => { setExplode(v); ex = exT; for (const p of Object.values(PART)) p.objs.forEach(o => o.position.copy(o.userData.p0).addScaledVector(p.v, ex)); } };
