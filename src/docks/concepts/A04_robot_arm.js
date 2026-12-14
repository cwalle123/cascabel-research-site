// A04 - 6-DOF robot arm snatches the hovering drone and sets it down on the deck.
DL.add({
  id: 'A04', fam: 'A', name: 'Robot arm catch', tag: 'A big robot arm grips the hovering drone by its skids, parks it on the deck and clamps it.',
  func: ['land', 'center', 'lock', 'battery', 'multi'], auto: 5, wild: 5, cost: 78000, turn: 75,
  foot: [4.6, 2.4], h: 1.8, person: [1.2, -2.2], poc: 'Skip the robot: a hand-held skid fork on a pole that an operator uses to guide the drone down onto a deck marker.',
  pros: ['Works in wind: drone never touches ground itself', 'Millimetre placement every time', 'Same arm can later handle parcels'], cons: ['Most expensive concept by far', 'Needs hover precision of a few cm', 'Arm and drone props must never meet'],
  hero: .3, cam: [0.5, 2.4, 5.2], look: [-.8, .9, 0],
  build(ctx) {
    const { world, drone: d, THREE: T3 } = ctx, V = K.V1, M = K.M, DY = .6;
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
    K.cyl(1.0, 1.05, DY - .02, M.dark, base, [0, (DY - .02) / 2, 0]);
    K.cyl(.98, .98, .02, M.alu, base, [0, DY - .01, 0]);
    K.marker(.4, base, [.55, DY, .5]);
    const hooks = mkHooks(base, DY, [-.24, -.07, .07, .24]);
    mag(base);
    // robot
    const S = [-2.2, .8, 0], L1 = 1.05, L2 = 1.05, LH = .32, OFF = [-.4, .045, 0];
    K.cyl(.38, .45, .25, M.dark, base, [S[0], .125, 0]);
    K.cyl(.26, .3, S[1] - .25, M.white, base, [S[0], .25 + (S[1] - .25) / 2, 0]);
    const tur = K.group(world), Y3 = new T3.Vector3(0, 1, 0);
    const link = (r, m) => { const c = K.cyl(r, r, 1, m, world, null, null, 14); return c; };
    const up = link(.075, M.white), fo = link(.06, M.white), ha = link(.035, M.steel);
    const js = [K.sphere(.12, M.accent, world, [0, 0, 0]), K.sphere(.1, M.accent, world, [0, 0, 0]), K.sphere(.07, M.accent, world, [0, 0, 0])];
    const fk = K.group(world);
    K.box(.04, .05, .64, M.accent, fk, [0, 0, 0]);
    const pr = [-1, 1].map(s => K.box(.45, .05, .03, M.accent, fk, [.225, 0, s * .29]));
    [-1, 1].forEach(s => pr.forEach(p => 0));
    const setLink = (m, a, b) => { const A = new T3.Vector3(...a), B = new T3.Vector3(...b), L = A.distanceTo(B); m.position.copy(A).add(B).multiplyScalar(.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(Y3, B.clone().sub(A).normalize()); };
    const arm = (tp, open) => {
      const W = [tp[0] - LH, tp[1], tp[2]], dx = W[0] - S[0], dz = W[2] - S[2], R = Math.hypot(dx, dz), h = W[1] - S[1], ph = Math.atan2(dz, dx);
      const dist = Math.min(Math.hypot(R, h), L1 + L2 - .01), a = Math.atan2(h, R) + Math.acos(K.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1));
      const E = [S[0] + L1 * Math.cos(a) * Math.cos(ph), S[1] + L1 * Math.sin(a), S[2] + L1 * Math.cos(a) * Math.sin(ph)];
      setLink(up, S, E); setLink(fo, E, W); setLink(ha, W, tp);
      js[0].position.set(...S); js[1].position.set(...E); js[2].position.set(...W);
      fk.position.set(...tp); pr.forEach((p, i) => p.position.z = (i ? 1 : -1) * (.29 + .09 * open));
    };
    const G = [-.1, 1.15, 0], tOf = p => [p[0] + OFF[0], p[1] + OFF[1], p[2] + OFF[2]];
    const TH = [-1.5, 1.0, .9], TG = tOf(G), TD = tOf(DECK), TM = [TD[0] - .45, TD[1], TD[2]];
    return {
      reset() { kitReset(); hooks.set(0); arm(TH, 1); },
      steps: [
        { t: 'Hover', c: 'Drone flies in and holds a steady hover next to the arm.', d: 3, f: u => { arm(TH, 1); K.approach(d, G, u); } },
        { t: 'Grab', c: 'Arm reaches in under the props and closes on both skids.', d: 2.2, f: u => { K.dronePose(d, G, 0, 1); arm(K.lerp3(TH, TG, K.seg(u, 0, .6)), 1 - K.seg(u, .65, .9)); } },
        { t: 'Place', c: 'Props stop and the arm lowers the drone onto the deck.', d: 2.4, f: u => { const m = K.seg(u, .25, 1), p = K.lerp3(G, DECK, m); K.dronePose(d, p, 0, 1 - K.seg(u, 0, .25)); arm(tOf(p), 0); } },
        { t: 'Clamp', c: 'Deck hooks close, then the arm opens and backs away.', d: 2, f: u => { K.dronePose(d, DECK, 0, 0); hooks.set(K.seg(u, 0, .4)); const o = K.seg(u, .4, .6); arm(K.lerp3(K.lerp3(TD, TM, K.seg(u, .55, .78)), TH, K.seg(u, .78, 1)), o); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out.', d: 1.4, f: u => { hooks.set(1); K.dronePose(d, DECK, 0, 0); arm(TH, 1); pullF(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2.2, f: u => { hooks.set(1); K.dronePose(d, DECK, 0, 0); arm(TH, 1); swapF(u); } },
        { t: 'Release', c: 'Hooks open and the drone lifts away.', d: 2.8, f: u => { arm(TH, 1); hooks.set(1 - K.seg(u, 0, .12)); chgF(u); K.depart(d, DECK, u); } },
      ]
    };
  }
});
