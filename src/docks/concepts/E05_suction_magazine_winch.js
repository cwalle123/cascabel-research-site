// E05 – suction carriage (A07) + magazine elevator (B04) + rooftop winch (C05): a roof-edge dock above a shop door.
DL.add({
  id: 'E05', fam: 'E', round: 2, from: ['A07', 'B04', 'C05'], name: 'Suction, magazine & winch',
  tag: 'Suction cups grab and centre the drone, a magazine loop feeds fresh packs, and a winch tray lowers the parcel to the shop door.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'multi', 'shelter'], auto: 5, wild: 4, cost: 64000, turn: 48,
  foot: [2.8, 1.4], h: 1.9, poc: 'Plywood roof-edge deck, a hand-slid cup plate, a hand-cranked pack wheel and a rope-and-pulley tray to a window.',
  pros: ['Pack swap and parcel lowering run in parallel', 'Dock hangs off the roof edge: no street space', 'Fourteen pack cells in a small loop'], cons: ['Needs a roof edge above a shop door', 'Magazine tower rises 1.5 m above the roof', 'Vacuum pump noise on a roof'],
  hero: .5, cam: [5.2, 4.6, 7.6], look: [.5, 2.0, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, R = 3.0, CY = R + V.cas.y, OX = .55, FX = -.6, g = K.group(world), dk = K.group(world, [OX, 0, 0]);
    const spare = K.cassette(world), deck = [OX, R, 0];
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const path = (pts, u) => { const n = pts.length - 1, x = K.clamp(u) * n, i = Math.min(n - 1, Math.floor(x)); return K.lerp3(pts[i], pts[i + 1], K.ease(x - i)); };
    const hold = () => K.dronePose(d, deck, 0, 0);
    // ---- building cut-away ----
    const dy0 = .85, dy1 = 1.4, BL = 2.0;
    K.box(BL, .1, 3.2, M.concrete, g, [FX - BL / 2, 0, 0]); K.box(BL, .12, 3.2, M.concrete, g, [FX - BL / 2, R - .06, 0]); K.box(.12, R, 3.2, M.concrete, g, [FX - BL, R / 2, 0]); K.box(BL, R, .12, M.concrete, g, [FX - BL / 2, R / 2, -1.6]);
    K.box(.12, R, 1.25, M.concrete, g, [FX, R / 2, -.975]); K.box(.12, R, 1.25, M.concrete, g, [FX, R / 2, .975]);
    K.box(.12, R - dy1, .7, M.concrete, g, [FX, dy1 + (R - dy1) / 2, 0]); K.box(.12, dy0, .7, M.concrete, g, [FX, dy0 / 2, 0]);
    K.box(1.0, dy0 - .05, 1.2, M.white, g, [-1.2, (dy0 + .05) / 2, 0]); K.box(1.0, .04, 1.3, M.wood, g, [-1.2, dy0, 0]);
    K.screen(.4, .24, g, [-1.5, dy0 + .55, -.7], [0, 0, 0], M.ledB.clone());
    const door = K.box(.03, .55, .68, M.accent, g, [FX + .09, dy0 + .27, 0]), led = K.sphere(.04, M.ledO.clone(), g, [FX + .08, dy1 + .1, .45]);
    const bridge = K.box(1.2, .03, .46, M.steel, g, [-1.2, dy0 - .015, 0]); const brg = k => { bridge.position.x = K.lerp(-1.2, -.3, k); };
    // ---- roof-edge deck with hole ----
    const t = .08, hx = .26, hz = .2, XA = -1.15, XB = 1.65, Z = .7;
    [-1, 1].forEach(s => K.box(XB - XA, t, Z - hz, M.alu, dk, [(XA + XB) / 2, R - t / 2, s * (hz + Z) / 2]));
    K.box(-hx - XA, t, 2 * hz, M.alu, dk, [(XA - hx) / 2, R - t / 2, 0]); K.box(XB - hx, t, 2 * hz, M.alu, dk, [(XB + hx) / 2, R - t / 2, 0]);
    [-1, 1].forEach(s => { K.rod([FX - OX, R - 1.0, s * .66], [1.2, R - t, s * .66], .03, M.dark, dk); K.box(.08, R - t, .08, M.dark, dk, [1.55, (R - t) / 2, s * .62]); });
    K.box(.1, .03, .5, M.steel, dk, [1.64, R - t - .1, 0]);
    // ---- suction frame (A07), open in the middle for the box ----
    const fr = K.group(dk), cups = [];
    [-1, 1].forEach(s => { K.box(.62, .04, .12, M.white, fr, [0, R - .02, s * .27]); [-1, 1].forEach(x => { const c = K.group(fr, [x * .13, R, s * .27]); K.box(.1, .03, .12, M.rubber, c, [0, .015, 0]); K.box(.06, .008, .1, M.dark, c, [0, .034, 0]); c.userData.led = K.sphere(.01, M.ledO.clone(), c, [0, .0, s * .07], 8); cups.push(c); }); K.box(.1, .04, .66, M.white, fr, [s * .36, R - .02, 0]); });
    const gauge = K.chargeBar(dk, [-.7, R + .0, .62], [0, 0, 0], .5);
    const vac = k => { cups.forEach(c => { c.scale.y = 1 - .6 * k; c.userData.led.material.emissive.setHex(k > .95 ? 0x2fff8a : 0xff7a1a); }); gauge.set(.02 + .96 * k); };
    const P0 = { x: .12, z: -.1 };
    // ---- hatch + winch tray (C05) ----
    const dL = K.box(.52, .02, .2, M.steel, dk, [0, R - .1, -.1]), dR = K.box(.52, .02, .2, M.steel, dk, [0, R - .1, .1]); const hatch = o => { dL.position.z = -.1 - .22 * o; dR.position.z = .1 + .22 * o; };
    const drumG = K.group(g, [OX, R - .3, .5]); K.cyl(.1, .1, .6, M.accent, drumG, [0, 0, 0], [0, 0, Math.PI / 2]); K.box(.04, .04, .2, M.white, drumG, [0, .1, 0]);
    const trayTop = R - .5, trayLow = dy0 - .02, bo = .01 + .125;
    [-1, 1].forEach(s => K.rod([OX, .1, s * .42], [OX, R - .08, s * .42], .018, M.steel, g));
    const tray = K.group(g, [OX, trayTop, 0]); K.box(.46, .02, .36, M.accent, tray, [0, 0, 0]);
    [-1, 1].forEach(s => { K.box(.46, .08, .02, M.accent, tray, [0, .04, s * .17]); K.box(.06, .06, .1, M.dark, tray, [0, 0, s * .39]); });
    const cab = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const c = K.cyl(.006, .006, 1, M.dark, g, [0, 0, 0]); cab.push([c, sx * .3, sz * .28]); K.box(.08, .01, .1, M.dark, tray, [sx * .27, 0, sz * .24]); }));
    const setTray = y => { tray.position.y = y; cab.forEach(([c, dx, dz]) => { const L = R - .12 - y; c.scale.y = L; c.position.set(OX + dx, y + L / 2, dz); }); drumG.rotation.x = -(R - y) * 3; };
    const push = K.box(.02, .18, .26, M.accent, tray, [.22, .11, 0]);
    const PD = 1.75, boxAt = (x, y) => K.toWorld(ctx, d.box, [x, y + bo, 0]);
    // ---- magazine loop (B04) at +x ----
    const r = .2, xF = .86, xB = 1.26, xc = 1.06, yT = CY + .8, Ls = .8, La = Math.PI * r, L = 2 * Ls + 2 * La, N = 14, P = L / N;
    const loop = s => { s = ((s % L) + L) % L;
      if (s < Ls) return [xF, CY + s]; s -= Ls;
      if (s < La) { const f = Math.PI - s / r; return [xc + r * Math.cos(f), yT + r * Math.sin(f)]; } s -= La;
      if (s < Ls) return [xB, yT - s]; s -= Ls;
      const f = -s / r; return [xc + r * Math.cos(f), CY + r * Math.sin(f)]; };
    const pts = []; for (let i = 0; i <= 80; i++) { const p = loop(L * i / 80); pts.push([p[0], p[1] - .05, 0]); }
    [-.075, .075].forEach(z => K.tube(pts.map(p => [p[0], p[1], z]), .01, M.accent, dk));
    [CY, yT].forEach(y => [-.09, .09].forEach(z => K.cyl(.19, .19, .02, M.steel, dk, [xc, y, z], [Math.PI / 2, 0, 0])));
    [-.13, .13].forEach(z => K.box(.05, yT + .3 - R, .04, M.dark, dk, [xc, (R + yT + .3) / 2, z]));
    K.box(.5, .06, .34, M.white, dk, [xc, yT + .3, 0]); K.box(.5, .1, .3, M.white, dk, [xc, R + .05, 0]);
    const cells = [], bars = [], lev = [.12, 1, .9, .95, 1, .85, 1, .9, .95, 1, .8, 1, .9, 1];
    for (let i = 0; i < N; i++) { const c = K.group(dk); K.box(.22, .012, .12, M.steel, c, [0, -.047, 0]); bars.push(K.chargeBar(c, [0, -.07, .08], [0, 0, 0], .12)); bars[i].set(lev[i]); if (i > 0 && i < 13) K.cassette(c, [0, 0, 0]); cells.push(c); }
    const place = a => cells.forEach((c, i) => { const p = loop((i + a) * P); c.position.set(p[0], p[1], 0); });
    const cell = (o, i) => { cells[i].add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); };
    const hg = K.group(dk), hh = K.box(.03, .05, .05, M.accent, hg, [0, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [0, CY, 0]);
    const H = x => { hh.position.x = x; span(hr, x, 1.1); };
    return {
      reset() { hatch(0); setTray(trayTop); push.position.x = .22; door.position.y = dy0 + .27; brg(0); led.material = M.ledO.clone(); fr.position.set(P0.x, 0, P0.z); vac(0); place(0); cell(spare, 13); H(1.02); },
      steps: [
        { t: 'Approach', c: 'Drone lands on the suction cups at the roof edge, off centre.', d: 2.8, f: u => { fr.position.set(P0.x, 0, P0.z); K.approach(d, [OX + P0.x, R + .03, P0.z], u); } },
        { t: 'Seal & centre', c: 'Pump seals the cups, then the frame slides the held drone to centre.', d: 2.4, f: u => {
          const k = K.seg(u, 0, .4), m = K.seg(u, .45, 1), x = P0.x * (1 - m), z = P0.z * (1 - m); fr.position.set(x, 0, z); vac(k); K.dronePose(d, [OX + x, R + .03 * (1 - k), z], 0, 1 - K.seg(u, 0, .3)); } },
        { t: 'Drop box', c: 'Hatch opens; the parcel lowers into the guided tray.', d: 1.6, f: u => { fr.position.set(0, 0, 0); vac(1); hold(); hatch(K.seg(u, 0, .3)); K.toWorld(ctx, d.box, [OX, K.lerp(R + V.box.y, trayTop + bo, K.seg(u, .3, 1)), 0]); } },
        { t: 'Lower + pull', c: 'The winch lowers the tray to the shop door while the hook pulls the old pack.', d: 2.8, f: u => {
          fr.position.set(0, 0, 0); vac(1); hold(); hatch(1 - K.seg(u, 0, .2)); const y = K.lerp(trayTop, trayLow, K.seg(u, .05, 1)); setTray(y); boxAt(OX, y);
          place(0); cell(spare, 13); const s = .86 * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(1.02, .125, K.seg(u, 0, .4)) : s + .125); } },
        { t: 'Transfer + index', c: 'Door opens and the tray pushes the parcel in while the magazine steps up one cell.', d: 2.4, f: u => {
          fr.position.set(0, 0, 0); vac(1); hold(); hatch(0); setTray(trayLow);
          door.position.y = dy0 + .27 + .55 * K.seg(u, 0, .15) * (1 - K.seg(u, .8, 1)); brg(K.seg(u, .1, .3) * (1 - K.seg(u, .75, .95)));
          const p = K.seg(u, .3, .7); push.position.x = .22 - PD * p * (1 - K.seg(u, .7, .85) * 0); boxAt(OX - PD * p, trayLow); led.material = u > .8 ? M.ledG : M.ledO;
          cell(spare, 13); cell(d.cas, 0); H(K.lerp(.985, 1.06, K.seg(u, 0, .2))); place(K.seg(u, .2, 1)); } },
        { t: 'Push', c: 'The hook pushes the fresh pack home while the tray rides back up.', d: 2.2, f: u => {
          fr.position.set(0, 0, 0); vac(1); hold(); hatch(0); setTray(K.lerp(trayLow, trayTop, K.seg(u, 0, .8))); push.position.x = .22; boxAt(OX - PD, trayLow); led.material = M.ledG; place(1); cell(d.cas, 0);
          const s = .86 * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(1.06, .985, K.seg(u, 0, .15)) : u < .75 ? s + .125 : K.lerp(.125, 1.06, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); cell(spare, 0); } else { cell(spare, 13); K.toWorld(ctx, spare, [OX + s, CY, 0]); } } },
        { t: 'Release', c: 'Vacuum vents, the old pack rides up to charge, the drone leaves.', d: 2.6, f: u => {
          fr.position.set(0, 0, 0); vac(1 - K.seg(u, 0, .12)); hatch(0); setTray(trayTop); push.position.x = .22; boxAt(OX - PD, trayLow); led.material = M.ledG; place(1); cell(spare, 0); H(1.06); K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } },
      ]
    };
  }
});
