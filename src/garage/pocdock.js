/* POC dock rev E for Santanero Uno N3c (17 Dec 2026), built from the dock CAD (cascabel-drone-site-planner source/dock_cad_revD,
   export_garage.py -> pocdock_mesh.js). AHEAD of the Site Planner's sim/pocdock.js (still the rev A side-tower model): copy this pair there when
   the Site Planner is updated. Plain script, global THREE-like T. Metres, Y up. Dock local origin: ground centre of the cabinet.
   +x = battery bay / door side (CAD +Y), +z = CAD +X. Cabinet 492 x 848 mm on 4 bottom casters, deck ears 568 mm, deck 620 mm, head 800 mm.
   Landing: 4 aluminium cones on the deck, printed cups on the drone's skids (shown here, seated). Box-first drone: the box hangs in the deck hole.
   Cycle (set(phase, p)): idle -> lock (seated) -> swap (dog pulls the pack, tray shifts, full pack pushed in) -> restock (courier: sled out, door,
   box on the plate, sled in) -> load (lever: scissor lifts the box onto the latch posts) -> unlock (plate drops away, ready for take-off). */
(function () {
  var DIMS = { L: 0.848, W: 0.492, Wears: 0.568, H: 0.8, deckY: 0.62 };
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function E(x) { x = clamp(x); return (1 - Math.cos(Math.PI * x)) / 2; }
  function seg(t, a, b) { return E((t - a) / (b - a)); }
  var LOOK = { cabinet: [0xd2bd99, 1], deck: [0xc4b08c, 1], lrails: [0x9aa0aa, 1], casters: [0x2a2c30, 1], door: [0xd9c49e, 1], sled: [0xe89e26, 1],
    plate: [0xc1121f, 1], box: [0xc9a26b, 1], platform: [0x2f7fd0, 1], sarm: [0x2f7fd0, 1], lever: [0x1d1f24, 1], cass: [0x3a3f47, 1], tray: [0x9aa0aa, 1],
    guides: [0x9aa0aa, 1], head: [0x2f5f9a, 1], car: [0xc1121f, 1], fin: [0xc1121f, 1], cones: [0xb4bac3, 1], cups: [0xf0a63a, 1], sw: [0x1d1f24, 1] };

  function build(T) {
    var D = window.POCDOCK_MESH, K = D.k, group = new T.Group(); group.name = 'POCDOCK';
    var outer = new T.Group(); outer.rotation.y = -Math.PI / 2; outer.position.y = -K.GROUND / 1000; group.add(outer);
    var root = new T.Group(); root.rotation.x = -Math.PI / 2; root.scale.setScalar(0.001); outer.add(root);   // CAD mm, Z up -> metres, Y up
    function mk(n, col) {
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(D[n].v, 3)); g.setIndex(D[n].i); g.computeVertexNormals();
      var m = new T.MeshStandardMaterial({ color: col || LOOK[n][0], metalness: n === 'cones' ? 0.6 : 0.12, roughness: n === 'cones' ? 0.35 : 0.65, side: T.DoubleSide });
      var o = new T.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o;
    }
    var P = {};
    ['cabinet', 'deck', 'lrails', 'casters', 'sled', 'plate', 'platform', 'lever', 'box', 'tray', 'guides', 'head', 'car', 'fin', 'cones', 'cups', 'sw'].forEach(function (n) { P[n] = mk(n); root.add(P[n]); });
    P.cA = mk('cass'); root.add(P.cA); P.cB = mk('cass', 0x2f7d32); root.add(P.cB);
    var dp = new T.Group(), dm = mk('door'); dm.position.set(0, -K.HY, -K.HZ); dp.add(dm); dp.position.set(0, K.HY, K.HZ); root.add(dp);
    var arms = [];
    K.ARMS.forEach(function (a) { [1, -1].forEach(function (k) { var o = mk('sarm'); root.add(o); arms.push({ g: o, x: K.PADX + k * a[1], kind: a[2], st: a[3] }); }); });
    var state = { hideDroneBatteries: false, hideDroneBox: false };
    // viewer timeline (Dock rev E page): 4-15 s swap, 15-22.5 courier restock, 22.5-27.5 lift + latch, 27.5 plate away
    function S(t) {
      var s = {}, tr = K.SLOT - K.CY, c = K.PARK, fz = 1, sh = 0;
      if (t < 4) c = K.PARK; else if (t < 6) c = K.PARK + (K.REACH - K.PARK) * seg(t, 4, 6); else if (t < 6.4) { c = K.REACH; fz = 1 - seg(t, 6, 6.4); }
      else if (t < 8.8) { c = K.REACH + tr * seg(t, 6.4, 8.8); fz = 0; } else if (t < 9.2) { c = K.REACH + tr; fz = seg(t, 8.8, 9.2); }
      else if (t < 10.4) { c = K.REACH + tr; sh = seg(t, 9.2, 10.4); } else if (t < 10.8) { c = K.REACH + tr; sh = 1; fz = 1 - seg(t, 10.4, 10.8); }
      else if (t < 13.2) { c = K.REACH + tr - tr * seg(t, 10.8, 13.2); sh = 1; fz = 0; } else if (t < 13.6) { c = K.REACH; sh = 1; fz = seg(t, 13.2, 13.6); }
      else if (t < 15) { c = K.REACH + (K.PARK - K.REACH) * seg(t, 13.6, 15); sh = 1; } else { c = K.PARK; sh = 1; }
      s.c = c; s.fz = fz; s.sh = sh;
      s.eY = t < 6.4 ? K.CY : t < 8.8 ? K.CY + tr * seg(t, 6.4, 8.8) : K.SLOT; s.eX = t < 9.2 ? 0 : -K.LANE * sh; s.eIn = t < 6.4;
      s.fY = t < 10.8 ? K.SLOT : t < 13.2 ? K.SLOT - tr * seg(t, 10.8, 13.2) : K.CY; s.fX = t < 10.8 ? K.LANE - K.LANE * sh : 0; s.fIn = t >= 13.2;
      s.a = t < 15 ? 1 : t < 16.5 ? 1 - seg(t, 15, 16.5) : t < 20.5 ? 0 : t < 22.5 ? seg(t, 20.5, 22.5) : 1;
      s.d = t < 16.5 ? 0 : t < 17.5 ? seg(t, 16.5, 17.5) : t < 19.5 ? 1 : t < 20.5 ? 1 - seg(t, 19.5, 20.5) : 0;
      s.boxOff = t < 18 ? 1 : t < 19.5 ? 1 - seg(t, 18, 19.5) : 0;
      s.b = t < 22.5 ? 0 : t < 25 ? seg(t, 22.5, 25) : t < 26 ? 1 : t < 27.5 ? 1 - seg(t, 26, 27.5) : 0;
      s.boxVis = t >= 17.5 && t < 26;
      return s;
    }
    function apply(t) {
      var s = S(t);
      P.car.position.y = s.c; P.fin.position.set(0, s.c, 8 * s.fz); P.tray.position.x = -K.LANE * s.sh;
      P.cA.visible = !s.eIn && t < 30; P.cA.position.set(s.eX, s.eY, 0);
      P.cB.visible = !s.fIn; P.cB.position.set(s.fX, s.fY, 0);
      var th = K.TH0 + (K.TH1 - K.TH0) * s.b, c = K.L * Math.cos(th), sn = K.L * Math.sin(th);
      arms.forEach(function (A) { var z0 = K.ZB + A.st * sn; if (A.kind === 'f') { A.g.position.set(A.x, K.YF, z0); A.g.rotation.x = Math.PI - th; } else { A.g.position.set(A.x, K.YF - c, z0); A.g.rotation.x = th; } });
      var ztop = K.ZB + 2 * sn; P.platform.position.z = ztop; var pt = ztop + K.PLAT_OFF, sy = K.SLED_LOAD * (1 - s.a), pz = s.a > 0.995 ? Math.max(K.PLATE_Z0, pt) : K.PLATE_Z0;
      P.sled.position.y = sy; P.plate.position.set(0, sy, pz); P.lever.position.set(0, K.YF, K.ZB); P.lever.rotation.x = K.ALPHA0 - (th - K.TH0); dp.rotation.x = -Math.PI / 2 * s.d;
      P.box.visible = s.boxVis; P.box.position.set(0, sy + s.boxOff * 420, pz + K.PLATE_T);
      state.hideDroneBatteries = t >= 6.4 && t < 13.2; state.hideDroneBox = t < 26;
    }
    function set(phase, p) {
      p = clamp(p || 0);
      var t = phase === 'lock' ? 3.6 + 0.4 * p : phase === 'swap' ? 4 + 11 * p : phase === 'restock' ? 15 + 7.5 * p : phase === 'load' ? 22.5 + 4.99 * p : phase === 'unlock' ? 27.5 : 3.6;
      apply(t); P.cups.visible = phase !== 'idle'; P.sw.material.color.setHex(phase !== 'idle' ? 0x2f9d44 : 0x1d1f24);
      if (phase === 'idle') state.hideDroneBox = false;
      if (phase === 'unlock') state.hideDroneBox = false;
    }
    var anchors = { pad: { x: 0, y: (K.SOLE - K.GROUND) / 1000, z: 0 } };   // cup soles (drone's skid line in the garage model)
    set('idle', 0);
    return { group: group, set: set, anchors: anchors, state: state };
  }
  window.POCDOCK = { dims: DIMS, build: build };
})();
