// ===== Dock Lab core kit (K). Units: metres, y up. Shared by every concept file. =====
// Concept files call DL.add({...meta, build(ctx)}) and use THREE + K in scope (no imports).
const DL = { list: [], add(c) { this.list.push(c); } };
const K = {};
// ---- V1 · Hexa 16" (from the garage / research site, V1-1) ----
K.V1 = {
  wheelbase: 0.894, armR: 0.447, propR: 0.203, propY: 0.47,      // prop disc radius 0.203 m at motor radius 0.447 m
  reach: 0.65,                    // farthest prop tip from centre (0.447+0.203)
  foot: [1.3, 1.18],              // plan footprint incl. props (x, z)
  bodyY: 0.33, bodyR: 0.17,       // hex body plate (300 mm) at gear height 330 mm
  skidZ: 0.25, skidL: 0.56, skidR: 0.012, // two landing skids along x at z=±0.25, 0.56 m long, at y=0
  cas: { w: 0.196, h: 0.082, d: 0.108, y: 0.38 },  // battery cassette (x len, height, z width), centre y; slides out along +x
  box: { w: 0.40, h: 0.25, d: 0.30, y: 0.175 },    // insulated parcel box (x, y, z), centre y (bottom at 0.05)
  mass: 9.3,
  arms: [30, 90, 150, 210, 270, 330],              // arm angles (deg, from +x toward +z)
};
// ---- materials ----
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .1 }, o));
K.M = {
  steel: mat(0xc3cad3, { metalness: .6, roughness: .35 }),
  alu: mat(0xdfe3e8, { metalness: .5, roughness: .4 }),
  dark: mat(0x2a3038, { roughness: .6 }),
  carbon: mat(0x1b1e23, { roughness: .45, metalness: .3 }),
  white: mat(0xf2f3f5, { roughness: .7 }),
  concrete: mat(0xb9b6ae, { roughness: .95 }),
  accent: mat(0xff7a1a, { roughness: .5 }),
  blue: mat(0x2f6fd6, { roughness: .45 }),
  batt: mat(0x274a7a, { roughness: .4, metalness: .2 }),
  green: mat(0x2fbf71, { roughness: .5 }),
  yellow: mat(0xf2c230, { roughness: .6 }),
  red: mat(0xd8423a, { roughness: .5 }),
  rubber: mat(0x111316, { roughness: .9 }),
  wood: mat(0xb08a5a, { roughness: .85 }),
  cardboard: mat(0xc9a06e, { roughness: .9 }),
  glass: mat(0x9fd3ff, { transparent: true, opacity: .28, roughness: .1, metalness: .1, depthWrite: false }),
  water: mat(0x2b7fb8, { transparent: true, opacity: .8, roughness: .2 }),
  solar: mat(0x1c2c55, { roughness: .25, metalness: .5 }),
  ledG: mat(0x2fff8a, { emissive: 0x2fff8a, emissiveIntensity: 1.2 }),
  ledO: mat(0xff9a2f, { emissive: 0xff7a1a, emissiveIntensity: 1.2 }),
  ledB: mat(0x58b6ff, { emissive: 0x3f9fff, emissiveIntensity: 1.2 }),
  ledR: mat(0xff4040, { emissive: 0xff2020, emissiveIntensity: 1.2 }),
};
K.mat = mat; // make a custom material: K.mat(0xRRGGBB, {opts})
// ---- mesh helpers (all return the mesh; pos = [x,y,z] centre; rot = [rx,ry,rz]) ----
function put(m, parent, pos, rot) {
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
K.group = (parent, pos, rot) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0); if (parent) parent.add(g); return g; };
K.box = (w, h, d, m, parent, pos, rot) => put(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), parent, pos, rot);
K.cyl = (rt, rb, h, m, parent, pos, rot, seg = 24) => put(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), parent, pos, rot);
K.sphere = (r, m, parent, pos, seg = 20) => put(new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)), m), parent, pos);
K.torus = (R, r, m, parent, pos, rot, arc = Math.PI * 2) => put(new THREE.Mesh(new THREE.TorusGeometry(R, r, 10, 40, arc), m), parent, pos, rot);
K.cone = (r, h, m, parent, pos, rot, seg = 24, open = false) => put(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg, 1, open), m), parent, pos, rot);
// tube through points [[x,y,z],...]
K.tube = (pts, r, m, parent) => put(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), Math.max(8, pts.length * 8), r, 8, false), m), parent);
// straight rod between two points
K.rod = (a, b, r, m, parent) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const c = put(new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), m), parent);
  c.position.copy(A).add(B).multiplyScalar(.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return c;
};
// extruded 2D shape in the x/z plane: pts [[x,z],...], height h, bottom at y
K.slab = (pts, h, m, parent, y = 0) => {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
  return put(new THREE.Mesh(g, m), parent);
};
// lathe (revolved profile [[r,y],...]) – funnels, bowls, domes
K.lathe = (prof, m, parent, pos, seg = 40) => { const mm = m.clone(); mm.side = THREE.DoubleSide; return put(new THREE.Mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), seg), mm), parent, pos); };
// flat aruco-like landing marker on a plate (size s) at y
K.marker = (s, parent, pos) => {
  const g = K.group(parent, pos);
  K.box(s, .004, s, K.M.white, g, [0, .002, 0]);
  const b = s / 7, pat = [[1,1,1,1,1],[1,0,1,0,1],[1,1,0,0,1],[1,0,0,1,1],[1,1,1,1,1]];
  pat.forEach((row, i) => row.forEach((v, j) => { if (v) K.box(b, .006, b, K.M.dark, g, [(j - 2) * b, .003, (i - 2) * b]); }));
  return g;
};
// simple text-free sign / screen panel
K.screen = (w, h, parent, pos, rot, m = K.M.ledB) => { const g = K.group(parent, pos, rot); K.box(w + .02, h + .02, .02, K.M.dark, g, [0, 0, 0]); K.box(w, h, .005, m, g, [0, 0, .011]); return g; };
// a 1.8 m person silhouette (scale reference)
K.person = (parent, pos, ry = 0) => {
  const g = K.group(parent, pos, [0, ry, 0]); const m = mat(0x5d6b7c, { roughness: .8 });
  K.cyl(.13, .11, .62, m, g, [0, 1.17, 0]); K.sphere(.11, m, g, [0, 1.62, 0]);
  K.cyl(.06, .05, .85, m, g, [-.07, .43, 0]); K.cyl(.06, .05, .85, m, g, [.07, .43, 0]);
  K.cyl(.04, .035, .6, m, g, [-.19, 1.15, 0], [0, 0, .12]); K.cyl(.04, .035, .6, m, g, [.19, 1.15, 0], [0, 0, -.12]);
  return g;
};
// ---- parts the dock handles ----
// battery cassette (origin = centre). Long axis x. Orange pull handle on +x end, gold contacts on -x end.
K.cassette = (parent, pos) => {
  const c = V => K.V1.cas[V];
  const g = K.group(parent, pos); g.userData.kind = 'cassette';
  K.box(c('w'), c('h'), c('d'), K.M.batt, g, [0, 0, 0]);
  K.box(.012, c('h') * .6, c('d') * .7, K.M.accent, g, [c('w') / 2 + .006, 0, 0]);
  K.box(.004, .02, .05, K.M.yellow, g, [-c('w') / 2 - .002, 0, 0]);
  K.box(c('w') * .5, .004, c('d') * .6, K.M.ledG, g, [-.02, c('h') / 2 + .002, 0]);
  return g;
};
// parcel box (origin = centre). x 0.40, y 0.25, z 0.30. White insulated with orange band.
K.parcel = (parent, pos, m = K.M.white) => {
  const b = K.V1.box, g = K.group(parent, pos); g.userData.kind = 'parcel';
  K.box(b.w, b.h, b.d, m, g, [0, 0, 0]);
  K.box(b.w + .004, .03, b.d + .004, K.M.accent, g, [0, .05, 0]);
  K.box(.08, .01, .02, K.M.dark, g, [0, b.h / 2 + .005, 0]); // top latch bar
  return g;
};
// ---- the V1 drone ----
K.makeDrone = () => {
  const V = K.V1, root = new THREE.Group(); root.name = 'V1';
  const body = K.group(root);
  // hex body plate + canopy
  const hex = []; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; hex.push([Math.cos(a) * V.bodyR, Math.sin(a) * V.bodyR]); }
  K.slab(hex, .012, K.M.carbon, body, V.bodyY);
  K.slab(hex.map(p => [p[0] * .92, p[1] * .92]), .012, K.M.carbon, body, V.bodyY + .09);
  const can = K.sphere(.15, K.M.white, body, [-.02, V.bodyY + .1, 0], 24); can.scale.set(.75, .35, .85);
  K.box(.24, .01, .02, K.M.accent, body, [-.02, V.bodyY + .15, 0]);
  // arms, motors, props
  const props = [];
  V.arms.forEach(d => {
    const a = d * Math.PI / 180, cx = Math.cos(a), cz = Math.sin(a);
    K.rod([cx * .12, V.bodyY + .05, cz * .12], [cx * V.armR, V.bodyY + .05, cz * V.armR], .0125, K.M.carbon, body);
    K.cyl(.018, .018, .07, K.M.carbon, body, [cx * V.armR, V.bodyY + .085, cz * V.armR]); // riser
    K.cyl(.028, .028, .032, K.M.dark, body, [cx * V.armR, V.propY - .025, cz * V.armR]);  // motor
    K.cyl(.03, .03, .006, K.M.accent, body, [cx * V.armR, V.propY - .008, cz * V.armR]);
    const p = K.group(body, [cx * V.armR, V.propY, cz * V.armR]);
    K.box(V.propR * 2, .004, .028, K.M.carbon, p, [0, 0, 0]);
    const disc = K.cyl(V.propR, V.propR, .001, mat(0x222831, { transparent: true, opacity: .0, depthWrite: false }), p, [0, 0, 0], [0, 0, 0], 40);
    disc.castShadow = false; p.userData.disc = disc; props.push(p);
  });
  // landing skids
  [-1, 1].forEach(s => {
    const z = s * V.skidZ;
    K.rod([-.2, V.bodyY, z * .5], [-.14, 0, z], .011, K.M.carbon, body); K.rod([.2, V.bodyY, z * .5], [.14, 0, z], .011, K.M.carbon, body);
    K.rod([-V.skidL / 2, V.skidR, z], [V.skidL / 2, V.skidR, z], V.skidR, K.M.rubber, body);
  });
  // box hanger rails
  K.box(.36, .012, .02, K.M.dark, body, [0, V.bodyY - .015, -.1]); K.box(.36, .012, .02, K.M.dark, body, [0, V.bodyY - .015, .1]);
  // GPS mast + nose camera + leds
  K.rod([-.08, V.bodyY + .1, 0], [-.08, V.bodyY + .2, 0], .006, K.M.dark, body); K.cyl(.035, .035, .015, K.M.white, body, [-.08, V.bodyY + .205, 0]);
  K.box(.04, .04, .04, K.M.dark, body, [-.19, V.bodyY - .03, 0]); K.sphere(.012, K.M.ledB, body, [-.212, V.bodyY - .03, 0]);
  const led = K.sphere(.012, K.M.ledG, body, [.17, V.bodyY + .01, 0]);
  // cassette slot rails (cassette slides out along +x)
  K.box(.22, .006, .012, K.M.steel, body, [.04, V.cas.y - V.cas.h / 2 - .004, -.06]); K.box(.22, .006, .012, K.M.steel, body, [.04, V.cas.y - V.cas.h / 2 - .004, .06]);
  const cas = K.cassette(root, [0, V.cas.y, 0]);
  const box = K.parcel(root, [0, V.box.y, 0]);
  const d = { root, body, props, cas, box, led, spin: 1, _t: 0 };
  d.casHome = new THREE.Vector3(0, V.cas.y, 0); d.boxHome = new THREE.Vector3(0, V.box.y, 0);
  return d;
};
// ---- world/context helpers used inside concept timelines ----
K.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
K.ease = u => { u = K.clamp(u); return u * u * (3 - 2 * u); };
K.seg = (u, a, b) => K.ease((u - a) / (b - a));     // eased 0..1 over the sub-range [a,b] of u
K.lerp = (a, b, u) => a + (b - a) * u;
K.lerp3 = (a, b, u) => [K.lerp(a[0], b[0], u), K.lerp(a[1], b[1], u), K.lerp(a[2], b[2], u)];
// set drone pose: p=[x,y,z] (y = skid bottom), ry yaw, spin 0..1 (prop speed), tilt [rx,rz] optional
K.dronePose = (d, p, ry = 0, spin = 1, tilt) => { d.root.position.set(p[0], p[1], p[2]); d.root.rotation.set(tilt ? tilt[0] : 0, ry, tilt ? tilt[1] : 0); d.spin = spin; };
// standard flight helpers: approach from high/side, descend to deck, lift-off and leave
K.approach = (d, deck, u, from = [-6, 5, -3], ry = 0) => {  // deck = [x,y,z] where skids touch
  const hov = [deck[0], deck[1] + 1.6, deck[2]];
  if (u < .6) { const v = K.ease(u / .6); const p = K.lerp3(from, hov, v); K.dronePose(d, p, ry, 1, [0, -.12 * Math.sin(v * Math.PI)]); }
  else K.dronePose(d, K.lerp3(hov, deck, K.ease((u - .6) / .4)), ry, 1);
};
K.descend = (d, deck, u, h = 1.6, ry = 0) => K.dronePose(d, [deck[0], deck[1] + h * (1 - K.ease(u)), deck[2]], ry, 1 - .0 * u);
K.depart = (d, deck, u, to = [6, 6, 3], ry = 0) => {
  const hov = [deck[0], deck[1] + 1.6, deck[2]];
  if (u < .4) K.dronePose(d, K.lerp3(deck, hov, K.ease(u / .4)), ry, 1);
  else { const v = K.ease((u - .4) / .6); K.dronePose(d, K.lerp3(hov, to, v), ry, 1, [0, .12 * Math.sin(v * Math.PI)]); }
};
// world position of a point given in drone-local coords
K.droneWorld = (d, local) => { d.root.updateMatrixWorld(true); return d.root.localToWorld(new THREE.Vector3(...local)); };
// move an object (e.g. d.cas, d.box or a spare) to a WORLD position/yaw; re-parents into ctx.world
K.toWorld = (ctx, obj, pos, ry = 0) => { if (obj.parent !== ctx.world) ctx.world.add(obj); obj.position.set(pos[0], pos[1], pos[2]); obj.rotation.set(0, ry, 0); obj.visible = true; };
// put the drone's own cassette/box back on the drone at home position
K.casHome = d => { d.root.add(d.cas); d.cas.position.copy(d.casHome); d.cas.rotation.set(0, 0, 0); d.cas.visible = true; };
K.boxHome = d => { d.root.add(d.box); d.box.position.copy(d.boxHome); d.box.rotation.set(0, 0, 0); d.box.visible = true; };
// cassette pulled out along drone +x by distance s (still on the drone)
K.casSlide = (d, s) => { K.casHome(d); d.cas.position.x = s; };
// glow helper: set emissive strength of an LED material clone
K.glow = (mesh, k) => { if (!mesh.material.userData.own) { mesh.material = mesh.material.clone(); mesh.material.userData.own = 1; } mesh.material.emissiveIntensity = k; };
// charge bar: returns {set(frac)} – a small LED bar showing a charge level
K.chargeBar = (parent, pos, rot, len = .3) => {
  const g = K.group(parent, pos, rot); K.box(len + .02, .04, .02, K.M.dark, g, [0, 0, 0]);
  const f = K.box(len, .028, .022, K.M.ledG.clone(), g, [0, 0, 0]);
  return { g, set(x) { x = K.clamp(x, .02, 1); f.scale.x = x; f.position.x = -len / 2 + len * x / 2; } };
};
// ---- grounds ----
K.ground = (parent, kind = 'pavers', size = 14) => {
  const m = { pavers: mat(0xcfccc4, { roughness: .95 }), roof: mat(0x9ea4aa, { roughness: .9 }), sand: mat(0xe3cf9f, { roughness: 1 }), grass: mat(0x8fb06a, { roughness: 1 }), asphalt: mat(0x55595f, { roughness: .95 }) }[kind] || K.M.concrete;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; parent.add(p); return p;
};
// ============ concept contract ============
// DL.add({
//  id:'A01', fam:'A', name:'Funnel catcher', tag:'one-line pitch',
//  func:['land','center','lock','battery','package','charge','shelter','multi','mobile','weather'],
//  auto:5 (1-5 automation), wild:4 (1-5 how extravagant), cost:18000 (EUR, ideal build), turn:90 (s from touchdown to ready),
//  foot:[2.2,2.2] (m, x by z, dock alone), h:1.4 (m height), poc:'how to simplify for the POC', pros:[..], cons:[..],
//  hero:.55 (timeline fraction used for the thumbnail), cam:[x,y,z] (optional camera pos), look:[x,y,z] (optional target),
//  build(ctx){ // ctx = {world, drone, K, THREE}; add meshes to ctx.world; return {reset(), steps:[...]}
//    return { reset(){...}, steps:[ {t:'Land', c:'caption', d:2.5, f(u){...}}, ... ] };
//  }
// })
// Rules: every step f(u) sets ABSOLUTE poses (idempotent); the player calls reset(), then f(1) for done steps, f(u) for current.
// K.casHome/K.boxHome are called by the player before reset(), and the drone is posed at its approach start.
