// G02 - best-case detail: self-cleaning deck. A brush roller sweeps sand off the pad before touchdown; air-knives blow the clamp contacts clean.
DL.add({
  id: 'G02', fam: 'G', round: 2, from: ['A02', 'C07'], name: 'Self-cleaning deck', tag: 'A brush roller sweeps the sand off the pad while the drone hovers; air-knives then blow the gold clamp contacts clean.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'weather'], auto: 5, wild: 3, cost: 48000, turn: 55,
  foot: [2.5, 1.9], h: 0.7, poc: 'Plywood deck with a hand-pulled push broom on two rails and a leaf-blower held at the contacts; same sweep path.',
  pros: ['Sand never reaches the contacts or the skid clamps', 'Cleaning happens during the approach, so it costs almost no time', 'Sand drops into a gutter and is emptied at service'], cons: ['Brush bristles wear (replace yearly)', 'Needs a compressed-air source for the air-knives', 'Sweeper must park clear of the landing zone'],
  hero: .1, cam: [2.7, 2.3, 3.0], look: [.2, .5, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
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
    const k = mkKit(world), DY = k.DY, base = k.base, P0 = k.P0;
    const sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const grains = []; for (let i = 0; i < 90; i++) grains.push({ m: K.box(.035, .01, .03, sandM, world, [0, 0, 0]), x: -.85 + rnd() * 1.5, z: -.68 + rnd() * 1.36, r: rnd() * 3 });
    K.box(.16, .07, 1.7, M.dark, base, [-1.03, DY - .035, 0]);
    [-1, 1].forEach(s => K.box(1.9, .012, .05, M.steel, base, [0, DY + .006, s * .7]));
    const sw = K.group(world), roll = K.group(sw, [0, DY + .05, 0]);
    K.cyl(.035, .035, 1.36, M.dark, roll, [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; K.box(.012, .05, 1.34, M.yellow, roll, [Math.cos(a) * .055, Math.sin(a) * .055, 0], [0, 0, a - Math.PI / 2]); }
    [-1, 1].forEach(s => K.box(.12, .14, .05, M.dark, sw, [0, DY + .07, s * .7]));
    const sweep = v => {
      const out = K.seg(v, 0, .5), back = K.seg(v, .5, 1), sx = v < .5 ? K.lerp(.7, -.95, out) : K.lerp(-.95, .7, back), m = v < .5 ? sx : -.95;
      sw.position.x = sx; roll.rotation.z = -sx * 20;
      grains.forEach(g => { const x = Math.min(g.x, m - .06), pushed = x < g.x; g.m.position.set(x, DY + .005 - (x < -.93 ? .012 : 0), pushed ? g.z * .6 : g.z); g.m.rotation.y = g.r; g.m.visible = x > -1.07; });
    };
    // air-knives on the clamp bars: gold contact strip, nozzle, air sheet, dust
    const sheets = [], dust = [];
    k.zb.forEach((g, bi) => {
      const s = bi ? -1 : 1;
      K.box(.6, .02, .008, M.yellow, g, [0, .03, -s * .024]); K.box(.62, .02, .025, M.steel, g, [0, .095, -s * .02]);
      const sh = K.box(.6, .003, .06, airM, g, [0, .06, -s * .045], [s * .6, 0, 0]); sh.castShadow = false; sheets.push(sh);
      for (let i = 0; i < 8; i++) dust.push({ m: K.box(.025, .012, .025, sandM, world, [0, 0, 0]), x: -.26 + i * .075, s });
    });
    const blow = (u, on) => {
      const b = K.seg(u, .1, .9);
      sheets.forEach(sh => { sh.visible = on; sh.material.opacity = .25 + .25 * Math.abs(Math.sin(u * 40)); });
      dust.forEach((p, i) => { p.m.position.set(p.x + (i % 2 ? 1 : -1) * .7 * b, DY + .045 + .12 * Math.sin(b * Math.PI), p.s * (.745 + .12 * b)); p.m.visible = b < .97; });
    };
    return {
      reset() { k.reset(); sweep(0); blow(0, false); },
      steps: [
        { t: 'Approach and sweep', c: 'While the drone flies in, a brush roller sweeps the sand off the pad into a gutter and parks.', d: 4.2, f: u => { blow(0, false); sweep(K.clamp(u / .6)); k.appr(u); } },
        { t: 'Air-knife', c: 'Landed: slot air-knives blow the dust off the gold clamp contacts.', d: 1.8, f: u => { sweep(1); K.dronePose(d, [P0.x, k.DY, P0.z], P0.ry, 0); blow(u, u > 0 && u < 1); } },
        { t: 'Lock', c: 'Clamp bars close on clean contacts and square the drone up.', d: 1.4, f: u => { sweep(1); blow(1, false); k.lock(u); } },
        { t: 'Drop parcel', c: 'Hatch opens, box lowers into the locker.', d: 1.8, f: u => k.drop(u) },
        { t: 'Pull pack', c: 'Side arm slides the cassette out.', d: 1.2, f: u => k.pull(u) },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2, f: u => k.swap(u) },
        { t: 'Release', c: 'Bars retract and the drone flies off.', d: 2.6, f: u => k.release(u) },
      ]
    };
  }
});
