// A10 - clamp bars carry hooks over the skids; folding wind fence shields the pad.
DL.add({
  id: 'A10', fam: 'A', name: 'Hook clamps and wind fence', tag: 'Louvre fences fold up around the pad, two clamp bars centre the drone and hooks fold over its skids.',
  func: ['land', 'center', 'lock', 'shelter', 'weather', 'battery'], auto: 5, wild: 4, cost: 34000, turn: 70,
  foot: [3.2, 2.8], h: 1.3, poc: 'Three plywood panels on hinges propped with sticks, two wooden clamp rails and hand-flipped hook latches.',
  pros: ['Fence cuts wind at the pad during landing and swap', 'Hooks hold the drone against gusts', 'Fence also keeps rain off the swap'], cons: ['Fence turbulence near the props', 'Many hinges to keep greased', 'Landing lane is boxed in on three sides'],
  hero: .45, cam: [2.6, 3.0, 3.6], look: [0, .6, 0],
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
    K.box(2.0, DY - .05, 1.9, M.dark, base, [0, (DY - .05) / 2, 0]);
    K.box(2.0, .05, 1.9, M.alu, base, [0, DY - .025, 0]);
    K.marker(.34, base, [-.55, DY, .55]);
    const bars = [1, -1].map(s => { const g = K.group(base, [0, DY, s * .76]); K.box(.9, .045, .04, M.accent, g, [0, .0225, 0]); K.box(.5, .08, .12, M.dark, g, [0, 0, s * .1]); const h = mkHooks(g, 0, [-.24, -.07, .07, .24].map(x => x), 0, .1); return { g, h, s, hooks: [] }; });
    // single-sided hook sets riding on each bar: rebuild per bar with correct side
    bars.forEach(b => b.g.children.slice(2).forEach(c => b.g.remove(c)));
    const hk = bars.map(b => { const hs = []; [-.24, -.07, .07, .24].forEach(x => { K.box(.05, .03, .03, M.dark, b.g, [x, .06, 0]); const hg = K.group(b.g, [x, .075, 0]); K.box(.04, .025, .1, M.accent, hg, [0, 0, -b.s * .05]); K.box(.04, .04, .02, M.accent, hg, [0, -.02, -b.s * .09]); hs.push(hg); }); return hs; });
    const hset = c => hk.forEach((hs, i) => hs.forEach(g => g.rotation.x = bars[i].s * Math.PI / 2 * (1 - c)));
    // fence: west (-x), north/south (+-z)
    const mkPanel = (len, pos, ry) => { const g = K.group(base, pos, [0, ry, 0]); const hg = K.group(g, [0, 0, 0]); for (let i = 0; i < 4; i++) { const l = K.box(len, .22, .02, i % 2 ? M.accent : M.white, hg, [0, .13 + i * .27, 0]); } K.box(len, .04, .05, M.dark, g, [0, .02, 0]); return hg; };
    const pan = [mkPanel(2.0, [-1.2, DY, 0], Math.PI / 2), mkPanel(2.3, [-.1, DY, -1.1], 0)];
    const dirs = [[0, 0, 1], [1, 0, 0], [-1, 0, 0]];
    const fence = k => pan.forEach((hg, i) => { hg.rotation.x = 0; hg.rotation.z = 0; hg.rotation.set(i === 0 ? 0 : -(i === 1 ? 1 : -1) * 0, 0, 0); hg.rotation.z = (1 - k) * -Math.PI / 2 * (i === 0 ? 1 : 0); hg.rotation.x = i === 0 ? 0 : (i === 1 ? -1 : 1) * (1 - k) * Math.PI / 2 * -1; hg.children.forEach(c => c.visible = true); });
    const wm = K.mat(0xffffff, { transparent: true, opacity: .45, depthWrite: false }), wind = []; for (let i = 0; i < 6; i++) { const w = K.box(.6, .012, .012, wm, world, [0, 0, 0]); w.castShadow = false; wind.push(w); }
    const wset = ph => wind.forEach((w, i) => { w.visible = ph >= 0; w.position.set(-3.2 + ((ph * 2 + i * .41) % 1) * 2, .9 + (i % 3) * .35, (i - 2.5) * .5); });
    mag(base);
    const P0 = { z: -.1, x: 0 }, bz = c => K.lerp(.76, .282, c);
    const place = c => { const g = bz(c) - .282; bars[0].g.position.z = bz(c); bars[1].g.position.z = -bz(c); return K.clamp(P0.z, -g, g); };
    return {
      reset() { kitReset(); fence(0); hset(0); place(0); wset(-1); },
      steps: [
        { t: 'Approach', c: 'Fence panels swing up to block the trade wind while the drone lands.', d: 3.2, f: u => { place(0); hset(0); fence(K.seg(u, 0, .35)); wset(u); K.approach(d, [0, DY, P0.z], u); } },
        { t: 'Clamp', c: 'Two bars slide in and square the drone up.', d: 1.6, f: u => { fence(1); wset(-1); const z = place(K.seg(u, 0, 1)); hset(0); K.dronePose(d, [0, DY, z], 0, 1 - K.seg(u, 0, .3)); } },
        { t: 'Hook', c: 'Eight hooks fold down over the skids.', d: 1.2, f: u => { fence(1); place(1); hset(K.seg(u, 0, 1)); K.dronePose(d, DECK, 0, 0); } },
        { t: 'Pull pack', c: 'Side arm slides the cassette out, sheltered from the wind.', d: 1.5, f: u => { fence(1); place(1); hset(1); K.dronePose(d, DECK, 0, 0); pullF(u); } },
        { t: 'Swap pack', c: 'Old pack parked, full pack pushed in.', d: 2.2, f: u => { fence(1); place(1); hset(1); K.dronePose(d, DECK, 0, 0); swapF(u); } },
        { t: 'Release', c: 'Hooks open and the drone lifts off; the fence stays up.', d: 2.8, f: u => { fence(1); place(1 - K.seg(u, .1, .35)); hset(1 - K.seg(u, 0, .12)); chgF(u); K.depart(d, DECK, u); } },
      ]
    };
  }
});
