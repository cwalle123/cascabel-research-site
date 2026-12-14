// B04 – Vertical magazine: a paternoster loop of 14 pack cells (PEZ-style); one step up brings a fresh pack to the drone.
DL.add({
  id: 'B04', fam: 'B', name: 'Magazine elevator', tag: 'A vertical loop of pack cells steps up like a PEZ dispenser, feeding a fresh pack each swap.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'multi'], auto: 5, wild: 4, cost: 61000, turn: 50,
  foot: [1.7, 1.5], h: 2.0, poc: 'A tall wooden frame with a hand-cranked chain and six cradles; hook pack in and out by hand.',
  pros: ['Small footprint: stores 13 packs in one tower', 'Gravity-free chain, one simple stepper motor'], cons: ['Tower is tall and catches wind', 'A chain jam stops every swap'],
  hero: .6, cam: [1.0, 1.8, 3.8], look: [.8, .95, 0],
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

    pad(-.85, 1.6, 1.4);
    const r = .2, xF = .86, xB = 1.26, xc = 1.06, yT = CY + .8, Ls = .8, La = Math.PI * r, L = 2 * Ls + 2 * La, N = 14, P = L / N;
    const loop = s => { s = ((s % L) + L) % L;
      if (s < Ls) return [xF, CY + s]; s -= Ls;
      if (s < La) { const f = Math.PI - s / r; return [xc + r * Math.cos(f), yT + r * Math.sin(f)]; } s -= La;
      if (s < Ls) return [xB, yT - s]; s -= Ls;
      const f = -s / r; return [xc + r * Math.cos(f), CY + r * Math.sin(f)]; };
    const pts = []; for (let i = 0; i <= 80; i++) { const p = loop(L * i / 80); pts.push([p[0], p[1] - .05, 0]); }
    [-.075, .075].forEach(z => K.tube(pts.map(p => [p[0], p[1], z]), .01, M.accent, base));
    [CY, yT].forEach(y => [-.09, .09].forEach(z => K.cyl(.19, .19, .02, M.steel, base, [xc, y, z], [Math.PI / 2, 0, 0])));
    [-.13, .13].forEach(z => K.box(.05, yT + .3 - DY, .04, M.dark, base, [xc, (DY + yT + .3) / 2, z]));
    K.box(.5, .06, .34, M.white, base, [xc, yT + .3, 0]); K.box(.5, .1, .3, M.white, base, [xc, DY + .05, 0]);
    const cells = [], bars = [], lev = [.12, 1, .9, .95, 1, .85, 1, .9, .95, 1, .8, 1, .9, 1];
    for (let i = 0; i < N; i++) {
      const c = K.group(base); K.box(.22, .012, .12, M.steel, c, [0, -.047, 0]); bars.push(K.chargeBar(c, [0, -.07, .08], [0, 0, 0], .12)); bars[i].set(lev[i]);
      if (i > 0 && i < 13) K.cassette(c, [0, 0, 0]); cells.push(c);
    }
    cells[13].add(spare);
    const place = a => cells.forEach((c, i) => { const p = loop((i + a) * P); c.position.set(p[0], p[1], 0); });
    const hk = mkHook(), H = x => hk(x, 1.1);
    const cell = (o, i) => { cells[i].add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); };
    return {
      reset() { place(0); cell(spare, 13); H(1.02); },
      steps: [
        S.appr(), S.ctr(),
        { t: 'Pull', c: 'The hook pulls the old pack into the empty cell at the foot of the tower.', d: 2.4, f: u => {
          hold(); place(0); cell(spare, 13); const s = .86 * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(1.02, .125, K.seg(u, 0, .4)) : s + .125); } },
        { t: 'Step up', c: 'The loop climbs one cell and a charged pack rolls into position.', d: 2.4, f: u => {
          hold(); cell(spare, 13); cell(d.cas, 0); H(K.lerp(.985, 1.06, K.seg(u, 0, .2))); place(K.seg(u, .2, 1)); } },
        { t: 'Push', c: 'The hook pushes the fresh pack into the drone.', d: 2.6, f: u => {
          hold(); place(1); cell(d.cas, 0);
          const s = .86 * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(1.06, .985, K.seg(u, 0, .15)) : u < .75 ? s + .125 : K.lerp(.125, 1.06, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); cell(spare, 0); } else { cell(spare, 13); K.toWorld(ctx, spare, [s, CY, 0]); } } },
        { ...S.lift('The old pack rides up the tower to charge; the drone leaves.'), f: u => { hold(); place(1); cell(spare, 0); H(1.06); S.lift().f(u); } },
      ]
    };
  }
});
