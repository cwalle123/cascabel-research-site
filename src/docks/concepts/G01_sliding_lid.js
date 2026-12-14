// G01 - best-case detail: low-profile telescoping lid closes over the landed drone and clears the props.
DL.add({
  id: 'G01', fam: 'G', round: 2, from: ['A02', 'A10', 'D01'], name: 'Sliding lid over the pad', tag: 'Two nested glass lids slide over the locked drone (8 cm above the canopy) so rain and blown sand never reach the swap.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'shelter', 'weather'], auto: 5, wild: 3, cost: 46000, turn: 50,
  foot: [3.0, 2.1], h: 0.8, poc: 'Plywood deck with a hand-pushed corrugated lid on two angle-iron rails; same height, no motor.',
  pros: ['Pad and drone stay dry and sand-free during every swap', 'Only 0.8 m tall: low wind load, hardly noticeable', 'Lid parks over the pack magazine, so the footprint grows only 0.6 m'], cons: ['Lid rails need cleaning of sand', 'Lid must be fully open before the drone can lift (adds about 2 s)', 'Extra motor and two limit switches'],
  hero: .45, cam: [3.0, 2.2, 3.2], look: [.3, .6, 0],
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
    const k = mkKit(world), DY = k.DY, base = k.base;
    [-1, 1].forEach(s => K.box(2.4, .03, .06, M.steel, base, [.5, DY + .015, s * .99]));
    const mkLid = (zw, h) => {
      const g = K.group(world, [0, DY, 0]);
      K.box(1.0, .025, zw * 2, M.glass, g, [0, h, 0]);
      [-1, 1].forEach(s => { K.box(1.0, .035, .05, M.white, g, [0, h, s * zw]); K.box(1.0, h, .02, M.glass, g, [0, h / 2, s * zw]); K.box(1.0, .04, .05, M.white, g, [0, .02, s * zw]); });
      K.box(.05, .035, zw * 2, M.accent, g, [.475, h, 0]); K.box(.05, .035, zw * 2, M.white, g, [-.475, h, 0]);
      return g;
    };
    const lA = mkLid(.97, .64), lB = mkLid(1.0, .70);
    const lid = c => { lA.position.x = K.lerp(1.2, -.45, c); lB.position.x = K.lerp(1.2, .45, c); };
    const rm = K.mat(0xcfe8ff, { transparent: true, opacity: .75, depthWrite: false }), sm = K.mat(0xd9bf7a, { roughness: 1 });
    const rain = [], sand = [];
    for (let i = 0; i < 26; i++) rain.push(K.box(.008, .18, .008, rm, world, [0, 0, 0]));
    for (let i = 0; i < 16; i++) sand.push(K.box(.03, .02, .03, sm, world, [0, 0, 0]));
    rain.concat(sand).forEach(m => m.castShadow = false);
    const wx = (ph, c) => {
      rain.forEach((r, i) => { const x = -1.7 + ((i * .137) % 1) * 3.8, z = -1.4 + ((i * .61) % 1) * 2.8, y = 2.3 - ((ph * 1.4 + i * .173) % 1) * 2.2; r.position.set(x, y, z); r.visible = !(c && Math.abs(x) < 1 && Math.abs(z) < 1.05 && y < DY + .74); });
      sand.forEach((s, i) => { const x = -2.2 + ((ph * 1.1 + i * .23) % 1) * 4.6, z = -1.2 + ((i * .37) % 1) * 2.4; s.position.set(x, DY + .15 + ((i * .29) % 1) * .35, z); s.visible = !(c && Math.abs(x) < 1.0 && Math.abs(z) < 1.05); });
    };
    return {
      reset() { k.reset(); lid(0); wx(0, 0); },
      steps: [
        { t: 'Approach', c: 'Rain and blown sand outside; the lid is parked open over the magazine and the drone lands.', d: 3, f: u => { lid(0); wx(u, 0); k.appr(u); } },
        { t: 'Lock', c: 'Two bars square the drone up and the props stop.', d: 1.4, f: u => { lid(0); wx(1 + u, 0); k.lock(u); } },
        { t: 'Lid closes', c: 'Two nested lids slide over; the roof sits 8 cm above the canopy and clears the props.', d: 2.4, f: u => { k.place(1); k.hold(); k.led(1); lid(K.seg(u, 0, 1)); wx(2 + u, u > .95); } },
        { t: 'Drop parcel', c: 'Under the lid, the hatch opens and the box lowers into the locker.', d: 1.8, f: u => { lid(1); wx(3, 1); k.drop(u); } },
        { t: 'Pull pack', c: 'The side arm slides the cassette out, in the dry.', d: 1.3, f: u => { lid(1); wx(3.5, 1); k.pull(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2, f: u => { lid(1); wx(4, 1); k.swap(u); } },
        { t: 'Lid opens, lift', c: 'Lid slides back first, then the drone lifts off with the fresh pack.', d: 3.2, f: u => { lid(1 - K.seg(u, 0, .3)); wx(5 + u, u < .02); k.release(u, .3); } },
      ]
    };
  }
});
