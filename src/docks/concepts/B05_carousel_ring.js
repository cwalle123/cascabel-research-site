// B05 – Carousel ring: twelve pack cradles on a turntable ring around the pad; the ring turns to present a fresh pack.
DL.add({
  id: 'B05', fam: 'B', name: 'Carousel ring', tag: 'A turntable ring of 12 pack cradles circles the pad and rotates a fresh pack into line.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'multi'], auto: 5, wild: 4, cost: 58000, turn: 50,
  foot: [2.8, 2.8], h: 0.9, poc: 'A lazy-Susan from a hardware shop with 4 printed cradles, turned by hand.',
  pros: ['Eleven spare packs and the drone never needs a refill', 'Ring symmetry gives a clean, quick index'], cons: ['Big round footprint (2.6 m across)', 'Ring bearing must survive sand and salt'],
  hero: .55, cam: [2.8, 2.4, 2.8], look: [.3, .7, 0],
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

    pad(-1.4, 1.7, 2.8);
    const ring = K.group(base, [0, DY, 0]), RH = V.cas.y, RO = .9, A = Math.PI / 6;
    K.lathe([[.72, .22], [1.16, .22], [1.16, .26], [.72, .26]], M.steel, ring, [0, 0, 0], 64);
    K.torus(1.16, .015, M.accent, ring, [0, .26, 0], [Math.PI / 2, 0, 0]);
    K.torus(.72, .015, M.accent, ring, [0, .26, 0], [Math.PI / 2, 0, 0]);
    const slot = (o, k) => { const a = k * A; ring.add(o); o.position.set(RO * Math.cos(a), RH, -RO * Math.sin(a)); o.rotation.set(0, a, 0); };
    const bars = [], lev = [.02, 1, .9, 1, .85, 1, .95, .8, 1, .9, 1, .7];
    for (let k = 0; k < 12; k++) {
      const a = k * A; K.box(.24, .02, .13, M.dark, ring, [RO * Math.cos(a), RH - .052, -RO * Math.sin(a)], [0, a, 0]);
      const b = K.chargeBar(ring, [1.1 * Math.cos(a), RH - .04, -1.1 * Math.sin(a)], [0, a + Math.PI / 2, 0], .1); bars.push(b); b.set(lev[k]);
      if (k > 1) slot(K.cassette(), k);
    }
    for (let k = 0; k < 6; k++) K.cyl(.05, .05, DY - .02, M.dark, base, [.95 * Math.cos(k * 1.047), (DY - .02) / 2, .95 * Math.sin(k * 1.047)]);
    K.box(.2, .14, .26, M.white, base, [1.55, CY - .03, 0]);
    const hk = mkHook(), H = x => hk(x, 1.46), XS = RO;
    return {
      reset() { ring.rotation.y = 0; slot(spare, 1); H(1.3); bars[0].set(.02); },
      steps: [
        S.appr(), S.ctr(),
        { t: 'Pull', c: 'A hook rod reaches through the empty cradle and pulls the old pack out.', d: 2.6, f: u => {
          hold(); ring.rotation.y = 0; const s = XS * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(1.3, .125, K.seg(u, 0, .4)) : s + .125); } },
        { t: 'Turn ring', c: 'The ring turns 30 degrees; a charged cradle comes round to the drone.', d: 2.4, f: u => {
          hold(); H(K.lerp(XS + .125, 1.3, K.seg(u, 0, .2))); ring.rotation.y = -A * K.seg(u, .25, 1); slot(d.cas, 0); bars[0].set(.12); } },
        { t: 'Push', c: 'The rod pushes the fresh pack into the drone.', d: 2.6, f: u => {
          hold(); ring.rotation.y = -A; slot(d.cas, 0); bars[0].set(.12);
          const s = XS * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(1.3, XS + .125, K.seg(u, 0, .15)) : u < .75 ? s + .125 : K.lerp(.125, 1.3, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); slot(spare, 0); } else K.toWorld(ctx, spare, [s, CY, 0]); } },
        { ...S.lift('The old pack sits in the ring and charges; the drone leaves.'), f: u => { hold(); ring.rotation.y = -A; slot(spare, 0); H(1.3); bars[0].set(.12 + .2 * u); S.lift().f(u); } },
      ]
    };
  }
});
