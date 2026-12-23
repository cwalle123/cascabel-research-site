// Cascabel Drone Garage — procedural three.js scene (factory hall + configurable drone + risk effects)
import * as THREE from 'three';
if (typeof window !== 'undefined' && window.__TEST__) window.__THREE = THREE;
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (hex) => new THREE.Color(hex);

/* ---------- textures ---------- */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const TX = {};
function makeTextures() {
  TX.concrete = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#5d6168'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 80 + rnd() * 40 | 0; g.fillStyle = `rgba(${v},${v + 3},${v + 8},${0.08 + rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); }
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(30,32,36,${0.04 + rnd() * 0.06})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 20 + rnd() * 70, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(25,27,30,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
  }, [14, 14]);
  TX.carbon = canvasTex(64, 64, (g, w, h) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const on = (x + y) % 2; const gr = g.createLinearGradient(x * 8, y * 8, x * 8 + (on ? 8 : 0), y * 8 + (on ? 0 : 8));
      gr.addColorStop(0, '#15171b'); gr.addColorStop(.5, '#2c3038'); gr.addColorStop(1, '#15171b');
      g.fillStyle = gr; g.fillRect(x * 8, y * 8, 8, 8);
    }
  }, [6, 6]);
  TX.cardboard = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b48a58'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(90,60,30,${rnd() * .08})`; g.fillRect(rnd() * w, rnd() * h, 2, 1); }
    g.fillStyle = 'rgba(210,190,150,.55)'; g.fillRect(0, h * .45, w, h * .1);
    g.fillStyle = '#2a2a2a'; g.font = 'bold 22px sans-serif'; g.fillText('CASCABEL', 18, 40); g.font = '14px sans-serif'; g.fillText('↑ THIS SIDE UP', 18, 220);
  });
  TX.tag = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.fillRect(40, 40, w - 80, h - 80);
    const n = 8, s = (w - 160) / n; seed = 99;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const edge = x === 0 || y === 0 || x === n - 1 || y === n - 1;
      if (!edge && rnd() > .5) { g.fillStyle = '#f4f4f0'; g.fillRect(80 + x * s, 80 + y * s, s + 1, s + 1); }
    }
  });
  TX.hazard = canvasTex(256, 32, (g, w, h) => {
    g.fillStyle = '#f2b705'; g.fillRect(0, 0, w, h); g.fillStyle = '#111';
    for (let x = -32; x < w + 32; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h); g.lineTo(x + 32, 0); g.lineTo(x + 16, 0); g.fill(); }
  }, [6, 1]);
  TX.glow = canvasTex(64, 64, (g, w, h) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
  TX.floorDecal = canvasTex(1024, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,138,31,.9)'; g.lineWidth = 6;
    g.beginPath(); g.arc(512, 512, 470, 0, 7); g.stroke();
    g.lineWidth = 2; g.strokeStyle = 'rgba(120,190,255,.6)'; g.beginPath(); g.arc(512, 512, 430, 0, 7); g.stroke();
    for (let a = 0; a < 72; a++) { const r1 = a % 6 ? 440 : 410, t = a / 72 * Math.PI * 2; g.beginPath(); g.moveTo(512 + Math.cos(t) * r1, 512 + Math.sin(t) * r1); g.lineTo(512 + Math.cos(t) * 460, 512 + Math.sin(t) * 460); g.stroke(); }
  });
}
function labelTex(text, sub, bg, fg) {
  return canvasTex(256, 96, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = 'bold 40px sans-serif'; g.fillText(text, 14, 46);
    g.font = '22px sans-serif'; g.fillText(sub || '', 14, 80);
  });
}

/* ---------- materials ---------- */
const M = {};
function makeMaterials() {
  M.carbon = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: TX.carbon, roughness: .38, metalness: .2, clearcoat: .5, clearcoatRoughness: .3 });
  M.carbonTube = new THREE.MeshPhysicalMaterial({ color: 0x24272d, roughness: .3, metalness: .3, clearcoat: .7 });
  M.alu = new THREE.MeshStandardMaterial({ color: 0xc3c7cf, metalness: 1, roughness: .32 });
  M.aluDark = new THREE.MeshStandardMaterial({ color: 0x5b616b, metalness: .9, roughness: .4 });
  M.black = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: .55, metalness: .2 });
  M.motorBell = new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: .85, roughness: .3 });
  M.accent = new THREE.MeshStandardMaterial({ color: 0xff8a1f, metalness: .4, roughness: .35 });
  M.blue = new THREE.MeshStandardMaterial({ color: 0x3fa9ff, metalness: .4, roughness: .35 });
  M.prop = new THREE.MeshStandardMaterial({ color: 0x101114, roughness: .45, metalness: .1, side: THREE.DoubleSide });
  M.propCarbon = new THREE.MeshPhysicalMaterial({ color: 0x2b2f36, map: TX.carbon, roughness: .25, clearcoat: 1, side: THREE.DoubleSide });
  M.pcb = new THREE.MeshStandardMaterial({ color: 0x0f5132, roughness: .5, metalness: .2 });
  M.pcbBlack = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: .45 });
  M.white = new THREE.MeshStandardMaterial({ color: 0xe9ebee, roughness: .5 });
  M.gold = new THREE.MeshStandardMaterial({ color: 0xd4a24c, metalness: 1, roughness: .25 });
  M.copper = new THREE.MeshStandardMaterial({ color: 0xc8733f, metalness: 1, roughness: .3 });
  M.red = new THREE.MeshStandardMaterial({ color: 0xd8312b, roughness: .4 });
  M.yellow = new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: .45 });
  M.strap = new THREE.MeshStandardMaterial({ color: 0xe6a51a, roughness: .8 });
  M.cardboard = new THREE.MeshStandardMaterial({ map: TX.cardboard, roughness: .9 });
  M.pp = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .6 });
  M.lens = new THREE.MeshPhysicalMaterial({ color: 0x0a0d12, roughness: .05, metalness: .5, clearcoat: 1 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0xe8f2ff, roughness: .08, transmission: .6, transparent: true, opacity: .45, thickness: .02 });
  M.shell = new THREE.MeshPhysicalMaterial({ color: 0xf3f4f6, roughness: .25, clearcoat: 1, transparent: true, opacity: .93 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: .95 });
  M.petg = new THREE.MeshStandardMaterial({ color: 0xff8a1f, roughness: .55 });
}

/* ---------- helpers ---------- */
function mesh(geo, mat, p, r, parent) {
  const m = new THREE.Mesh(geo, mat); if (p) m.position.set(p[0], p[1], p[2]); if (r) m.rotation.set(r[0], r[1], r[2]);
  m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m;
}
const box = (w, h, d, mat, p, parent, r) => mesh(new THREE.BoxGeometry(w, h, d), mat, p, r, parent);
const cyl = (rt, rb, h, mat, p, parent, r, seg = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, p, r, parent);
function tube(a, b, r, mat, parent, seg = 14) {
  const dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.copy(a).addScaledVector(dir, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const grp = (parent, name) => { const g = new THREE.Group(); g.name = name || ''; if (parent) parent.add(g); return g; };
function roundBox(w, h, d, r, mat, p, parent) {
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0);
  return mesh(g, mat, p, null, parent);
}

/* ---------- factory hall ---------- */
function buildFactory(scene) {
  const F = grp(scene, 'factory');
  const W = 44, D = 36, H = 11;
  const floorMat = new THREE.MeshStandardMaterial({ map: TX.concrete, roughness: .55, metalness: .05, color: 0x9a9ea6 });
  const floor = mesh(new THREE.PlaneGeometry(W, D), floorMat, [0, 0, -4], [-Math.PI / 2, 0, 0], F); floor.castShadow = false;
  // safety lines + walkway
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf2b705 });
  [[-2.8, 0], [2.8, 0]].forEach(([x]) => mesh(new THREE.PlaneGeometry(.12, D - 4), lineMat, [x, .002, -4], [-Math.PI / 2, 0, 0], F));
  mesh(new THREE.PlaneGeometry(W - 8, .12), lineMat, [0, .002, -6.5], [-Math.PI / 2, 0, 0], F);
  mesh(new THREE.PlaneGeometry(6, .5), new THREE.MeshStandardMaterial({ map: TX.hazard, roughness: .6 }), [-9, .003, 3], [-Math.PI / 2, 0, 0], F);
  // walls
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x3a4250, roughness: .85, metalness: .2 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x2b313c, roughness: .7, metalness: .4 });
  mesh(new THREE.PlaneGeometry(W, H), wallMat, [0, H / 2, -22], null, F);
  mesh(new THREE.PlaneGeometry(D, H), wallMat, [-22, H / 2, -4], [0, Math.PI / 2, 0], F);
  mesh(new THREE.PlaneGeometry(D, H), wallMat, [22, H / 2, -4], [0, -Math.PI / 2, 0], F);
  mesh(new THREE.PlaneGeometry(W, H), wallMat, [0, H / 2, 14], [0, Math.PI, 0], F);
  for (let i = -20; i <= 20; i += 2.5) box(2.3, 3.2, .06, panelMat, [i, 1.6, -21.95], F);
  // window band (skylight strip)
  const winMat = new THREE.MeshBasicMaterial({ color: 0x9fc4ea });
  for (let i = -19; i <= 19; i += 4) mesh(new THREE.PlaneGeometry(3.4, 1.4), winMat, [i, 8.2, -21.9], null, F);
  for (let i = -18; i <= 10; i += 4) mesh(new THREE.PlaneGeometry(3.4, 1.4), winMat, [-21.9, 8.2, i], [0, Math.PI / 2, 0], F);
  // big roller door
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x8b939f, metalness: .6, roughness: .45 });
  const door = grp(F); door.position.set(10, 0, -21.9);
  for (let i = 0; i < 20; i++) box(7, .26, .05, doorMat, [0, .15 + i * .29, 0], door);
  box(7.4, .4, .2, new THREE.MeshStandardMaterial({ map: TX.hazard }), [0, 6, .05], door);
  // columns (I-beams) + roof trusses
  const steel = new THREE.MeshStandardMaterial({ color: 0x2f6fb3, metalness: .6, roughness: .45 });
  const steelGrey = new THREE.MeshStandardMaterial({ color: 0x4a515c, metalness: .7, roughness: .45 });
  for (const x of [-15, -5, 5, 15]) for (const z of [-20.6, 12.6]) {
    box(.4, H, .06, steel, [x, H / 2, z], F); box(.06, H, .4, steel, [x - .17, H / 2, z], F); box(.06, H, .4, steel, [x + .17, H / 2, z], F);
  }
  for (const x of [-15, -5, 5, 15]) {
    box(.3, .5, 34, steelGrey, [x, H - .4, -4], F);
    for (let z = -20; z <= 12; z += 2) tube(V(x, H - .65, z), V(x, H - 1.6, z + 1), .03, steelGrey, F, 6);
    box(.2, .2, 34, steelGrey, [x, H - 1.65, -4], F);
  }
  for (let z = -20; z <= 12; z += 4) box(W, .12, .12, steelGrey, [0, H - .3, z], F);
  // high-bay lights
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff6e0 });
  for (const x of [-10, 0, 10]) for (const z of [-16, -8, 0, 8]) {
    const l = grp(F); l.position.set(x, H - 1.9, z);
    box(1.6, .08, .35, steelGrey, [0, 0, 0], l); mesh(new THREE.PlaneGeometry(1.5, .28), lampMat, [0, -.045, 0], [Math.PI / 2, 0, 0], l);
    tube(V(-.6, 0, 0), V(-.6, 1.5, 0), .01, steelGrey, l, 4); tube(V(.6, 0, 0), V(.6, 1.5, 0), .01, steelGrey, l, 4);
  }
  // pallet racking (instanced)
  const rackOrange = new THREE.MeshStandardMaterial({ color: 0xe8711c, metalness: .5, roughness: .5 });
  const rackBlue = new THREE.MeshStandardMaterial({ color: 0x1f4f8f, metalness: .5, roughness: .5 });
  const boxTex = new THREE.MeshStandardMaterial({ map: TX.cardboard, roughness: .9 });
  const pallet = new THREE.MeshStandardMaterial({ color: 0x9a7a4e, roughness: .9 });
  const racks = [[-20.5, -18, 0], [-20.5, -10, 0], [-20.5, -2, 0], [-20.5, 6, 0]];
  const uprGeo = new THREE.BoxGeometry(.09, 6.2, .09), beamGeo = new THREE.BoxGeometry(.08, .12, 7.6);
  const uprights = new THREE.InstancedMesh(uprGeo, rackBlue, racks.length * 8), beams = new THREE.InstancedMesh(beamGeo, rackOrange, racks.length * 8);
  const cartons = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), boxTex, racks.length * 30);
  const pallets = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, .14, 1.1), pallet, racks.length * 12);
  const mx = new THREE.Matrix4(); let iu = 0, ib = 0, ic = 0, ip = 0; seed = 3;
  for (const [x0, z0] of racks) {
    for (const dx of [0, 1.1]) for (const dz of [-3.8, 3.8]) { mx.makeTranslation(x0 + dx, 3.1, z0 + dz); uprights.setMatrixAt(iu++, mx); }
    for (const lv of [.15, 2.1, 4.1, 6.0]) for (const dx of [0, 1.1]) { mx.makeTranslation(x0 + dx, lv, z0); beams.setMatrixAt(ib++, mx); }
    for (const lv of [.22, 2.17, 4.17]) for (const dz of [-2.5, 0, 2.5]) {
      if (rnd() < .15) continue;
      mx.makeTranslation(x0 + .55, lv + .07, z0 + dz); pallets.setMatrixAt(ip++, mx);
      const n = 1 + (rnd() * 3 | 0);
      for (let k = 0; k < n; k++) {
        const s = .45 + rnd() * .35; const m2 = new THREE.Matrix4().compose(V(x0 + .55 + (rnd() - .5) * .3, lv + .14 + s / 2 + k * 0, z0 + dz + (k - (n - 1) / 2) * .5), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * .3, 0)), V(s, s * (.7 + rnd() * .5), s));
        cartons.setMatrixAt(ic++, m2);
      }
    }
  }
  uprights.count = iu; beams.count = ib; cartons.count = ic; pallets.count = ip;
  [uprights, beams, cartons, pallets].forEach(m => { m.castShadow = true; m.receiveShadow = true; F.add(m); });
  // workbenches along back wall
  const benchTop = new THREE.MeshStandardMaterial({ color: 0x6d5a3d, roughness: .7 });
  for (const x of [-12, -7.5]) {
    const b = grp(F); b.position.set(x, 0, -20.6);
    box(4, .06, 1, benchTop, [0, .9, 0], b); [[-1.9, -.45], [1.9, -.45], [-1.9, .45], [1.9, .45]].forEach(([a, c]) => box(.06, .9, .06, steelGrey, [a, .45, c], b));
    box(4, 1.6, .04, new THREE.MeshStandardMaterial({ color: 0x55606f, roughness: .8 }), [0, 1.8, -.48], b); // pegboard
    for (let i = 0; i < 9; i++) box(.05 + rnd() * .05, .25 + rnd() * .2, .02, i % 2 ? M.red : M.alu, [-1.6 + i * .4, 1.8 + (rnd() - .5) * .5, -.44], b);
    box(.45, .3, .35, M.red, [1.2, 1.08, 0], b); box(.6, .04, .4, M.black, [-.8, .94, 0], b);
    cyl(.12, .12, .25, M.white, [.3, 1.05, .1], b);
  }
  // industrial robot arm (generic)
  const arm = grp(F, 'robot'); arm.position.set(7.5, 0, -9);
  const rMat = new THREE.MeshStandardMaterial({ color: 0xe8711c, roughness: .4, metalness: .3 });
  cyl(.55, .65, .3, M.aluDark, [0, .15, 0], arm); const turret = grp(arm); turret.position.y = .3;
  cyl(.42, .45, .5, rMat, [0, .25, 0], turret);
  const lower = grp(turret); lower.position.set(0, .6, 0); lower.rotation.z = -.35;
  box(.32, 1.7, .32, rMat, [0, .85, 0], lower); cyl(.22, .22, .5, M.aluDark, [0, 0, 0], lower, [Math.PI / 2, 0, 0]);
  const upper = grp(lower); upper.position.set(0, 1.7, 0); upper.rotation.z = 1.6;
  cyl(.2, .2, .45, M.aluDark, [0, 0, 0], upper, [Math.PI / 2, 0, 0]); box(.26, 1.4, .26, rMat, [0, .7, 0], upper);
  const wrist = grp(upper); wrist.position.y = 1.4; cyl(.1, .12, .2, M.aluDark, [0, .1, 0], wrist); box(.25, .06, .1, M.alu, [0, .23, 0], wrist);
  // safety fence around robot
  const fence = new THREE.MeshStandardMaterial({ color: 0xf2b705, metalness: .4, roughness: .5, wireframe: false });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; tube(V(7.5 + Math.cos(a) * 2.6, 0, -9 + Math.sin(a) * 2.6), V(7.5 + Math.cos(a) * 2.6, 1.4, -9 + Math.sin(a) * 2.6), .03, fence, F, 6); }
  const ring1 = mesh(new THREE.TorusGeometry(2.6, .02, 6, 48), fence, [7.5, 1.4, -9], [Math.PI / 2, 0, 0], F);
  // conveyor with boxes
  const conv = grp(F); conv.position.set(13, 0, -2);
  box(1, .08, 10, M.black, [0, .85, 0], conv); box(1.1, .12, 10, steelGrey, [0, .78, 0], conv);
  for (let z = -4.5; z <= 4.5; z += 1.5) { box(.06, .78, .06, steelGrey, [-.5, .39, z], conv); box(.06, .78, .06, steelGrey, [.5, .39, z], conv); }
  const convBoxes = [];
  for (let i = 0; i < 5; i++) convBoxes.push(box(.4, .25, .3, M.cardboard, [0, 1.02, -4 + i * 2], conv));
  // parked drone frames on a display shelf (silhouettes)
  const shelf = grp(F); shelf.position.set(-6, 0, -21.3);
  box(8, .05, .7, steelGrey, [0, 2.6, 0], shelf); box(8, .05, .7, steelGrey, [0, 4.0, 0], shelf);
  for (const x of [-3, -1, 1, 3]) for (const y of [2.65, 4.05]) {
    const s = grp(shelf); s.position.set(x, y + .04, 0); box(.25, .03, .25, M.carbon, [0, 0, 0], s);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; tube(V(0, 0, 0), V(Math.cos(a) * .45, 0, Math.sin(a) * .3), .012, M.carbonTube, s, 6); }
  }
  // forklift-ish pallet jack + stacked crates near door
  for (let i = 0; i < 4; i++) box(1.2, .9, 1, new THREE.MeshStandardMaterial({ color: 0x8a6a40, roughness: .9 }), [14 + (i % 2) * 1.3, .45 + (i > 1 ? .9 : 0), -17], F);
  // test cage (flight test net) far left
  const net = new THREE.MeshStandardMaterial({ color: 0x9aa4b2, wireframe: true, transparent: true, opacity: .25 });
  box(7, 4, 6, net, [-13, 2, 6], F).castShadow = false;
  // signage
  mesh(new THREE.PlaneGeometry(3.4, 1.2), new THREE.MeshBasicMaterial({ map: labelTex('BUILD BAY 1', 'drone assembly · NL', '#0b1326', '#ff8a1f') }), [-1, 6.2, -21.9], null, F);
  mesh(new THREE.PlaneGeometry(2.6, .9), new THREE.MeshBasicMaterial({ map: labelTex('TEST AREA', 'props off inside', '#f2b705', '#111') }), [-21.9, 4.6, 6], [0, Math.PI / 2, 0], F);
  // turntable (garage platform)
  const tt = grp(scene, 'turntable');
  cyl(1.75, 1.82, .08, new THREE.MeshStandardMaterial({ color: 0x1b2230, metalness: .7, roughness: .35 }), [0, .04, 0], tt, null, 64).castShadow = false;
  const top = mesh(new THREE.CircleGeometry(1.7, 64), new THREE.MeshStandardMaterial({ color: 0x232c3d, metalness: .6, roughness: .3 }), [0, .081, 0], [-Math.PI / 2, 0, 0], tt);
  const decal = mesh(new THREE.CircleGeometry(1.7, 64), new THREE.MeshBasicMaterial({ map: TX.floorDecal, transparent: true, depthWrite: false }), [0, .083, 0], [-Math.PI / 2, 0, 0], tt);
  const rim = mesh(new THREE.TorusGeometry(1.8, .02, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff8a1f }), [0, .08, 0], [Math.PI / 2, 0, 0], tt);
  return { F, tt, robot: { turret, lower, upper }, convBoxes, decal };
}

/* ---------- drone builder ---------- */
function packColors(viz) {
  return { pack_2x16: ['#2b4a8c', '#dfe6f2'], pack_2x12: ['#141414', '#ff8a1f'], pack_2x22ss: ['#c9ccd2', '#1d2a44'], pack_liion: ['#1f7a4a', '#e8f5ec'], pack_1x22: ['#c9ccd2', '#1d2a44'], pack_4x10: ['#3a3f47', '#f2b705'] }[viz] || ['#2b4a8c', '#fff'];
}
function matOf(l) {
  const f = l.finish || 'plastic';
  return new THREE.MeshStandardMaterial({ color: l.color || '#333', metalness: f === 'metal' ? .9 : f === 'glossy' ? .25 : .1, roughness: f === 'metal' ? .3 : f === 'glossy' ? .22 : f === 'matte' ? .75 : .5 });
}
const mm = (l, i, d) => (l && l.dims_mm && l.dims_mm[i] > 0 ? l.dims_mm[i] / 1000 : d);
const PACKS = { pack_2x16: [2, .2, .07, .075], pack_2x12: [2, .17, .065, .065], pack_2x22ss: [2, .21, .09, .075], pack_liion: [1, .22, .15, .085], pack_1x22: [1, .21, .09, .075], pack_4x10: [4, .16, .05, .06] };

// Santanero Uno, capsule version: drawn from the CAD (pocdock.js + pocdock_mesh.js). Swapped parts change the numbers, not this model.
function buildCapsuleDrone(frame) {
  const D = grp(null, 'drone'), cc = POCDOCK.buildDrone(THREE); D.add(cc.group); const S = { ...cc.slots };
  ['frame', 'battery_swap', ...Object.keys(cc.slots)].forEach(k => S[k] = grp(D, k)); S.payload.userData.meshes = cc.slots.payload;
  D.userData = { cc, meshes: cc.slots, slots: S, props: cc.props.map(p => { const o = new THREE.Object3D(); o.position.set(p.g.position.x / 1000, p.g.position.z / 1000, -p.g.position.y / 1000); D.add(o); return o; }), strobes: [], motors: frame.geometry.motor_positions_m.map(([x, z]) => V(x, cc.propY, z)), gearH: 0, topY: .42, boxDrop: 0, propLift: 0, revE: false, span: Math.hypot(.3085, .3085) + .2925 };
  cc.pose({ goods: [0, 0] }); return D;
}
export function buildDrone(frame, sel, opt, LK = {}) {
  if (frame.geometry.capsule && window.POCDOCK && !LK.__parts) return buildCapsuleDrone(frame);
  const g = frame.geometry, D = grp(null, 'drone');
  const lk = (slot, viz) => { const v = sel[slot]; const ids = Array.isArray(v) ? v : [v]; const id = ids.find(i => opt[i] && (!viz || opt[i].viz === viz)); return (id && LK[id]) || {}; };
  const has = (slot, viz) => { const v = sel[slot]; if (Array.isArray(v)) return v.some(id => opt[id] && opt[id].viz === viz); return v && opt[v] && opt[v].viz === viz; };
  const vizOf = (slot) => { const v = sel[slot]; return v && opt[v] ? opt[v].viz : null; };
  const S = {}; const slotG = (s) => S[s] || (S[s] = grp(D, s));
  const hexa = g.body_shape === 'hexagon';
  const bottomCass = vizOf('battery_swap') === 'bottom_cassette';
  const boxFirst = /^box-first/.test(g.box_position || '');   // dock rev E: short legs, box hangs lowest (latched 365 mm under the bottom plate)
  let gearH = (g.landing_gear_height_mm || 345) / 1000 + (vizOf('gear') === 'tall_skid' ? .12 : 0) + (bottomCass && !boxFirst ? .1 : 0);
  const plateY = gearH, topY = gearH + .045, armY = gearH + .024;
  const coat = vizOf('protection') === 'coating';
  const carbon = coat ? M.carbon.clone() : M.carbon; if (coat) { carbon.clearcoat = 1; carbon.clearcoatRoughness = .05; carbon.roughness = .2; }

  /* frame */
  const FR = slotG('frame');
  if (hexa) {
    cyl(.17, .17, .004, carbon, [0, plateY, 0], FR, null, 6); cyl(.17, .17, .004, carbon, [0, topY, 0], FR, null, 6);
  } else { box(.3, .004, .3, carbon, [0, plateY, 0], FR); box(.3, .004, .3, carbon, [0, topY, 0], FR); }
  for (const [x, z] of [[.12, .12], [-.12, .12], [.12, -.12], [-.12, -.12]]) cyl(.004, .004, .045, M.alu, [x, (plateY + topY) / 2, z], FR, null, 6);
  const motors = g.motor_positions_m.map(([x, y]) => V(x, armY, y));
  const propR = g.prop_diameter_mm / 2000, armR = g.arm_diameter_mm / 2000;
  const fold = vizOf('gear') === 'fold_arms';
  const tl = vizOf('tools') === 'toolless';
  const propViz = vizOf('props') || 'folding_poly';
  const propMeshes = [];
  motors.forEach((p, i) => {
    const dir = V(p.x, 0, p.z).normalize(); const a = dir.clone().multiplyScalar(.11).setY(armY);
    tube(a, V(p.x, armY, p.z), armR, M.carbonTube, FR);
    cyl(armR + .006, armR + .006, .05, tl ? M.accent : M.black, [a.x + dir.x * .03, armY, a.z + dir.z * .03], FR, [0, 0, 0]).quaternion.setFromUnitVectors(V(0, 1, 0), dir);
    if (fold) { const k = cyl(.022, .022, .05, M.alu, [a.x + dir.x * .07, armY, a.z + dir.z * .07], FR); box(.02, .012, .05, M.accent, [a.x + dir.x * .07, armY + .028, a.z + dir.z * .07], FR); }
    // ESC on arm
    const e = box(.055, .012, .028, M.blue, [p.x * .55, armY + armR + .006, p.z * .55], FR); e.rotation.y = -Math.atan2(p.z, p.x);
    // motor mount + motor
    box(.07, .006, .07, carbon, [p.x, armY + armR + .003, p.z], FR).rotation.y = Math.PI / 4;
    cyl(.033, .033, .022, M.aluDark, [p.x, armY + armR + .017, p.z], FR, null, 24);
    cyl(.036, .034, .03, M.motorBell, [p.x, armY + armR + .043, p.z], FR, null, 24);
    cyl(.036, .036, .004, M.accent, [p.x, armY + armR + .03, p.z], FR, null, 24);
    // props
    const P = grp(slotG('props')); P.position.set(p.x, armY + armR + .066, p.z); propMeshes.push(P);
    cyl(.014, .014, .014, tl ? M.accent : M.alu, [0, 0, 0], P);
    const blades = propViz === 'low_noise' ? 3 : 2;
    const bm = propViz === 'carbon_fixed' ? M.propCarbon : M.prop;
    for (let b = 0; b < blades; b++) {
      const bl = new THREE.Shape(); const L = propR, w = propViz === 'low_noise' ? .034 : .028;
      bl.moveTo(.012, -w * .3); bl.quadraticCurveTo(L * .35, -w, L * .7, -w * .7); bl.quadraticCurveTo(L, -w * .35, L, 0);
      bl.quadraticCurveTo(L * .9, w * .3, L * .6, w * .45); bl.quadraticCurveTo(L * .3, w * .55, .012, w * .3);
      const geo = new THREE.ShapeGeometry(bl, 8); geo.rotateX(-Math.PI / 2);
      const m = mesh(geo, bm, [0, 0, 0], [0, b * Math.PI * 2 / blades + i * .7, propViz === 'low_noise' ? .08 : .12], P);
      m.rotation.order = 'YXZ'; m.rotation.x = .12 * (i % 2 ? 1 : -1);
    }
  });
  D.userData.props = propMeshes; D.userData.motors = motors.map(m => m.clone().setY(armY + .06));

  /* landing gear */
  const GR = slotG('gear'); const gv = vizOf('gear') || 't_skid';
  const track = (g.gear && g.gear.track_mm ? g.gear.track_mm : 480) / 2000, skidL = (g.gear && g.gear.skid_length_mm ? g.gear.skid_length_mm : 480) / 1000;
  const revE = boxFirst && gv === 't_skid';   // dock rev E (N3c): CAD X -> garage z, CAD Y -> garage x (same frame as pocdock.js)
  if (revE) {
    const cupM = new THREE.MeshStandardMaterial({ color: 0xf0a63a, roughness: .6 }), skY = .043;   // cup sole = ground, skid centre 43 mm up (CAD SK_Z 596 vs sole 553)
    for (const s of [-1, 1]) {
      const z = s * track;
      tube(V(0, plateY, z), V(0, skY + .008, z), .0125, M.carbonTube, GR);                     // 25 mm downtube, 130 mm leg
      box(.05, .03, .03, M.alu, [0, skY + .006, z], GR);                                        // Tarot TL1802 tee
      tube(V(-skidL / 2, skY, z), V(skidL / 2, skY, z), .008, M.carbonTube, GR);                 // 16/12 skid, 350 mm
      box(.04, .02, .035, M.alu, [0, plateY - .01, z], GR);                                     // gear tab
      for (const x of [-.15, .15]) {                                                             // printed cup = foot, slides on the dock cone
        cyl(.012, .04, .035, cupM, [x, .0175, z], GR, null, 20); box(.034, .012, .024, cupM, [x, .036, z], GR);
      }
    }
  }
  if (!revE) for (const s of [-1, 1]) {
    const x = s * track;
    if (gv === 'retract') {
      tube(V(s * .1, plateY, 0), V(x * 1.15, gearH * .45, 0), .012, M.carbonTube, GR);
      tube(V(x * 1.15, gearH * .45, 0), V(x, .016, 0), .012, M.carbonTube, GR);
      mesh(new THREE.SphereGeometry(.02, 12, 8), M.alu, [x * 1.15, gearH * .45, 0], null, GR);
      box(.04, .03, .05, M.black, [s * .11, plateY - .02, 0], GR);
      tube(V(x, .016, -skidL * .4), V(x, .016, skidL * .4), .008, M.carbonTube, GR);
    } else if (gv === 'tall_skid') {
      for (const z of [-.15, .15]) { tube(V(s * .13, plateY, z * .6), V(x, .016, z), .011, M.carbonTube, GR); box(.04, .03, .03, M.alu, [x, .02, z], GR); }
      tube(V(x, .016, -skidL / 2), V(x, .016, skidL / 2), .008, M.carbonTube, GR);
    } else {
      tube(V(x, plateY, 0), V(x, .03, 0), .0125, M.carbonTube, GR);
      box(.03, .03, .05, M.alu, [x, .022, 0], GR);
      tube(V(x, .016, -skidL / 2), V(x, .016, skidL / 2), .008, M.carbonTube, GR);
      box(.035, .02, .04, M.alu, [x, plateY - .01, 0], GR);
    }
    for (const z of [-skidL / 2, skidL / 2]) cyl(.009, .009, .012, M.rubber, [x, .016, z], GR, [Math.PI / 2, 0, 0]);
    if (has('battery_swap', 'contact_charge')) for (const z of [-skidL / 2 + .05, skidL / 2 - .05]) box(.04, .006, .07, M.copper, [x, .006, z], GR);
  }

  /* payload */
  const PL = slotG('payload'); const pv = vizOf('payload') || 'servo_pin';
  const bx = g.box_mm || [400, 300, 250]; let bw = bx[1] / 1000, bl = bx[0] / 1000; const bh = bx[2] / 1000;
  if (boxFirst) [bw, bl] = [bl, bw];   // rev E: 400 mm along the skids (garage x), 300 mm across (z), as the dock CAD
  const boxBottom = boxFirst ? plateY - .365 : Math.max(.065, plateY - bh - .03);
  const cardboard = () => {
    const b = box(bw, bh, bl, M.cardboard, [0, boxBottom + bh / 2, 0], PL);
    for (const z of [-bl * .25, bl * .25]) box(bw + .004, bh + .004, .012, M.pp, [0, boxBottom + bh / 2, z], PL);
    return b;
  };
  if (pv === 'servo_pin' && boxFirst) {   // self-latching box: throw-away plywood hanger inside the box, 2 tabs through the lid (z +-115) -> 2 forked posts under the bottom plate. Nothing reusable leaves with the box.
    // A 45 deg funnel on each fork centres the eye; the rising eye pushes the bevelled spring bolt back, the eye hole lines up, the bolt snaps through.
    // Fail-safe closed (springs). Release: one MG996R horn pulls both bolts back through Bowden cables. Animated by the dock (PD.state.latch) via PL.userData.setLatch.
    const n0 = PL.children.length; box(bw, bh, bl, M.cardboard, [0, boxBottom + bh / 2, 0], PL); const bt = boxBottom + bh;
    box(.05, .001, .285, M.white, [0, bt + .0006, 0], PL).material = new THREE.MeshStandardMaterial({ color: 0xb98d55, roughness: .8 });   // outline of the 6 mm plywood hanger strip, which lies INSIDE the box under the lid (single use, about EUR 0.40)
    for (const s of [-1, 1]) box(.006, .038, .04, new THREE.MeshStandardMaterial({ color: 0xd2a56a, roughness: .8 }), [0, bt + .019, s * .115], PL);   // plywood tabs through 2 slits in the lid (12 x 14 mm hole)
    const BX = new THREE.Group(); BX.name = 'boxparts'; PL.children.slice(n0).forEach(o => BX.add(o)); PL.add(BX); PL.userData.boxGroup = BX;
    const bolts = [];
    for (const s of [-1, 1]) {
      const z = s * .115;
      box(.024, .07, .024, M.petg, [0, plateY - .035, z], PL);                                   // post body (CAD 610..680)
      for (const k of [-1, 1]) { box(.007, .032, .044, M.petg, [k * .0095, plateY - .086, z], PL); box(.007, .014, .044, M.petg, [k * .0145, plateY - .104, z], PL).rotation.z = -k * .78; box(.036, .006, .03, M.black, [k * .032, plateY - .112, z], PL); box(.036, .006, .024, M.petg, [k * .032, plateY - .106, z], PL); }   // fork cheeks (12 mm gap) + funnel + foam shoe on the lid
      box(.016, .016, .016, M.black, [-.022, plateY - .092, z], PL);                             // spring housing
      const bg = new THREE.Group(); bg.position.set(0, plateY - .092, z); PL.add(bg); bolts.push(bg);
      cyl(.004, .004, .03, M.alu, [0, 0, 0], bg, [0, 0, Math.PI / 2]); box(.006, .004, .008, M.accent, [.012, -.003, 0], bg);   // bolt + bevelled tip
      tube(V(-.0325, plateY + .01, 0), V(-.022, plateY - .084, z), .0012, M.black, PL, 4);      // Bowden pull cable
    }
    box(.025, .026, .04, M.black, [-.0325, plateY + .017, 0], PL);                              // MG996R on the bottom plate, between the plates
    const horn = box(.006, .004, .05, M.white, [-.0325, plateY + .032, 0], PL);
    PL.userData.setLatch = (e = 1, pull = 0) => { const x = Math.min(e, 1 - pull); bolts.forEach(b => { b.position.x = -.022 * (1 - x); }); horn.rotation.y = .9 * pull; };
  } else if (pv === 'servo_pin' || pv === 'cradle_hook' || pv === 'dual_hook') {
    cardboard();
    const loops = pv === 'dual_hook' ? [-.08, .08] : [0];
    loops.forEach(z => {
      mesh(new THREE.TorusGeometry(.018, .003, 6, 16), M.white, [0, boxBottom + bh + .018, z], [0, Math.PI / 2, 0], PL);
      box(.05, .025, .03, M.black, [0, plateY - .013, z], PL); box(.03, .012, .012, M.alu, [0, plateY - .03, z], PL);
    });
    if (pv === 'cradle_hook') { const f = mesh(new THREE.CylinderGeometry(.07, .03, .06, 4, 1, true), M.petg, [0, plateY - .035, 0], [0, Math.PI / 4, 0], PL); f.material.side = THREE.DoubleSide; }
  } else if (pv === 'winch') {
    cyl(.04, .04, .09, M.aluDark, [0, plateY - .045, 0], PL, [0, 0, Math.PI / 2]); box(.05, .05, .05, M.black, [.07, plateY - .045, 0], PL);
    const by = .005; box(bw * .8, bh * .8, bl * .8, M.cardboard, [.0, by + bh * .4, 0], PL);
    tube(V(0, plateY - .08, 0), V(0, by + bh * .8 + .03, 0), .0015, M.white, PL, 4);
    box(.03, .03, .02, M.yellow, [0, by + bh * .8 + .02, 0], PL);
  } else if (pv === 'insulated_box') {
    const b = roundBox(bw, bh, bl, .02, new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, roughness: .35, metalness: .5, clearcoat: .5 }), [0, boxBottom + bh / 2, 0], PL);
    box(bw + .006, .01, bl + .006, M.accent, [0, boxBottom + bh * .8, 0], PL);
    box(.06, .02, .02, M.black, [bw / 2 + .002, boxBottom + bh * .55, 0], PL);
    mesh(new THREE.TorusGeometry(.018, .003, 6, 16), M.white, [0, boxBottom + bh + .018, 0], [0, Math.PI / 2, 0], PL);
    box(.05, .025, .03, M.black, [0, plateY - .013, 0], PL);
  } else if (pv === 'belly_pod') {
    const pod = mesh(new THREE.CapsuleGeometry(bh * .55, bl * .75, 8, 20), M.shell, [0, boxBottom + bh * .6, 0], [Math.PI / 2, 0, 0], PL);
    pod.scale.set(bw / (bh * 1.1), 1, 1);
    mesh(new THREE.TorusGeometry(bh * .555, .006, 6, 32), M.accent, [0, boxBottom + bh * .6, 0], null, PL).scale.set(bw / (bh * 1.1), 1, 1);
    box(.12, .03, .2, M.aluDark, [0, plateY - .015, 0], PL);
  }

  /* battery + swap mechanism */
  const BT = slotG('battery'); const SW = slotG('battery_swap');
  const bv = vizOf('battery') || 'pack_2x16'; let [n, pl, pw, ph] = PACKS[bv] || PACKS.pack_2x16; let [pc, lc] = packColors(bv);
  const btl = lk('battery'); if (btl.count && [1, 2, 4].includes(btl.count)) n = btl.count; if (btl.color) pc = btl.color; if (btl.accent) lc = btl.accent;
  const packMat = new THREE.MeshStandardMaterial({ color: pc, roughness: .55 });
  const lab = new THREE.MeshStandardMaterial({ map: labelTex('6S', (opt[sel.battery] && opt[sel.battery].wh ? Math.round(opt[sel.battery].wh) + ' Wh' : 'LiPo'), pc, lc), roughness: .6 });
  const sv = vizOf('battery_swap') || 'strap';
  const RISE = bottomCass ? 0 : (g.battery_riser_mm || 0) / 1000;   // Santanero Uno (16 Dec): tray on 80 mm standoffs so the dock's side swap passes over the props
  const cassE = bottomCass && boxFirst;   // rev E (dock CAD): cassette X -40.5..172.5 mm (garage x), Z 587..676 under the plate at 680
  if (cassE) { n = 2; pl = .179; pw = .065; ph = .077; }
  const packBase = cassE ? plateY - .093 : bottomCass ? plateY - .01 - ph : topY + .004 + RISE + (sv === 'latch' || sv === 'side_cassette' || sv === 'top_swap' ? .008 : 0);
  if (RISE > 0) { box(.2, .003, .18, carbon, [0, topY + RISE + .002, 0], BT); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) cyl(.004, .004, RISE, M.alu, [a * .08, topY + RISE / 2, b * .07], BT); }
  const cols = n === 4 ? [[-.09, -1.5], [-.09, -.5], [.09, .5], [.09, 1.5]] : n === 2 ? [[0, -.5], [0, .5]] : [[0, 0]];
  const packs = [];
  const nn = n === 4 ? 2 : n;
  cols.forEach(([ox, k], i) => {
    const z = n === 4 ? (i % 2 ? .5 : -.5) * (pw + .002) : k * (pw + (cassE ? .002 : .006));
    const x = n === 4 ? (i < 2 ? -.085 : .085) : cassE ? .0555 : 0;
    const p = box(pl, ph, pw, [packMat, packMat, packMat, packMat, lab, lab], [x, packBase + ph / 2, z], BT);
    packs.push(p);
    box(.012, .012, .012, M.red, [x - pl / 2 - .008, packBase + ph * .6, z + pw * .2], BT); box(.012, .012, .012, M.black, [x - pl / 2 - .008, packBase + ph * .6, z - pw * .2], BT);
  });
  const spanZ = (n === 4 ? 2 : nn) * (pw + .006), spanX = n === 4 ? .34 : pl;
  if (sv === 'strap') {
    for (const x of [-spanX * .28, spanX * .28]) { box(.022, .003, spanZ + .02, M.strap, [x, packBase + ph + .0015, 0], SW); box(.022, ph + .006, .003, M.strap, [x, packBase + ph / 2, spanZ / 2 + .01], SW); box(.022, ph + .006, .003, M.strap, [x, packBase + ph / 2, -spanZ / 2 - .01], SW); }
    box(.03, .018, .022, M.yellow, [-spanX / 2 - .03, topY + .015, .06], SW);
  } else if (sv === 'latch') {
    box(spanX + .04, .008, spanZ + .02, M.alu, [0, topY + .006, 0], SW);
    box(.012, ph * .8, spanZ * .7, M.accent, [spanX / 2 + .02, packBase + ph * .4, 0], SW);
    cyl(.008, .008, spanZ * .9, M.black, [spanX / 2 + .03, packBase + ph * .85, 0], SW, [Math.PI / 2, 0, 0]);
    box(.012, .012, spanZ + .02, M.alu, [-spanX / 2 - .01, packBase + ph * .3, 0], SW);
  } else if (sv === 'side_cassette' || sv === 'top_swap' || sv === 'hot_swap') {
    const wx = spanX + .03, wz = spanZ + .02, hh = ph + .02;
    const cm = new THREE.MeshStandardMaterial({ color: 0x9aa3ae, metalness: .8, roughness: .35, transparent: true, opacity: .55 });
    box(wx, .006, wz, M.alu, [0, topY + .006, 0], SW);
    box(wx, hh, .004, cm, [0, packBase + hh / 2 - .005, wz / 2], SW); box(wx, hh, .004, cm, [0, packBase + hh / 2 - .005, -wz / 2], SW);
    if (sv === 'side_cassette') {
      for (const z of [-wz / 2 + .01, wz / 2 - .01]) box(.5, .01, .012, M.alu, [0, topY + .012, z], SW);
      box(.012, hh * .7, wz * .6, M.accent, [0, packBase + hh * .35, wz / 2 + .01], SW).rotation.y = Math.PI / 2;
      box(.03, .03, .05, M.gold, [-wx / 2 - .012, packBase + .02, 0], SW);
    }
    if (sv === 'top_swap') {
      box(wx, .006, wz, M.alu, [0, packBase + hh, 0], SW);
      tube(V(0, packBase + hh, 0), V(0, packBase + hh + .05, 0), .01, M.alu, SW); box(.09, .02, .025, M.accent, [0, packBase + hh + .06, 0], SW);
      for (const [x, z] of [[wx / 2, wz / 2], [-wx / 2, -wz / 2]]) cyl(.0, .018, .03, M.accent, [x, packBase + hh + .015, z], SW);
    }
    if (sv === 'hot_swap') {
      box(.012, hh, wz, M.black, [0, packBase + hh / 2, 0], SW);
      box(.09, .03, .045, M.red, [-wx / 2 - .06, topY + .02, 0], SW);
      box(.04, .006, .04, M.pcb, [-wx / 2 - .06, topY + .04, 0], SW);
    }
  } else if (sv === 'bottom_cassette' && cassE) {   // rev E: tray + end cap + rails + spring latch + floating XT90-S socket plate (rear)
    const cm = new THREE.MeshStandardMaterial({ color: 0x3a3f47, metalness: .5, roughness: .45 });
    box(.213, .004, .148, cm, [.066, plateY - .006, 0], SW);                                    // carrier lip (runs in the rails); the closed tray under it clamps both packs, no straps
    box(.185, .0015, .138, cm, [.0555, plateY - .092, 0], SW); for (const s of [-1, 1]) box(.185, .03, .002, cm, [.0555, plateY - .078, s * .068], SW);
    box(.02, .085, .138, cm, [.1625, plateY - .0485, 0], SW);                                  // front end cap, 22 mm past the plate edge, V-notch for the dog
    for (const s of [-1, 1]) { box(.24, .014, .0015, M.alu, [.058, plateY - .007, s * .0758], SW); box(.24, .0015, .0145, M.alu, [.058, plateY - .0008, s * .0828], SW); box(.24, .003, .0055, M.alu, [.058, plateY - .0125, s * .0723], SW); }   // C-rails
    for (const s of [-1, 1]) box(.006, .005, .008, M.accent, [.175, plateY - .0085, s * .0723], SW);   // spring latch (dock key)
    cyl(.003, .003, .034, M.alu, [.154, plateY - .009, 0], SW, [Math.PI / 2, 0, 0]);   // end-cap catch pin: the dock's hand-pushed hook clicks behind it (manual swap, 18 Dec)
    box(.0155, .042, .048, M.petg, [-.0543, plateY - .049, 0], SW); box(.006, .012, .02, M.gold, [-.046, plateY - .045, 0], SW);   // floating socket plate + XT90-S
  } else if (sv === 'bottom_cassette') {
    const cm = new THREE.MeshStandardMaterial({ color: 0x2a2f37, metalness: .6, roughness: .4 });
    box(spanX + .03, .006, spanZ + .02, cm, [0, packBase - .004, 0], SW);
    for (const z of [-spanZ / 2 - .01, spanZ / 2 + .01]) box(spanX + .03, ph, .006, cm, [0, packBase + ph / 2, z], SW);
    box(.02, .01, spanZ * .5, M.accent, [spanX / 2 + .025, packBase + .01, 0], SW);
    box(.03, .03, .04, M.gold, [-spanX / 2 - .015, plateY - .02, 0], SW);
  } else if (sv === 'contact_charge') {
    for (const x of [-spanX * .28, spanX * .28]) box(.022, .003, spanZ + .02, M.strap, [x, packBase + ph + .0015, 0], SW);
    box(.05, .015, .04, M.pcb, [.1, topY + .01, -.11], SW);
    for (const s of [-1, 1]) tube(V(s * .03, plateY, -.02), V(s * track, .02, -.02), .003, M.red, SW, 4);
  }

  /* avionics */
  const AV = slotG('fc'); const fv = vizOf('fc') || 'fc_small';
  const rear = -.1, avY = sv === 'side_cassette' || sv === 'top_swap' || sv === 'hot_swap' ? topY + .004 : topY + .004;
  const fcX = -(spanX / 2) - .03 > -.14 ? -.135 : -.14;
  const fl = lk('fc'); const fm = fl.color ? matOf(fl) : null, fa = fl.accent ? matOf({ color: fl.accent, finish: 'plastic' }) : M.accent;
  if (fv === 'fc_small') { box(.036, .008, .036, M.pcbBlack, [fcX, avY + .012, rear], AV); box(.036, .008, .036, M.pcb, [fcX, avY + .022, rear], AV); for (const [a, b] of [[.015, .015], [-.015, .015], [.015, -.015], [-.015, -.015]]) cyl(.002, .002, .02, M.alu, [fcX + a, avY + .015, rear + b], AV, null, 6); }
  else if (fv === 'fc_pixhawk') { const L = mm(fl, 0, .08), W = mm(fl, 1, .045), Hh = Math.min(mm(fl, 2, .025), .035); box(W, Hh, L, fm || M.black, [fcX + .01, avY + Hh / 2, rear + .02], AV); box(W * .9, .003, L * .55, fa, [fcX + .01, avY + Hh + .0015, rear + .02 - L * .15], AV); for (let i = 0; i < 4; i++) box(.006, .006, .004, M.white, [fcX + .01 - W * .3 + i * W * .2, avY + Hh * .5, rear + .02 - L / 2 - .002], AV); }
  else { box(.05, .012, .09, M.black, [fcX + .01, avY + .006, rear + .02], AV); const c = mm(fl, 0, .04); box(c, c, c, fa, [fcX + .01, avY + .012 + c / 2, rear + .02], AV); box(c + .001, .004, c + .001, fm || M.black, [fcX + .01, avY + .014 + c, rear + .02], AV); }
  // GPS mast (rear) — sensors may upgrade
  const SE = slotG('sensors');
  const rtk = has('sensors', 'rtk_gps');
  const rl = lk('sensors', 'rtk_gps');
  const mast = (z, P0 = SE) => { const P = grp(P0, 'mast'); // one group so the clearance pass moves the whole mast
    tube(V(-.12, topY, z), V(-.12, topY + .13, z), .005, M.carbonTube, P, 6);
    if (rtk) { const r = mm(rl, 0, .06) / 2, h = mm(rl, 2, .07); cyl(r, r, h, rl.color ? matOf(rl) : M.white, [-.12, topY + .13 + h / 2, z], P, null, 24); cyl(r * .9, r * .6, .012, rl.accent ? matOf({ color: rl.accent }) : M.accent, [-.12, topY + .136 + h, z], P, null, 24); }
    else { cyl(.03, .03, .012, M.black, [-.12, topY + .136, z], P, null, 24); cyl(.02, .02, .004, M.blue, [-.12, topY + .143, z], P); }
  };
  mast(.11, rtk || has('sensors', 'dual_gps') ? SE : FR); if (has('sensors', 'dual_gps')) mast(-.11);
  const ll = lk('sensors', 'lidar_down'); if (has('sensors', 'lidar_down')) { box(mm(ll, 0, .035), mm(ll, 2, .02), mm(ll, 1, .035), ll.color ? matOf(ll) : M.black, [.12, plateY - .01, -.09], SE); cyl(.006, .006, .004, M.lens, [.112, plateY - .022, -.09], SE); cyl(.006, .006, .004, M.lens, [.128, plateY - .022, -.09], SE); }
  if (has('sensors', 'flow_sensor')) { box(.025, .01, .025, M.pcb, [.12, plateY - .01, .09], SE); cyl(.005, .005, .006, M.lens, [.12, plateY - .018, .09], SE); }
  const al = lk('sensors', 'adsb'); if (has('sensors', 'adsb')) { box(mm(al, 0, .03), mm(al, 2, .012), mm(al, 1, .03), al.color ? matOf(al) : M.black, [-.08, topY + .01, .13], SE); tube(V(-.08, topY + .016, .13), V(-.08, topY + .15, .13), .002, M.black, SE, 4); }
  const rdl = lk('sensors', 'radar_front'); if (has('sensors', 'radar_front')) { const r = box(mm(rdl, 0, .07), mm(rdl, 1, .05), Math.min(mm(rdl, 2, .012), .03), rdl.color ? matOf(rdl) : M.white, [.17, topY - .01, 0], SE); r.rotation.y = Math.PI / 2; r.rotation.x = .2; }

  /* compute + LTE */
  const CP = slotG('compute'); const cv = vizOf('compute') || 'pi_small';
  const cpX = .07, cpZ = .1; const cl = lk('compute'); const cbm = cl.color ? matOf(cl) : null;
  if (cv === 'pi_small') { box(.065, .004, .056, cbm || M.pcb, [cpX, avY + .006, cpZ], CP); box(.012, .006, .012, M.black, [cpX, avY + .011, cpZ], CP); }
  else if (cv === 'pi5') { box(.085, .004, .056, M.pcb, [cpX, avY + .006, cpZ], CP); cyl(.016, .016, .008, M.black, [cpX - .01, avY + .014, cpZ], CP); box(.02, .012, .015, M.alu, [cpX + .035, avY + .012, cpZ], CP); }
  else if (cv === 'jetson') { box(mm(cl, 0, .1), .006, mm(cl, 1, .08), M.pcbBlack, [cpX, avY + .006, cpZ], CP); const hs = grp(CP); hs.position.set(cpX, avY + .01, cpZ); box(.07, .006, .06, M.aluDark, [0, 0, 0], hs); for (let i = 0; i < 8; i++) box(.002, .02, .06, M.aluDark, [-.03 + i * .0085, .012, 0], hs); }
  if (cv === 'router') { box(mm(cl, 1, .074), mm(cl, 2, .025), mm(cl, 0, .064), cbm || M.black, [cpX, avY + .0125, cpZ], CP); box(.03, .003, .02, cl.accent ? matOf({ color: cl.accent }) : M.red, [cpX, avY + .026, cpZ], CP); for (const s of [-1, 1]) tube(V(cpX + s * .03, avY + .02, cpZ - .03), V(cpX + s * .04, avY + .1, cpZ - .03), .004, M.black, CP, 6); }
  else box(.028, .012, .088, M.white, [cpX + .0585, avY + .004, cpZ], CP); // LTE dongle: lies on the top plate, plugged into the board's USB end (was floating 9 mm up, 18 Dec)

  /* camera */
  const CA = slotG('camera'); const cav = vizOf('camera') || 'cam_nose';
  // cameras mount clear of the payload: nose cams ahead of the box's front face, down cams behind its rear face (tilted back so the box never enters the view)
  D.updateMatrixWorld(true); const plb = new THREE.Box3().setFromObject(S.payload || PL);
  const boxFront = plb.isEmpty() ? .15 : plb.max.x, boxRear = plb.isEmpty() ? -.15 : plb.min.x;
  const noseX = Math.max(.15, boxFront + .045); const cml = lk('camera');
  if (noseX > .16 && !(boxFirst && cav === 'cam_nose_legs')) box(noseX - .12, .004, .022, carbon, [(noseX + .12) / 2, plateY - .003, 0], CA); /* nose boom */ const cbody = cml.color ? matOf(cml) : null;
  if (cav === 'cam_nose') { box(.08, .003, .025, carbon, [noseX + .03, plateY - .004, 0], CA); const c = grp(CA, 'cam'); c.position.set(noseX + .065, plateY - .016, 0); c.rotation.z = -.52; box(.025, .024, .008, M.pcb, [0, 0, 0], c).rotation.y = Math.PI / 2; cyl(.006, .006, .008, M.lens, [.006, 0, 0], c, [0, 0, Math.PI / 2]); }
  else if (cav === 'cam_nose_legs') {   // Santanero Uno: forward camera + 2 wide-angle down cameras on the outer side of the gear legs, 8 deg inward
    // rev E (18 Dec): the forward camera sits on the top plate's front edge, 25 deg down: under the bottom plate it was in the battery cassette's pull path (+x)
    if (!boxFirst) box(.08, .003, .025, carbon, [noseX + .03, plateY - .004, 0], CA); const c = grp(CA, 'cam');
    if (boxFirst) { c.position.set(.158, topY + .018, 0); c.rotation.z = -.44; box(.03, .003, .03, carbon, [-.006, -.016, 0], c); } else { c.position.set(noseX + .065, plateY - .016, 0); c.rotation.z = -.52; } box(.025, .024, .008, M.pcb, [0, 0, 0], c).rotation.y = Math.PI / 2; cyl(.006, .006, .008, M.lens, [.006, 0, 0], c, [0, 0, Math.PI / 2]);
    for (const s of [-1, 1]) { const d = grp(CA, 'cam');
      if (boxFirst) { d.position.set(0, Math.min(.118, plateY - .02), s * (track + .03)); d.rotation.x = -s * .14; box(.04, .012, .028, M.pcbBlack, [0, 0, 0], d); cyl(.007, .007, .012, M.lens, [0, -.01, 0], d); box(.012, .03, .006, M.white, [0, 0, -s * .016], d); continue; }
      d.position.set(s * (track + .03), .075, 0); d.rotation.z = s * .14;
      box(.028, .012, .04, M.pcbBlack, [0, 0, 0], d); cyl(.007, .007, .012, M.lens, [0, -.01, 0], d); box(.006, .03, .012, M.white, [-s * .016, 0, 0], d); }
  }
  else if (cav === 'cam_gimbal') { const c = grp(CA, 'cam'); c.position.set(noseX + .02, plateY - .02, 0); cyl(.02, .02, .02, M.black, [0, 0, 0], c); box(.012, .05, .06, M.black, [0, -.035, 0], c); mesh(new THREE.SphereGeometry(Math.min(.04, mm(cml, 1, .06) / 2), 20, 14), cbody || M.white, [.0, -.065, 0], null, c); cyl(.014, .014, .012, M.lens, [.026, -.065, 0], c, [0, 0, Math.PI / 2]); }
  else if (cav === 'cam_down') {
    const dx = Math.min(-.16, boxRear - .07); box(Math.abs(dx) - .12, .004, .022, carbon, [(dx - .12) / 2, plateY - .003, 0], CA); // rear boom
    const c = grp(CA, 'cam'); c.position.set(dx, plateY - .012, 0); c.rotation.z = -.44; // tilted 25° back, away from the box
    box(mm(cml, 0, .03), .008, mm(cml, 1, .03), cbody || M.pcbBlack, [0, 0, 0], c); cyl(.008, .008, .01, M.lens, [0, -.009, 0], c); box(.012, .006, .012, M.alu, [0, .006, .02], c);
  }
  else if (cav === 'cam_stereo') { const c = box(Math.min(mm(cml, 2, .022), .035), mm(cml, 1, .025), mm(cml, 0, .1), cbody || M.aluDark, [noseX + .02, topY + .02, 0], CA); for (const z of [-.035, 0, .035]) cyl(.006, .006, .006, M.lens, [noseX + .032, topY + .02, z], CA, [0, 0, Math.PI / 2]); }
  else if (cav === 'cam_thermal') { const c = grp(CA, 'cam'); box(.036, .036, .036, cbody || M.black, [noseX + .02, plateY - .025, 0], c); mesh(new THREE.TorusGeometry(.011, .004, 8, 20), M.accent, [noseX + .039, plateY - .025, 0], [0, Math.PI / 2, 0], c); cyl(.009, .009, .004, M.lens, [noseX + .04, plateY - .025, 0], c, [0, 0, Math.PI / 2]); }

  /* comms */
  const CO = slotG('comms');
  const skl = lk('comms', 'sik_915'); if (has('comms', 'sik_915')) { box(mm(skl, 0, .045), mm(skl, 2, .012), mm(skl, 1, .03), skl.color ? matOf(skl) : M.black, [-.1, topY + .01, -.04], CO); for (const s of [-1, 1]) tube(V(-.12, topY + .016, -.04 + s * .01), V(-.17, topY + .12, -.04 + s * .06), .003, M.black, CO, 4); }
  if (has('comms', 'elrs_rx')) { box(.012, .006, .012, M.pcb, [.12, plateY - .006, .13], CO); tube(V(.12, plateY - .01, .13), V(.12, plateY - .06, .1), .0015, M.black, CO, 3); tube(V(.12, plateY - .01, .13), V(.12, plateY - .06, .16), .0015, M.black, CO, 3); }
  const stl = lk('comms', 'sat_iot'); if (has('comms', 'sat_iot')) { box(mm(stl, 0, .06), Math.min(mm(stl, 2, .008), .02), mm(stl, 1, .06), stl.color ? matOf(stl) : M.white, [0, topY + .1, 0], CO); tube(V(0, topY + .004, 0), V(0, topY + .096, 0), .006, M.carbonTube, CO, 6); }
  const mrl = lk('comms', 'mesh_radio'); if (has('comms', 'mesh_radio')) { box(mm(mrl, 0, .06), Math.min(mm(mrl, 2, .02), .03), mm(mrl, 1, .04), mrl.color ? matOf(mrl) : M.black, [.02, topY + .012, -.14], CO); for (const s of [-1, 1]) tube(V(.02 + s * .02, topY + .02, -.14), V(.02 + s * .03, topY + .12, -.15), .004, M.black, CO, 6); }

  /* protection */
  const PR = slotG('protection');
  if (vizOf('protection') === 'canopy_ip43') {
    const dome = mesh(new THREE.SphereGeometry(.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.shell, [0, topY + .002, 0], null, PR);
    dome.scale.set(hexa ? 1 : .85, .55, hexa ? 1 : .85);
    mesh(new THREE.TorusGeometry(.2, .006, 6, 40), M.accent, [0, topY + .004, 0], [Math.PI / 2, 0, 0], PR).scale.set(hexa ? 1 : .85, hexa ? 1 : .85, 1);
  }

  /* safety */
  const SA = slotG('safety');
  const pl2 = lk('safety', 'parachute'); if (has('safety', 'parachute')) { const r = Math.min(.06, mm(pl2, 1, .09) / 2), h = Math.min(.2, mm(pl2, 0, .12)); cyl(r, r, h, pl2.color ? matOf(pl2) : M.black, [-.02, topY + .14 + h / 2, -.12], SA, null, 24); cyl(r + .002, r + .002, .02, pl2.accent ? matOf({ color: pl2.accent }) : M.red, [-.02, topY + .15 + h, -.12], SA, null, 24); tube(V(-.02, topY, -.12), V(-.02, topY + .14, -.12), .008, M.alu, SA, 6); }
  const buildGuards = (py) => { if (has('safety', 'prop_guards')) motors.forEach(p => { // built after the clearance pass
    const gy = py - .026, gr = propR + .03; // ring just below the prop plane, outside the tips
    mesh(new THREE.TorusGeometry(gr, .005, 6, 48), M.carbonTube, [p.x, gy, p.z], [Math.PI / 2, 0, 0], SA);
    const out = V(p.x, 0, p.z).normalize();
    tube(V(p.x - out.x * propR * .3, armY + armR, p.z - out.z * propR * .3), V(p.x - out.x * gr, gy, p.z - out.z * gr), .004, M.carbonTube, SA, 4);
    tube(V(p.x, armY + armR, p.z), V(p.x + out.x * gr, gy, p.z + out.z * gr), .004, M.carbonTube, SA, 4);
  }); };
  const strobes = [];
  if (has('safety', 'strobes')) motors.forEach((p, i) => {
    const col = p.z > .05 ? 0x22ff66 : p.z < -.05 ? 0xff2a2a : 0xffffff;
    const m = mesh(new THREE.SphereGeometry(.012, 10, 8), new THREE.MeshBasicMaterial({ color: col }), [p.x * 1.02, armY - .01, p.z * 1.02], null, SA);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(.15); m.add(s); strobes.push(s);
  });
  D.userData.strobes = strobes;
  const ftl = lk('safety', 'fts_module'); if (has('safety', 'fts_module')) { box(mm(ftl, 0, .04), mm(ftl, 2, .02), mm(ftl, 1, .03), ftl.color ? matOf(ftl) : M.red, [.03, topY + .014, -.13], SA); tube(V(.05, topY + .02, -.13), V(.05, topY + .1, -.13), .002, M.black, SA, 4); }
  if (has('safety', 'buzzer_beacon')) { box(.03, .02, .03, M.yellow, [-.03, topY + .012, .14], SA); }
  if (has('safety', 'gps2')) mast(-.11, SA);

  /* ---------- clearance pass: nothing may sit inside a spinning prop disc ---------- */
  let lift = 0;
  {
    const py0 = armY + armR + .066; const bb = new THREE.Box3();
    const scan = Object.entries(S).filter(([k]) => !['props', 'frame', 'payload', 'gear'].includes(k));
    const near = (b) => motors.some(p => Math.hypot(Math.max(b.min.x - p.x, 0, p.x - b.max.x), Math.max(b.min.z - p.z, 0, p.z - b.max.z)) < propR + .012);
    const inDisc = (b, y) => b.max.y > y - .014 && b.min.y < y + .014 && near(b);
    const thin = (b) => Math.max(b.max.x - b.min.x, b.max.z - b.min.z) < .12;
    D.updateMatrixWorld(true);
    // 1) wide parts under the discs (packs, cassettes, canopy, tall FC): raise the motors on risers above them
    for (const [, G] of scan) for (const c of G.children) { bb.setFromObject(c); if (!bb.isEmpty() && !thin(bb) && bb.max.y > py0 - .014 && near(bb)) lift = Math.max(lift, bb.max.y + .02 - py0); }
    lift = Math.min(lift, .16);
    if (lift > 0) {
      const mk = FR.children.filter(c => c.position.y >= armY + armR - .001 && motors.some(p => Math.abs(c.position.x - p.x) < .002 && Math.abs(c.position.z - p.z) < .002));
      mk.forEach(c => c.position.y += lift); propMeshes.forEach(P => P.position.y += lift);
      motors.forEach(p => cyl(.011, .011, lift, M.aluDark, [p.x, armY + armR + .006 + lift / 2, p.z], FR, null, 12)); // motor risers
    }
    const py = py0 + lift;
    // 2) thin parts (masts, antennas, small modules): slide them in toward the centre until clear
    D.updateMatrixWorld(true);
    for (const c of [...scan.flatMap(([, G]) => G.children), ...FR.children.filter(c => c.name === 'mast')]) {
      bb.setFromObject(c); if (bb.isEmpty() || !inDisc(bb, py)) continue;
      const x0 = c.position.x, z0 = c.position.z, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2; let f = 1; // pull its centre toward the drone's axis
      while (f > 0 && inDisc(bb, py)) { f = Math.max(0, f - .08); c.position.x = x0 + cx * (f - 1); c.position.z = z0 + cz * (f - 1); c.updateMatrixWorld(true); bb.setFromObject(c); }
      if (inDisc(bb, py)) { c.position.y -= bb.max.y - (py - .016); c.updateMatrixWorld(true); } // last resort: drop below the prop plane
    }
    buildGuards(py);
  }
  D.userData.motors.forEach(m => m.y += lift); D.userData.propLift = lift;
  // shadow/visibility tidy
  D.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  D.userData.revE = revE; D.userData.slots = S; D.userData.gearH = gearH; D.userData.topY = topY; D.userData.boxDrop = boxFirst ? Math.max(0, -boxBottom) : 0;
  D.userData.span = Math.max(...motors.map(p => Math.hypot(p.x, p.z))) + propR;
  return D;
}

/* ---------- dock / tools / autonomy ---------- */
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const seg = (u, a, b) => { const k = clamp01((u - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const _bb = new THREE.Box3();
function partY(drone, name, key) { // local y-extent of a drone slot group, cached per drone
  const c = drone.userData._yc || (drone.userData._yc = {}); if (c[name]) return c[name];
  const g = drone.userData.slots[name]; if (!g) return c[name] = { min: 0, max: .1 };
  drone.updateWorldMatrix(true, true); const y0 = drone.matrixWorld.elements[13]; _bb.setFromObject(g); return c[name] = { min: _bb.min.y - y0, max: _bb.max.y - y0 };
}
// drone envelope in its own frame (y = 0 at the landing surface): prop discs, square reach, prop height, top. Docks size themselves from it.
function droneFit(drone, frame) {
  const g = frame.geometry || {}, pr = (g.prop_diameter_mm || 508) / 2000, mp = g.motor_positions_m || [[.28, .28]];
  const F = { discs: mp.map(([x, z]) => ({ x, z, r: pr })), pMin: .4, pMax: .45, top: .6 };
  if (drone && drone.userData.props) {
    drone.updateWorldMatrix(true, true); const inv = drone.matrixWorld.clone().invert(), b = new THREE.Box3(), s = new THREE.Vector3(), c = new THREE.Vector3();
    F.discs = []; F.pMin = 9; F.pMax = -9;
    for (const p of drone.userData.props) { // disc = hub + farthest vertex, so it does not depend on the blade angle
      p.getWorldPosition(c).applyMatrix4(inv); let r = pr; const v = new THREE.Vector3();
      p.traverse(m => { if (!m.isMesh) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); r = Math.max(r, Math.hypot(v.x - c.x, v.z - c.z)); } });
      b.setFromObject(p).applyMatrix4(inv); F.discs.push({ x: c.x, z: c.z, r }); F.pMin = Math.min(F.pMin, b.min.y); F.pMax = Math.max(F.pMax, b.max.y); }
    b.setFromObject(drone).applyMatrix4(inv); F.top = b.max.y;
  }
  if (drone && drone.userData.cc) { const y = drone.userData.cc.propY; F.discs = drone.userData.motors.map(m => ({ x: m.x, z: m.z, r: .2925 })); F.pMin = y - .01; F.pMax = y + .02; F.top = .46; }
  F.tip = Math.max(...F.discs.map(d => Math.hypot(d.x, d.z) + d.r));          // radial reach of the prop tips
  F.sq = Math.max(...F.discs.map(d => Math.max(Math.abs(d.x), Math.abs(d.z)) + d.r)); // half-size of the square the props fit in
  F.clear = (x, z) => Math.min(...F.discs.map(d => Math.hypot(x - d.x, z - d.z) - d.r)); // gap from a point to the nearest prop disc
  return F;
}
// shared land / work / lift-off cycle for flat docks: returns drone height offset
const landCycle = (u) => u < .25 ? .45 * (1 - seg(u, 0, .25)) : u > .8 ? .45 * seg(u, .8, 1) : 0;
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
function buildGround(frame, sel, opt, LK = {}, drone = null) {
  const F = droneFit(drone, frame); // props must never touch the dock (audit: src/garage/test/audit.js)
  const G = grp(null, 'ground'); const vz = s => { const v = sel[s]; return v && opt[v] ? opt[v].viz : null; };
  const dv = vz('dock') || 'none'; let h = 0;
  const DK = grp(G, 'dock');
  if (dv === 'cardboard') {
    box(.9, .008, .9, M.cardboard, [0, .085, 0], DK); h = .009;
    const dust = mesh(new THREE.RingGeometry(.3, .42, 40), glowMat(0xc8a46a, 0), [0, .092, 0], [-Math.PI / 2, 0, 0], DK);
    DK.userData.anim = (u) => { if (u == null) { dust.material.opacity = 0; return { dy: 0 }; } const dy = landCycle(u); const k = seg(u, .2, .45); dust.scale.setScalar(1 + k * 1.2); dust.material.opacity = u > .2 && u < .45 ? .35 * (1 - k) : 0; return { dy, spin: u < .3 || u > .78 }; };
  }
  else if (dv === 'marker_mat') {
    mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshStandardMaterial({ map: TX.tag, roughness: .8 }), [0, .086, 0], [-Math.PI / 2, 0, 0], DK); h = .006;
    // detection box (4 corner brackets), camera cone, guide rings
    const det = grp(DK); det.position.y = .09; const dm = glowMat(0xffb020, 0);
    for (const [x, z, r] of [[1, 1, 0], [-1, 1, Math.PI / 2], [-1, -1, Math.PI], [1, -1, -Math.PI / 2]]) { const c = grp(det); c.position.set(x * .5, 0, z * .5); c.rotation.y = r; box(.12, .006, .018, dm, [-.06, 0, 0], c); box(.018, .006, .12, dm, [0, 0, -.06], c); }
    const cone = mesh(new THREE.ConeGeometry(.5, 1, 4, 1, true), glowMat(0x3fa9ff, 0), [0, 0, 0], [0, Math.PI / 4, 0], DK); cone.material.blending = THREE.AdditiveBlending; cone.material.side = THREE.DoubleSide;
    const rings = [0, 1, 2].map(i => mesh(new THREE.RingGeometry(.2 + i * .14, .215 + i * .14, 48), glowMat(0x2ee6c9, 0), [0, .088 + i * .001, 0], [-Math.PI / 2, 0, 0], DK));
    DK.userData.anim = (u, t, drone, base) => {
      if (u == null) { dm.opacity = 0; cone.material.opacity = 0; rings.forEach(r => r.material.opacity = 0); return { dy: 0 }; }
      const dy = u < .1 ? .5 : u < .5 ? .5 * (1 - seg(u, .3, .5)) : u > .82 ? .5 * seg(u, .82, 1) : 0;
      const look = u < .55 || u > .8; const lock = seg(u, .1, .28);
      dm.opacity = look ? .95 : 0; dm.color.setHex(lock > .98 ? 0x22ff88 : 0xffb020); det.scale.setScalar(lerp(1.5, .62, lock)); det.rotation.y = (1 - lock) * .5;
      const bottom = base + dy + partY(drone, 'payload', 0).min; const H = Math.max(.05, bottom - .09);
      cone.scale.set(1, H, 1); cone.position.y = .09 + H / 2; cone.rotation.x = Math.PI; cone.material.opacity = look ? .13 + .05 * Math.sin(t * 9) : 0;
      rings.forEach((r, i) => { const ph = ((t * .9 + i / 3) % 1); r.scale.setScalar(1.6 - ph * .9); r.material.opacity = u > .25 && u < .55 ? .7 * ph : 0; });
      return { dy, spin: u < .55 || u > .8 };
    };
  }
  else if (dv === 'charge_pad') {
    roundBox(1.1, .04, 1.1, .05, new THREE.MeshStandardMaterial({ color: 0x2a3140, metalness: .7, roughness: .35 }), [0, .1, 0], DK);
    const cu = M.copper.clone(); cu.emissive = C(0xff7a20); cu.emissiveIntensity = 0;
    for (const x of [-.24, .24]) for (const z of [-.2, .2]) box(.07, .004, .14, cu, [x, .123, z], DK);
    box(.25, .06, .12, M.black, [.62, .11, 0], DK); mesh(new THREE.PlaneGeometry(.35, .35), new THREE.MeshStandardMaterial({ map: TX.tag }), [0, .1225, 0], [-Math.PI / 2, 0, 0], DK); h = .042;
    const leds = [0, 1, 2, 3, 4].map(i => box(.03, .012, .05, glowMat(0x223022), [.53 + i * .045, .145, 0], DK));
    const pulse = mesh(new THREE.RingGeometry(.4, .46, 56), glowMat(0x3fa9ff, 0), [0, .126, 0], [-Math.PI / 2, 0, 0], DK); pulse.material.blending = THREE.AdditiveBlending;
    DK.userData.anim = (u, t) => {
      if (u == null) { cu.emissiveIntensity = 0; pulse.material.opacity = 0; leds.forEach(l => l.material.color.setHex(0x223022)); return { dy: 0 }; }
      const dy = landCycle(u); const on = u > .25 && u < .8; const lvl = seg(u, .27, .75);
      cu.emissiveIntensity = on ? .6 + .5 * Math.sin(t * 8) : 0;
      const ph = (t * 1.2) % 1; pulse.scale.setScalar(.6 + ph * .9); pulse.material.opacity = on ? .8 * (1 - ph) : 0;
      leds.forEach((l, i) => { const lit = lvl * 5 > i + .02; const blink = !lit && lvl * 5 > i - 1 && on && Math.sin(t * 10) > 0; l.material.color.setHex(lit ? (lvl > .99 ? 0x22ff66 : 0x3fa9ff) : blink ? 0x3fa9ff : 0x223022); });
      return { dy, spin: u < .3 || u > .78 };
    };
  } else if (dv === 'cradle') {
    box(1, .05, .9, M.aluDark, [0, .11, 0], DK);
    for (const x of [-.24, .24]) { box(.1, .04, .7, M.petg, [x, .155, 0], DK); }
    const f = mesh(new THREE.CylinderGeometry(.14, .05, .12, 4, 1, true), M.petg, [0, .2, 0], [0, Math.PI / 4, 0], DK); f.material = M.petg.clone(); f.material.side = THREE.DoubleSide;
    box(.4, .02, .3, M.yellow, [0, .14, .35], DK); h = .075;
    const fm = f.material; fm.emissive = C(0x2ee6c9); fm.emissiveIntensity = 0;
    DK.userData.anim = (u, t, drone, base) => {
      const P = drone.userData.slots.payload; if (u == null) { fm.emissiveIntensity = 0; if (P) { P.position.set(0, 0, 0); P.scale.setScalar(1); } return { dy: 0 }; }
      const dy = landCycle(u); fm.emissiveIntensity = u > .22 && u < .3 ? .8 : 0;
      if (P) {
        const py = partY(drone, 'payload'); const drop = .15 - (base + py.min); // land the box on the yellow plate
        const k = seg(u, .3, .55); P.position.set(0, lerp(0, drop, k), lerp(0, .45, k));
        if (u > .55 && u < .8) P.position.set(0, drop, .45);
        P.scale.setScalar(u > .7 && u < .8 ? 1 - seg(u, .7, .8) * .99 : u >= .8 && u < .86 ? .01 : u >= .86 ? seg(u, .86, .95) : 1);
        if (u >= .8) P.position.set(0, 0, 0);
      }
      return { dy, spin: u < .3 || u > .8 };
    };
  } else if (dv === 'swap_dock') {
    const base = new THREE.MeshStandardMaterial({ color: 0xe9ecf0, metalness: .3, roughness: .4 });
    roundBox(1.7, .5, 1.5, .06, base, [0, .33, 0], DK); box(1.71, .06, 1.51, M.accent, [0, .5, 0], DK);
    for (const x of [-.24, .24]) for (const z of [-.24, .24]) cyl(.0, .05, .08, M.black, [x, .62, z], DK);
    box(1.2, .006, 1.2, new THREE.MeshStandardMaterial({ color: 0x1b2230, metalness: .6, roughness: .3 }), [0, .583, 0], DK);
    // battery rack + gantry arm
    const rack = grp(DK); rack.position.set(-1.15, .08, 0); box(.5, 1.0, 1.1, M.aluDark, [0, .5, 0], rack);
    const leds = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { box(.2, .07, .075, new THREE.MeshStandardMaterial({ color: 0x2b4a8c }), [.15, .2 + i * .28, -.2 + j * .4], rack); leds.push(box(.02, .02, .02, new THREE.MeshBasicMaterial({ color: i === 2 ? 0xffaa00 : 0x22ff66 }), [.26, .26 + i * .28, -.2 + j * .4], rack)); }
    // side-loader: a telescopic arm runs out of the rack at pack height, under the props (an overhead gantry rod cannot pass between the prop discs)
    const car = grp(DK, 'gantry'); const FACE = -.9, PARK = -.75, RACK = -1.0;
    const arm = box(1, .035, .05, M.alu, [0, 0, 0], car); const armB = box(.12, .06, .09, M.accent, [FACE - .04, 0, 0], car);
    const grip = grp(car); box(.1, .04, .12, M.black, [0, 0, 0], grip);
    const claws = [-1, 1].map(s => box(.014, .06, .1, M.alu, [s * .05, -.04, 0], grip));
    const strip = box(1.22, .008, .02, glowMat(0x3fa9ff, .25), [0, .584, .61], DK);
    DK.userData.anim = (u, t, drone, base) => {
      const BT = drone.userData.slots.battery, SW = drone.userData.slots.battery_swap;
      const g0 = Math.min(base + partY(drone, 'battery').max + .035, base + F.pMin - .05); // gripper height when it holds the pack, kept under the prop discs
      const setG = (gx, gy) => { grip.position.set(gx, gy, 0); armB.position.y = gy; const L = Math.max(.01, gx - FACE); arm.scale.x = L; arm.position.set(FACE + L / 2, gy + .01, 0); arm.visible = gx > FACE + .01; };
      const holdAt = (gx, gy) => [BT, SW].forEach(g => g && g.position.set(gx, gy - g0, 0));
      if (u == null) { setG(PARK, g0); holdAt(0, g0); leds.forEach((l, i) => l.material.color.setHex(i >= 4 ? 0xffaa00 : 0x22ff66)); strip.material.opacity = .25; claws.forEach((c, i) => c.position.x = (i ? 1 : -1) * .05); return { dy: 0 }; }
      let gx = PARK, gy = g0, held = false;
      if (u < .18) gx = lerp(PARK, 0, seg(u, 0, .16));                                                  // arm runs in under the drone
      else if (u < .32) { held = true; gx = lerp(0, -.6, seg(u, .18, .32)); }                           // pull cassette out sideways
      else if (u < .42) { held = true; gx = lerp(-.6, RACK, seg(u, .32, .42)); }
      else if (u < .56) { held = true; gx = RACK; gy = g0 - .1 * Math.sin(Math.PI * seg(u, .42, .56)); } // dock old pack in the rack, take fresh one
      else if (u < .66) { held = true; gx = lerp(RACK, -.6, seg(u, .56, .66)); }
      else if (u < .78) { held = true; gx = lerp(-.6, 0, seg(u, .66, .78)); }                           // push fresh pack in
      else if (u < .86) gx = 0;
      else gx = lerp(0, PARK, seg(u, .86, .95));
      setG(gx, gy); holdAt(held ? gx : 0, held ? gy : g0);
      claws.forEach((c, i) => c.position.x = (i ? 1 : -1) * (held ? .035 : .05));
      leds.forEach((l, i) => l.material.color.setHex(i >= 4 ? 0xffaa00 : 0x22ff66));
      if (u > .49) leds[2].material.color.setHex(0xffaa00);
      if (u > .42 && u < .56) leds[2].material.color.setHex(Math.sin(t * 14) > 0 ? 0xffffff : 0x22ff66);
      strip.material.color.setHex(u > .8 ? 0x22ff66 : 0x3fa9ff); strip.material.opacity = u > .8 ? .5 + .4 * Math.sin(t * 10) : .3 + .2 * Math.sin(t * 4);
      return { dy: 0 };
    };
    h = .58;
  } else if (dv === 'rooftop_hangar') {
    const base = new THREE.MeshStandardMaterial({ color: 0xd9dde3, metalness: .4, roughness: .4 });
    const hz = .615 - .525; // drone surface above the hinge axis
    const Rs = Math.max(.95, Math.hypot(F.tip, F.pMax + hz) + .06, F.top + hz + .05), D2 = 2 * Rs;
    roundBox(D2, .45, D2, .05, base, [0, .3, 0], DK);
    box(1.4, .006, 1.4, new THREE.MeshStandardMaterial({ map: TX.tag }), [0, .526, 0], DK);
    const lidM = base.clone(); lidM.side = THREE.DoubleSide; const lids = []; const OPEN = Math.PI / 2;
    for (const s of [-1, 1]) { const lid = grp(DK); lid.position.set(s * Rs, .525, 0); lid.rotation.z = s * -OPEN; mesh(new THREE.CylinderGeometry(Rs, Rs, D2, 28, 1, true, s > 0 ? Math.PI / 2 : Math.PI, Math.PI / 2), lidM, [-s * Rs, 0, 0], [Math.PI / 2, 0, 0], lid);
      for (const z of [-Rs, Rs]) mesh(new THREE.CircleGeometry(Rs, 20, s > 0 ? 0 : Math.PI / 2, Math.PI / 2), lidM, [-s * Rs, 0, z], null, lid); /* end caps */ box(.012, .012, D2, M.accent, [-s * Rs, Rs, 0], lid); lids.push([lid, s]); }
    // weather mast behind the shell (it used to stand inside the closed lid)
    const mx = Rs - .1, mz = -Rs - .07, mT = Math.max(1.7, .525 + Rs + .2);
    box(.1, .03, .14, M.alu, [mx, .5, mz + .05], DK); tube(V(mx, .3, mz), V(mx, mT, mz), .015, M.alu, DK, 6); box(.12, .1, .12, M.white, [mx, mT + .05, mz], DK); cyl(.08, .08, .01, M.black, [mx, mT + .12, mz], DK);
    const beacon = cyl(.03, .03, .04, glowMat(0x22ff66, .9), [mx, mT + .14, mz], DK);
    h = .53;
    DK.userData.anim = (u, t) => {
      if (u == null) { lids.forEach(([l, s]) => l.rotation.z = s * -OPEN); beacon.material.color.setHex(0x22ff66); beacon.material.opacity = .9; return { dy: 0 }; }
      const open = u < .2 ? 1 - seg(u, .02, .2) : u < .6 ? 0 : seg(u, .6, .8);
      lids.forEach(([l, s]) => l.rotation.z = s * -OPEN * open);
      const busy = open < .99; beacon.material.color.setHex(busy ? 0xffaa00 : 0x22ff66); beacon.material.opacity = busy ? (Math.sin(t * 8) > 0 ? 1 : .2) : .9;
      return { dy: 0 };
    };
  }
  else if (dv === 'lab_box') { // Dock Lab family: low plywood box / cube, self-clean deck, push-bar clamp, revolver drum, hatch + winch / chute / lockers / front door. Driven by looks.json dims_mm + flags.
    const L = LK[sel.dock] || {}, FL = L.flags || {}, dm = L.dims_mm || [1500, 1500, 1500], y0 = .085;
    const Hb = dm[2] / 1000, Ds = Math.max(1.5, 2 * (F.sq + .12)), Bx = Math.max(dm[0] / 1000, Ds), Bz = Math.max(dm[1] / 1000, Ds), cx = (Bx - Ds) / 2, xe = Bx - Ds / 2; // deck Ds x Ds around the drone (x = 0); body extends to +x
    const wood = new THREE.MeshStandardMaterial({ color: L.color || '#e8e2d4', metalness: .1, roughness: .6 }), acc = new THREE.MeshStandardMaterial({ color: L.accent || '#0b3d91', metalness: .3, roughness: .45 });
    const deckM = new THREE.MeshStandardMaterial({ color: 0x1b2230, metalness: .5, roughness: .4 }), foam = new THREE.MeshStandardMaterial({ color: 0xff8a1f, roughness: .9 });
    const deckY = y0 + Hb; box(Bx, Hb, Bz, wood, [cx, y0 + Hb / 2, 0], DK);
    for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(.05, Hb, .05, M.aluDark, [cx + px * Bx / 2, y0 + Hb / 2, pz * Bz / 2], DK); // extrusion corner posts
    const ring = new THREE.Shape(); ring.moveTo(-Ds / 2, -Ds / 2); ring.lineTo(Ds / 2, -Ds / 2); ring.lineTo(Ds / 2, Ds / 2); ring.lineTo(-Ds / 2, Ds / 2);
    const hole = new THREE.Path(); hole.moveTo(-.25, -.2); hole.lineTo(.25, -.2); hole.lineTo(.25, .2); hole.lineTo(-.25, .2); ring.holes.push(hole);
    const dg = new THREE.ExtrudeGeometry(ring, { depth: .04, bevelEnabled: false }); dg.rotateX(-Math.PI / 2); mesh(dg, deckM, [0, deckY, 0], null, DK);
    box(.5, .004, .4, M.black, [0, deckY + .006, 0], DK);
    if (Bx > Ds + .1) box(Bx - Ds, .03, Bz, wood, [Ds / 2 + (Bx - Ds) / 2, deckY + .015, 0], DK); // service roof beside the deck
    box(Ds + .02, .02, .03, acc, [0, deckY + .03, Ds / 2], DK); box(Ds + .02, .02, .03, acc, [0, deckY + .03, -Ds / 2], DK);
    const leaves = [-1, 1].map(sx => box(.25, .015, .4, M.yellow, [sx * .125, deckY + .047, 0], DK)); const DT = deckY + .04;
    // self-clean sweep bar + 4 push-bars
    const sweep = box(.04, .03, Ds - .1, M.black, [Ds / 2 - .05, DT + .02, 0], DK);
    const bars = FL.bars ? [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([bx, bz]) => ({ bx, bz, m: box(bx ? .035 : .5, .035, bx ? .5 : .035, M.yellow, [0, DT + .02, 0], DK) })) : [];
    // revolver drum behind the deck (6 packs) + pack-puller arm at pack height
    let drum = null, post = null, arm = null; const DZ = -Bz / 2 - .2;
    if (FL.drum) { const dh = Math.min(.55, Hb * .6), dyc = y0 + Hb * .5; const cs = new THREE.MeshStandardMaterial({ color: 0xcfe6f5, transparent: true, opacity: .3, roughness: .2, depthWrite: false });
      mesh(new THREE.CylinderGeometry(.31, .31, dh + .05, 28), cs, [0, dyc, DZ], null, DK); cyl(.32, .32, .03, M.aluDark, [0, dyc - dh / 2 - .03, DZ], DK); cyl(.32, .32, .03, M.aluDark, [0, dyc + dh / 2 + .03, DZ], DK);
      drum = grp(DK); drum.position.set(0, dyc, DZ); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; cyl(.065, .065, dh * .85, new THREE.MeshStandardMaterial({ color: i === 0 ? 0x22ff66 : 0x2b4a8c, emissive: i === 0 ? 0x0a5a22 : 0, roughness: .5 }), [Math.cos(a) * .18, 0, Math.sin(a) * .18], drum); }
      post = box(.05, 1, .05, M.alu, [0, 0, DZ], DK); arm = box(.04, .04, 1, M.accent, [0, 0, 0], DK); }
    // parcel path: winch cable, padded chute, bin, lockers, front door + shelf
    const cable = FL.winch ? box(.012, 1, .012, glowMat(0xffd54a, .95), [0, deckY, 0], DK) : null;
    let door = null, pk = null; const lkDoors = [], lkLed = [];
    if (FL.lockers) { const lh = Math.min(.7, Hb - .3), lb = y0 + .12; box(.36, lh, .72, wood, [xe + .18, lb + lh / 2, 0], DK); box(.36, .03, .74, acc, [xe + .18, lb + lh + .015, 0], DK);
      for (let i = 0; i < 4; i++) { const cy = lb + lh * (i < 2 ? .75 : .25), cz = (i % 2 ? .17 : -.17); const dg2 = grp(DK); dg2.position.set(xe + .36 + .004, cy, cz - .15); box(.012, lh * .42, .3, i === 0 ? acc : M.aluDark, [0, 0, .15], dg2); lkDoors.push(dg2); lkLed.push(box(.012, .03, .03, glowMat(0x223022), [xe + .366, cy + lh * .17, cz + .1], DK)); } }
    if (FL.chute) { if (FL.lockers) { const lt = y0 + .12 + Math.min(.7, Hb - .3); mesh(new THREE.BoxGeometry(.5, .04, .55), foam, [xe + .08, lt + .12, 0], [0, 0, -.35], DK); }
      else { mesh(new THREE.BoxGeometry(.5, .04, .6), foam, [0, y0 + Hb * .45, Bz / 2 + .26], [.42, 0, 0], DK); box(.55, .3, .4, acc, [0, y0 + .3, Bz / 2 + .5], DK); box(.5, .02, .35, M.black, [0, y0 + .46, Bz / 2 + .5], DK); } }
    if (FL.door) { const dyc = y0 + Hb * .45; door = grp(DK); door.position.set(0, dyc + .17, Bz / 2 + .008); box(.55, .34, .014, acc, [0, -.17, 0], door); box(.55, .02, .4, M.aluDark, [0, dyc - .2, Bz / 2 + .2], DK); }
    if (FL.door || (FL.chute && !FL.lockers)) pk = box(.4, .25, .3, M.cardboard, [0, deckY - .3, 0], DK);
    if (FL.shuttle) { box(.04, .03, 1.1, M.alu, [-.2, y0 + Hb * .3, Bz / 2 - .3], DK); box(.04, .03, 1.1, M.alu, [.2, y0 + Hb * .3, Bz / 2 - .3], DK); }
    const led = box(.2, .02, .01, glowMat(0x223022), [cx + Bx / 2 - .3, y0 + Hb - .06, Bz / 2 + .01], DK);
    h = Hb + .04;
    DK.userData.anim = (u, t, drone, base) => {
      const P = drone.userData.slots.payload, BT = drone.userData.slots.battery, SW = drone.userData.slots.battery_swap;
      const g0 = Math.min(base + partY(drone, 'battery').max + .035, base + F.pMin - .05), py = P ? partY(drone, 'payload') : { min: 0, max: .1 };
      const setArm = (tz, vis) => { if (!arm) return; arm.visible = vis; const pb = y0 + Hb * .5; post.scale.y = Math.max(.01, g0 + .03 - pb); post.position.set(0, pb + post.scale.y / 2, DZ); const Lz = Math.max(.02, tz - DZ); arm.scale.z = Lz; arm.position.set(0, g0, DZ + Lz / 2); };
      const hold = (gz) => [BT, SW].forEach(g => g && g.position.set(0, 0, gz));
      const rest = () => { leaves.forEach((l, i) => l.position.x = (i ? 1 : -1) * .125); bars.forEach(b => b.m.position.set(b.bx * .55, DT + .02, b.bz * .55)); if (door) door.rotation.x = 0; lkDoors.forEach(d => d.rotation.y = 0); lkLed.forEach(l => l.material.color.setHex(0x223022)); if (cable) cable.visible = false; if (pk) pk.visible = false; if (drum) drum.rotation.y = 0; setArm(DZ, false); hold(0); [BT, SW].forEach(g => g && (g.visible = true)); if (P) { P.position.set(0, 0, 0); P.scale.setScalar(1); } sweep.position.x = Ds / 2 - .05; sweep.visible = true; led.material.color.setHex(0x223022); };
      if (u == null) { rest(); return { dy: 0 }; }
      const dy = .55 * (1 - seg(u, .12, .24)) + (u > .5 ? .55 * seg(u, .82, 1) : 0);
      sweep.position.x = u < .12 ? lerp(Ds / 2 - .05, -Ds / 2 + .05, seg(u, .01, .1)) : lerp(-Ds / 2 + .05, Ds / 2 - .05, seg(u, .12, .16)); sweep.visible = u < .17;
      const cl = seg(u, .24, .3) * (1 - seg(u, .72, .78)); bars.forEach(b => { const g = lerp(.55, .2, cl); b.m.position.set(b.bx * g, DT + .02, b.bz * g); });
      const open = seg(u, .3, .34) * (1 - seg(u, .66, .7)); leaves.forEach((l, i) => l.position.x = (i ? 1 : -1) * (.125 + .26 * open));
      // parcel down through the hatch, delivered, new parcel up
      const top = base + py.min, floor = deckY - .45, dn = seg(u, .34, .44), up = seg(u, .56, .66);
      if (P) { P.position.set(0, -(top - floor) * dn * (1 - up), 0); P.scale.setScalar(u > .44 && u < .56 ? .01 : 1); }
      if (cable) { const cy = base + py.max + (P ? P.position.y : 0), a = deckY + .04; cable.visible = u > .32 && u < .44; cable.scale.y = Math.max(.01, cy - a); cable.position.y = a + cable.scale.y / 2; }
      const dOpen = seg(u, .46, .52) * (1 - seg(u, .6, .66)); if (door) door.rotation.x = -1.45 * dOpen;
      if (pk) { pk.visible = u > .46 && u < .62; const k = seg(u, .46, .56); if (FL.door) pk.position.set(0, y0 + Hb * .45 - .05, lerp(Bz / 2 - .3, Bz / 2 + .2, k)); else pk.position.set(0, lerp(y0 + Hb * .42, y0 + .5, k), lerp(Bz / 2 + .05, Bz / 2 + .5, k)); }
      const lo = seg(u, .46, .52) * (1 - seg(u, .6, .64)); lkDoors.forEach((d, i) => d.rotation.y = i === 0 ? -1.6 * lo : 0); lkLed.forEach((l, i) => l.material.color.setHex(i === 0 && u > .44 && u < .66 ? (Math.sin(t * 9) > 0 ? 0x22ff66 : 0x113a22) : 0x223022));
      // battery swap: arm pulls the pack out to the drum, drum turns a sixth, fresh pack comes back
      if (drum) { let tz = DZ, hz = 0, vis = false;
        if (u >= .32 && u < .38) { vis = true; tz = lerp(DZ, 0, seg(u, .32, .38)); }
        else if (u >= .38 && u < .45) { vis = true; tz = hz = lerp(0, DZ, seg(u, .38, .45)); }
        else if (u >= .45 && u < .55) { vis = true; tz = hz = DZ; }
        else if (u >= .55 && u < .62) { vis = true; tz = hz = lerp(DZ, 0, seg(u, .55, .62)); }
        else if (u >= .62 && u < .68) { vis = true; tz = lerp(0, DZ, seg(u, .62, .68)); }
        drum.rotation.y = -Math.PI / 3 * seg(u, .45, .55); setArm(tz, vis); hold(hz); const inDock = u >= .45 && u < .55; [BT, SW].forEach(g => g && (g.visible = !inDock)); }
      led.material.color.setHex(u > .3 && u < .72 ? (Math.sin(t * 6) > 0 ? 0x3fa9ff : 0x16324a) : u >= .72 && u < .82 ? 0x22ff66 : 0x223022);
      return { dy, spin: u < .26 || u > .78 };
    };
  }
  else if (dv === 'cc_table' && window.POCDOCK) {   // landing table of the capsule drone, with the whole shop procedure
    const PD = POCDOCK.build(THREE); PD.group.position.y = .085; DK.add(PD.group); h = .5; DK.userData.secs = 24;
    DK.userData.anim = (u, t, drone) => {
      const cc = drone && drone.userData.cc; if (!cc) return { dy: u == null ? 0 : u < .14 ? .7 * (1 - seg(u, 0, .14)) : u > .88 ? .7 * seg(u, .88, 1) : 0, spin: u < .14 || u > .84 };
      if (u == null) { cc.pose({ goods: [0, 0] }); cc.setWarn(0); cc.setProps(0); PD.setDoors(0, 0); PD.setSpare(true); return { dy: 0 }; }
      const s = u * 24, k = (a, b) => seg(s, a, b);   // seconds: 0-3 land, 4-7 old battery out, 7-10 order in, 11-15 new battery, 15-16 plug, 16-22 warning, 22-24 take-off
      const old = s < 7, plug = old ? k(3.6, 4.4) : 1 - k(15, 16), up = old ? k(4.4, 5.4) : 1 - k(13.4, 14.8), fwd = old ? k(5.2, 6.6) : 1 - k(12, 13.6);
      cc.pose({ door: k(7, 8) * (1 - k(9.8, 10.8)), goods: s < 8 ? null : [430 * (1 - k(8, 9.6)), 2], bat: s > 6.7 && s < 11.6 ? null : [430 * fwd, 230 * up], plug });
      PD.setDoors(k(5.4, 6.2) * (1 - k(12.2, 13)), 0); PD.setSpare(s < 11.4); cc.setWarn(s > 16 && s < 22 ? 1 : 0); const sp = s < 3 ? 1 : s < 4 ? 1 - k(3, 4) : k(21.6, 22.4); cc.setProps(sp);
      return { dy: s < 3 ? .7 * (1 - k(0, 3)) : .7 * k(22.4, 24), spin: false };
    };
  }
  else if (dv === 'poc_cabinet' && window.POCDOCK_MESH) { // Santanero Uno POC dock: same model as the Site Planner (pocdock.js)
    // swap height follows this drone's battery, kept >= 4 cm under its props (audit: test/audit.js)
    let cassY; if (drone && drone.userData.slots && drone.userData.slots.battery) { const by = partY(drone, 'battery'); const mid = (by.min + by.max) / 2;
      cassY = by.min >= F.pMax + .01 ? mid : Math.min(mid, F.pMin - .0425 - .04); }   // pack above the props (riser): swap passes over them; else the model keeps it under the discs
    const PD = POCDOCK.build(THREE, { cassY, noCups: !!(drone && drone.userData.revE) }), pad = PD.anchors.pad; PD.group.position.set(-pad.x, .085, -pad.z); DK.add(PD.group); h = pad.y;
    const parts = (drone, k) => drone && drone.userData.slots && drone.userData.slots[k];
    DK.userData.anim = (u, t, drone) => {
      const P = parts(drone, 'payload'), B = parts(drone, 'battery');
      if (u == null) { PD.set('idle', 0); if (P) { P.visible = true; if (P.userData.boxGroup) P.userData.boxGroup.visible = true; if (P.userData.setLatch) P.userData.setLatch(1, 0); } if (B) B.visible = true; return { dy: 0 }; }
      // land empty -> centre + clamp -> swap cassette -> courier restocks drawer -> lift loads box -> release -> take off
      const dy = u < .14 ? .7 * (1 - seg(u, 0, .14)) : u > .88 ? .7 * seg(u, .88, 1) : 0;
      if (u < .14) PD.set('idle', 0); else if (u < .22) PD.set('lock', seg(u, .14, .22)); else if (u < .46) PD.set('swap', seg(u, .22, .46));
      else if (u < .62) PD.set('restock', seg(u, .46, .62)); else if (u < .8) PD.set('load', seg(u, .62, .8)); else PD.set('unlock', seg(u, .8, .86));
      if (P) { const BXg = P.userData.boxGroup; if (BXg) { P.visible = true; BXg.visible = !PD.state.hideDroneBox || u >= .8; } else P.visible = u >= .8; if (P.userData.setLatch) P.userData.setLatch(PD.state.latch, PD.state.pull); }
      if (B) B.visible = !PD.state.hideDroneBatteries;
      return { dy, spin: u < .14 || u > .86 };
    };
  }
  else if (dv === 'tower' || dv === 'drop_box' || dv === 'lander_box') {
    const L = LK[sel.dock] || {}; const dm = L.dims_mm || [1000, 1000, 1200]; const gH = (frame.geometry.landing_gear_height_mm || 340) / 1000;
    const white = new THREE.MeshStandardMaterial({ color: L.color || '#f2f2f2', metalness: .2, roughness: .5 }), acc = new THREE.MeshStandardMaterial({ color: L.accent || '#1f6feb', metalness: .3, roughness: .45 });
    const id = sel.dock;
    if (dv === 'lander_box') { // open-top box the drone lands inside; one lid hinged at the back
      const W = Math.max(dm[0] / 1000, 1.25, 2 * (F.sq + .07)), H = Math.max(dm[2] / 1000, gH + .3, F.pMax + .1, F.top + .05), t = .025, y0 = .085;
      box(W, .04, W, white, [0, y0 + .02, 0], DK); for (const [x, z, w, d] of [[0, W / 2, W, t], [0, -W / 2, W, t], [W / 2, 0, t, W], [-W / 2, 0, t, W]]) box(w, H, d, white, [x, y0 + H / 2, z], DK);
      box(W + .01, .03, .03, acc, [0, y0 + H, W / 2], DK); mesh(new THREE.PlaneGeometry(.5, .5), new THREE.MeshStandardMaterial({ map: TX.tag }), [0, y0 + .041, 0], [-Math.PI / 2, 0, 0], DK);
      const lid = grp(DK); lid.position.set(0, y0 + H, -W / 2); box(W + .02, .025, W + .02, white, [0, .0125, W / 2], lid); box(.3, .03, .04, acc, [0, .03, W - .02], lid);
      const led = box(.18, .02, .01, glowMat(0x223022), [0, y0 + H - .05, W / 2 + .014], DK);
      h = .04; const OPEN = -1.95; lid.rotation.x = OPEN;
      DK.userData.anim = (u, t) => {
        if (u == null) { lid.rotation.x = OPEN; led.material.color.setHex(0x223022); return { dy: 0 }; }
        const dy = u < .25 ? .7 * (1 - seg(u, 0, .25)) : u > .84 ? .7 * seg(u, .84, 1) : 0;
        const shut = seg(u, .28, .4) * (1 - seg(u, .68, .8)); lid.rotation.x = OPEN * (1 - shut);
        led.material.color.setHex(u > .4 && u < .7 ? (Math.sin(t * 6) > 0 ? 0x3fa9ff : 0x16324a) : u >= .7 && u < .84 ? 0x22ff66 : 0x223022);
        return { dy, spin: u < .27 || u > .82 };
      };
    } else if (id === 'dock_pole_box_poc') { // parcel box on a post next to a landing mat
      mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshStandardMaterial({ map: TX.tag, roughness: .8 }), [0, .086, 0], [-Math.PI / 2, 0, 0], DK); h = .006;
      const bxW = dm[0] / 1000, bxD = dm[1] / 1000, post = Math.max(.9, dm[2] / 1000 - .45), bx = .95, bz = -.15;
      cyl(.04, .04, post, M.alu, [bx, .085 + post / 2, bz], DK); box(.35, .04, .35, M.aluDark, [bx, .105, bz], DK);
      const by = .085 + post + .2; box(bxW, .4, bxD, white, [bx, by, bz], DK);
      const door = grp(DK); door.position.set(bx - bxW / 2, by, bz + bxD / 2 + .006); box(bxW, .38, .012, acc, [bxW / 2, 0, 0], door); const pad = box(.06, .04, .005, glowMat(0x333333), [bx + .15, by + .1, bz + bxD / 2 + .015], DK);
      DK.userData.anim = (u, t, drone, base) => {
        const P = drone.userData.slots.payload; if (u == null) { door.rotation.y = 0; pad.material.color.setHex(0x333333); if (P) { P.position.set(0, 0, 0); P.scale.setScalar(1); } return { dy: 0 }; }
        const dy = landCycle(u); door.rotation.y = -1.8 * seg(u, .3, .38) * (1 - seg(u, .6, .68));
        if (P) { const py = partY(drone, 'payload'); const k = seg(u, .38, .58); P.position.set(bx * k, (by - .2 - (base + py.min)) * Math.sin(Math.PI * k * .5) , bz * k); P.scale.setScalar(u > .68 && u < .8 ? .01 : u >= .8 ? seg(u, .8, .88) : 1 - .55 * k); if (u >= .8) P.position.set(0, 0, 0); }
        pad.material.color.setHex(u > .68 && u < .8 ? 0x22ff66 : 0x333333);
        return { dy, spin: u < .3 || u > .8 };
      };
    } else { // tower / drop box: cabinet with a landing deck on top, hatch, internal lift and a front locker door
      const W = dm[0] / 1000, D = dm[1] / 1000, H = Math.max(.8, dm[2] / 1000), deckW = Math.max(W, 1.35), y0 = .085, T = .03;
      box(W, .06, D, M.aluDark, [0, y0 + .03, 0], DK);
      for (const [x, z, w, d] of [[0, -D / 2, W, T], [W / 2, 0, T, D], [-W / 2, 0, T, D]]) box(w, H, d, white, [x, y0 + H / 2, z], DK);
      box(W - .06, .02, D - .06, M.aluDark, [0, y0 + .35, 0], DK); // locker shelf / lift floor
      const door = grp(DK); door.position.set(-W / 2, y0 + H / 2, D / 2); box(W, H - .02, T, white, [W / 2, 0, 0], door); box(.03, .25, .04, acc, [W - .08, 0, .03], door); box(W * .6, .02, .005, acc, [W / 2, H * .3, .018], door);
      // deck with a two-leaf hatch in the middle
      const deckY = y0 + H; const ring = new THREE.Shape(); ring.moveTo(-deckW / 2, -deckW / 2); ring.lineTo(deckW / 2, -deckW / 2); ring.lineTo(deckW / 2, deckW / 2); ring.lineTo(-deckW / 2, deckW / 2);
      const hole = new THREE.Path(); hole.moveTo(-.25, -.2); hole.lineTo(.25, -.2); hole.lineTo(.25, .2); hole.lineTo(-.25, .2); ring.holes.push(hole);
      const dg = new THREE.ExtrudeGeometry(ring, { depth: .04, bevelEnabled: false }); dg.rotateX(-Math.PI / 2); mesh(dg, new THREE.MeshStandardMaterial({ color: 0x1b2230, metalness: .5, roughness: .4 }), [0, deckY, 0], null, DK);
      box(deckW + .02, .02, .03, acc, [0, deckY + .03, deckW / 2], DK); box(deckW + .02, .02, .03, acc, [0, deckY + .03, -deckW / 2], DK);
      const leaves = [-1, 1].map(sx => box(.25, .015, .4, M.yellow, [sx * .125, deckY + .035, 0], DK));
      if (dv === 'tower') { let a = deckW / 2 - .05, pc = [-1, -1]; const cs = [[-1, -1], [1, -1], [-1, 1], [1, 1]], gap = c => F.clear(c[0] * a, c[1] * a) - .09; pc = cs.reduce((b, c) => gap(c) > gap(b) ? c : b); while (gap(pc) < .04 && a < 1.5) a += .02; // pole + head (0.14 m) clear of every prop disc
        const px = pc[0] * a, pz = pc[1] * a; if (a > deckW / 2 - .05) box(Math.abs(px) - deckW / 2 + .08, .03, .08, M.aluDark, [Math.sign(px) * (deckW / 2 + Math.abs(px)) / 2, deckY + .02, pz], DK);
        tube(V(px, deckY, pz), V(px, deckY + .9, pz), .02, M.alu, DK, 8); box(.14, .1, .14, M.white, [px, deckY + .95, pz], DK); cyl(.03, .03, .04, glowMat(0x22ff66, .9), [px, deckY + 1.02, pz], DK); for (let i = 0; i < 4; i++) box(.1, .012, .06, M.black, [W / 2 + .001, y0 + .5 + i * .05, -D / 2 + .15], DK, [0, 0, 0]); }
      const lift = box(.46, .02, .36, M.alu, [0, deckY - .02, 0], DK);
      h = H + .04;
      DK.userData.anim = (u, t, drone, base) => {
        const P = drone.userData.slots.payload; const rest = () => { leaves.forEach((l, i) => l.position.x = (i ? 1 : -1) * .125); door.rotation.y = 0; lift.position.y = deckY - .02; if (P) { P.position.set(0, 0, 0); P.scale.setScalar(1); } };
        if (u == null) { rest(); return { dy: 0 }; }
        const dy = u < .2 ? .6 * (1 - seg(u, 0, .2)) : u > .94 ? .6 * seg(u, .94, 1) : 0;
        const open = seg(u, .22, .28) * (1 - seg(u, .5, .56)) + seg(u, .8, .84) * (1 - seg(u, .92, .95));
        leaves.forEach((l, i) => l.position.x = (i ? 1 : -1) * (.125 + .26 * open));
        const py = P ? partY(drone, 'payload') : { min: 0 }; const top = base + py.min, floor = y0 + .37; // box bottom when held, locker floor
        const down = seg(u, .28, .48) * (1 - seg(u, .84, .92)); const yOff = -(top - floor) * down;
        lift.position.y = lerp(deckY - .02, floor - .01, down);
        door.rotation.y = -1.7 * seg(u, .56, .63) * (1 - seg(u, .74, .8));
        if (P) { const out = seg(u, .62, .7) * (1 - seg(u, .79, .8)); P.position.set(0, yOff, out * (D / 2 + .1)); P.scale.setScalar(u > .7 && u < .8 ? Math.max(.01, 1 - seg(u, .7, .74)) : 1); } // collected at the door; a new parcel comes up the lift
        return { dy, spin: u < .22 || u > .92 };
      };
    }
  }
  // tools
  const tv = vz('tools') || 'wrench_kit'; const TL = grp(G, 'tools'); TL.position.set(1.05, .085, .9); TL.rotation.y = -.6;
  if (tv === 'wrench_kit') {
    box(.5, .006, .35, new THREE.MeshStandardMaterial({ color: 0x1d4a7a, roughness: .9 }), [0, .003, 0], TL);
    const w = grp(TL); w.position.set(-.05, .012, -.06); w.rotation.y = .4; box(.2, .008, .022, M.alu, [0, 0, 0], w); const jaw = mesh(new THREE.TorusGeometry(.022, .008, 6, 16, Math.PI * 1.4), M.alu, [.115, 0, 0], [Math.PI / 2, 0, -0.7], w); mesh(new THREE.TorusGeometry(.016, .006, 6, 16), M.alu, [-.112, 0, 0], [Math.PI / 2, 0, 0], w);
    for (let i = 0; i < 3; i++) { const d = grp(TL); d.position.set(-.12 + i * .1, .015, .08); d.rotation.y = .2; cyl(.012, .012, .09, i === 1 ? M.red : M.black, [0, 0, 0], d, [0, 0, Math.PI / 2]); cyl(.003, .003, .07, M.alu, [.08, 0, 0], d, [0, 0, Math.PI / 2]); }
  } else if (tv === 'field_case') {
    roundBox(.55, .22, .4, .03, new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: .6 }), [0, .11, 0], TL);
    for (const x of [-.18, .18]) box(.06, .03, .02, M.yellow, [x, .15, .205], TL); box(.18, .025, .04, M.black, [0, .235, 0], TL);
    for (let i = 0; i < 4; i++) box(.55, .012, .012, M.black, [0, .04 + i * .05, .201], TL);
  } else if (tv === 'toolless') {
    const sign = mesh(new THREE.PlaneGeometry(.36, .14), new THREE.MeshBasicMaterial({ map: labelTex('TOOL-FREE', 'quick-lock props & arms', '#ff8a1f', '#111'), side: THREE.DoubleSide }), [0, .1, 0], [-.4, 0, 0], TL);
    box(.02, .1, .02, M.black, [0, .05, -.02], TL);
  }
  // autonomy rings
  const av = vz('autonomy') || 'L1'; const lvl = +(av.replace(/\D/g, '') || 0); const AU = grp(G, 'autonomy');
  const lc = [0x888888, 0x3fa9ff, 0x2ee6c9, 0xb06bff, 0xff8a1f][lvl] || 0x3fa9ff; const rings = [];
  for (let i = 0; i < lvl; i++) {
    const r = mesh(new THREE.TorusGeometry(1.25 + i * .07, .006, 6, 96, Math.PI * (1.2 + i * .15)), new THREE.MeshBasicMaterial({ color: lc, transparent: true, opacity: .75 }), [0, .2 + i * .22, 0], [Math.PI / 2, 0, i], AU);
    r.castShadow = false; rings.push(r);
  }
  G.userData = { dockH: h, rings, lvl, lc, dockAnim: DK.userData.anim || null, dockS: DK.userData.secs || 9, boxHole: dv === 'poc_cabinet' };
  return G;
}

/* ---------- risk effects ---------- */
function person(scale = 1, color = 0x3a5a8a) {
  const p = grp(null, 'person'); const mat = new THREE.MeshStandardMaterial({ color, roughness: .7 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xc69c7a, roughness: .7 });
  mesh(new THREE.CapsuleGeometry(.17, .55, 4, 12), mat, [0, 1.05, 0], null, p); mesh(new THREE.SphereGeometry(.12, 16, 12), skin, [0, 1.58, 0], null, p);
  for (const s of [-1, 1]) { mesh(new THREE.CapsuleGeometry(.07, .65, 4, 8), M.black, [s * .09, .42, 0], null, p); const a = mesh(new THREE.CapsuleGeometry(.05, .5, 4, 8), mat, [s * .24, 1.08, .1], [-.6, 0, s * .15], p); }
  p.scale.setScalar(scale); return p;
}
function particles(n, color, size, blending = THREE.AdditiveBlending) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: TX.glow, color, size, transparent: true, depthWrite: false, blending, sizeAttenuation: true }));
  pts.userData.seed = Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
  pts.frustumCulled = false; return pts;
}
function buildRiskFX(viz, drone) {
  const R = grp(null, 'risk'); const up = (drone && drone.userData.topY) || .4; const upd = [];
  const tick = (f) => upd.push(f);
  if (viz === 'bird') {
    const b = grp(R); const bm = new THREE.MeshStandardMaterial({ color: 0x222222, side: THREE.DoubleSide });
    mesh(new THREE.CapsuleGeometry(.05, .18, 4, 8), bm, [0, 0, 0], [0, 0, Math.PI / 2], b);
    const wing = (s) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.08, s * .35); sh.lineTo(-.1, s * .3); sh.lineTo(-.06, 0); const m = mesh(new THREE.ShapeGeometry(sh), bm, [0, 0, 0], [Math.PI / 2, 0, 0], b); return m; };
    const w1 = wing(1), w2 = wing(-1);
    b.scale.setScalar(2.6); tick(t => { const k = (t * .25) % 1; b.position.set(-2.4 + k * 2.4, up + .45 - k * .3, -1.6 + k * 1.6); b.rotation.y = Math.PI * .8; w1.rotation.x = Math.PI / 2 + Math.sin(t * 18) * .6; w2.rotation.x = Math.PI / 2 - Math.sin(t * 18) * .6; });
  } else if (viz === 'bullet') {
    const tr = mesh(new THREE.CylinderGeometry(.006, .006, 1.2, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a }), [0, 0, 0], null, R);
    const sp = particles(30, 0xffaa33, .08); R.add(sp);
    tick(t => { const k = (t * .7) % 1; const a = V(-6, .3, 5), b = V(.1, up + .02, .1); tr.position.lerpVectors(a, b, Math.min(1, k * 1.6)); tr.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); tr.visible = k < .62;
      const pos = sp.geometry.attributes.position; sp.userData.seed.forEach((s, i) => { const q = Math.max(0, k - .62) * 3; pos.setXYZ(i, .1 + (s[0] - .5) * q, up + (s[1] - .3) * q, .1 + (s[2] - .5) * q); }); pos.needsUpdate = true; sp.material.opacity = k > .62 ? 1 - (k - .62) * 2.6 : 0; });
  } else if (viz === 'thief' || viz === 'people') {
    const p = person(viz === 'people' ? .6 : 1, viz === 'people' ? 0xd8574a : 0x222831); R.add(p);
    R.userData.ground = true; tick(t => { const k = (t * .15) % 1, q = Math.min(k * 2, 1); if (viz === 'people') { p.position.set(-.95, .08, .55); p.rotation.y = Math.PI * .6 + Math.sin(t) * .3; } else { p.position.set(-2.6 + q * 1.8, .08, -1.2 + q * 1.3); p.rotation.y = Math.atan2(1.8, 1.3); } });
  } else if (viz === 'signal_loss' || viz === 'hacker') {
    const col = viz === 'hacker' ? 0xff2a6a : 0xff4040;
    for (let i = 0; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(.3, .008, 6, 48, Math.PI * 1.3), new THREE.MeshBasicMaterial({ color: col, transparent: true }), [0, up + .15, 0], [Math.PI / 2, 0, i], R); tick(t => { const k = (t * .5 + i / 4) % 1; r.scale.setScalar(.5 + k * 5); r.material.opacity = 1 - k; }); }
    if (viz === 'hacker' && drone) { const w = drone.clone(); w.position.set(0, 0, 0); w.rotation.set(0, 0, 0); w.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: .35 }); } }); R.add(w); tick(t => { w.visible = Math.sin(t * 9) > -.2; w.position.x = (Math.random() - .5) * .01; }); }
  } else if (viz === 'gps') {
    const sat = grp(R); sat.position.set(-1.5, 3.4, -1); box(.25, .25, .35, M.gold, [0, 0, 0], sat); box(.9, .01, .3, M.blue, [.6, 0, 0], sat); box(.9, .01, .3, M.blue, [-.6, 0, 0], sat);
    const jam = grp(R); jam.position.set(2.5, 0, -1.5); box(.3, .4, .3, M.black, [0, .2, 0], jam); tube(V(0, .4, 0), V(0, 1.1, 0), .01, M.black, jam);
    for (let i = 0; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(.3, .01, 6, 48), new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true }), [2.5, 1.1, -1.5], [Math.PI / 2, 0, 0], R); tick(t => { const k = (t * .4 + i / 4) % 1; r.scale.setScalar(.3 + k * 8); r.material.opacity = 1 - k; }); }
    const l = tube(V(-1.5, 3.3, -1), V(0, up + .2, 0), .006, new THREE.MeshBasicMaterial({ color: 0x88ccff, transparent: true }), R); tick(t => l.material.opacity = Math.sin(t * 12) > 0 ? .8 : .1);
  } else if (viz === 'motor' || viz === 'fire' || viz === 'heat') {
    const at = viz === 'motor' && drone ? drone.userData.motors[0] : V(0, up + .06, 0);
    const smoke = particles(70, viz === 'heat' ? 0xff4422 : 0x555555, viz === 'heat' ? .25 : .35, viz === 'heat' ? THREE.AdditiveBlending : THREE.NormalBlending); R.add(smoke);
    const fire = particles(viz === 'motor' ? 25 : 60, 0xff7a1a, .18); R.add(fire);
    tick(t => { const ps = smoke.geometry.attributes.position, pf = fire.geometry.attributes.position;
      smoke.userData.seed.forEach((s, i) => { const k = (t * .35 + s[0]) % 1; ps.setXYZ(i, at.x + (s[1] - .5) * .15 + k * .3, at.y + k * 1.6, at.z + (s[2] - .5) * .15); }); ps.needsUpdate = true;
      fire.userData.seed.forEach((s, i) => { const k = (t * 1.2 + s[0]) % 1; pf.setXYZ(i, at.x + (s[1] - .5) * .18 * (1 - k), at.y + k * .3, at.z + (s[2] - .5) * .12 * (1 - k)); }); pf.needsUpdate = true; });
    fire.visible = viz !== 'heat';
  } else if (viz === 'wind') {
    for (let i = 0; i < 30; i++) { const l = mesh(new THREE.BoxGeometry(.6 + Math.random(), .004, .004), new THREE.MeshBasicMaterial({ color: 0xbfe3ff, transparent: true, opacity: .55 }), [0, 0, 0], null, R); const y = Math.random() * 1.6 + .1, z = (Math.random() - .5) * 3, o = Math.random(); tick(t => { const k = (t * .8 + o) % 1; l.position.set(-4 + k * 8, y, z); l.material.opacity = Math.sin(k * Math.PI) * .6; }); }
  } else if (viz === 'rain') {
    const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(.004, .12, .004), new THREE.MeshBasicMaterial({ color: 0xaad4ff, transparent: true, opacity: .6 }), 500); R.add(rain); rain.frustumCulled = false;
    const sd = Array.from({ length: 500 }, () => [Math.random() * 4 - 2, Math.random(), Math.random() * 4 - 2]); const mx = new THREE.Matrix4();
    tick(t => { sd.forEach((s, i) => { mx.makeTranslation(s[0], 3 - ((t * 1.3 + s[1]) % 1) * 3, s[2]); rain.setMatrixAt(i, mx); }); rain.instanceMatrix.needsUpdate = true; });
  } else if (viz === 'collision_air') {
    const o = grp(R); box(.3, .04, .3, M.black, [0, 0, 0], o); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .78; cyl(.15, .15, .005, new THREE.MeshBasicMaterial({ color: 0x777777, transparent: true, opacity: .4 }), [Math.cos(a) * .25, .02, Math.sin(a) * .25], o); }
    tick(t => { const k = (t * .25) % 1; o.position.set(-4 + k * 8, up + .6 + Math.sin(k * 6) * .1, 1.4 - k * 1.2); });
  } else if (viz === 'collision_ground') {
    R.userData.ground = true; for (const x of [-2.2, 2.2]) tube(V(x, 0, -.6), V(x, 2.6, -.6), .05, new THREE.MeshStandardMaterial({ color: 0x6b4f2e }), R);
    for (let i = 0; i < 3; i++) { const c = new THREE.QuadraticBezierCurve3(V(-2.2, 2.4 - i * .12, -.6), V(0, 1.5 - i * .12, -.6), V(2.2, 2.4 - i * .12, -.6)); mesh(new THREE.TubeGeometry(c, 30, .006, 4), M.black, null, null, R); }
  } else if (viz === 'box_drop') {
    const b = box(.3, .2, .38, M.cardboard, [0, 0, 0], R);
    tick(t => { const k = (t * .4) % 1; b.position.set(.6 + k * .5, 2.6 - k * k * 2.5, 0); b.rotation.set(k * 3, k * 2, 0); });
  } else if (viz === 'regulator') {
    R.userData.ground = true; const s = grp(R); s.position.set(-.9, 0, -.9); tube(V(0, 0, 0), V(0, 1.3, 0), .02, M.alu, s, 8);
    mesh(new THREE.CylinderGeometry(.25, .25, .02, 8), new THREE.MeshStandardMaterial({ map: labelTex('STOP', 'no-fly', '#c62828', '#fff') }), [0, 1.45, 0], [Math.PI / 2, Math.PI / 8, 0], s);
    const ring = mesh(new THREE.TorusGeometry(1.4, .02, 6, 64), new THREE.MeshBasicMaterial({ color: 0xff3333 }), [0, .1, 0], [Math.PI / 2, 0, 0], R); tick(t => ring.material.opacity = 1);
  } else if (viz === 'shipping') {
    const wood = new THREE.MeshStandardMaterial({ color: 0xb08850, roughness: .9, transparent: true, opacity: .55 });
    const s = (drone && drone.userData.span) || .8; for (const [x, z, w, d] of [[0, s, 2 * s, .03], [0, -s, 2 * s, .03], [s, 0, .03, 2 * s], [-s, 0, .03, 2 * s]]) box(w, up + .4, d, wood, [x, (up + .4) / 2, z], R);
    tick(t => { R.position.y = Math.abs(Math.sin(t * 3)) * .03; });
  } else if (viz === 'software') {
    if (drone) { const w = drone.clone(); w.position.set(0, 0, 0); w.rotation.set(0, 0, 0); w.traverse(o => { if (o.isMesh) o.material = new THREE.MeshBasicMaterial({ color: 0xb06bff, wireframe: true, transparent: true, opacity: .4 }); }); R.add(w); tick(t => { w.position.set((Math.random() - .5) * .03, (Math.random() - .5) * .02, 0); w.visible = Math.random() > .3; }); }
  } else {
    const r = mesh(new THREE.TorusGeometry(1.2, .02, 6, 64), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true }), [0, .15, 0], [Math.PI / 2, 0, 0], R); tick(t => { r.material.opacity = .5 + Math.sin(t * 4) * .4; });
  }
  R.userData.update = (t) => upd.forEach(f => f(t));
  return R;
}

/* ---------- main scene ---------- */
/* ---------- outdoor Aruba scene (risks that happen in flight or at an outdoor dock) ---------- */
function buildOutdoor(scene) {
  const O = grp(scene, 'outdoor'); O.visible = false; let sd = 3; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const ground = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#c9b58a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const g = r(); x.fillStyle = g < .45 ? `rgba(120,128,70,${.25 + r() * .35})` : g < .8 ? `rgba(230,214,170,${.3 + r() * .3})` : `rgba(140,110,80,${.3})`; const s = 2 + r() * 7; x.beginPath(); x.arc(r() * w, r() * h, s, 0, 7); x.fill(); } }, [30, 30]);
  mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: ground, roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0], O).castShadow = false;
  const sea = mesh(new THREE.PlaneGeometry(400, 220), new THREE.MeshStandardMaterial({ color: 0x1f8fc0, roughness: .15, metalness: .3 }), [0, .02, -150], [-Math.PI / 2, 0, 0], O); sea.castShadow = false;
  mesh(new THREE.PlaneGeometry(400, 10), new THREE.MeshStandardMaterial({ color: 0xf2e6c8, roughness: 1 }), [0, .015, -36], [-Math.PI / 2, 0, 0], O).castShadow = false; // beach
  mesh(new THREE.PlaneGeometry(400, 6), new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: .9 }), [0, .03, 9], [-Math.PI / 2, 0, 0], O).castShadow = false; // road
  for (let i = -20; i < 20; i++) box(2, .005, .15, new THREE.MeshBasicMaterial({ color: 0xeeeeee }), [i * 6, .04, 9], O);
  const houses = [], lots = [], flora = []; const pastel = [0xf7d26a, 0x9fd8c8, 0xf2a7a0, 0xa9c8f0, 0xf5efe0, 0xe3b5e0, 0xffb877];
  for (let i = 0; i < 46; i++) { const x = (r() - .5) * 120, z = 14 + r() * 40 + (r() < .4 ? -38 * r() : 0); if (Math.abs(x) < 6 && Math.abs(z) < 14) continue; const w = 5 + r() * 6, d = 5 + r() * 7, h = 2.8 + r() * 3.5;
    const rd = Math.hypot(w, d) / 2; if (Math.abs(z - 9) < rd + 3.3 || lots.some(q => Math.abs(q.x - x) < (q.w + w) / 2 + 2 && Math.abs(q.z - z) < (q.d + d) / 2 + 2)) continue; lots.push({ x, z, w, d, r: rd }); // not on the road, not inside another house
    const hm = grp(O); hm.position.set(x, 0, z); hm.rotation.y = (r() - .5) * .4; box(w, h, d, new THREE.MeshStandardMaterial({ color: pastel[i % pastel.length], roughness: .85 }), [0, h / 2, 0], hm); box(w + .3, .25, d + .3, new THREE.MeshStandardMaterial({ color: 0xf4f4f0 }), [0, h + .12, 0], hm); houses.push(hm); }
  const blocked = (x, z, m) => lots.some(q => Math.hypot(q.x - x, q.z - z) < q.r + m); // plant would stand inside a house
  const cac = new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: .8 });
  for (let i = 0; i < 70; i++) { const x = (r() - .5) * 140, z = (r() - .5) * 60; if (Math.hypot(x, z) < 5) continue; const h = 1 + r() * 2.5; const cg = grp(O); cg.position.set(x, 0, z); cyl(.12, .14, h, cac, [0, h / 2, 0], cg, null, 8); if (r() < .6) cyl(.09, .1, h * .6, cac, [.25, h * .55, 0], cg, null, 8); if (Math.abs(z - 9) < 3.6 || blocked(x, z, .5)) cg.visible = cg.userData.off = true; flora.push(cg); }
  const trunk = new THREE.MeshStandardMaterial({ color: 0x6b5338 }), leaf = new THREE.MeshStandardMaterial({ color: 0x5f8f3e, roughness: .9, flatShading: true });
  for (let i = 0; i < 18; i++) { const x = (r() - .5) * 100, z = (r() - .5) * 50; if (Math.hypot(x, z) < 6) continue; const t = grp(O); t.position.set(x, 0, z); t.rotation.y = -.6 + (r() - .5) * .3; flora.push(t); if (Math.abs(z - 9) < 5.5 || blocked(x, z, 2.6)) t.visible = !(t.userData.off = true); // divi-divi: trunk bent downwind
    tube(V(0, 0, 0), V(.6, 1.6, 0), .12, trunk, t, 6); tube(V(.6, 1.6, 0), V(2.4, 2.1, 0), .09, trunk, t, 6); const c = mesh(new THREE.SphereGeometry(1, 10, 6), leaf, [2.2, 2.2, 0], null, t); c.scale.set(1.6, .45, 1.1); }
  const hill = mesh(new THREE.ConeGeometry(28, 30, 18, 1), new THREE.MeshStandardMaterial({ color: 0x8a8a5a, roughness: 1, flatShading: true }), [60, 15, 120], null, O); hill.castShadow = false; // Hooiberg-ish
  const clouds = grp(O); for (let i = 0; i < 9; i++) { const c = mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .9 }), [(r() - .5) * 160, 32 + r() * 10, (r() - .5) * 140], null, clouds); c.scale.set(8 + r() * 6, 2, 4 + r() * 3); c.castShadow = false; }
  const pad = mesh(new THREE.CircleGeometry(1.3, 40), new THREE.MeshStandardMaterial({ color: 0x2f3540, roughness: .8 }), [0, .035, 0], [-Math.PI / 2, 0, 0], O); pad.castShadow = false; // concrete landing spot
  flora.forEach(f => { if (f.userData.off) f.visible = false; }); O.userData = { clouds, pad, houses, flora };
  return O;
}

/* ---------- mission world: pharmacy (shapes + colours only from the traced model), customer house ---------- */
function buildPharmacy(site) {
  const G = grp(null, 'pharmacy'); if (!site) return G;
  const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > pt[1]) !== (zj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - zi) / (zj - zi) + xi) c = !c; } return c; };
  site.parts.forEach(pt => {
    const sh = new THREE.Shape(pt.p.map(([x, y]) => new THREE.Vector2(x, -y)));
    const wall = new THREE.ExtrudeGeometry(sh, { depth: pt.h, bevelEnabled: false }); wall.rotateX(-Math.PI / 2);
    mesh(wall, new THREE.MeshStandardMaterial({ color: pt.c, roughness: .85 }), [0, 0, 0], null, G);
    const roof = new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }); roof.rotateX(-Math.PI / 2);
    mesh(roof, new THREE.MeshStandardMaterial({ color: pt.roof || '#9a9ea3', roughness: .9 }), [0, pt.h, 0], null, G);
    const n = pt.p.length;
    (pt.items || []).forEach(it => {
      const a = pt.p[it.e % n], b = pt.p[(it.e + 1) % n]; const ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez); if (!L) return;
      let nx = ez / L, nz = -ex / L; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (inside([mx + nx * .3, mz + nz * .3], pt.p)) { nx = -nx; nz = -nz; }
      const u0 = it.u[0], u1 = it.u[1], w = L * (u1 - u0), hgt = it.y[1] - it.y[0], d = Math.max(.04, Math.min(.6, it.d || .05));
      const cx = a[0] + ex * (u0 + u1) / 2 + nx * d / 2, cz = a[1] + ez * (u0 + u1) / 2 + nz * d / 2, yaw = Math.atan2(-ez, ex);
      const col = it.k === 'glass' ? '#7fa9bd' : it.k === 'door' ? '#3b4a55' : it.c || '#e8e8e8';
      if (it.k === 'cross') { const c = grp(G); c.position.set(cx, (it.y[0] + it.y[1]) / 2, cz); c.rotation.y = yaw; const g = new THREE.MeshBasicMaterial({ color: 0x2fae4a }); box(Math.min(w, hgt), hgt * .3, .05, g, [0, 0, 0], c); box(Math.min(w, hgt) * .3, hgt, .05, g, [0, 0, 0], c); return; }
      const m = box(w, hgt, d, new THREE.MeshStandardMaterial({ color: col, roughness: it.k === 'glass' ? .15 : .8, metalness: it.k === 'glass' ? .4 : 0 }), [cx, (it.y[0] + it.y[1]) / 2, cz], G); m.rotation.y = yaw;
      if (it.k === 'glass' && it.n > 1) for (let i = 1; i < it.n; i++) { const f = u0 + (u1 - u0) * i / it.n; const mb = box(.05, hgt, d + .02, new THREE.MeshStandardMaterial({ color: 0xdfe5e8 }), [a[0] + ex * f + nx * d / 2, (it.y[0] + it.y[1]) / 2, a[1] + ez * f + nz * d / 2], G); mb.rotation.y = yaw; }
    });
  });
  return G;
}
function buildHouse() {
  const H = grp(null, 'customer'); const wall = new THREE.MeshStandardMaterial({ color: 0xf2a7a0, roughness: .85 });
  box(9, 3.4, 7, wall, [0, 1.7, 0], H); box(9.4, .25, 7.4, new THREE.MeshStandardMaterial({ color: 0xf6f3ea }), [0, 3.5, 0], H);
  box(1.1, 2.1, .08, new THREE.MeshStandardMaterial({ color: 0x5a3b28 }), [-1.5, 1.05, 3.52], H); for (const x of [1, 3]) box(1.2, 1.1, .06, new THREE.MeshStandardMaterial({ color: 0x7fa9bd, metalness: .4, roughness: .2 }), [x, 1.7, 3.52], H);
  const fence = new THREE.MeshStandardMaterial({ color: 0xffffff }); for (let i = 0; i <= 10; i++) box(.08, .9, .08, fence, [-5 + i, .45, 10], H); box(10, .06, .06, fence, [0, .8, 10], H); box(.06, .9, 6.5, fence, [-5, .45, 6.75], H); box(.06, .9, 6.5, fence, [5, .45, 6.75], H);
  const spot = mesh(new THREE.RingGeometry(.7, .85, 40), new THREE.MeshBasicMaterial({ color: 0xff8a1f }), [1.5, .05, 6.5], [-Math.PI / 2, 0, 0], H); spot.castShadow = false;
  return H;
}

export function createGarage(canvas, opts = {}) {
  makeTextures(); makeMaterials();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = C(0x10151f); scene.fog = new THREE.Fog(0x10151f, 14, 38);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(38, 1, .05, 120); camera.position.set(1.45, .85, 1.6);
  const controls = new OrbitControls(camera, canvas); controls.target.set(0, .45, 0); controls.enableDamping = true; controls.minDistance = 1.1; controls.maxDistance = 9; controls.maxPolarAngle = Math.PI * .49; controls.enablePan = false;
  scene.add(new THREE.HemisphereLight(0xcfe2ff, 0x2a2420, .55));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.9); sun.position.set(4, 8, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 }); sun.shadow.bias = -.0004; scene.add(sun);
  const rimL = new THREE.SpotLight(0x5fb0ff, 18, 12, .6, .6); rimL.position.set(-3, 3.5, -2.5); scene.add(rimL); rimL.target.position.set(0, .4, 0); scene.add(rimL.target);
  const warm = new THREE.SpotLight(0xff9a3c, 10, 10, .5, .7); warm.position.set(3, 2.5, -3); scene.add(warm); warm.target.position.set(0, .3, 0); scene.add(warm.target);
  const facLights = []; for (const [x, z] of [[-10, -8], [10, -8], [0, -16], [-10, 0], [10, 0]]) { const p = new THREE.PointLight(0xfff0d8, 18, 16, 1.6); p.position.set(x, 8.5, z); scene.add(p); facLights.push(p); }
  const fac = buildFactory(scene); const out = buildOutdoor(scene); let env = 'indoor';
  const stage = grp(scene, 'stage');
  let dockRun = false, dockT = 0, dockDy = 0, loc = 'indoor'; const DOCK_S = 9; // seconds per dock cycle
  let baseY = .37, lastBig = false; let drone = null, ground = null, risk = null, spin = false, pop = [], hover = 0, hoverT = 0, auto = true, riskViz = null;
  const clock = new THREE.Clock();
  // where the drone is in a risk story: 'air' (flying, no dock under it), 'drop' (on the ground at the customer, no dock), 'base' (home base: its dock if it has one), 'indoor'
  const dH = () => (ground && ground.visible ? ground.userData.dockH : 0) + (drone && drone.userData.boxDrop && !(ground && ground.visible && ground.userData.boxHole) ? drone.userData.boxDrop : 0);   // box-first drone stands on its box unless the dock has a box hole
  function applyLoc() {
    if (!ground) return; loc = RA ? (RA.loc || (env === 'outdoor_flight' ? 'air' : env === 'outdoor_dock' ? 'base' : 'indoor')) : 'indoor';
    ground.visible = loc !== 'air' && loc !== 'drop';
    ['tools', 'autonomy'].forEach(n => { const g = ground.getObjectByName(n); if (g) g.visible = loc === 'indoor'; });
    if (drone) { const nb = .085 + dH() + .28, d = nb - baseY; if (Math.abs(d) > 1e-3) { baseY = nb; controls.target.y += d; camera.position.y += d; } }
  }
  let offX = 0;
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = (w + offX) / h; if (offX) camera.setViewOffset(w + offX, h, 0, 0, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(canvas); resize();
  controls.addEventListener('start', () => { auto = false; });
  function setBuild(frame, sel, opt, changedSlot, LK) {
    if (drone) stage.remove(drone); if (ground) stage.remove(ground);
    drone = buildDrone(frame, sel, opt, LK); ground = buildGround(frame, sel, opt, LK, drone);
    drone.position.y = .085 + dH(); stage.add(ground); stage.add(drone);
    pop = [];
    const target = changedSlot && (drone.userData.slots[changedSlot] || ground.getObjectByName(changedSlot));
    if (target) { target.scale.setScalar(.01); pop.push({ o: target, t: 0 }); }
    const big = ground.userData.dockH > .3;
    baseY = drone.position.y + .28; const dist = big ? 3 + ground.userData.dockH * 1.2 : 2.2;
    if (big !== lastBig) { const dir = camera.position.clone().sub(controls.target).normalize(); controls.target.y = baseY; camera.position.copy(controls.target).addScaledVector(dir, dist); lastBig = big; }
    applyLoc(); if (riskViz) showRisk(riskViz, raCfg);
    if (dockRun && !ground.userData.dockAnim) dockRun = false;
  }
  /* risk story: 8 s loop, normal flight, the event at 4 s (when the bird or bullet arrives), then what happens to the drone */
  const RP = 8, RT = .5, FLY = 9; let RA = null, raCfg = null;
  const FXG = grp(stage, 'riskStory');
  const chute = grp(FXG); { const cm = new THREE.MeshStandardMaterial({ color: 0xff5a1f, side: THREE.DoubleSide, roughness: .7 }); const c = mesh(new THREE.SphereGeometry(.7, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2.4), cm, [0, 1.3, 0], null, chute); c.scale.y = .6; for (const [x, z] of [[.5, .5], [-.5, .5], [.5, -.5], [-.5, -.5]]) tube(V(0, .35, 0), V(x, 1.2, z), .004, M.black, chute, 3); } chute.visible = false;
  const smoke = particles(60, 0x4a4a4a, .7, THREE.NormalBlending), flame = particles(40, 0xff7a1a, .35); FXG.add(smoke, flame);
  const halo = mesh(new THREE.TorusGeometry(.75, .012, 6, 64), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: .8 }), [0, .3, 0], [Math.PI / 2, 0, 0], FXG); halo.visible = false;
  const sky0 = scene.background.clone(), fog0 = [scene.fog.color.clone(), scene.fog.near, scene.fog.far];
  function setEnv(e) {
    if (env === 'outdoor_flight' && e !== 'outdoor_flight') { const d = baseY - controls.target.y; controls.target.y = baseY; camera.position.y = Math.max(.3, camera.position.y + d); } // re-centre after a fall
    env = e || 'indoor'; const outd = env !== 'indoor';
    fac.F.visible = !outd; fac.tt.visible = !outd; facLights.forEach(l => l.visible = !outd); out.visible = outd; out.position.y = env === 'outdoor_flight' ? -FLY : 0;
    if (outd) { scene.background.setHex(0x9fd4f5); scene.fog.color.setHex(0xcfe9f7); scene.fog.near = 40; scene.fog.far = 220; controls.maxDistance = 14; }
    else { scene.background.copy(sky0); scene.fog.color.copy(fog0[0]); scene.fog.near = fog0[1]; scene.fog.far = fog0[2]; controls.maxDistance = 9; }
  }
  function fxReset() {
    chute.visible = false; smoke.visible = flame.visible = false; halo.visible = false;
    if (!drone) return; drone.rotation.set(0, 0, 0); drone.position.x = 0; drone.position.z = 0;
    const P = drone.userData.slots.payload; if (P) P.position.set(0, 0, 0);
    drone.userData.props.forEach(p => { if (p.userData.home) { p.position.copy(p.userData.home); p.rotation.x = 0; p.rotation.z = 0; } });
  }
  function applyRA(t) {
    const tc = t - RA.t0, k = (tc % RP) / RP, tau = Math.max(0, k - RT) * RP, cyc = Math.floor(tc / RP);
    if (cyc !== RA.cyc) { RA.cyc = cyc; fxReset(); }
    RA.k = k; if (k > .96) { fxReset(); RA.propsOn = true; return; }
    const gy = env === 'outdoor_flight' ? -FLY : .085 + dH(); const y0 = drone.position.y, G = 9.81 * .5;
    let oy = 0, ox = 0, oz = 0, rx = 0, ry = 0, rz = 0, props = true; const e = RA.effect; const hit = k > RT;
    const freefall = (s) => -.5 * G * s * s;
    if (hit) switch (e) {
      case 'fall': oy = freefall(tau); rx = tau * 1.7; rz = tau * .6; props = false; break;
      case 'spin_fall': oy = freefall(tau) * .7; ry = tau * tau * 5; rz = Math.min(.45, tau * .5); break;
      case 'parachute': { const td = .45; oy = tau < td ? freefall(tau) : freefall(td) - (tau - td) * 1.1; chute.visible = tau > td; chute.scale.setScalar(Math.min(1, (tau - td) * 2.5) + .01); rz = tau > td ? .12 * Math.sin(tau * 2.6) : tau * 2; props = false; break; }
      case 'forced_land': oy = (gy - y0) * seg(k, RT + .05, .9); rz = .05 * Math.sin(tau * 6); break;
      case 'drift': ox = 2.8 * seg(k, RT, .8) + .15 * Math.sin(tau * 3); rz = -.3 * (seg(k, RT, .58) - seg(k, .72, .9)); break;
      case 'yaw_wobble': ry = .55 * Math.sin(tau * 6) * Math.exp(-tau * .35); rz = .14 * Math.sin(tau * 10) * Math.exp(-tau * .3); oy = -.25 * Math.sin(Math.min(Math.PI, tau)); break;
      case 'return_home': ry = Math.PI * seg(k, RT, .62); ox = -6 * seg(k, .62, .95); rz = .12 * seg(k, .6, .65); break;
      case 'hover_hold': ox = .03 * Math.sin(tau * 5); oz = .03 * Math.cos(tau * 4); halo.visible = true; halo.material.opacity = .5 + .4 * Math.sin(tau * 6); break;
      case 'part_detach': { const p = drone.userData.props[0]; if (p) { p.userData.home = p.userData.home || p.position.clone(); p.position.y = p.userData.home.y + freefall(tau); p.position.x = p.userData.home.x * (1 + tau * .4); p.rotation.x = tau * 6; } rz = .25 * Math.sin(tau * 5); oy = freefall(tau) * .35; break; }
      case 'fire': smoke.visible = flame.visible = true; oy = (gy - y0) * seg(k, RT + .1, .92); props = oy > (gy - y0) + .01; break;
      case 'shutdown_on_ground': props = false; oy = Math.max(gy - y0, freefall(tau)); break;
      case 'payload_drop': { const P = drone.userData.slots.payload; if (P) P.position.y = Math.max(gy - y0 - partY(drone, 'payload').min, freefall(tau)); rz = .12 * Math.sin(tau * 4) * Math.exp(-tau); break; }
    }
    if (y0 + oy < gy) { oy = gy - y0; if (e === 'fall' || e === 'spin_fall') { rx = .4; rz = .25; ry = ry % (Math.PI * 2); } props = props && e !== 'fall' && e !== 'spin_fall' && e !== 'parachute'; if (e === 'parachute') { chute.scale.y = .25; chute.position.x = .6; } }
    drone.position.set(ox, y0 + oy, oz); drone.rotation.set(rx, ry, rz); RA.propsOn = props;
    if (smoke.visible) { const sp = smoke.geometry.attributes.position, fp = flame.geometry.attributes.position, by = drone.position.y + (drone.userData.topY || .4);
      smoke.userData.seed.forEach((q, i) => { const a = (tau * .6 + q[0]) % 1; sp.setXYZ(i, ox + (q[1] - .5) * .3 + a * .8, by + a * 2.2, oz + (q[2] - .5) * .3); }); sp.needsUpdate = true;
      flame.userData.seed.forEach((q, i) => { const a = (tau * 2 + q[0]) % 1; fp.setXYZ(i, ox + (q[1] - .5) * .25, by + a * .4, oz + (q[2] - .5) * .25); }); fp.needsUpdate = true; }
    chute.position.set(drone.position.x, drone.position.y + (drone.userData.topY || .4), 0); halo.position.set(drone.position.x, drone.position.y + .3, drone.position.z);
  }
  function showRisk(viz, anim) {
    riskViz = viz; raCfg = anim === undefined ? raCfg : anim; if (risk) { stage.remove(risk); risk = null; }
    fxReset(); RA = raCfg && viz ? { ...raCfg, t0: clock.elapsedTime, cyc: 0, k: 0 } : null; setEnv(RA ? raCfg.env : 'indoor'); applyLoc();
    if (viz && drone) { risk = buildRiskFX(viz, drone); placeRisk(); stage.add(risk); }
  }
  function placeRisk() { if (risk && drone && !(RA && RA.k > RT && RA.k < .96)) risk.position.y = risk.userData.ground ? (env === 'outdoor_flight' ? -FLY : 0) : drone.position.y; }
  /* ---------- mission: order -> load -> fly -> deliver -> return -> battery -> ready ---------- */
  const MW = grp(scene, 'missionWorld'); MW.visible = false; let MS = null; if (window.__TEST__) window.__MW = MW;
  const PHARM_OFF = V(0, 0, -21), DROP = V(49.5, 0, 42.5), HOUSE = V(48, 0, 36), ALT = 22, DOOR = V(-6, 0, -5.4);
  const keepOut = []; { const ph = buildPharmacy(opts.site); ph.position.copy(PHARM_OFF); MW.add(ph); keepOut.push(new THREE.Box3().setFromObject(ph));
    mesh(new THREE.PlaneGeometry(34, 12), new THREE.MeshStandardMaterial({ color: 0x45484e, roughness: .95 }), [-2, .02, 0.5], [-Math.PI / 2, 0, 0], MW).castShadow = false;
    for (let i = 0; i < 9; i++) box(.1, .006, 4.5, new THREE.MeshBasicMaterial({ color: 0xffffff }), [-17 + i * 3.2, .03, 3.4], MW);
    const h = buildHouse(); h.position.copy(HOUSE); MW.add(h); keepOut.push(new THREE.Box3().setFromObject(h)); keepOut.push(new THREE.Box3(V(-19, -1, -5.5), V(15, 5, 6.5))); keepOut.push(new THREE.Box3(V(DROP.x - 3, -1, DROP.z - 3), V(DROP.x + 3, 5, DROP.z + 3))); keepOut.forEach(b => b.expandByScalar(1.2)); }
  const inKeepOut = (o, m) => { const q = o.position; return keepOut.some(b => q.x > b.min.x - m && q.x < b.max.x + m && q.z > b.min.z - m && q.z < b.max.z + m); };
  const floraReset = () => { (out.userData.flora || []).forEach(f => f.visible = !f.userData.off); (out.userData.houses || []).forEach(hm => hm.visible = true); };
  const people = { pharm: person(1, 0xf2f2f2), pilot: person(1, 0x24426e), tech: person(1, 0x2e7d32), cust: person(1, 0xc0392b) }; Object.values(people).forEach(p => { MW.add(p); p.visible = false; });
  const rc = box(.22, .12, .06, M.black, [0, 1.12, .28], people.pilot); const tab = box(.26, .18, .02, new THREE.MeshBasicMaterial({ color: 0x3fa9ff }), [0, 1.15, .3], people.pilot);
  const parcelHand = box(.3, .2, .25, M.cardboard, [0, 1.0, .35], people.pharm), parcelCust = box(.4, .25, .3, M.cardboard, [0, 1.0, .35], people.cust), packHand = box(.25, .12, .16, M.blue, [0, 1.05, .35], people.tech);
  const groundParcel = box(.4, .25, .3, M.cardboard, [0, .125, 0], MW); groundParcel.visible = false;
  const tether = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V()]), new THREE.LineBasicMaterial({ color: 0x222222 })); MW.add(tether); tether.visible = false;
  const route = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0x3fa9ff, dashSize: 1.2, gapSize: .8 })); MW.add(route);
  const los = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V()]), new THREE.LineDashedMaterial({ color: 0x22ff66, dashSize: .6, gapSize: .5 })); MW.add(los);
  const daa = mesh(new THREE.ConeGeometry(4, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x2ee6c9, transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false }), [0, 0, 0], null, MW); daa.visible = false;
  const intruder = grp(MW); { const bm = new THREE.MeshStandardMaterial({ color: 0x333333 }); box(.5, .12, .5, bm, [0, 0, 0], intruder); for (const [x, z] of [[.4, .4], [-.4, .4], [.4, -.4], [-.4, -.4]]) cyl(.25, .25, .01, new THREE.MeshBasicMaterial({ color: 0x888888, transparent: true, opacity: .5 }), [x, .06, z], intruder); } intruder.visible = false;
  const guide = mesh(new THREE.RingGeometry(.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0x2ee6c9, transparent: true, opacity: .8, side: THREE.DoubleSide }), [0, .2, 0], [-Math.PI / 2, 0, 0], MW); guide.visible = false;
  const walk = (p, a, b, k) => { p.visible = true; p.position.lerpVectors(a, b, k); const d = b.clone().sub(a); if (d.lengthSq() > .01) p.rotation.y = Math.atan2(d.x, d.z); p.position.y = Math.abs(Math.sin(k * 40)) * .04 * (k > 0 && k < 1 ? 1 : 0); };
  function missionPlan(c) { // phase list; who does each step depends on the autonomy level, dock and payload
    const L = c.level, autoLoad = L >= 3 && c.dockFns.includes('payload_load'), autoSwap = c.dockFns.includes('swap') && L >= 2, charge = !autoSwap && c.dockFns.includes('charge');
    const winch = /winch/.test(c.payloadViz || '');
    return [
      { id: 'load', d: 6, who: autoLoad ? 'Dock' : 'Pharmacist', t: autoLoad ? 'Dock lifts the parcel into the drone' : 'Pharmacist brings the order out and clips the box on', staff: autoLoad ? 0 : 3 },
      { id: 'check', d: 3, who: L === 0 ? 'Pilot' : L === 1 ? 'Pilot' : 'Remote ops', t: L === 0 ? 'Pilot on site: pre-flight check, RC in hand' : L === 1 ? 'Pilot on site uploads the planned mission' : L === 2 ? 'Remote operator approves take-off (1 drone per operator)' : L === 3 ? 'Remote operator supervises (about 5 drones each)' : 'System self-checks; no human sign-off', staff: [5, 3, 1, .5, 0][L] },
      { id: 'takeoff', d: 3, who: L === 0 ? 'Pilot' : 'Auto', t: L === 0 ? 'Manual take-off' : 'Automatic take-off to cruise height', staff: 0 },
      { id: 'out', d: 10, who: L <= 1 ? 'Pilot (line of sight)' : L === 2 ? 'Auto + 1:1 operator' : 'Auto + supervisor', t: L === 0 ? 'Pilot flies it by hand and must keep it in sight' : L === 1 ? 'Waypoint mission; pilot watches, must keep it in sight' : L === 2 ? 'Flies the route; remote operator watches live video' : 'Flies the route and avoids traffic on its own', staff: [3, 3, 3, .6, .15][L], daa: L >= 3 },
      { id: 'deliver', d: winch ? 7 : 6, who: 'Auto', t: winch ? 'Hovers at 8 m and lowers the box on a tether' : 'Lands in the yard and releases the box', staff: 0, winch },
      { id: 'back', d: 9, who: L <= 1 ? 'Pilot (line of sight)' : 'Auto', t: 'Flies back to the pharmacy', staff: [3, 3, 3, .6, .15][L] },
      { id: 'land', d: 3.5, who: L === 0 ? 'Pilot' : 'Auto', t: L === 0 ? 'Manual landing on the pad' : L >= 2 ? 'Precision landing on the tag' : 'GPS landing (±1 m), pilot ready to take over', staff: 0 },
      { id: 'service', d: 7, who: autoSwap ? 'Dock' : charge ? 'Dock' : 'Technician', t: autoSwap ? 'Dock swaps the battery automatically' : charge ? 'Dock charges the pack through the contacts (~60 min)' : 'Staff member swaps the battery by hand', staff: autoSwap || charge ? 0 : 4, autoSwap, charge },
      { id: 'ready', d: 2.5, who: 'Auto', t: 'Ready for the next order', staff: 0 },
    ];
  }
  function setMission(cfg) {
    if (!cfg) { MS = null; MW.visible = false; floraReset(); Object.values(people).forEach(p => p.visible = false); if (drone) { drone.position.set(0, .085 + dH(), 0); drone.rotation.set(0, 0, 0); const P = drone.userData.slots.payload; if (P) { P.position.set(0, 0, 0); P.scale.setScalar(1); } } setEnv('indoor'); auto = true; camera.position.set(1.45, .85, 1.6); controls.target.set(0, baseY, 0); return; }
    const plan = missionPlan(cfg); let acc = 0; plan.forEach(p => { p.t0 = acc; acc += p.d; });
    MS = { cfg, plan, T: acc, t: 0, speed: MS ? MS.speed : 1, playing: true };
    setEnv('outdoor_dock'); out.userData.houses && out.userData.houses.forEach(hm => { const q = hm.position; const segD = (() => { const ax = 0, az = 0, bx = DROP.x, bz = DROP.z, t2 = Math.max(0, Math.min(1, ((q.x - ax) * (bx - ax) + (q.z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(q.x - (ax + t2 * (bx - ax)), q.z - (az + t2 * (bz - az))); })();
      hm.visible = q.distanceTo(V(-2, 0, -10)) > 28 && q.distanceTo(HOUSE) > 20 && segD > 12; });
    (out.userData.flora || []).forEach(f => { f.visible = !f.userData.off && !inKeepOut(f, f.children.length > 2 ? 3.5 : 2); }); // no cacti or trees in the car park, the shop, the street or the customer's yard // keep the pharmacy, the route and the customer's plot clear
    MW.visible = true; stage.rotation.y = 0; auto = false; tickDock(null, 0); dockRun = false;
    const top = .085 + ground.userData.dockH; route.geometry.setFromPoints([V(0, top, 0), V(0, ALT, 0), V(DROP.x, ALT, DROP.z), V(DROP.x, 1, DROP.z)]); route.computeLineDistances(); route.visible = cfg.level >= 1;
    camera.position.set(-9, 7, 14); controls.target.set(0, 1.5, 0);
  }
  function missionTick(dt) {
    if (!MS || !drone) return; if (MS.playing) MS.t = (MS.t + dt * MS.speed) % MS.T;
    const t = MS.t, ph = MS.plan.find(p => t >= p.t0 && t < p.t0 + p.d) || MS.plan[0], k = (t - ph.t0) / ph.d; MS.ph = ph; MS.k = k;
    const top = .085 + ground.userData.dockH, P = drone.userData.slots.payload, BT = drone.userData.slots.battery, SW = drone.userData.slots.battery_swap;
    const hover = V(DROP.x, ALT, DROP.z), L = MS.cfg.level; let pos = V(0, top, 0), yaw = 0, pitch = 0, roll = 0, spinOn = false;
    Object.values(people).forEach(p => p.visible = false); parcelHand.visible = parcelCust.visible = packHand.visible = false; rc.visible = tab.visible = false;
    tether.visible = false; daa.visible = false; intruder.visible = false; guide.visible = false; los.visible = false; groundParcel.visible = false;
    if (P) { P.position.set(0, 0, 0); P.scale.setScalar(1); } [BT, SW].forEach(g => g && g.position.set(0, 0, 0));
    const after = (id) => MS.plan.findIndex(p => p.id === id) < MS.plan.indexOf(ph);
    if (after('deliver')) { if (P) P.scale.setScalar(.01); if (!after('service') || ph.id === 'ready') { groundParcel.visible = false; } }
    const pilotAt = V(-4.5, 0, -1.2);
    if (L <= 1 && ['check', 'takeoff', 'out', 'deliver', 'back', 'land'].includes(ph.id)) { people.pilot.visible = true; people.pilot.position.copy(pilotAt); people.pilot.rotation.y = Math.atan2(drone.position.x - pilotAt.x, drone.position.z - pilotAt.z); (L === 0 ? rc : tab).visible = true; }
    switch (ph.id) {
      case 'load': {
        if (ph.who === 'Dock') { if (P) P.scale.setScalar(Math.max(.01, seg(k, .3, .8))); }
        else { const near = V(-1.7, 0, 1.2); if (k < .45) { walk(people.pharm, DOOR, near, k / .45); parcelHand.visible = true; if (P) P.scale.setScalar(.01); } else if (k < .6) { walk(people.pharm, near, near, 1); if (P) P.scale.setScalar(Math.max(.01, seg(k, .45, .6))); } else walk(people.pharm, near, DOOR, (k - .6) / .4); }
        break; }
      case 'check': spinOn = k > .6; break;
      case 'takeoff': pos.y = lerp(top, ALT, seg(k, 0, 1)); spinOn = true; if (L === 0) roll = .04 * Math.sin(k * 20); break;
      case 'out': case 'back': {
        const a = ph.id === 'out' ? V(0, ALT, 0) : hover, b = ph.id === 'out' ? hover : V(0, ALT, 0); const e = seg(k, 0, 1); pos.lerpVectors(a, b, e); spinOn = true;
        const dir = b.clone().sub(a); yaw = Math.atan2(dir.x, dir.z) - Math.PI / 2; pitch = -.16 * Math.sin(Math.PI * Math.min(1, k * 1.15));
        if (ph.daa && ph.id === 'out') { // detect & avoid: another drone crosses, ours yields and sidesteps
          const m = a.clone().lerp(b, .5); const side = V(-dir.z, 0, dir.x).normalize(); intruder.visible = k > .25 && k < .75; intruder.position.copy(m).addScaledVector(side, lerp(14, -14, seg(k, .25, .75))).add(V(0, .5, 0));
          const dodge = Math.sin(Math.PI * seg(k, .3, .62)); pos.addScaledVector(side, -dodge * 4); daa.visible = k > .2 && k < .7; daa.position.copy(pos).addScaledVector(dir.clone().normalize(), 4.5); daa.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize().negate()); }
        break; }
      case 'deliver': {
        const g = V(DROP.x, 0, DROP.z); spinOn = true;
        if (ph.winch) { pos.copy(hover).setY(lerp(ALT, 8, seg(k, 0, .25))); if (k > .7) pos.y = lerp(8, ALT, seg(k, .8, 1));
          if (P) { const py = partY(drone, 'payload'); const drop = -(pos.y + py.min) * seg(k, .25, .55); const up = seg(k, .62, .78); P.position.y = drop * (1 - up); P.scale.setScalar(k > .58 ? .01 : 1);
            if (k > .25 && k < .78) { tether.visible = true; tether.geometry.setFromPoints([V(pos.x, pos.y + .05, pos.z), V(pos.x, pos.y + py.max + P.position.y, pos.z)]); } }
          if (k > .58) groundParcel.visible = true;
        } else { pos.copy(hover).setY(k < .4 ? lerp(ALT, 0, seg(k, 0, .4)) : k < .6 ? 0 : lerp(0, ALT, seg(k, .6, 1))); spinOn = k < .38 || k > .6; if (P && k > .45) P.scale.setScalar(.01); if (k > .45) groundParcel.visible = true; }
        groundParcel.position.set(DROP.x + (ph.winch ? 0 : 1.2), .125, DROP.z);
        const door = V(HOUSE.x - 1.5, 0, HOUSE.z + 3.9); if (k > .6) { const kk = (k - .6) / .4; const at = V(groundParcel.position.x, 0, groundParcel.position.z + .5); if (kk < .5) walk(people.cust, door, at, kk / .5); else { walk(people.cust, at, door, (kk - .5) / .5); groundParcel.visible = false; parcelCust.visible = true; } }
        break; }
      case 'land': { pos.y = lerp(ALT, top, seg(k, 0, .9)); spinOn = k < .92; if (L >= 2) { guide.visible = true; guide.position.set(0, top + .02, 0); guide.scale.setScalar(1 + (1 - k) * 2); } if (L === 0) roll = .05 * Math.sin(k * 25) * (1 - k); break; }
      case 'service': {
        const DA = ground.userData.dockAnim, useDA = DA && (ph.autoSwap || (ph.charge && MS.cfg.dockViz !== 'swap_dock'));
        if (useDA) { DA(lerp(.02, .95, k), t, drone, top); MS.dockDirty = true; } // the dock's own cycle: gantry swap, hangar close + charge, pad contacts glow
        if (ph.autoSwap || ph.charge) { if (!useDA || ph.charge) { guide.visible = true; guide.position.set(0, top + .02, 0); guide.material.color.setHex(ph.charge ? 0x3fa9ff : 0x22ff66); guide.scale.setScalar(1 + .15 * Math.sin(t * 6)); } }
        else { const near = V(-1.7, 0, 1.2); if (k < .35) walk(people.tech, DOOR, near, k / .35); else if (k < .7) { walk(people.tech, near, near, 1); const kk = (k - .35) / .35; const off = Math.sin(Math.PI * kk) * .9; [BT, SW].forEach(g2 => g2 && g2.position.set(-off * .8, off * .35, off * .5)); packHand.visible = kk > .5; } else walk(people.tech, near, DOOR, (k - .7) / .3); }
        break; }
    }
    if (ph.id !== 'service') { guide.material.color.setHex(0x2ee6c9); if (MS.dockDirty && ground.userData.dockAnim) { ground.userData.dockAnim(null, 0, drone, top); MS.dockDirty = false; } }
    drone.position.copy(pos); drone.rotation.set(0, 0, 0); drone.rotation.y = yaw; drone.rotateZ(pitch); drone.rotation.x += roll;
    if (L <= 1 && people.pilot.visible) { los.visible = true; los.geometry.setFromPoints([people.pilot.position.clone().setY(1.5), drone.position.clone()]); los.computeLineDistances(); const far = people.pilot.position.distanceTo(drone.position) > 45; los.material.color.setHex(far ? 0xff4d4d : 0x22ff66); }
    drone.userData.props.forEach((p, i) => { p.rotation.y += (i % 2 ? -1 : 1) * (spinOn ? 1 : 0) * dt * 40; });
    MS.spin = spinOn;
  }
  function setSpin(on) { spin = on; }
  function setHover(on) { hover = on ? 1 : 0; }
  function tickDock(u, t) { dockDy = 0; const a = ground && ground.userData.dockAnim; if (!a || !drone) return null; const r = a(u, t, drone, .085 + ground.userData.dockH) || {}; dockDy = r.dy || 0; return r; }
  function setDock(on) { dockRun = !!on && !!(ground && ground.userData.dockAnim); dockT = 0; if (!dockRun) tickDock(null, 0); return dockRun; }
  const hasDock = () => !!(ground && ground.userData.dockAnim);
  function resetView() { auto = true; camera.position.set(1.45, .85, 1.6); }
  function frameShot() { renderer.render(scene, camera); return canvas.toDataURL('image/jpeg', .85); }
  let running = true;
  function loop() {
    if (!running) return; requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    if (auto) stage.rotation.y += dt * .18;
    fac.tt.rotation.y = stage.rotation.y;
    // robot idle
    fac.robot.turret.rotation.y = Math.sin(t * .4) * .8; fac.robot.lower.rotation.z = -.35 + Math.sin(t * .6) * .15; fac.robot.upper.rotation.z = 1.6 + Math.sin(t * .5 + 1) * .25;
    fac.convBoxes.forEach((b, i) => { b.position.z = ((t * .35 + i * 2) % 10) - 5; });
    if (drone && MS) { missionTick(dt); const ty = drone.position.clone().add(V(0, .4, 0)); const dlt = ty.sub(controls.target).multiplyScalar(Math.min(1, dt * 2.5)); controls.target.add(dlt); camera.position.add(dlt); controls.update(); renderer.render(scene, camera); return; }
    if (drone) {
      hoverT += ((dockRun ? 0 : hover) - hoverT) * dt * 2;
      let dr = null; if (dockRun && !RA) { dockT += dt / (ground.userData.dockS || DOCK_S); dr = tickDock(dockT % 1, t); }
      drone.position.y = .085 + dH() + hoverT * (.55 + Math.sin(t * 1.6) * .04) + dockDy;
      const sp = RA && RA.propsOn === false ? 0 : spin || hover || (dr && dr.spin) || (RA && env === 'outdoor_flight') ? 1 : 0; drone.userData.props.forEach((p, i) => { p.rotation.y += (i % 2 ? -1 : 1) * sp * dt * 40; });
      if (drone.userData.cc && !(dockRun && !RA)) { drone.userData.cc.setProps(sp); }
      drone.userData.strobes.forEach((s, i) => { s.material.opacity = (Math.sin(t * 6 + i) > .6) ? 1 : .15; });
      if (RA) applyRA(t);
      if (risk) { placeRisk(); risk.userData.update(RA ? t - RA.t0 : t); if (!RA) { if (riskViz === 'wind') drone.rotation.z = Math.sin(t * 2) * .06 * (hoverT); else drone.rotation.z = 0; } }
    }
    if (ground) ground.userData.rings.forEach((r, i) => { r.rotation.z += dt * (i % 2 ? -.6 : .8); });
    pop.forEach(p => { p.t += dt * 2.2; const k = Math.min(1, p.t); const e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); p.o.scale.setScalar(Math.max(.01, e)); });
    pop = pop.filter(p => p.t < 1);
    const ty = RA && env === 'outdoor_flight' ? drone.position.y + .3 : baseY + hoverT * .55; const tdy = (ty - controls.target.y) * Math.min(1, dt * 3); controls.target.y += tdy; if (RA && env === 'outdoor_flight') camera.position.y += tdy; // follow a falling drone
    controls.update(); renderer.render(scene, camera);
  }
  if (!opts.noLoop) loop();
  function setOffset(px) { offX = px; resize(); }
  return { testDrone: () => window.__TEST__ ? drone : null, testCam: (p, t) => { const o = drone ? drone.position : V(0, 0, 0); camera.position.set(o.x + p[0], o.y + p[1], o.z + p[2]); controls.target.set(o.x + t[0], o.y + t[1], o.z + t[2]); controls.update(); }, setMission, missionState: () => MS && { t: MS.t, T: MS.T, ph: MS.ph && MS.ph.id, k: MS.k, plan: MS.plan, playing: MS.playing, speed: MS.speed }, missionCtl: (o) => { if (!MS) return; Object.assign(MS, o); }, missionAt: (sec) => { if (!MS) return; MS.t = sec; MS.playing = false; missionTick(0); const ty = drone.position.clone().add(V(0, .4, 0)); const dlt = ty.sub(controls.target); controls.target.add(dlt); camera.position.add(dlt); controls.update(); renderer.render(scene, camera); }, setBuildMission: () => MS && setMission(MS.cfg), setOffset, setBuild, showRisk, riskPhase: () => RA ? RA.k : null, renderRiskAt: (u) => { if (!RA || !drone) return; pop.forEach(p => p.o.scale.setScalar(1)); pop = []; const t = RA.t0 + u * RP; RA.cyc = 0; fxReset(); drone.position.y = .085 + dH() + hover * .55; hoverT = hover; applyRA(t); if (risk) { placeRisk(); risk.userData.update(t - RA.t0); } const ny = env === 'outdoor_flight' ? drone.position.y + .3 : baseY + hover * .55; camera.position.y += ny - controls.target.y; controls.target.set(drone.position.x, ny, 0); controls.update(); renderer.render(scene, camera); }, riskAt: (u) => { if (!RA) return; RA.t0 = clock.elapsedTime - u * RP; RA.cyc = 0; fxReset(); }, setEnv, setSpin, setHover, setDock, hasDock, dockAt: (u) => { pop.forEach(p => p.o.scale.setScalar(1)); pop = []; controls.update(); tickDock(u, u * DOCK_S); if (drone) drone.position.y = .085 + ground.userData.dockH + dockDy; renderer.render(scene, camera); }, resetView, frameShot, renderOnce: () => { pop.forEach(p => p.o.scale.setScalar(1)); pop = []; if (drone) drone.position.y = .085 + dH() + hover * .55; placeRisk(); if (risk) risk.userData.update(2.3); controls.target.y = baseY + hover * .55; controls.update(); renderer.render(scene, camera); }, stop: () => running = false, camera, controls, scene };
}

/* ---------- item thumbnails (mini 3D renders) ---------- */
function iconCanvas(kind, label) {
  const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(220,230,255,.75)'; g.lineWidth = 6; g.lineCap = 'round';
  if (kind === 'none') { g.beginPath(); g.arc(80, 80, 42, 0, 7); g.stroke(); g.beginPath(); g.moveTo(50, 110); g.lineTo(110, 50); g.stroke(); }
  else if (kind === 'level') {
    const n = +label, cols = ['#8b98b5', '#3fa9ff', '#2ee6c9', '#b06bff', '#ff8a1f'];
    for (let i = 0; i < 4; i++) { g.strokeStyle = i < n ? cols[n] : 'rgba(200,210,240,.18)'; g.lineWidth = 7; g.beginPath(); g.ellipse(80, 118 - i * 22, 48 - i * 4, 13, 0, 0, 7); g.stroke(); }
    g.fillStyle = cols[n]; g.font = 'bold 34px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillText('L' + n, 80, 40);
  }
  return c.toDataURL();
}
export function makeThumbs(frame, baseSel, opt, LK0, slots, onEach) { let LK = LK0;
  const size = 160, cv = document.createElement('canvas'); cv.width = cv.height = size;
  let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return; }
  r.setSize(size, size, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.setClearColor(0, 0);
  const sc = new THREE.Scene(); const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  sc.add(new THREE.HemisphereLight(0xdfe9ff, 0x333333, 1.1)); const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(2, 4, 3); sc.add(dl);
  const cam = new THREE.PerspectiveCamera(30, 1, .01, 50);
  const multi = Object.fromEntries(slots.map(s => [s.id, s.multi]));
  const ids = Object.keys(opt); let i = 0;
  const one = (id) => {
    const o = opt[id];
    if (o.slot === 'autonomy') return iconCanvas('level', o.viz.slice(1));
    if (o.viz === 'none') return iconCanvas('none');
    const sel = JSON.parse(JSON.stringify(baseSel)); slots.forEach(s => { if (s.multi) sel[s.id] = []; });
    sel[o.slot] = multi[o.slot] ? [id] : id;
    const holder = new THREE.Group(); let parts = []; const isCC = o.viz.startsWith('cc_'); if (!isCC) LK = { ...LK0, __parts: true }; else LK = LK0;
    if (['dock', 'tools'].includes(o.slot)) { const G = buildGround(frame, sel, opt, LK, buildDrone(frame, sel, opt, LK)); parts = [G.getObjectByName(o.slot)]; }
    else {
      const D = buildDrone(frame, sel, opt, LK), S = D.userData.slots;
      if (isCC) D.updateMatrixWorld(true);
      if (isCC) parts = (D.userData.meshes || {})[o.viz.slice(3) === 'battery_swap' ? 'battery' : o.viz.slice(3)] || [];
      else if (o.slot === 'props') parts = [D.userData.props[0]];
      else if (o.slot === 'battery_swap') parts = [S.battery_swap, S.battery];
      else if (o.slot === 'protection' && o.viz !== 'canopy_ip43') { const f = new THREE.Group(); const plate = S.frame.children[1]; parts = [S.frame]; }
      else parts = [S[o.slot]];
    }
    parts.filter(Boolean).forEach(p => { if (!isCC) p.updateMatrixWorld(true); const c = p.clone(); c.applyMatrix4(p.parent ? p.parent.matrixWorld : new THREE.Matrix4()); holder.add(c); });
    if (o.slot === 'props' && !isCC) holder.children.forEach(c => c.position.set(0, 0, 0));
    holder.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(holder); if (b.isEmpty()) return iconCanvas('none');
    const ctr = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()); const rad = Math.max(sz.x, sz.y, sz.z) * .62 || .1;
    holder.position.sub(ctr); sc.add(holder);
    const dir = new THREE.Vector3(1.1, .75, 1.25).normalize(); cam.position.copy(dir.multiplyScalar(rad / Math.sin(THREE.MathUtils.degToRad(15)) * .82)); cam.lookAt(0, 0, 0);
    r.render(sc, cam); const url = cv.toDataURL('image/png'); sc.remove(holder);
    holder.traverse(m => { if (m.isMesh) m.geometry.dispose(); });
    return url;
  };
  const step = () => { const t0 = performance.now(); while (i < ids.length && performance.now() - t0 < 30) { const id = ids[i++]; try { onEach(id, one(id)); } catch (e) { console.warn('thumb', id, e); } } if (i < ids.length) setTimeout(step, 0); else { r.dispose(); onEach(null); } };
  step();
}
