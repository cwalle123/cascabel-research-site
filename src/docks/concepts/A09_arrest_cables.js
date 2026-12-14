// A09 - arrestor cables and funnel nets for windy landings.
DL.add({
  id: 'A09', fam: 'A', name: 'Cable and net capture', tag: 'For 40 km/h trade winds: the drone lands on two arrestor cables between side nets, slides into buffers and a rear gate shuts.',
  func: ['land', 'center', 'lock', 'weather', 'battery'], auto: 4, wild: 5, cost: 58000, turn: 70,
  foot: [4.4, 2.6], h: 1.2, poc: 'Two taut steel cables on trestles with a rope net on each side and a foam block as buffer; drone pushed back by hand.',
  pros: ['Lands with some ground speed, so it survives gusts', 'Nets guide it even when 0.7 m off line', 'Cables double as raised skid rails'], cons: ['Long approach lane of 2 m', 'Net and cables are wear items', 'Drone flies tail-first into the wind'],
  hero: .4, cam: [-.2, 3.6, 3.0], look: [-.4, .5, 0],
  build(ctx) {
    const { world, drone: d, THREE: T3 } = ctx, V = K.V1, M = K.M, DY = .5, CH = .07;
    const DECK = [0, DY + CH, 0], MX = .95;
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
    K.box(3.0, DY - .05, 1.2, M.dark, base, [-.5, (DY - .05) / 2, 0]);
    K.box(3.0, .05, 1.2, M.alu, base, [-.5, DY - .025, 0]);
    [-1, 1].forEach(s => {
      K.rod([-1.9, DY + CH - .008, s * .25], [.4, DY + CH - .008, s * .25], .008, M.steel, base);
      for (let x = -1.8; x <= .3; x += .5) K.box(.05, CH - .016, .05, M.dark, base, [x, DY + (CH - .016) / 2, s * .25]);
      K.box(.12, .12, .1, M.accent, base, [-1.95, DY + .06, s * .25]);
    });
    const net = (a, b, c, e, nu, nv, par) => { const P = (u, v) => { const l = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; return l(l(a, b, u), l(e, c, u), v); }; const pts = []; for (let i = 0; i <= nu; i++) pts.push(...P(i / nu, 0), ...P(i / nu, 1)); for (let j = 0; j <= nv; j++) pts.push(...P(0, j / nv), ...P(1, j / nv)); const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pts, 3)); const l = new T3.LineSegments(g, new T3.LineBasicMaterial({ color: 0x2a3038 })); par.add(l); return l; };
    [-1, 1].forEach(s => {
      net([-1.9, DY + .1, s * .32], [.3, DY + .1, s * .32], [.3, DY + .65, s * 1.1], [-1.9, DY + .65, s * 1.1], 22, 6, base);
      [-1.9, -.8, .3].forEach(x => K.rod([x, DY, s * 1.1], [x, DY + .65, s * 1.1], .02, M.steel, base));
      K.rod([-1.9, DY + .65, s * 1.1], [.3, DY + .65, s * 1.1], .015, M.accent, base);
    });
    const buf = [-1, 1].map(s => { const g = K.group(base, [.36, DY + CH, s * .25]); K.box(.08, .06, .08, M.accent, g, [0, .0, 0]); K.cyl(.015, .015, .12, M.steel, g, [.08, 0, 0], [0, 0, Math.PI / 2]); return g; });
    const gate = [-1, 1].map(s => K.box(.04, .06, .08, M.accent, base, [-.35, DY - .05, s * .25]));
    const gset = c => gate.forEach(g => g.position.y = DY - .05 + .1 * c);
    const wind = [], wm = K.mat(0xffffff, { transparent: true, opacity: .45, depthWrite: false }); for (let i = 0; i < 8; i++) { const w = K.box(.6, .012, .012, wm, world, [0, 0, 0]); w.castShadow = false; wind.push(w); }
    const wset = ph => wind.forEach((w, i) => { w.visible = ph >= 0; w.position.set(-3 + ((ph * 3 + i * .37) % 1) * 5, DY + .35 + (i % 4) * .3, ((i * 53) % 7 - 3) * .5); });
    const led = K.sphere(.02, M.ledO.clone(), base, [-1.95, DY + .15, 0], 8);
    mag(base);
    const X1 = -1.1, Z1 = .1;
    const buff = k => buf.forEach(g => g.position.x = .36 + .05 * k);
    const slide = u => { const e = u < .8 ? K.lerp(X1, .06, 1 - Math.pow(1 - u / .8, 2)) : K.lerp(.06, 0, K.seg(u, .8, 1)); return e; };
    return {
      reset() { kitReset(); gset(0); wset(-1); buff(0); },
      steps: [
        { t: 'Approach', c: 'Drone descends in a 40 km/h wind, tail-first, over the cables.', d: 3, f: u => { wset(u); K.approach(d, [X1, DECK[1], Z1], u); } },
        { t: 'Arrest', c: 'Skids catch the cables; the drone slides into the buffers and nets steer it straight.', d: 2.2, f: u => { wset(1 + u * .3); const x = slide(u), k = Math.sin(K.seg(u, .6, .85) * Math.PI); buff(k); K.dronePose(d, [x, DECK[1], Z1 * (1 - K.seg(u, 0, .8))], 0, 1 - K.seg(u, 0, .3)); } },
        { t: 'Gate', c: 'Rear gates rise behind the skids and lock the drone in.', d: 1.2, f: u => { wset(-1); gset(K.seg(u, 0, 1)); K.dronePose(d, DECK, 0, 0); K.glow(led, 1); led.material.emissive.setHex(u > .9 ? 0x2fff8a : 0xff7a1a); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out.', d: 1.5, f: u => { gset(1); K.dronePose(d, DECK, 0, 0); pullF(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2.2, f: u => { gset(1); K.dronePose(d, DECK, 0, 0); swapF(u); } },
        { t: 'Release', c: 'Gates drop and the drone lifts out of the lane.', d: 2.8, f: u => { gset(1 - K.seg(u, 0, .12)); chgF(u); K.depart(d, DECK, u, [-6, 6, 2]); } },
      ]
    };
  }
});
