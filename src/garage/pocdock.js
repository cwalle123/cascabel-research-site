/* COPY of cascabel-drone-site-planner/source/web/sim/pocdock.js (the POC dock model). Keep both in sync: edit there, copy here. */
/* POC dock for Santanero Uno. Plain script, global THREE (r128). Metres, Y up.
   Dock local origin: ground centre of the 1.6 x 1.2 cabinet. +x = drone nose, +z = drone left (courier side), +y up.
   Battery swap lives in a SIDE tower on the -z side (z -0.66..-1.18), outside the landing envelope (x PAD +-0.64, z +-0.64, above the deck).
   16 Dec: Santanero Uno as ordered (20" MF2009, motors 0.3946 m out): prop tips reach 0.537 m in z, 0.123 m short of the tower face; its
   battery tray sits on a 150 mm riser, so the cassette and the arm pass OVER the prop discs (cassette centre 0.5875 m above the skid bottoms).
   A 3-stage telescopic arm at cassette height reaches along z, hooks the cassette's -z end, pulls it into an empty shuttle slot, the
   2-slot shuttle shifts along x, the arm pushes the charged cassette on and retracts fully into the tower. */
(function () {
  var DIMS = { L: 1.6, W: 1.2, H: 1.1, deckY: 0.55 };
  var PAD = { x: 0.2, z: 0 };               // drone centre on the deck
  var HANG_Y = 0.19;                         // box centre above skid bottoms (from the drone model)
  var CASS_Y = 0.5875;                       // cassette centre above skid bottoms (0.4375 + 150 mm riser, 16 Dec: 80 put the swap 14 mm into the prop blade band, dock CAD rev A)
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function ease(t) { return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function plywoodTex(T, base) {
    var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d');
    g.fillStyle = base || '#c8a468'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 90; i++) {
      g.strokeStyle = 'rgba(' + (90 + Math.random() * 40) + ',60,20,' + (0.05 + Math.random() * 0.12) + ')';
      g.lineWidth = 0.5 + Math.random() * 1.8; g.beginPath(); var y = Math.random() * 256; g.moveTo(0, y);
      g.bezierCurveTo(80, y + Math.random() * 8 - 4, 170, y + Math.random() * 8 - 4, 256, y + Math.random() * 6 - 3); g.stroke();
    }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.5, 1.5); return t;
  }
  function solid(T, o) { o.side = T.DoubleSide; o.transparent = false; o.opacity = 1; o.depthWrite = true; return new T.MeshStandardMaterial(o); }
  function mats(T) {
    return {
      ply: solid(T, { map: plywoodTex(T), roughness: 0.85, metalness: 0 }),
      plyDark: solid(T, { map: plywoodTex(T, '#9c7a45'), roughness: 0.9, metalness: 0 }),
      alu: solid(T, { color: 0xc4c8cc, metalness: 0.8, roughness: 0.35 }),
      pla: solid(T, { color: 0x151517, roughness: 0.55 }),
      act: solid(T, { color: 0x2b2e33, metalness: 0.4, roughness: 0.5 }),
      cardboard: solid(T, { color: 0xb98b55, roughness: 0.95 }),
      pack: solid(T, { color: 0x3a4a66, roughness: 0.6 }),
      orange: solid(T, { color: 0xe0701a, roughness: 0.6 }),
      marker: solid(T, { color: 0x050505, roughness: 0.9, metalness: 0 }),
      white: solid(T, { color: 0xf0f0f0, roughness: 0.9, metalness: 0 }),
      carbon: solid(T, { color: 0x1c1d20, roughness: 0.35, metalness: 0.3 }),
      green: solid(T, { color: 0x1d7a3a, roughness: 0.6 })
    };
  }
  function bx(T, w, h, d, m, x, y, z, parent) {
    var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
    if (parent) parent.add(o); return o;
  }
  function cy(T, r, l, m, x, y, z, axis, parent) {
    var o = new T.Mesh(new T.CylinderGeometry(r, r, l, 14), m); o.position.set(x, y, z);
    if (axis === 'x') o.rotation.z = Math.PI / 2; if (axis === 'z') o.rotation.x = Math.PI / 2;
    o.castShadow = true; if (parent) parent.add(o); return o;
  }
  function actuator(T, M, len, parent) {   // body box + rod, returns {g, rod}; body along +x, rod extends +x
    var g = new T.Group(); bx(T, len, 0.04, 0.04, M.act, len / 2, 0, 0, g);
    var rod = cy(T, 0.007, len, M.alu, len + len / 2, 0, 0, 'x', g); g.add(rod); parent.add(g); return { g: g, rod: rod, len: len };
  }

  // opts.cassY: cassette centre above the skid bottoms of the drone this dock serves (default: Santanero Uno sim model).
  // The swap arm, shuttle and cassettes follow it, so the swap height always matches the drone's own cassette.
  function build(T, opts) {
    var M = mats(T), group = new T.Group(); group.name = 'POCDOCK';
    var D = DIMS, dy = D.deckY, T18 = 0.018, CA = dy + ((opts && opts.cassY) || CASS_Y);   // cassette centre y in dock frame
    // ---- cabinet: 1.6 x 1.2 x 0.55 plywood box, courier opening on +z
    var cab = new T.Group(); group.add(cab);
    // walls stand on the floor and carry the deck (no coplanar faces, so no flicker)
    var wy0 = T18, wy1 = dy - T18, wh = wy1 - wy0, wc = (wy0 + wy1) / 2;
    bx(T, 1.6, T18, 1.2, M.plyDark, 0, T18 / 2, 0, cab);                         // floor
    bx(T, T18, wh, 1.2, M.ply, -0.8 + T18 / 2, wc, 0, cab);                      // tail wall
    bx(T, T18, wh, 1.2, M.ply, 0.8 - T18 / 2, wc, 0, cab);                       // nose wall
    bx(T, 1.6, wh, T18, M.ply, 0, wc, -0.6 + T18 / 2, cab);                      // -z wall
    // +z (courier) wall: closed except a drawer-sized slot under the pad; the drawer front shuts it
    var SL = { x0: PAD.x - 0.23, x1: PAD.x + 0.23, y0: 0.25 }, wz = 0.6 - T18 / 2;
    bx(T, SL.x0 + 0.8, wh, T18, M.ply, (-0.8 + SL.x0) / 2, wc, wz, cab);        // left of slot
    bx(T, 0.8 - SL.x1, wh, T18, M.ply, (SL.x1 + 0.8) / 2, wc, wz, cab);         // right of slot
    bx(T, SL.x1 - SL.x0, SL.y0 - wy0, T18, M.ply, PAD.x, (wy0 + SL.y0) / 2, wz, cab); // under slot
    // ---- deck: full 1.6 x 1.2 top with the lift hole (0.34 x 0.44 centred on the pad)
    var hx = 0.17, hz = 0.22, dx0 = -0.8, dx1 = 0.8, dz = 0.6, ty = dy - T18 / 2;
    bx(T, dx1 - dx0, T18, dz - hz, M.ply, (dx0 + dx1) / 2, ty, (dz + hz) / 2, cab);
    bx(T, dx1 - dx0, T18, dz - hz, M.ply, (dx0 + dx1) / 2, ty, -(dz + hz) / 2, cab);
    bx(T, (PAD.x - hx) - dx0, T18, 2 * hz, M.ply, (dx0 + PAD.x - hx) / 2, ty, 0, cab);
    bx(T, dx1 - (PAD.x + hx), T18, 2 * hz, M.ply, (dx1 + PAD.x + hx) / 2, ty, 0, cab);
    // alu edge angle round the deck
    bx(T, 1.2, 0.025, 0.004, M.alu, 0.2, dy + 0.004, -0.6, cab); bx(T, 1.2, 0.025, 0.004, M.alu, 0.2, dy + 0.004, 0.6, cab);
    // ArUco-style markers: 14 cm on the deck ahead of the hole, big one on the nose face
    var mk = bx(T, 0.19, 0.002, 0.19, M.white, 0.55, dy + 0.001, 0, cab); bx(T, 0.14, 0.003, 0.14, M.marker, 0.55, dy + 0.0025, 0, cab);
    bx(T, 0.05, 0.004, 0.05, M.white, 0.55, dy + 0.003, 0, cab);
    bx(T, 0.003, 0.5, 0.5, M.white, 0.8 + 0.002, 0.27, 0, cab); bx(T, 0.004, 0.4, 0.4, M.marker, 0.8 + 0.003, 0.27, 0, cab);
    // ---- push bars: z pair (centre skids sideways), x pair (centre skid ends)
    var bars = [];
    // Each bar: actuator body bolted to the deck near the edge (fixed), rod reaches in to the bar.
    var BODY_IN = 0.49, BODY_L = 0.10;            // body spans BODY_IN..BODY_IN+BODY_L from the pad centre
    function bar(w, d, ax, sign) {
      var g = new T.Group(); bx(T, w, 0.035, d, M.alu, 0, 0.0175, 0, g); bx(T, w * 0.8, 0.012, d * 0.98, M.pla, 0, 0.041, 0, g);
      g.position.y = dy; group.add(g);
      var c = sign * (BODY_IN + BODY_L / 2), body, rod;
      if (ax === 'z') {
        body = bx(T, 0.04, 0.04, BODY_L, M.act, PAD.x, dy + 0.02, c, group);
        rod = cy(T, 0.007, 1, M.alu, PAD.x, dy + 0.02, 0, 'z', group);
      } else {
        body = bx(T, BODY_L, 0.04, 0.04, M.act, PAD.x + c, dy + 0.02, 0, group);
        rod = cy(T, 0.007, 1, M.alu, 0, dy + 0.02, 0, 'x', group);
      }
      return { g: g, ax: ax, sign: sign, w: w, d: d, body: body, rod: rod };
    }
    var zb = bar(0.40, 0.03, 'z', 1), zb2 = bar(0.40, 0.03, 'z', -1), xb = bar(0.03, 0.60, 'x', 1), xb2 = bar(0.03, 0.60, 'x', -1);
    bars = [zb, zb2, xb, xb2];
    // ---- hold-down clamps (hobby servo + 3D-printed arm) at the four skid ends
    var clamps = [];
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (s) {
      var g = new T.Group(); bx(T, 0.04, 0.03, 0.025, M.pla, 0, 0.015, 0, g);
      var arm = new T.Group(); bx(T, 0.11, 0.006, 0.02, M.orange, 0.055, 0.034, 0, arm); bx(T, 0.015, 0.02, 0.02, M.orange, 0.108, 0.026, 0, arm); g.add(arm);
      g.position.set(PAD.x + s[0] * 0.18, dy, s[1] * 0.335); group.add(g); clamps.push({ arm: arm, s: s });
    });
    // ---- lift + parcel + courier drawer
    var drawer = new T.Group(); group.add(drawer);
    var DRW_Y = 0.27, TRAY_TOP = DRW_Y + 0.006;               // tray low enough that a 0.25 m box clears the deck
    var frontZ = 0.6 - T18 / 2, frontH = 0.532 - SL.y0 - 0.004, frontY = (SL.y0 + 0.532) / 2 - DRW_Y;
    bx(T, 0.40, 0.012, 0.50, M.alu, 0, 0, 0, drawer); bx(T, 0.40, 0.08, 0.012, M.ply, 0, 0.04, -0.25, drawer);
    bx(T, 0.012, 0.05, frontZ + 0.25, M.alu, -0.2, 0.025, (frontZ - 0.25) / 2, drawer); bx(T, 0.012, 0.05, frontZ + 0.25, M.alu, 0.2, 0.025, (frontZ - 0.25) / 2, drawer);
    bx(T, SL.x1 - SL.x0 - 0.006, frontH, T18, M.ply, 0, frontY, frontZ, drawer);            // drawer front = slot door
    bx(T, 0.12, 0.025, 0.03, M.pla, 0, frontY + 0.06, frontZ + T18 / 2 + 0.015, drawer);    // handle
    bx(T, 0.03, 0.03, 0.006, M.act, 0.16, frontY + 0.06, frontZ + T18 / 2 + 0.003, drawer); // solenoid lock
    drawer.userData.base = { x: PAD.x, y: DRW_Y, z: 0 };
    // lift: actuator stands on the floor under the drawer; its fork comes up through slots in the tray
    var LB = 0.24;                                             // actuator body top (just under the tray)
    var lift = new T.Group(); group.add(lift);
    bx(T, 0.20, 0.012, 0.30, M.alu, 0, 0, 0, lift);          // fork plate (narrower than the tray: passes through its slots)
    var parcel = new T.Group(); group.add(parcel);
    bx(T, 0.30, 0.25, 0.40, M.cardboard, 0, 0, 0, parcel); bx(T, 0.305, 0.004, 0.06, M.white, 0, 0.126, 0, parcel);
    bx(T, 0.015, 0.03, 0.08, M.pla, 0, 0.14, 0, parcel);
    bx(T, 0.05, LB - T18, 0.05, M.act, PAD.x, (T18 + LB) / 2, 0, group);   // lift actuator body
    var liftRod = cy(T, 0.012, 1, M.alu, PAD.x, LB, 0, 'y', group);
    // ---- side tower (-z side, outside the cabinet wall): pedestal, posts, roof, charger shelf, 2-slot shuttle,
    //      3-stage telescopic arm with a hook plate. The arm retracts fully into the tower, so the landing envelope stays clear.
    var tw = new T.Group(); tw.name = 'SWAPTOWER'; group.add(tw);
    var TZ0 = -0.66, TZ1 = -1.18, TZC = (TZ0 + TZ1) / 2, TXC = PAD.x, TXW = 0.88, PT = 0.60;   // tower footprint z -0.66..-1.18, x PAD.x +-0.44
    var ROOF = Math.max(1.2, CA + 0.2);
    var SLOT_Z = -0.727, PITCH = 0.24, HOOK0 = SLOT_Z - 0.073, ST = -HOOK0 - 0.073;           // slot centre z, slot pitch (x), arm tip rest z, arm stroke 0.727
    bx(T, TXW, PT, TZ0 - TZ1, M.ply, TXC, PT / 2, TZC, tw);                                    // pedestal (closed ply box)
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (s) {
      bx(T, 0.04, ROOF - PT, 0.04, M.alu, TXC + s[0] * 0.40, (PT + ROOF) / 2, s[1] > 0 ? -0.68 : -1.12, tw);
    });
    bx(T, TXW, ROOF - PT, 0.012, M.ply, TXC, (PT + ROOF) / 2, TZ1 + 0.006, tw);                // back panel
    bx(T, TXW + 0.04, 0.018, TZ0 - TZ1 + 0.02, M.plyDark, TXC, ROOF + 0.009, TZC - 0.01, tw);         // roof
    bx(T, 0.12, 0.05, 0.06, M.green, TXC - 0.15, PT + 0.025, -0.95, tw);                        // charger shelf: 2x ISDT 608PD
    bx(T, 0.12, 0.05, 0.06, M.green, TXC + 0.15, PT + 0.025, -0.95, tw);
    bx(T, 0.30, 0.07, 0.10, M.pla, TXC, PT + 0.035, -1.10, tw);                                 // charger PSU / control board
    var shuttle = new T.Group(); tw.add(shuttle);                                                // moves along x by -PITCH (0 .. -0.24)
    var trayY = CA - 0.0515, TR0 = PAD.x - 0.125, TR1 = PAD.x + PITCH + 0.125;
    bx(T, TR1 - TR0, 0.012, 0.15, M.pla, (TR0 + TR1) / 2, trayY, SLOT_Z, shuttle);
    [TR0, PAD.x + PITCH / 2, TR1].forEach(function (x) { bx(T, 0.006, 0.015, 0.15, M.pla, x, trayY + 0.0135, SLOT_Z, shuttle); });  // low rails (below the hook)
    bx(T, 0.02, 0.012, 0.23, M.pla, TR1 - 0.005, trayY, -0.90, shuttle);                         // tail plate to the actuator bracket
    bx(T, 0.02, 0.06, 0.02, M.pla, TR1 - 0.005, trayY - 0.03, -1.0, shuttle);                    // bracket
    var sAcc = trayY - 0.04, sBodyX0 = PAD.x + 0.42;
    bx(T, 0.24, 0.04, 0.04, M.act, sBodyX0 + 0.12, sAcc, -1.0, tw);                              // shuttle actuator body (outboard of the +x post)
    var sRod = cy(T, 0.007, 1, M.alu, 0, sAcc, -1.0, 'x', tw);
    bx(T, 0.28, 0.012, 0.10, M.ply, sBodyX0 + 0.10, sAcc - 0.03, -1.0, tw);                      // actuator shelf
    [-1, 1].forEach(function (k) { bx(T, 0.03, sAcc - 0.036 - PT, 0.03, M.alu, sBodyX0 + 0.10 + k * 0.10, (PT + sAcc - 0.036) / 2, -1.0, tw); });
    // telescopic arm at x = PAD.x, height CA; guide plates are fixed, 3 stages slide
    var arm = new T.Group(); tw.add(arm);
    [-0.95, -1.10].forEach(function (z) { bx(T, 0.10, 0.09, 0.02, M.pla, PAD.x, CA, z, tw); });
    bx(T, 0.05, 0.05, 0.04, M.act, PAD.x, CA, -1.15, tw);                                        // arm drive motor (belt)
    var stages = [bx(T, 0.06, 0.06, 0.30, M.alu, PAD.x, CA, 0, arm), bx(T, 0.048, 0.048, 0.30, M.alu, PAD.x, CA, 0, arm), bx(T, 0.036, 0.036, 0.30, M.act, PAD.x, CA, 0, arm)];
    var hook = new T.Group(); hook.name = 'HOOK'; arm.add(hook);
    bx(T, 0.10, 0.05, 0.012, M.alu, 0, 0, 0, hook);
    bx(T, 0.012, 0.012, 0.014, M.orange, -0.03, 0, 0.013, hook); bx(T, 0.012, 0.012, 0.014, M.orange, 0.03, 0, 0.013, hook);   // latch pins into the cassette end
    var cOld = bx(T, 0.213, 0.085, 0.122, M.pack, PAD.x, CA, SLOT_Z, tw), cNew = bx(T, 0.213, 0.085, 0.122, M.pack, PAD.x + PITCH, CA, SLOT_Z, tw);
    cOld.name = 'cOld'; cNew.name = 'cNew';
    [cOld, cNew].forEach(function (c) { bx(T, 0.215, 0.004, 0.124, M.orange, 0, 0.0425, 0, c); });
    // electronics box
    bx(T, 0.25, 0.1, 0.18, M.pla, 0.6, 0.3, -0.5, cab);

    var anchors = { pad: new T.Vector3(PAD.x, dy, PAD.z), courier: new T.Vector3(PAD.x, TRAY_TOP, 0.9), boxIn: new T.Vector3(PAD.x, dy + HANG_Y, 0), stand: new T.Vector3(PAD.x, 0, 1.55) };
    var state = { hideDroneBatteries: false, hideDroneBox: false, phase: 'idle', p: 0 };

    function set(phase, p) {
      p = clamp(p == null ? 0 : p); state.phase = phase; state.p = p;
      var closed = 0, lift01 = 0, drw = 0, showParcel = false, hold = false, swap = null;
      if (phase === 'lock') closed = ease(p), hold = p > 0.6;
      if (phase === 'unlock') closed = 1 - ease(p);
      if (phase === 'swap' || phase === 'load') closed = 1;
      var clampT = (phase === 'lock') ? ease(seg(p, 0.55, 1)) : (phase === 'unlock') ? 1 - ease(seg(p, 0, 0.45)) : (phase === 'swap' || phase === 'load') ? 1 : 0;
      if (phase === 'load') { lift01 = ease(seg(p, 0.05, 0.85)); showParcel = true; }
      if (phase === 'restock') { drw = p < 0.35 ? ease(p / 0.35) : p < 0.65 ? 1 : 1 - ease((p - 0.65) / 0.35); showParcel = p > 0.45; }
      // bars
      bars.forEach(function (b) {
        var open = b.ax === 'z' ? 0.42 : 0.40, shut = b.ax === 'z' ? 0.263 : 0.268, d = lerp(open, shut, closed);
        if (b.ax === 'z') b.g.position.set(PAD.x, dy, b.sign * d); else b.g.position.set(PAD.x + b.sign * d, dy, 0);
        var r0 = d + 0.015, r1 = BODY_IN, rl = Math.max(0.005, r1 - r0), rm = b.sign * (r0 + r1) / 2;
        b.rod.scale.y = rl;                                    // cylinder axis is local y
        if (b.ax === 'z') b.rod.position.z = rm; else b.rod.position.x = PAD.x + rm;
      });
      clamps.forEach(function (c) { c.arm.rotation.y = lerp(0, -c.s[1] * Math.PI * 0.5, clampT) + (c.s[1] > 0 ? 0 : Math.PI) * 0; if (c.s[1] > 0) c.arm.rotation.y = lerp(Math.PI / 2, Math.PI / 2 + Math.PI / 2, clampT) - Math.PI / 2 + 0; });
      clamps.forEach(function (c) { // arm points outward (+/-z) when open, inward over the skid when closed
        var out = c.s[1] > 0 ? -Math.PI / 2 : Math.PI / 2, inn = c.s[1] > 0 ? Math.PI / 2 : -Math.PI / 2; c.arm.rotation.y = lerp(out, inn, clampT);
      });
      // drawer + parcel + lift
      drawer.position.set(PAD.x, DRW_Y, drw * 0.65);
      var py = lerp(TRAY_TOP + 0.125, dy + HANG_Y, lift01), pz = (phase === 'restock') ? drw * 0.65 : 0;
      parcel.position.set(PAD.x, py, pz); parcel.visible = showParcel && !(phase === 'load' && p >= 0.999);
      var forkY = (phase === 'load') ? py - 0.125 - 0.007 : LB + 0.008;   // parked just above the body, under the tray
      lift.position.set(PAD.x, forkY, 0); lift.visible = (phase === 'load');
      var rl = Math.max(0.005, forkY - 0.006 - LB); liftRod.scale.y = rl; liftRod.position.y = LB + rl / 2;
      state.hideDroneBox = (phase === 'load' && p < 0.999);   // caller shows the drone's box only after loading
      // battery swap (side arm along z at x = PAD.x): reach, hook, pull old into empty slot A, shuttle shifts one slot (slot B with the
      // charged cassette comes in line), push the charged cassette on, retract. u = arm extension 0..1 (tip z = HOOK0 + ST*u).
      var u = 0, sx = 0, oldCz = SLOT_Z, newCz = SLOT_Z, oldVis = false, newVis = true;
      if (phase === 'swap') {
        var a = ease(seg(p, 0, 0.28)), b = ease(seg(p, 0.34, 0.62)), c = ease(seg(p, 0.62, 0.74)), d = ease(seg(p, 0.76, 0.92)), e = ease(seg(p, 0.92, 1));
        u = p < 0.7 ? a * (1 - b) : d * (1 - e);
        sx = -PITCH * c; oldCz = SLOT_Z + ST * (1 - b); newCz = SLOT_Z + ST * d;
        oldVis = p > 0; newVis = p < 0.999;
        state.hideDroneBatteries = p > 0 && p < 0.999;
      } else state.hideDroneBatteries = false;
      shuttle.position.x = sx;
      cOld.visible = oldVis; cOld.position.set(PAD.x + sx, CA, oldCz);
      cNew.visible = newVis; cNew.position.set(PAD.x + PITCH + sx, CA, newCz);
      stages.forEach(function (s, i) { s.position.z = HOOK0 + ((i + 1) / 3) * ST * u - 0.15; });   // 0.30 m stages: >= 57 mm overlap at full 0.727 m stroke
      hook.position.set(PAD.x, CA, HOOK0 + ST * u + 0.006);
      var rodTip = sBodyX0, rodEnd = PAD.x + PITCH - 0.005 + sx, rl2 = Math.max(0.005, rodTip - rodEnd);
      sRod.scale.y = rl2; sRod.position.x = rodEnd + rl2 / 2;
      state.oldOut = phase === 'swap' ? clamp(seg(p, 0.34, 0.62)) : 0;
    }
    set('idle', 0);
    group.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return { group: group, set: set, anchors: anchors, state: state };
  }

  function buildDrone(T) {
    var M = mats(T), g = new T.Group(); g.name = 'SantaneroUno';
    // Santanero Uno (as ordered 14 Dec, engine design P1b): motors 0.3946 m from the centre (0.279 m in x and z), 20.4" MF2009 props, prop plane ~0.44 m,
    // battery cassette on a 150 mm riser tray so it (and the dock's swap arm) passes over the prop discs.
    var PY = 0.345, plate = 0.30, topY = PY + 0.045, ARM = 0.3946 / Math.SQRT2, PR = 0.2579, PLANE = 0.44, RISE = 0.15, ARMY = PY + 0.024;
    bx(T, plate, 0.004, plate, M.carbon, 0, PY, 0, g); bx(T, plate, 0.004, plate, M.carbon, 0, topY, 0, g);
    [[0.12, 0.12], [-0.12, 0.12], [0.12, -0.12], [-0.12, -0.12]].forEach(function (s) { cy(T, 0.004, 0.045, M.alu, s[0], PY + 0.0225, s[1], 'y', g); });
    bx(T, 0.06, 0.012, 0.09, M.pla, -0.05, PY + 0.022, 0, g); bx(T, 0.07, 0.012, 0.06, M.green, 0.05, PY + 0.022, 0.06, g);
    var props = [];
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (s) {
      var x = s[0] * ARM, z = s[1] * ARM, len = Math.hypot(x, z);
      var arm = cy(T, 0.0125, len, M.carbon, x / 2, ARMY, z / 2, 'x', g); arm.rotation.set(0, 0, 0);
      arm.rotation.z = Math.PI / 2; arm.rotation.y = 0; arm.rotation.order = 'YXZ'; arm.rotation.y = -Math.atan2(z, x);
      cy(T, 0.0345, 0.04, M.pla, x, ARMY + 0.0325, z, 'y', g); cy(T, 0.016, 0.03, M.alu, x, PLANE - 0.015, z, 'y', g);   // X6212S on its clamp
      var pg = new T.Group(); pg.position.set(x, PLANE, z);
      var disc = new T.Mesh(new T.CircleGeometry(PR, 36), new T.MeshBasicMaterial({ color: 0x8a8f96, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.002; pg.add(disc); pg.userData.disc = disc;
      var bl = new T.Group(); bx(T, 2 * PR, 0.003, 0.03, M.carbon, 0, 0.0, 0, bl).castShadow = false; pg.userData.blades = bl; pg.add(bl);
      g.add(pg); props.push(pg);
    });
    // cassette: 2 packs on tray, straps
    var bat = [];
    [-1, 1].forEach(function (k) { bat.push(bx(T, 0.203, 0.085, 0.054, M.pack, 0, topY + RISE + 0.005 + 0.0425, k * 0.0285, g)); });
    bx(T, 0.213, 0.004, 0.122, M.pla, 0, topY + RISE + 0.003, 0, g);
    [-0.06, 0.06].forEach(function (x) { bat.push(bx(T, 0.024, 0.091, 0.12, M.pla, x, topY + RISE + 0.0485, 0, g)); });
    [[0.08, 0.05], [0.08, -0.05], [-0.08, 0.05], [-0.08, -0.05]].forEach(function (s) { cy(T, 0.004, RISE, M.alu, s[0], topY + RISE / 2, s[1], 'y', g); });   // riser standoffs
    // GPS mast + puck
    cy(T, 0.005, 0.12, M.carbon, -0.12, topY + 0.06, 0, 'y', g); cy(T, 0.025, 0.012, M.pla, -0.12, topY + 0.126, 0, 'y', g);
    // nose camera on bracket, tilted
    bx(T, 0.08, 0.006, 0.03, M.carbon, plate / 2 + 0.04, PY - 0.004, 0, g); var cam = bx(T, 0.012, 0.024, 0.025, M.pla, plate / 2 + 0.08, PY - 0.008, 0, g); cam.rotation.z = -0.5;
    // T-skid gear
    [-1, 1].forEach(function (k) {
      cy(T, 0.0125, 0.30, M.carbon, 0, 0.18, k * 0.24, 'y', g).scale.y = 1; bx(T, 0.045, 0.03, 0.032, M.pla, 0, 0.03, k * 0.24, g);
      cy(T, 0.008, 0.48, M.carbon, 0, 0.008, k * 0.24, 'x', g);
      var dc = bx(T, 0.04, 0.012, 0.028, M.green, 0, 0.075, k * 0.27, g); dc.rotation.x = k * 0.14;   // wide-angle down camera on the outer side of the leg
    });
    // release + box (400 wide x 300 long x 250 high, top 30 mm under plate)
    bx(T, 0.05, 0.03, 0.032, M.pla, 0, PY - 0.015, 0, g);
    var box = new T.Group(); bx(T, 0.30, 0.25, 0.40, M.cardboard, 0, 0, 0, box); bx(T, 0.305, 0.004, 0.06, M.white, 0, 0.126, 0, box);
    box.position.set(0, 0.19, 0); g.add(box);
    var boxMesh = box.children[0];
    g.traverse(function (o) { if (o.isMesh && o.material !== M.carbon) { o.castShadow = true; } });
    function setBox(v) { box.visible = !!v; }
    // s = throttle 0..1. Called every frame while flying: the blade angle advances by dt * rate (counter-rotating pairs) and a blur disc fades in.
    var propAng = 0, lastT = 0;
    function setProps(s) {
      var now = (window.performance && performance.now ? performance.now() : Date.now()) / 1000, dt = lastT ? Math.min(0.1, now - lastT) : 0.016; lastT = now;
      s = clamp(s || 0); propAng += s * 70 * dt;                    // up to 70 rad/s (~11 rev/s): reads as spinning at 30-60 fps
      for (var i = 0; i < props.length; i++) {
        var u = props[i].userData; u.blades.rotation.y = propAng * (i % 2 ? -1 : 1);
        u.disc.material.opacity = 0.2 * s; u.blades.visible = true;
      }
    }
    return { group: g, setProps: setProps, box: box, boxMesh: boxMesh, batteries: bat, setBox: setBox };
  }

  window.POCDOCK = { dims: DIMS, build: build, buildDrone: buildDrone };
})();
