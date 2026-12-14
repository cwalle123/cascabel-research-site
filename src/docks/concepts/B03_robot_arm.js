// B03 – 6-DOF robot arm on a pedestal swaps the pack between the drone and a fan-shaped shelf.
DL.add({
  id: 'B03', fam: 'B', name: 'Robot arm and shelf', tag: 'A six-axis arm lifts the pack out and swaps it with a shelf of charging cradles.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'multi'], auto: 5, wild: 3, cost: 72000, turn: 50,
  foot: [3.0, 2.2], h: 1.3, poc: 'A small hobby robot arm (or a human) moving the cassette between the drone and a wooden shelf.',
  pros: ['Flexible: the same arm could also handle the parcel box', 'Off-the-shelf industrial arm, mature software'], cons: ['Most expensive and most complex option', 'Arm swings through a wide area; needs a safety fence'],
  hero: .5, cam: [3.1, 2.0, 3.2], look: [.9, .7, .3],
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

    pad(-.85, 2.05, 2.2);
    const BX = 1.3, L1 = .7, L2 = .7, SY = DY + .4, R = .85;
    K.cyl(.14, .16, .25, M.dark, base, [BX, DY + .125, 0]);
    const A = K.group(base, [BX, DY + .25, 0]); K.cyl(.12, .12, .06, M.accent, A, [0, 0, 0]); K.box(.12, .15, .12, M.white, A, [0, .075, 0]);
    const sh = K.group(A, [0, .15, 0]); K.cyl(.06, .06, .1, M.accent, sh, [0, 0, 0], [Math.PI / 2, 0, 0]); K.box(L1, .07, .08, M.white, sh, [L1 / 2, 0, 0]);
    const el = K.group(sh, [L1, 0, 0]); K.cyl(.05, .05, .1, M.accent, el, [0, 0, 0], [Math.PI / 2, 0, 0]); K.box(L2, .05, .03, M.white, el, [L2 / 2, 0, 0]);
    const wr = K.group(el, [L2, 0, 0]); K.cyl(.035, .035, .05, M.accent, wr, [0, 0, 0], [Math.PI / 2, 0, 0]);
    K.box(.15, .04, .03, M.alu, wr, [.075, 0, 0]); K.box(.025, .075, .12, M.accent, wr, [.1625, 0, 0]);
    const arm = C => { const dx = C[0] - BX, dz = C[2], dist = Math.hypot(dx, dz), r = Math.max(.15, dist - .285), h = C[1] - SY;
      const D = Math.min(Math.hypot(r, h), L1 + L2 - .01), E = Math.acos(K.clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
      const al = Math.atan2(h, r) + Math.acos(K.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
      A.rotation.y = Math.atan2(-dz, dx); sh.rotation.z = al; el.rotation.z = -(Math.PI - E); wr.rotation.z = -(al - (Math.PI - E));
      return Math.atan2(dz, -dx); };
    const hand = (o, C) => K.toWorld(ctx, o, C, arm(C));
    const sp = (deg, y) => { const a = deg * Math.PI / 180; return { p: [BX + R * Math.cos(a), y, R * Math.sin(a)], ry: Math.PI - a, a }; };
    const slots = []; [55, 90, 125].forEach(g => [CY, CY + .14].forEach(y => slots.push(sp(g, y))));
    const SS = slots[0], SE = slots[4], bars = [];
    slots.forEach((s, i) => { K.box(.24, .01, .14, M.steel, base, [s.p[0], s.p[1] - .05, s.p[2]], [0, s.ry, 0]);
      const b = K.chargeBar(base, [BX + (R + .15) * Math.cos(s.a), s.p[1], (R + .15) * Math.sin(s.a)], [0, s.ry, 0], .08); b.set(i === 4 ? .02 : .9); bars.push(b);
      if (i !== 0 && i !== 4) K.cassette(base, s.p).rotation.set(0, s.ry, 0); });
    const back = s => [s.p[0] - .17 * Math.cos(s.a), s.p[1] + .1, s.p[2] - .17 * Math.sin(s.a)];
    const C0 = [.9, CY + .5, .5], W1 = [.75, CY + .08, 0];
    const put = (o, s) => K.toWorld(ctx, o, s.p, s.ry);
    return {
      reset() { arm(C0); put(spare, SS); bars[4].set(.02); bars[0].set(.9); },
      steps: [
        S.appr(), S.ctr(),
        { t: 'Grip & pull', c: 'The arm clamps the handle and draws the old pack out.', d: 2.8, f: u => {
          hold(); put(spare, SS); const s = .5 * K.seg(u, .5, 1);
          arm(u < .5 ? path([C0, W1, [0, CY, 0]], u / .5) : [s, CY, 0]); K.casSlide(d, s); } },
        { t: 'Park old', c: 'It swings round and slots the old pack into an empty charging cradle.', d: 2.6, f: u => {
          hold(); put(spare, SS); const C = path([[.5, CY, 0], [1.0, CY + .2, .45], back(SE), SE.p], u); hand(d.cas, C); d.cas.rotation.y = arm(C); bars[4].set(u > .9 ? .12 : .02); } },
        { t: 'Fetch fresh', c: 'It takes a charged pack from the shelf and brings it back to the drone.', d: 2.8, f: u => {
          hold(); put(d.cas, SE); bars[4].set(.12); const C = path([back(SE), [1.1, CY + .2, .5], back(SS), SS.p, back(SS), [1.0, CY + .15, .3], [.5, CY, 0]], u);
          arm(C); if (u < .5) put(spare, SS); else hand(spare, C); bars[0].set(u < .5 ? .9 : .02); } },
        { t: 'Insert', c: 'The arm pushes the fresh pack into the drone and retreats.', d: 2.2, f: u => {
          hold(); put(d.cas, SE); bars[4].set(.12); bars[0].set(.02); const s = .5 * (1 - K.seg(u, 0, .7));
          arm(u < .7 ? [s, CY, 0] : path([[0, CY, 0], W1, C0], K.seg(u, .7, 1)));
          if (u >= 1) { K.casHome(d); put(spare, SE); } else K.toWorld(ctx, spare, [s, CY, 0]); } },
        { ...S.lift('The old pack charges on the shelf; the drone leaves.'), f: u => { hold(); arm(C0); put(spare, SE); bars[4].set(.12 + .2 * u); bars[0].set(.02); S.lift().f(u); } },
      ]
    };
  }
});
