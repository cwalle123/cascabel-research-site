// B01 – Revolver drum: a 6-chamber drum beside the pad; a hook rod pulls the old pack into the empty chamber, the drum indexes, the rod pushes a charged pack in.
DL.add({
  id: 'B01', fam: 'B', name: 'Revolver drum', tag: 'A six-chamber drum clicks round like a revolver: old pack in, fresh pack out.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'multi'], auto: 5, wild: 3, cost: 46000, turn: 45,
  foot: [2.3, 1.6], h: 1.35, poc: 'Hand-spun 3D-printed drum with six slots on a fixed post; push the cassette in and out by hand.',
  pros: ['One compact mechanism does store, index and charge', 'Five fresh packs ready: five swaps without a refill'], cons: ['Drum sticks out 1.2 m beside the drone', 'Every chamber needs its own charge contacts'],
  hero: .62, cam: [2.6, 1.7, 2.7], look: [.55, .9, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = .5, CY = DY + V.cas.y, M = K.M;
    const deck = [0, DY, 0], deckOff = [.05, DY, .04];
    const base = K.group(world), spare = K.cassette(world);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const pad = (x0, x1, dz, solid = true) => {
      if (solid) K.box(x1 - x0, DY - .02, dz, M.dark, base, [(x0 + x1) / 2, (DY - .02) / 2, 0]);
      K.box(x1 - x0, .02, dz, M.alu, base, [(x0 + x1) / 2, DY - .01, 0]);
      K.marker(.46, base, [0, DY, 0]);
      [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, base, [0, DY + .05, s * V.skidZ + w * .045], [w * .5, 0, 0])));
    };
    const mkHook = (par) => {
      const g = K.group(par || base), h = K.box(.03, .05, .05, M.accent, g, [0, CY, 0]), r = K.box(1, .016, .016, M.accent, g, [0, CY, 0]);
      return (x, x0, z) => { g.visible = x != null; if (x == null) return; g.position.z = z || 0; h.position.x = x; span(r, x0, x); };
    };
    const path = (pts, u) => { const n = pts.length - 1, x = K.clamp(u) * n, i = Math.min(n - 1, Math.floor(x)); return K.lerp3(pts[i], pts[i + 1], K.ease(x - i)); };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const S = {
      appr: c => ({ t: 'Approach', c: c || 'The drone flies in and spots the pad marker.', d: 3, f: u => K.approach(d, deckOff, u) }),
      ctr: c => ({ t: 'Centre', c: c || 'Skids slide down the V-rails and the props stop.', d: 1.2, f: u => K.dronePose(d, K.lerp3(deckOff, deck, K.ease(u)), 0, 1 - K.seg(u, 0, .6)) }),
      lift: c => ({ t: 'Lift off', c: c || 'Props spin up and the drone leaves with a fresh pack.', d: 3, f: u => { K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } }),
    };

    pad(-.85, 1.4, 1.5);
    const R = .17, DX = .86, AY = CY + R, drum = K.group(base, [DX, AY, 0]);
    K.box(.16, .3, .2, M.dark, base, [DX, DY + .15, 0]);
    K.box(.2, .15, .2, M.white, base, [1.2, CY, 0]);
    K.cyl(.05, .05, .26, M.accent, drum, [0, 0, 0], [0, 0, Math.PI / 2]);
    [-.12, .12].forEach(x => { K.torus(.235, .012, M.steel, drum, [x, 0, 0], [0, Math.PI / 2, 0]); });
    const bars = [], lev = [.12, 1, .9, .95, 1, .85];
    for (let k = 0; k < 6; k++) {
      const f = k * Math.PI / 3, a = f + Math.PI / 6;
      K.box(.2, .095, .12, M.glass, drum, [0, -R * Math.cos(f), R * Math.sin(f)], [-f, 0, 0]);
      [-.12, .12].forEach(x => K.rod([x, 0, 0], [x, -.235 * Math.cos(a), .235 * Math.sin(a)], .006, M.steel, drum));
      bars.push(K.chargeBar(drum, [0, -(R + .085) * Math.cos(f), (R + .085) * Math.sin(f)], [-f, 0, 0], .18));
      if (k !== 0 && k !== 1) K.cassette(drum, [0, -R * Math.cos(f), R * Math.sin(f)]).rotation.set(-f, 0, 0);
    }
    const inDrum = (o, k) => { const f = k * Math.PI / 3; drum.add(o); o.position.set(0, -R * Math.cos(f), R * Math.sin(f)); o.rotation.set(-f, 0, 0); };
    const hk = mkHook(), H = x => hk(x, 1.1);
    const L = (x, y) => bars.forEach((b, i) => b.set(i === 0 ? x : lev[i]));
    return {
      reset() { drum.rotation.x = 0; inDrum(spare, 1); H(1.02); L(.02); },
      steps: [
        S.appr(),
        S.ctr(),
        { t: 'Pull', c: 'A hook rod grabs the handle and pulls the old pack out.', d: 2.5, f: u => {
          hold(); drum.rotation.x = 0; L(.02); const a = K.seg(u, 0, .4), s = .86 * K.seg(u, .4, 1);
          K.casSlide(d, s); H(u < .4 ? K.lerp(1.02, .125, a) : s + .125); } },
        { t: 'Index', c: 'The drum rotates one click and a charged chamber lines up.', d: 1.8, f: u => {
          hold(); H(K.lerp(.985, 1.06, K.seg(u, 0, .25))); drum.rotation.x = Math.PI / 3 * K.seg(u, .3, 1); inDrum(d.cas, 0); L(.12); } },
        { t: 'Push', c: 'The rod pushes the fresh pack home until the contacts mate.', d: 2.6, f: u => {
          hold(); drum.rotation.x = Math.PI / 3; inDrum(d.cas, 0); L(.12);
          const s = .86 * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(1.06, .985, K.seg(u, 0, .15)) : u < .75 ? s + .125 : K.lerp(.125, 1.06, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); inDrum(spare, 0); } else K.toWorld(ctx, spare, [s, CY, 0]); } },
        S.lift('The old pack stays in the drum and starts charging; the drone leaves.'),
      ].map((s, i, a) => i < a.length - 1 ? s : { ...s, f: u => { hold(); drum.rotation.x = Math.PI / 3; inDrum(spare, 0); H(1.06); L(.12 + .25 * u); s.f(u); } })
    };
  }
});
