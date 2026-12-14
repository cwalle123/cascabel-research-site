// A01 - giant passive funnel cone: drone drops anywhere inside, slides to the bottom, hooks fold over the skids.
DL.add({
  id: 'A01', fam: 'A', name: 'Funnel catcher', tag: 'A 3 m cone funnel swallows sloppy landings; gravity slides the drone to the centre, then hooks close.',
  func: ['land', 'center', 'lock', 'battery'], auto: 5, wild: 3, cost: 26000, turn: 60,
  foot: [3.4, 3.4], h: 1.3, poc: 'Cone of plywood and fibreglass (or a cut satellite dish) on a pallet, flat centre plate with two hand-turned hook latches; swap the cassette by hand.',
  pros: ['Tolerates 0.7 m landing error, so GPS-only is enough', 'No active parts needed to centre the drone', 'Looks like a beacon'], cons: ['Big footprint for one drone', 'Slope tilts the drone before it settles', 'Hard to roof-mount'],
  hero: .4, cam: [2.6, 2.0, 3.2], look: [.2, .7, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .6;
    const DECK = [0, DY, 0], MX = 1.0;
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
    const hf = r => r <= .55 ? DY : DY + (r - .55) * .42;
    K.cyl(.5, .6, DY - .02, M.dark, base, [0, (DY - .02) / 2, 0]);
    K.cyl(.56, .56, .03, M.alu, base, [0, DY - .015, 0]);
    K.lathe([[.55, DY], [1.5, DY + .4]], M.white, base);
    K.torus(1.5, .03, M.accent, base, [0, DY + .4, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; if (Math.abs(Math.cos(a) - 1) < .3 && Math.abs(Math.sin(a)) < .6) continue; K.rod([Math.cos(a) * .6, hf(.6) + .01, Math.sin(a) * .6], [Math.cos(a) * 1.5, DY + .41, Math.sin(a) * 1.5], .01, i % 2 ? M.accent : M.alu, base); }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3; K.rod([Math.cos(a) * .45, .1, Math.sin(a) * .45], [Math.cos(a) * 1.25, hf(1.25) - .02, Math.sin(a) * 1.25], .02, M.dark, base); }
    const leds = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; leds.push(K.sphere(.012, M.ledO.clone(), base, [Math.cos(a) * .52, DY + .008, Math.sin(a) * .52], 8)); }
    const hooks = mkHooks(base, DY, [-.24, -.07, .07, .24]);
    mag(base);
    const L0 = [-.65, .5], tilt = (x, z, k) => { const r = Math.hypot(x, z) || 1e-3, g = K.clamp((r - .55) / .15) * .4 * k; return [-g * z / r, g * x / r]; };
    const glowAll = k => leds.forEach(l => K.glow(l, k));
    return {
      reset() { kitReset(); hooks.set(0); glowAll(.3); },
      steps: [
        { t: 'Approach', c: 'Drone descends into the funnel; it only needs to land somewhere inside.', d: 3, f: u => { K.approach(d, [L0[0], hf(Math.hypot(...L0)), L0[1]], u); glowAll(.3 + u); } },
        { t: 'Slide', c: 'Props stop and the drone slides down the cone to the centre.', d: 2.2, f: u => {
            const k = K.seg(u, 0, .2), m = K.seg(u, .15, 1), x = L0[0] * (1 - m), z = L0[1] * (1 - m), r = Math.hypot(x, z), t = tilt(x, z, k);
            K.dronePose(d, [x, hf(r), z], 0, 1 - K.seg(u, 0, .3), t); glowAll(1.3); } },
        { t: 'Hook', c: 'Eight hooks fold over the skids and lock the drone down.', d: 1.4, f: u => { hooks.set(K.seg(u, 0, 1)); K.dronePose(d, DECK, 0, 0); glowAll(1.3 - u * .6); leds.forEach(l => l.material.emissive.setHex(u > .9 ? 0x2fff8a : 0xff7a1a)); } },
        { t: 'Pull pack', c: 'A side arm grips the cassette handle and slides the pack out.', d: 1.6, f: pullF },
        { t: 'Swap pack', c: 'The old pack is parked and a full one is pushed in.', d: 2.4, f: swapF },
        { t: 'Release', c: 'Hooks open, the drone spins up and flies off.', d: 3, f: u => { hooks.set(1 - K.seg(u, 0, .12)); chgF(u); K.depart(d, DECK, u); } },
      ]
    };
  }
});
