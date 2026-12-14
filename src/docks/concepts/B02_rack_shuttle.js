// B02 – Linear rack: 8 pack bays on a shelf, a rail shuttle with a hook and a lifting tongue runs along them.
DL.add({
  id: 'B02', fam: 'B', name: 'Rack and shuttle', tag: 'A rail shuttle runs along an 8-bay pack rack like a tiny warehouse robot.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'multi'], auto: 5, wild: 3, cost: 52000, turn: 55,
  foot: [2.4, 1.6], h: 1.1, poc: 'A wooden shelf with eight slots and a hand-pushed trolley on a rail; same hook idea, moved by hand.',
  pros: ['Easy to extend: add bays to the rack', 'Every bay is reachable, so smart charge scheduling'], cons: ['Long footprint beside the drone', 'Shuttle must be perfectly aligned to each bay'],
  hero: .5, cam: [1.0, 1.5, 3.3], look: [.7, .8, 0],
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

    pad(-.85, 1.5, 1.5);
    const XC = .84, XR = 1.2, zk = k => (k - 3.5) * .125, ZE = zk(6), ZF = zk(1), YR = CY - .012;
    K.box(.16, .04, 1.3, M.steel, base, [XC, DY + .02, 0]);
    K.box(.26, .01, 1.08, M.steel, base, [XR, CY - .0585, 0]);
    K.box(.26, .012, 1.08, M.steel, base, [XR, CY + .07, 0]);
    K.box(.02, .2, 1.08, M.dark, base, [1.33, CY, 0]);
    for (let k = 0; k <= 8; k++) K.box(.22, .1, .006, M.steel, base, [XR, CY, (k - 4) * .125]);
    const bars = [], lev = [1, 1, .8, 1, .95, 1, .1, .9];
    for (let k = 0; k < 8; k++) {
      bars.push(K.chargeBar(base, [1.345, CY, zk(k)], [0, Math.PI / 2, 0], .09));
      if (k !== 1 && k !== 6) K.cassette(base, [XR, YR, zk(k)]);
    }
    const bl = (a, b) => bars.forEach((x, i) => x.set(i === 1 ? a : i === 6 ? b : lev[i]));
    const sh = K.group(base), tg = K.box(.2, .008, .1, M.accent, sh, [XC, CY - .0455, 0]);
    K.box(.24, .02, .14, M.steel, sh, [XC, CY - .06, 0]); K.box(.14, CY - .07 - DY, .12, M.white, sh, [XC, (DY + CY - .07) / 2, 0]);
    K.box(.05, .07, .1, M.white, sh, [1.05, CY, 0]);
    const hk = mkHook(sh), H = x => hk(x, 1.03);
    const tongue = (tx, dip) => { tg.position.x = tx; tg.position.y = CY - .0455 - .014 * dip; };
    return {
      reset() { sh.position.z = 0; tongue(XC, 0); H(1); K.toWorld(ctx, spare, [XR, YR, ZF]); bl(1, .02); },
      steps: [
        S.appr(),
        S.ctr(),
        { t: 'Pull', c: 'The shuttle hooks the handle and draws the old pack onto its tray.', d: 2.2, f: u => {
          hold(); sh.position.z = 0; tongue(XC, 0); bl(1, .02); K.toWorld(ctx, spare, [XR, YR, ZF]);
          const s = .84 * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(1, .125, K.seg(u, 0, .4)) : s + .125); } },
        { t: 'Park old', c: 'It drives to the empty bay and slides the old pack in to charge.', d: 2.8, f: u => {
          hold(); H(1); K.toWorld(ctx, spare, [XR, YR, ZF]);
          const z = ZE * K.seg(u, 0, .4), e = K.seg(u, .4, .65), dp = K.seg(u, .65, .8), r = K.seg(u, .8, 1);
          sh.position.z = z; tongue(XC + .36 * (e - r), dp);
          K.toWorld(ctx, d.cas, [XC + .36 * e, CY - .012 * dp, z]); bl(1, u > .8 ? .12 : .02); } },
        { t: 'Fetch fresh', c: 'It runs to a full bay and lifts a charged pack onto the tray.', d: 2.8, f: u => {
          hold(); H(1); K.toWorld(ctx, d.cas, [XR, YR, ZE]);
          const z = K.lerp(ZE, ZF, K.seg(u, 0, .35)) * (u < .78 ? 1 : 1 - K.seg(u, .78, 1)) + (u < .78 ? 0 : 0);
          const zz = u < .78 ? K.lerp(ZE, ZF, K.seg(u, 0, .35)) : K.lerp(ZF, 0, K.seg(u, .78, 1));
          const e = K.seg(u, .35, .5), lf = K.seg(u, .5, .6), r = K.seg(u, .6, .78);
          sh.position.z = zz; tongue(XC + .36 * (e - r), K.seg(u, .3, .35) * (1 - lf));
          K.toWorld(ctx, spare, [XR - .36 * r, CY - .012 * (1 - lf), u < .6 ? ZF : zz]); bl(u > .6 ? .02 : 1, .12); } },
        { t: 'Insert', c: 'The hook pushes the fresh pack into the drone; contacts mate.', d: 2.4, f: u => {
          hold(); sh.position.z = 0; tongue(XC, 0); bl(.02, .12);
          const s = .84 * (1 - K.seg(u, .12, .75));
          H(u < .12 ? K.lerp(1, .965, K.seg(u, 0, .12)) : u < .75 ? s + .125 : K.lerp(.125, 1, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, [XR, YR, ZE]); } else K.toWorld(ctx, spare, [s, CY, 0]); } },
        { ...S.lift('The old pack charges in its bay; the drone leaves.'), f: u => { hold(); sh.position.z = 0; tongue(XC, 0); H(1); bl(.02, .12 + .2 * u); K.toWorld(ctx, spare, [XR, YR, ZE]); S.lift().f(u); } },
      ]
    };
  }
});
