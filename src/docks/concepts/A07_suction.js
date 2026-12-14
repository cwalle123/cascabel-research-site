// A07 - vacuum suction cups on an XY carriage: seal, drag to centre, hold.
DL.add({
  id: 'A07', fam: 'A', name: 'Suction carriage', tag: 'Four oblong suction cups seal onto the skids, then an XY carriage drags the drone to the centre.',
  func: ['land', 'center', 'lock', 'battery'], auto: 5, wild: 4, cost: 36000, turn: 65,
  foot: [3.0, 1.9], h: 1.0, poc: 'Plywood board with two shop-vac hose cups and a hand-pushed sliding tray; vac switched by hand.',
  pros: ['Holds in strong gusts without hooks', 'Soft contact, no wear marks', 'Centres after sealing, so landing can be sloppy'], cons: ['Needs vacuum pump and filters in dust', 'Seal on round tubes is marginal', 'Power loss means drone is not held'],
  hero: .45, cam: [2.0, 1.6, 2.5], look: [.3, .6, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .6;
    const DECK = [0, DY, 0], MX = .95;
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
    K.box(1.8, DY - .08, 1.6, M.dark, base, [0, (DY - .08) / 2, 0]);
    K.box(1.8, .03, 1.6, M.alu, base, [0, DY - .065, 0]);
    [-1, 1].forEach(s => { K.box(1.5, .03, .05, M.steel, base, [0, DY - .04, s * .65]); K.box(.05, .03, 1.3, M.steel, base, [s * .72, DY - .04, 0]); });
    const xs = K.group(world, [0, 0, 0]); K.box(.9, .03, 1.28, M.steel, xs, [0, DY - .045, 0]);
    const cg = K.group(xs, [0, 0, 0]);
    K.box(.8, .04, .8, M.white, cg, [0, DY - .02, 0]);
    K.box(.7, .004, .1, M.accent, cg, [0, DY + .002, 0]); K.box(.1, .004, .7, M.accent, cg, [0, DY + .002, 0]);
    const cups = []; [-1, 1].forEach(s => [-1, 1].forEach(x => { const g = K.group(cg, [x * .13, DY, s * .25]); K.box(.1, .03, .2, M.rubber, g, [0, .015, 0]); K.box(.06, .008, .16, M.dark, g, [0, .034, 0]); g.userData.led = K.sphere(.01, M.ledO.clone(), g, [0, .0, s * .12], 8); cups.push(g); }));
    const gauge = K.chargeBar(base, [-.5, DY - .045, .82], [0, 0, 0], .5);
    mag(base);
    const P0 = { x: .12, z: -.1 };
    const vac = k => { cups.forEach(g => { g.scale.y = 1 - .6 * k; g.userData.led.material.emissive.setHex(k > .95 ? 0x2fff8a : 0xff7a1a); }); gauge.set(.02 + .96 * k); };
    const car = (x, z) => { xs.position.x = x; cg.position.z = z; };
    const lift = k => DY + .03 * (1 - k);
    return {
      reset() { kitReset(); car(P0.x, P0.z); vac(0); },
      steps: [
        { t: 'Approach', c: 'Drone lands on the cups, off centre.', d: 3, f: u => { car(P0.x, P0.z); K.approach(d, [P0.x, lift(0), P0.z], u); } },
        { t: 'Seal', c: 'Pump starts; cups pull the skids down and seal.', d: 1.5, f: u => { car(P0.x, P0.z); const k = K.seg(u, 0, 1); vac(k); K.dronePose(d, [P0.x, lift(k), P0.z], 0, 1 - K.seg(u, 0, .4)); } },
        { t: 'Centre', c: 'XY carriage slides the held drone to the exact centre.', d: 1.8, f: u => { const m = K.seg(u, 0, 1), x = P0.x * (1 - m), z = P0.z * (1 - m); car(x, z); vac(1); K.dronePose(d, [x, DY, z], 0, 0); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out while the drone stays held.', d: 1.5, f: u => { car(0, 0); vac(1); K.dronePose(d, DECK, 0, 0); pullF(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2.2, f: u => { car(0, 0); vac(1); K.dronePose(d, DECK, 0, 0); swapF(u); } },
        { t: 'Release', c: 'Vacuum vents, cups relax and the drone flies off.', d: 2.8, f: u => { car(0, 0); vac(1 - K.seg(u, 0, .12)); chgF(u); K.depart(d, DECK, u); } },
      ]
    };
  }
});
