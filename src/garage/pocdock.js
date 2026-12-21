/* POC dock rev E for Santanero Uno N3c (17 Dec 2026), built from the dock CAD (cascabel-drone-site-planner source/dock_cad_revD,
   export_garage.py -> pocdock_mesh.js). Same file as the Site Planner's sim/pocdock.js (copied there 17 Dec with pocdock_mesh.js): edit here or there, keep both equal.
   buildDrone(T) = N3c rev E drone in the dock frame for the Site Planner mission; the garage draws its own drone. Plain script, global THREE-like T. Metres, Y up. Dock local origin: ground centre of the cabinet.
   +x = battery bay / door side (CAD +Y), +z = CAD +X. Cabinet 492 x 848 mm on 4 bottom casters, deck ears 568 mm, deck 620 mm, head 800 mm.
   Landing: 4 aluminium cones on the deck, printed cups on the drone's skids (shown here, seated). Box-first drone: the box hangs in the deck hole.
   Cycle (set(phase, p)): idle -> lock (seated) -> swap (MANUAL since 18 Dec: push-pull T-handle + trigger, see S()) -> restock (courier: sled out, door,
   box on the plate, sled in) -> load (lever: scissor lifts the box onto the latch posts) -> unlock (plate drops away, ready for take-off). */
(function () {
  var DIMS = { L: 0.848, W: 0.492, Wears: 0.568, H: 0.8, deckY: 0.62 };
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function E(x) { x = clamp(x); return (1 - Math.cos(Math.PI * x)) / 2; }
  function seg(t, a, b) { return E((t - a) / (b - a)); }
  var LOOK = { cabinet: [0xd2bd99, 1], deck: [0xc4b08c, 1], lrails: [0x9aa0aa, 1], casters: [0x2a2c30, 1], door: [0xd9c49e, 1], sled: [0xe89e26, 1],
    plate: [0xc1121f, 1], box: [0xc9a26b, 1], platform: [0x2f7fd0, 1], sarm: [0x2f7fd0, 1], lever: [0x1d1f24, 1], cass: [0x3a3f47, 1], tray: [0x9aa0aa, 1],
    guides: [0x9aa0aa, 1], head: [0x2f5f9a, 1], car: [0xc1121f, 1], fin: [0xc1121f, 1], cones: [0xb4bac3, 1], cups: [0xf0a63a, 1], sw: [0x1d1f24, 1] };

  function build(T, opt) {
    opt = opt || {}; var noCups = opt.noCups == null ? true : !!opt.noCups;   // default: the drone model (buildDrone / garage) carries its own cups
    var D = window.POCDOCK_MESH, K = D.k, group = new T.Group(); group.name = 'POCDOCK';
    var outer = new T.Group(); outer.rotation.y = -Math.PI / 2; outer.position.y = -K.GROUND / 1000; group.add(outer);
    var root = new T.Group(); root.rotation.x = -Math.PI / 2; root.scale.setScalar(0.001); outer.add(root);   // CAD mm, Z up -> metres, Y up
    function mk(n, col) {
      var arr = D[n].v; if (n === 'sled') { arr = arr.slice(); for (var q = 1; q < arr.length; q += 3) if (arr[q] >= 679) arr[q] += 14; }   // drawer pull out to Y 714 like the other handles
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); g.setIndex(D[n].i); g.computeVertexNormals();
      var m = new T.MeshStandardMaterial({ color: col || LOOK[n][0], metalness: n === 'cones' ? 0.6 : 0.12, roughness: n === 'cones' ? 0.35 : 0.65, side: T.DoubleSide });
      var o = new T.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o;
    }
    var P = {};
    ['cabinet', 'deck', 'lrails', 'casters', 'sled', 'plate', 'platform', 'lever', 'box', 'tray', 'guides', 'head', 'car', 'fin', 'cones', 'cups', 'sw'].forEach(function (n) { P[n] = mk(n); root.add(P[n]); });
    P.cA = mk('cass'); root.add(P.cA); P.cB = mk('cass', 0x2f7d32); root.add(P.cB);
    var dp = new T.Group(), dm = mk('door'); dm.position.set(0, -K.HY, -K.HZ); dp.add(dm); dp.position.set(0, K.HY, K.HZ); root.add(dp);
    function cyl(r, h, col, x, y, z, ax, par) { var o = new T.Mesh(new T.CylinderGeometry(r, r, h, 16), new T.MeshStandardMaterial({ color: col, metalness: 0.4, roughness: 0.45 }));
      if (ax === 'x') o.rotation.z = Math.PI / 2; if (ax === 'y') o.rotation.x = 0; if (ax === 'z') o.rotation.x = Math.PI / 2; o.position.set(x, y, z); o.castShadow = true; (par || root).add(o); return o; }
    function box(w, d, h, col, x, y, z, par) { var o = new T.Mesh(new T.BoxGeometry(w, d, h), new T.MeshStandardMaterial({ color: col, roughness: 0.6 })); o.position.set(x, y, z); o.castShadow = true; (par || root).add(o); return o; }
    // push-pull rod (16 mm alu tube) from the carriage out of the head beam, yellow T-handle 442 mm from the hook (at rest it reaches Y 700, level with the load lever's tip at ~710), red trigger under the grip, Bowden cable to the pawl
    var hdl = new T.Group(); root.add(hdl);
    cyl(8, 428, 0xb9c0c8, 0, 16 + 214, 687, 'y', hdl); cyl(14, 130, 0xf2b705, 0, 452, 687, 'x', hdl); box(24, 30, 20, 0xf2b705, 0, 437, 687, hdl);
    var trig = new T.Group(); trig.position.set(0, 444, 676); hdl.add(trig); box(10, 8, 26, 0xc1121f, 0, 0, -13, trig);
    cyl(1.6, 422, 0x15161a, 6, 16 + 221, 697, 'y', hdl);
    // catch pin on each cassette's end cap (the hook drops behind it): steel, 6 mm, across the cassette top
    P.cA.add(cyl(3, 34, 0xd9dde2, 0, 88, 671, 'x', P.cA)); P.cB.add(cyl(3, 34, 0xd9dde2, 0, 88, 671, 'x', P.cB));
    // tray handle (L): rod from the tray's front edge forward along +Y beside the head beam (X -100) to a vertical yellow grip at Y 696, past the prop tips (585):
    // the hand stays out from under the propellers in both tray lanes. Slide it sideways (X) to bring the fresh cassette in line.
    var knob = new T.Group(); root.add(knob); box(37, 26, 22, 0x9aa0aa, -87.5, 453, 600, knob);   // bracket bolted flat to the tray's side wall (outer face X -70, wall ends Y 466), holds the rod
    cyl(6, 240, 0xb9c0c8, -100, 566, 600, 'y', knob); cyl(9, 14, 0xb9c0c8, -100, 694, 600, 'y', knob);
    cyl(14, 110, 0xf2b705, -100, 700, 655, 'z', knob); cyl(16, 8, 0x15161a, -100, 700, 714, 'z', knob);   // all handles end ~0.71-0.72 m in front of the pad: tray grip 714, T-handle 714, drawer 714, load lever 722
    var arms = [];
    K.ARMS.forEach(function (a) { [1, -1].forEach(function (k) { var o = mk('sarm'); root.add(o); arms.push({ g: o, x: K.PADX + k * a[1], kind: a[2], st: a[3] }); }); });
    var state = { hideDroneBatteries: false, hideDroneBox: false, latch: 1, pull: 0 };
    // viewer timeline (Dock rev E page): 4-15 s swap, 15-22.5 courier restock, 22.5-27.5 lift + latch, 27.5 plate away
    /* 18 Dec: MANUAL swap (POC, no motors). The red carriage + hook ('car'/'fin') is pushed and pulled by hand with a rod and a yellow T-handle that sticks out of
       the head beam at the door side. The hook is a spring pawl: its bevel rides over the cassette's end-cap catch pin and snaps down behind it (click). A red trigger
       on the handle lifts the pawl through a Bowden cable (click off). Steps (s): 4-5 push in a bit -> click on | 5.4-8.4 pull all the way: old cassette onto the tray |
       8.4-8.8 trigger: click off | 8.8-10 slide the 2-lane tray by its knob: fresh cassette in line | 10-10.4 release trigger: click on | 10.4-13.2 push all the way in:
       cassette latches in the drone rails, XT90-S mates | 13.2-13.6 trigger: click off | 13.6-14.4 pull back a bit to rest, release trigger. */
    var REST = K.REACH + 40;
    function S(t) {
      var s = {}, tr = K.SLOT - K.CY, c = REST, fz = 0, sh = 0, tg = 0;
      if (t < 4) c = REST;
      else if (t < 5) { c = REST - 40 * seg(t, 4, 5); fz = t > 4.45 && t < 4.95 ? Math.sin(Math.PI * (t - 4.45) / 0.5) : 0; }   // bevel rides over the pin, snaps down
      else if (t < 5.4) c = K.REACH;
      else if (t < 8.4) c = K.REACH + tr * seg(t, 5.4, 8.4);
      else if (t < 8.8) { c = K.REACH + tr; fz = tg = seg(t, 8.4, 8.6); }
      else if (t < 10) { c = K.REACH + tr; fz = tg = 1; sh = seg(t, 8.8, 10); }
      else if (t < 10.4) { c = K.REACH + tr; sh = 1; fz = tg = 1 - seg(t, 10, 10.4); }
      else if (t < 13.2) { c = K.REACH + tr - tr * seg(t, 10.4, 13.2); sh = 1; }
      else if (t < 13.6) { c = K.REACH; sh = 1; fz = tg = seg(t, 13.2, 13.4); }
      else if (t < 14.4) { c = K.REACH + 40 * seg(t, 13.6, 14.4); sh = 1; fz = tg = 1; }
      else if (t < 15) { c = REST; sh = 1; fz = tg = 1 - seg(t, 14.4, 14.8); }
      else { c = REST; sh = 1; }
      s.c = c; s.fz = fz; s.sh = sh; s.tg = tg;
      s.eY = t < 5.4 ? K.CY : t < 8.4 ? K.CY + tr * seg(t, 5.4, 8.4) : K.SLOT; s.eX = t < 8.8 ? 0 : -K.LANE * sh; s.eIn = t < 5.4;
      s.fY = t < 10.4 ? K.SLOT : t < 13.2 ? K.SLOT - tr * seg(t, 10.4, 13.2) : K.CY; s.fX = t < 10 ? K.LANE - K.LANE * sh : 0; s.fIn = t >= 13.2;
      s.a = t < 15 ? 1 : t < 16.5 ? 1 - seg(t, 15, 16.5) : t < 20.5 ? 0 : t < 22.5 ? seg(t, 20.5, 22.5) : 1;
      s.d = t < 16.5 ? 0 : t < 17.5 ? seg(t, 16.5, 17.5) : t < 19.5 ? 1 : t < 20.5 ? 1 - seg(t, 19.5, 20.5) : 0;
      s.boxOff = t < 18 ? 1 : t < 19.5 ? 1 - seg(t, 18, 19.5) : 0;
      s.b = t < 22.5 ? 0 : t < 25 ? seg(t, 22.5, 25) : t < 26 ? 1 : t < 27.5 ? 1 - seg(t, 26, 27.5) : 0;
      s.boxVis = t >= 17.5 && t < 26;
      return s;
    }
    function apply(t) {
      var s = S(t);
      P.car.position.y = s.c; P.fin.position.set(0, s.c, 8 * s.fz); hdl.position.y = s.c; trig.rotation.x = -0.5 * s.tg; knob.position.x = -K.LANE * s.sh; P.tray.position.x = -K.LANE * s.sh;
      P.cA.visible = !s.eIn && t < 30; P.cA.position.set(s.eX, s.eY, 0);
      P.cB.visible = !s.fIn; P.cB.position.set(s.fX, s.fY, 0);
      var th = K.TH0 + (K.TH1 - K.TH0) * s.b, c = K.L * Math.cos(th), sn = K.L * Math.sin(th);
      arms.forEach(function (A) { var z0 = K.ZB + A.st * sn; if (A.kind === 'f') { A.g.position.set(A.x, K.YF, z0); A.g.rotation.x = Math.PI - th; } else { A.g.position.set(A.x, K.YF - c, z0); A.g.rotation.x = th; } });
      var ztop = K.ZB + 2 * sn; P.platform.position.z = ztop; var pt = ztop + K.PLAT_OFF, sy = K.SLED_LOAD * (1 - s.a), pz = s.a > 0.995 ? Math.max(K.PLATE_Z0, pt) : K.PLATE_Z0;
      P.sled.position.y = sy; P.plate.position.set(0, sy, pz); P.lever.position.set(0, K.YF, K.ZB); P.lever.rotation.x = K.ALPHA0 - (th - K.TH0); dp.rotation.x = -Math.PI / 2 * s.d;
      P.box.visible = s.boxVis; P.box.position.set(0, sy + s.boxOff * 420, pz + K.PLATE_T);
      state.hideDroneBatteries = t >= 5.4 && t < 13.2; state.hideDroneBox = t < 25.2;
      // self-latching: box bottom h (CAD mm). Eye top meets the bolt ramp at h 300, eye pushes both spring bolts back, eye hole lines up at h 315 -> bolts snap through
      var h = pz + K.PLATE_T; state.latch = t >= 25.2 ? 1 : h < 300 ? 1 : h < 309 ? 1 - (h - 300) / 9 : h < 314.5 ? 0 : 1; state.pull = 0;
    }
    function set(phase, p) {
      p = clamp(p || 0);
      var t = phase === 'lock' ? 3.6 + 0.4 * p : phase === 'swap' ? 4 + 11 * p : phase === 'restock' ? 15 + 7.5 * p : phase === 'load' ? 22.5 + 4.99 * p : phase === 'unlock' ? 27.5 : 3.6;
      var xr = phase === 'load';   // x-ray the cabinet while the lift loads the box, so the eyes entering the forks and the bolts snapping are visible
      [P.cabinet, P.deck, P.head, P.guides, dm].forEach(function (o) { var m = o.material; if (m.transparent !== xr) { m.transparent = xr; m.depthWrite = !xr; m.needsUpdate = true; } m.opacity = xr ? 0.18 : 1; });
      apply(t); P.cups.visible = phase !== 'idle' && !noCups; P.sw.material.color.setHex(phase !== 'idle' ? 0x2f9d44 : 0x1d1f24);
      if (phase === 'idle') state.hideDroneBox = false;
      if (phase === 'unlock') state.hideDroneBox = false;
    }
    var V3 = function (x, y, z) { return new T.Vector3(x, y, z); }, gy = function (z) { return (z - K.GROUND) / 1000; };
    var anchors = { pad: V3(0, gy(K.SOLE), 0),                                   // cup soles = drone origin (buildDrone, garage skid line)
      boxIn: V3(0, gy(K.BOX_UP + 125), 0),                                       // latched box centre
      tray: V3(K.SLED_LOAD / 1000, gy(K.PLATE_Z0 + K.PLATE_T + 125), K.PADX / 1000),   // box centre on the plate, drawer open (door side)
      courier: V3(K.SLED_LOAD / 1000 + 0.55, gy(K.PLATE_Z0 + K.PLATE_T), K.PADX / 1000), stand: V3(K.SLED_LOAD / 1000 + 0.8, 0, K.PADX / 1000) };
    set('idle', 0);
    return { group: group, set: set, anchors: anchors, state: state };
  }
  /* Santanero Uno N3c, dock rev E layout, in the dock's local frame (+x = nose = CAD +Y, +z = CAD +X, y up, origin = cup soles).
     For the Site Planner mission (the garage draws its own drone). Numbers from dock_reve.py / dock_revd.py (mm -> m). */
  function buildDrone(T) {
    var K = window.POCDOCK_MESH.k, g = new T.Group(); g.name = 'SantaneroUnoN3c'; g.position.y = (K.SOLE - K.GROUND) / 1000;
    function mt(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.15 }, o || {})); }
    var M = { carbon: mt(0x1c1f24, { roughness: 0.35, metalness: 0.3 }), alu: mt(0xc3c7cf, { metalness: 0.9, roughness: 0.35 }), cup: mt(0xf0a63a), pack: mt(0x2b4a8c),
      tray: mt(0x3a3f47), black: mt(0x15161a), card: mt(0xc9a26b, { roughness: 0.85 }), motor: mt(0x2b2b2b, { metalness: 0.6 }), green: mt(0x2f7d32) };
    function bx(w, h, d, m, x, y, z, p) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (p || g).add(o); return o; }
    function cy(r1, r2, h, m, x, y, z, p, axis) { var o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 20), m); o.position.set(x, y, z); if (axis === 'x') o.rotation.z = Math.PI / 2; if (axis === 'z') o.rotation.x = Math.PI / 2; (p || g).add(o); return o; }
    var S = K.SOLE, PB = (K.PB - S) / 1000, TOP = PB + 0.045, ARMY = PB + 0.0165, PLANE = (K.PB + 114 - S) / 1000, MOT = 0.3005, PR = 0.2845, SK = 0.043;
    bx(0.3, 0.004, 0.3, M.carbon, 0, PB, 0); bx(0.3, 0.004, 0.3, M.carbon, 0, TOP, 0);
    [[0.12, 0.12], [-0.12, 0.12], [0.12, -0.12], [-0.12, -0.12]].forEach(function (q) { cy(0.004, 0.004, 0.045, M.alu, q[0], PB + 0.0225, q[1]); });
    var props = [];
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q) {
      var x = q[0] * MOT, z = q[1] * MOT, L = Math.hypot(x, z) - 0.1, a = Math.atan2(z, x);
      var arm = cy(0.0125, 0.0125, L, M.carbon, Math.cos(a) * (0.1 + L / 2), ARMY, Math.sin(a) * (0.1 + L / 2)); arm.rotation.order = 'YXZ'; arm.rotation.set(0, -a, Math.PI / 2);
      cy(0.0278, 0.0278, 0.04, M.motor, x, ARMY + 0.0325, z); cy(0.012, 0.012, 0.02, M.alu, x, PLANE - 0.012, z);   // MN501-S
      var pg = new T.Group(); pg.position.set(x, PLANE, z);
      var disc = new T.Mesh(new T.CircleGeometry(PR, 40), new T.MeshBasicMaterial({ color: 0x8a8f96, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.002; pg.add(disc); pg.userData.disc = disc;
      var bl = new T.Group(); bx(2 * PR, 0.003, 0.032, M.carbon, 0, 0, 0, bl); pg.userData.blades = bl; pg.add(bl); g.add(pg); props.push(pg);
    });
    [-1, 1].forEach(function (k) {   // rev E gear: 130 mm legs, 350 mm 16/12 skids along x at z +-0.24, cups at x +-0.15 (the feet)
      var z = k * 0.24; cy(0.0125, 0.0125, PB - SK - 0.008, M.carbon, 0, (PB + SK + 0.008) / 2, z); bx(0.05, 0.03, 0.03, M.alu, 0, SK + 0.006, z);
      cy(0.008, 0.008, 0.35, M.carbon, 0, SK, z, null, 'x');
      [-0.15, 0.15].forEach(function (x) { cy(0.012, 0.04, 0.035, M.cup, x, 0.0175, z); bx(0.034, 0.012, 0.024, M.cup, x, 0.036, z); });
      var dc = bx(0.04, 0.012, 0.028, M.green, 0, Math.min(0.118, PB - 0.02), k * 0.266); dc.rotation.x = -k * 0.14;   // down camera, outer side of the leg
    });
    var bat = [];   // cassette under the bottom plate: x -0.0405..0.1725 (CAD Y), z +-0.069 (2 packs 179 x 77 x 65), CAD Z 587..676
    [-1, 1].forEach(function (k) { bat.push(bx(0.179, 0.077, 0.065, M.pack, 0.0555, (587 - S) / 1000 + 0.0425, k * 0.0328)); });
    bat.push(bx(0.213, 0.004, 0.148, M.tray, 0.066, (K.PB - 6 - S) / 1000, 0)); bat.push(cy(0.003, 0.003, 0.034, M.alu, 0.154, (671 - S) / 1000, 0, null, 'z'));   // end-cap catch pin: the dock's hand-pushed hook clicks behind it
    bat.push(bx(0.02, 0.085, 0.138, M.tray, 0.1625, (587 - S) / 1000 + 0.0425, 0));   // end cap; the closed tray clamps both packs, no straps
    [-1, 1].forEach(function (k) { bx(0.24, 0.014, 0.0015, M.alu, 0.058, PB - 0.007, k * 0.0758); bx(0.24, 0.0015, 0.0145, M.alu, 0.058, PB - 0.0008, k * 0.0828); bx(0.24, 0.003, 0.0055, M.alu, 0.058, PB - 0.0125, k * 0.0723); });   // C-rails
    bx(0.0155, 0.042, 0.048, M.cup, -0.0543, PB - 0.049, 0); [-1, 1].forEach(function (k) { bx(0.006, 0.028, 0.006, M.alu, -0.0543, PB - 0.016, k * 0.02); });   // floating XT90-S socket plate on 2 standoffs from the bottom plate
    cy(0.005, 0.005, 0.12, M.carbon, -0.12, TOP + 0.06, 0); cy(0.025, 0.025, 0.012, M.black, -0.12, TOP + 0.126, 0);   // GPS mast
    var cam = new T.Group(); cam.position.set(0.158, TOP + 0.018, 0); cam.rotation.z = -0.44; g.add(cam);   // forward camera on the top plate front edge, 25 deg down: out of the cassette pull path (+x under the bottom plate)
    bx(0.03, 0.003, 0.03, M.carbon, -0.006, -0.016, 0, cam); bx(0.012, 0.024, 0.025, M.black, 0, 0, 0, cam); cy(0.006, 0.006, 0.008, M.alu, 0.009, 0, 0, cam, 'x');
    // box latch (self-latching, fail-safe closed): 2 PETG posts under the bottom plate at z +-0.115. Each post ends in a fork (2 cheeks 12 mm apart along x)
    // with a 45 deg funnel that centres the box's plywood tab (6 mm, 12 x 14 mm hole; the hanger strip lies inside the box under the lid and is thrown away with it). A spring bolt (8 mm, bevelled underneath) crosses the fork along x:
    // the rising tab pushes it back, the hole lines up, the spring snaps it through. Release: the MG996R horn pulls both bolts back by Bowden cables.
    var bolts = [], horn;
    [-1, 1].forEach(function (k) {
      var z = k * 0.115; bx(0.024, 0.07, 0.024, M.cup, 0, PB - 0.035, z);
      [-1, 1].forEach(function (j) { bx(0.007, 0.032, 0.044, M.cup, j * 0.0095, PB - 0.086, z); bx(0.036, 0.006, 0.03, M.black, j * 0.032, PB - 0.112, z); bx(0.036, 0.006, 0.024, M.cup, j * 0.032, PB - 0.106, z); var f = bx(0.007, 0.014, 0.044, M.cup, j * 0.0145, PB - 0.104, z); f.rotation.z = -j * 0.78; });   // cheeks + funnel
      bx(0.016, 0.016, 0.016, M.black, -0.022, PB - 0.092, z);                                         // spring housing
      var b = new T.Group(); b.position.set(0, PB - 0.092, z); g.add(b); cy(0.004, 0.004, 0.03, M.alu, 0, 0, 0, b, 'x'); bx(0.006, 0.004, 0.008, mt(0xe23b3b), 0.012, -0.003, 0, b);   // bolt + red bevel tip
      bolts.push(b);
      var cab = cy(0.0012, 0.0012, Math.hypot(0.0105, 0.102, 0.115), M.black, -0.027, PB - 0.041, z / 2); cab.lookAt(-0.022, PB - 0.092, z); cab.rotateX(Math.PI / 2);   // Bowden cable
    });
    bx(0.04, 0.026, 0.025, M.black, -0.0325, PB + 0.017, 0);                                         // MG996R between the plates
    horn = bx(0.006, 0.004, 0.05, mt(0xf2f2f2), -0.0325, PB + 0.032, 0);
    function setLatch(ext, pull) {   // ext 1 = bolts through the eyes; pull 1 = servo pulled them back
      ext = clamp(ext == null ? 1 : ext); pull = clamp(pull || 0); var e = Math.min(ext, 1 - pull);
      bolts.forEach(function (b) { b.position.x = -0.022 * (1 - e); }); horn.rotation.y = 0.9 * pull;
    }
    var box = new T.Group(); box.position.set(0, (K.BOX_UP - S) / 1000 + 0.125, 0); g.add(box);   // 400 along x, 300 across, bottom 365 mm under the plate
    var boxMesh = bx(0.4, 0.25, 0.3, M.card, 0, 0, 0, box);
    [-1, 1].forEach(function (k) { bx(0.006, 0.038, 0.04, mt(0xd2a56a), 0, 0.144, k * 0.115, box); });   // the hanger's 2 plywood tabs through the lid
    g.traverse(function (o) { if (o.isMesh && o.material && o.material.transparent !== true) o.castShadow = true; });
    function setBox(v) { box.visible = !!v; }
    var propAng = 0, lastT = 0;
    function setProps(s) {
      var now = (window.performance && performance.now ? performance.now() : Date.now()) / 1000, dt = lastT ? Math.min(0.1, now - lastT) : 0.016; lastT = now;
      s = clamp(s || 0); propAng += s * 70 * dt;
      for (var i = 0; i < props.length; i++) { var u = props[i].userData; u.blades.rotation.y = propAng * (i % 2 ? -1 : 1); u.disc.material.opacity = 0.2 * s; }
    }
    return { group: g, setProps: setProps, box: box, boxMesh: boxMesh, batteries: bat, setBox: setBox, setLatch: setLatch, boxDrop: (S - K.BOX_UP) / 1000 };
  }
  window.POCDOCK = { dims: DIMS, build: build, buildDrone: buildDrone };
})();
