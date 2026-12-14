// A06 - yaw turntable: V-rails centre, hooks lock, table rotates the drone so the cassette faces the station.
DL.add({
  id: 'A06', fam: 'A', name: 'Yaw turntable', tag: 'Drone lands pointing into the wind; the locked turntable spins it until its cassette side faces the swap station.',
  func: ['land', 'center', 'lock', 'battery', 'weather'], auto: 5, wild: 3, cost: 29000, turn: 70,
  foot: [3.2, 2.0], h: 1.0, poc: 'Lazy-susan bearing under a plywood disc with two wooden V-rails; rotate by hand, hooks replaced by ratchet straps.',
  pros: ['Drone may land nose-to-wind in any wind direction', 'One fixed swap station is enough', 'Rails keep the table simple'], cons: ['Table must pre-align to the approach heading', 'Rotating bearing is a wear item', 'Adds a second axis to control'],
  hero: .5, cam: [2.2, 1.7, 2.8], look: [.3, .6, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .6;
    const DECK = [0, DY + .0, 0], MX = 1.3, RY0 = 2.3;
    // ---- shared swap kit: magazine at +x, two pusher heads, spare cassette ----
    const Y = DECK[1] + V.cas.y, X0 = DECK[0], Z0 = DECK[2], MXW = X0 + MX, WALL = MXW + .185;
    const spare = K.cassette(world), NEW = [MXW, Y, Z0 - .16], OLD = [MXW, Y, Z0 + .16];
    const mkHead = () => { const g = K.group(world); K.box(.04, .07, .16, M.accent, g, [0, 0, 0]); const r = K.box(1, .03, .03, M.steel, g, [0, 0, 0]); return { at(x, y, z, b) { g.position.set(x, y, z); const L = Math.max(.01, b - x); r.scale.x = L; r.position.x = L / 2; } }; };
    const h1 = mkHead(), h2 = mkHead();
    let bar;
    const mag = par => {
      const g = K.group(par);
      K.box(.36, .03, .62, M.dark, g, [MXW + .02, Y - .065, Z0]);
      K.box(.03, .3, .62, M.white, g, [MXW + .2, Y + .05, Z0]);
      K.box(.4, .03, .62, M.white, g, [MXW + .02, Y + .16, Z0]);
      K.box(.2, Y - .08, .56, M.dark, g, [MXW + .1, (Y - .08) / 2, Z0]);
      [-1, 1].forEach(s => K.box(.36, .2, .012, M.glass, g, [MXW + .02, Y + .05, Z0 + s * .31]));
      bar = K.chargeBar(g, [MXW + .02, Y + .19, Z0], [0, Math.PI / 2, 0], .4);
      [-1, 1].forEach(s => K.sphere(.014, M.ledG, g, [MXW - .17, Y + .13, Z0 + s * .27]));
      return g;
    };
    const kitReset = () => { K.toWorld(ctx, spare, NEW); h1.at(MXW + .14, Y, Z0, WALL); h2.at(MXW + .14, Y, Z0 - .16, WALL); bar.set(.02); };
    const pullF = u => { const a = K.seg(u, 0, .4), s = .34 * K.seg(u, .4, 1); K.casSlide(d, s); h1.at(K.lerp(MXW + .14, X0 + .14, a) + s, Y, Z0, WALL); h2.at(MXW + .14, Y, Z0 - .16, WALL); };
    const swapF = u => {
      const a = K.seg(u, 0, .3), b = K.seg(u, .3, .75), c = K.seg(u, .75, 1);
      const o = K.lerp3([X0 + .34, Y, Z0], OLD, a), n = K.lerp3(NEW, [X0, Y, Z0], b);
      K.toWorld(ctx, d.cas, o); K.toWorld(ctx, spare, n);
      h1.at(o[0] + .14, o[1], o[2], WALL); h2.at(K.lerp(n[0] + .14, MXW + .14, c), Y, n[2], WALL);
      bar.set(.02 + .1 * a);
      if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, OLD); }
    };
    const chgF = u => bar.set(.12 + .7 * u);
    const mkHooks = (par, y, xs, zc = .31, len = .1) => {
      const hs = [];
      [-1, 1].forEach(s => xs.forEach(x => {
        K.box(.05, .07, .03, M.dark, par, [x, y + .035, s * (zc + .02)]);
        const hg = K.group(par, [x, y + .045, s * zc]);
        K.box(.04, .025, len, M.accent, hg, [0, 0, -s * len / 2]); K.box(.04, .04, .02, M.accent, hg, [0, -.02, -s * (len - .01)]);
        hs.push([hg, s]);
      }));
      return { set(c) { hs.forEach(([g, s]) => g.rotation.x = s * Math.PI / 2 * (1 - c)); } };
    };
    // ---- end kit ----
    const base = K.group(world);
    K.cyl(.7, .8, DY - .08, M.dark, base, [0, (DY - .08) / 2, 0]);
    K.torus(.97, .03, M.accent, base, [0, DY - .05, 0], [Math.PI / 2, 0, 0]);
    const tt = K.group(world, [0, 0, 0]);
    K.cyl(.95, .95, .05, M.alu, tt, [0, DY - .025, 0], null, 48);
    K.box(.5, .004, .12, M.accent, tt, [.62, DY + .002, 0]); K.cone(.09, .16, M.accent, tt, [.8, DY + .004, 0], [0, 0, -Math.PI / 2]).scale.y = .6;
    [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, tt, [0, DY + .03, s * .25 + w * .045], [w * .5, 0, 0])));
    const hooks = mkHooks(tt, DY, [-.24, .24], .34, .12);
    const ledr = []; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; ledr.push(K.sphere(.012, M.ledB.clone(), base, [Math.cos(a) * .97, DY - .05, Math.sin(a) * .97], 8)); }
    mag(base);
    const LZ = .07;
    const place = (ry, lz, y) => { tt.rotation.y = ry; K.dronePose(d, [Math.sin(ry) * lz, y, Math.cos(ry) * lz], ry, 0); };
    const glow = (k, c) => ledr.forEach((l, i) => { K.glow(l, k * (.4 + .6 * ((i / 24 + c) % 1))); });
    return {
      reset() { kitReset(); tt.rotation.y = RY0; hooks.set(0); glow(.3, 0); },
      steps: [
        { t: 'Approach', c: 'Table pre-turns to the landing heading; drone lands nose-to-wind.', d: 3, f: u => { tt.rotation.y = RY0; K.approach(d, [Math.sin(RY0) * LZ, DY + .03, Math.cos(RY0) * LZ], u, undefined, RY0); } },
        { t: 'Centre', c: 'Skids slide down the V-rails to the exact centre.', d: 1.3, f: u => { const m = K.seg(u, 0, 1); place(RY0, LZ * (1 - m), DY + .03 * (1 - m)); d.spin = 1 - u; } },
        { t: 'Hook', c: 'Hooks fold over the skids.', d: 1.2, f: u => { place(RY0, 0, DY); hooks.set(K.seg(u, 0, 1)); } },
        { t: 'Rotate', c: 'Locked table turns the drone until its cassette faces the station.', d: 2.6, f: u => { hooks.set(1); const r = RY0 * (1 - K.seg(u, 0, 1)); place(r, 0, DY); glow(1.3, u * 2); } },
        { t: 'Pull pack', c: 'Station arm slides the cassette out.', d: 1.4, f: u => { hooks.set(1); place(0, 0, DY); pullF(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2.2, f: u => { hooks.set(1); place(0, 0, DY); swapF(u); } },
        { t: 'Release', c: 'Hooks open and the drone flies off.', d: 2.6, f: u => { tt.rotation.y = 0; hooks.set(1 - K.seg(u, 0, .12)); chgF(u); K.depart(d, DECK, u); } },
      ]
    };
  }
});
