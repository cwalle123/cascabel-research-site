// G08 - best-case detail: the whole deck and its wind fence turn to face the trade wind before landing; a wind sock shows the wind.
DL.add({
  id: 'G08', fam: 'G', round: 2, from: ['A06', 'A10'], name: 'Wind-facing deck', tag: 'The whole deck with its wind fence turns to face the trade wind (35 km/h (10 m/s)) before the drone lands; a wind sock shows the direction.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'weather'], auto: 5, wild: 4, cost: 58000, turn: 62,
  foot: [3.0, 3.0], h: 1.4, poc: 'A plywood deck on a lazy-susan bearing with a wind vane that you read and turn by hand; fence of three hinged plywood panels.',
  pros: ['Drone always lands nose-into-wind behind the fence: wind is 35 km/h (10 m/s) at the pad edge but a breeze behind the fence', 'Pack station stays on the lee side, sheltered', 'Take-off is into the wind too, even when the wind shifts'], cons: ['Rotating deck needs a slew bearing and cable wrap', 'Swing circle of 3 m radius is larger than a fixed dock', 'Wind sensor plus fence raise add 4 s before the drone may land'],
  hero: .14, cam: [3.8, 3.0, 4.0], look: [0, .6, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, scn = world.parent, OFF = .03, D2R = Math.PI / 180, PSI1 = -70 * D2R, PSI2 = -25 * D2R;
    const hook = fn => { const o = new THREE.Object3D(); o.geometry = { dispose: fn }; world.add(o); }; // runs when the concept is torn down
    const mkKit = (P, o = {}) => {
      const DY = o.DY || .6, MX = o.MX || .95, Y = DY + V.cas.y, MXW = MX, WALL = MXW + .185, cx = { world: P }, DECK = [0, DY, 0];
      const spare = K.cassette(P), NEW = [MXW, Y, -.16], OLD = [MXW, Y, .16];
      const mkHead = () => { const g = K.group(P); K.box(.04, .07, .16, M.accent, g, [0, 0, 0]); const r = K.box(1, .03, .03, M.steel, g, [0, 0, 0]); return { at(x, y, z, b) { g.position.set(x, y, z); const L = Math.max(.01, b - x); r.scale.x = L; r.position.x = L / 2; } }; };
      const h1 = mkHead(), h2 = mkHead(), base = K.group(P), k = { DY, Y, MXW, DECK, base, cx, spare, P0: o.P0 || { x: 0, z: -.2, ry: .12 } };
      if (o.plinth !== false) K.box(1.9, DY - .05, 1.7, M.dark, base, [0, (DY - .05) / 2, 0]);
      const W = 1.9, D = 1.7, hx = .24, hz = .19, t = .05;
      [1, -1].forEach(s => K.box(W, t, D / 2 - hz, M.alu, base, [0, DY - t / 2, s * (D / 2 + hz) / 2]));
      [1, -1].forEach(s => K.box(W / 2 - hx, t, 2 * hz, M.alu, base, [s * (W / 2 + hx) / 2, DY - t / 2, 0]));
      const dl = K.box(.24, .02, .4, M.steel, base, [-.12, DY - .03, 0]), dr = K.box(.24, .02, .4, M.steel, base, [.12, DY - .03, 0]);
      K.marker(.3, base, [-.55, DY, .5]);
      k.zb = [1, -1].map(s => { const g = K.group(base, [0, DY, s * .76]); K.box(.9, .05, .04, M.accent, g, [0, .025, 0]); K.box(.9, .01, .045, M.rubber, g, [0, .008, 0]); K.box(.5, .1, .14, M.dark, g, [0, 0, s * .09]); g.userData.led = K.sphere(.013, M.ledO.clone(), g, [.4, .056, 0], 8); return g; });
      k.bar = { set() {} };
      if (o.mag !== false) {
        K.box(.36, .03, .62, M.dark, base, [MXW + .02, Y - .065, 0]); K.box(.03, .3, .62, M.white, base, [MXW + .2, Y + .05, 0]);
        K.box(.4, .03, .62, M.white, base, [MXW + .02, Y + .16, 0]); K.box(.2, Y - .08, .56, M.dark, base, [MXW + .1, (Y - .08) / 2, 0]);
        [-1, 1].forEach(s => K.box(.36, .2, .012, M.glass, base, [MXW + .02, Y + .05, s * .31]));
        k.bar = K.chargeBar(base, [MXW + .02, Y + .19, 0], [0, Math.PI / 2, 0], .4);
        [-1, 1].forEach(s => K.sphere(.014, M.ledG, base, [MXW - .17, Y + .13, s * .27]));
      }
      const place = c => { const bz = K.lerp(.76, .282, c), gz = bz - .282; k.zb[0].position.z = bz; k.zb[1].position.z = -bz; return [k.P0.x, K.clamp(k.P0.z, -gz, gz), k.P0.ry * (1 - K.seg(c, .2, 1))]; };
      const led = on => k.zb.forEach(g => g.userData.led.material.emissive.setHex(on ? 0x2fff8a : 0xff7a1a));
      const hatch = v => { dl.position.x = -.12 - .26 * v; dr.position.x = .12 + .26 * v; };
      const hold = () => K.dronePose(d, DECK, 0, 0);
      k.place = place; k.led = led; k.hatch = hatch; k.hold = hold;
      k.reset = () => { K.toWorld(cx, spare, NEW); h1.at(MXW + .14, Y, 0, WALL); h2.at(MXW + .14, Y, -.16, WALL); k.bar.set(.02); hatch(0); place(0); led(0); };
      k.appr = (u, from) => K.approach(d, [k.P0.x, DY, k.P0.z], u, from, k.P0.ry);
      k.lock = u => { const p = place(K.seg(u, 0, 1)); K.dronePose(d, [p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); led(u > .95); };
      k.drop = u => { place(1); hold(); led(1); hatch(K.seg(u, 0, .2) * (1 - K.seg(u, .85, 1))); K.toWorld(cx, d.box, [0, V.box.y + DY - .4 * K.seg(u, .2, .85), 0]); };
      k.pull = u => { place(1); hold(); led(1); const a = K.seg(u, 0, .4), s = .34 * K.seg(u, .4, 1); K.casSlide(d, s); h1.at(K.lerp(MXW + .14, .14, a) + s, Y, 0, WALL); h2.at(MXW + .14, Y, -.16, WALL); };
      k.swap = u => {
        place(1); hold(); led(1);
        const a = K.seg(u, 0, .3), b = K.seg(u, .3, .75), c = K.seg(u, .75, 1);
        const o2 = K.lerp3([.34, Y, 0], OLD, a), n = K.lerp3(NEW, [0, Y, 0], b);
        K.toWorld(cx, d.cas, o2); K.toWorld(cx, spare, n);
        h1.at(o2[0] + .14, o2[1], o2[2], WALL); h2.at(K.lerp(n[0] + .14, MXW + .14, c), Y, n[2], WALL);
        k.bar.set(.02 + .1 * a);
        if (u >= 1) { K.casHome(d); K.toWorld(cx, spare, OLD); }
      };
      k.release = (u, u0 = 0) => { const v = K.clamp((u - u0) / (1 - u0)); place(1 - K.seg(v, 0, .35)); led(v < .1); k.bar.set(.12 + .7 * v); d.box.visible = false; K.depart(d, DECK, v); d.spin = K.seg(v, 0, .25); };
      return k;
    };
    const rg = K.group(world, [0, OFF, 0]);
    K.cyl(1.62, 1.62, OFF, M.steel, world, [0, OFF / 2, 0], undefined, 48);
    rg.add(d.root); hook(() => { if (scn) scn.add(d.root); });
    const k = mkKit(rg), DY = k.DY, base = k.base, P0 = k.P0;
    // wind fence panels (west, north, south), hinged at the deck edge
    const mkP = (len, pos, ry) => { const g = K.group(base, pos, [0, ry, 0]), hg = K.group(g); for (let i = 0; i < 3; i++) K.box(len, .2, .02, i % 2 ? M.accent : M.white, hg, [0, .13 + i * .25, 0]); K.box(len, .04, .06, M.dark, g, [0, .02, 0]); return hg; };
    const pan = [mkP(1.9, [-.97, DY, 0], Math.PI / 2), mkP(1.4, [-.25, DY, -.97], 0), mkP(1.4, [-.25, DY, .97], Math.PI)];
    const fence = c => pan.forEach(hg => hg.rotation.x = -(1 - c) * Math.PI / 2);
    // wind sock on a pole, in world
    const pole = [-2.0, 0, .6], yawG = K.group(world, [pole[0], 1.5, pole[2]]), pitchG = K.group(yawG);
    K.cyl(.025, .03, 1.5, M.steel, world, [pole[0], .75, pole[2]]); K.sphere(.04, M.steel, world, [pole[0], 1.5, pole[2]]);
    for (let i = 0; i < 4; i++) K.cyl(.09 - i * .012, .09 - (i + 1) * .012, .12, i % 2 ? M.white : M.accent, pitchG, [.06 + i * .12, 0, 0], [0, 0, -Math.PI / 2], 14);
    const sock = (om, droop, ph) => { yawG.rotation.y = om; pitchG.rotation.z = -droop + .05 * Math.sin(ph * 14) * (1 - droop / 1.4); };
    // wind streaks
    const wm = K.mat(0xffffff, { transparent: true, opacity: .5, depthWrite: false }), ws = [];
    for (let i = 0; i < 16; i++) { const m = K.box(.5, .012, .012, wm, world, [0, 0, 0]); m.castShadow = false; ws.push({ m, lat: (i - 7.5) * .22, y: i % 2 ? DY + OFF + .35 + (i % 4) * .08 : DY + OFF + 1.0 + (i % 5) * .12, low: i % 2, o: i * .137 }); }
    const wind = (om, ph, on) => ws.forEach(s => { const t = -3.4 + ((ph * 1.3 + s.o) % 1) * 6.8, wx = Math.cos(om), wz = -Math.sin(om), px = Math.sin(om), pz = Math.cos(om); s.m.position.set(wx * t + px * s.lat, s.y, wz * t + pz * s.lat); s.m.rotation.y = om; s.m.visible = on && !(s.low && t > -1.05); });
    const turn = psi => rg.rotation.y = psi;
    // convert a world-frame drone pose (just set by K.approach) into the rotating deck's frame
    const toLocal = psi => { const p = d.root.position, c = Math.cos(psi), s = Math.sin(psi), x = p.x, z = p.z; d.root.position.set(x * c - z * s, p.y - OFF, x * s + z * c); d.root.rotation.y -= psi; };
    const tw = psi => { const c = Math.cos(psi), s = Math.sin(psi); return [P0.x * c + P0.z * s, DY + OFF, -P0.x * s + P0.z * c]; };
    const outL = psi => { const c = Math.cos(psi), s = Math.sin(psi); return [6 * c - 3 * s, 6, 6 * s + 3 * c]; };
    return {
      reset() { k.reset(); turn(0); fence(0); sock(PSI1, 1.4, 0); wind(PSI1, 0, false); },
      steps: [
        { t: 'Face the wind', c: 'The sock swings round to the trade wind, 35 km/h (10 m/s). The deck turns to face it, the fence rises, then the drone lands nose-into-wind.', d: 4, f: u => {
            const a = K.seg(u, 0, .2); sock(PSI1 * K.seg(u, 0, .12), 1.4 * (1 - a), u); wind(PSI1 * K.seg(u, 0, .12), u, u > 0); turn(PSI1 * K.seg(u, .05, .55)); fence(K.seg(u, .3, .6));
            K.approach(d, tw(PSI1), u, [-6, 5, -3], PSI1 + P0.ry); toLocal(PSI1 * K.seg(u, .05, .55)); } },
        { t: 'Lock', c: 'Two bars square the drone up and the props stop.', d: 1.3, f: u => { turn(PSI1); fence(1); sock(PSI1, 0, 1 + u); wind(PSI1, 1 + u, true); k.lock(u); } },
        { t: 'Drop parcel', c: 'Hatch opens, box lowers into the locker, sheltered by the fence.', d: 1.8, f: u => { turn(PSI1); fence(1); sock(PSI1, 0, 2 + u); wind(PSI1, 2 + u, true); k.drop(u); } },
        { t: 'Pull pack', c: 'The swap station sits on the lee side; the arm slides the cassette out.', d: 1.2, f: u => { turn(PSI1); fence(1); sock(PSI1, 0, 3 + u); wind(PSI1, 3 + u, true); k.pull(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2, f: u => { turn(PSI1); fence(1); sock(PSI1, 0, 4 + u); wind(PSI1, 4 + u, true); k.swap(u); } },
        { t: 'Wind shifts', c: 'The wind backs round: the locked deck and drone turn with it, so take-off will be into the wind again.', d: 2.4, f: u => { const om = K.lerp(PSI1, PSI2, K.seg(u, 0, .4)); k.swap(1); fence(1); sock(om, 0, 5 + u); wind(om, 5 + u, true); turn(K.lerp(PSI1, PSI2, K.seg(u, .2, .9))); } },
        { t: 'Release', c: 'Bars retract and the drone lifts off into the wind.', d: 2.6, f: u => { turn(PSI2); fence(1); sock(PSI2, 0, 6 + u); wind(PSI2, 6 + u, true); k.swap(1); const v = K.clamp((u - 0) / 1); const p = k.place; k.release(u); K.depart(d, k.DECK, K.clamp(u), outL(PSI2)); d.spin = K.seg(u, 0, .25); } },
      ]
    };
  }
});
