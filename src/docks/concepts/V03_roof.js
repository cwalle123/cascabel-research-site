// V03 - V1 Roof. Roof-edge dock on a 2-storey building: self-cleaning deck (G02) + push-bars (A02) + magazine elevator (B04/E05)
// + rooftop winch (C05/E05) lowering the parcel down a guided channel to a ground-floor staff hatch, and an outgoing box winched back up.
DL.add({
  id: 'V03', fam: 'V', round: 3, from: ['E05', 'C05', 'B04', 'A02', 'G02'], name: 'V1 Roof',
  tag: 'A swept roof-edge deck, four push-bars and a pack magazine; a winch carries the parcel down the facade to a staff hatch and a return box back up.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'multi', 'shelter'], auto: 5, wild: 4, cost: 46000, turn: 55,
  foot: [8.6, 4.8], h: 7, person: [-2.3, .4],
  cam: [3.5, 7.5, 14.5], look: [1.8, 4.2, 0],
  poc: 'Plywood roof-edge deck with four hand-cranked bars and a push broom; a hand-slid pack rack; the box rides a rope-and-pulley tray in a plank channel to a ground-floor hatch.',
  pros: ['Swap and two-way parcel run in parallel, drone never meets people', 'Roof dock needs no street space and keeps sand off the clamps', 'Staff handle parcels at normal counter height with a screen'],
  cons: ['Needs a roof edge, a facade hatch and a 6 m guide channel', 'Wind can swing the tray on the way down', 'Many moving parts: bars, sweeper, magazine, winch, lift pad'],
  hero: .56,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const R = 6, FX = -.6, OX = .6, W = 2.3, BL = 4.2, F1 = 3, CY = R + V.cas.y, dy0 = .85, dy1 = 1.4, E = .52;
    const g = K.group(world), dk = K.group(world, [OX, 0, 0]), cn = M.concrete;
    const spare = K.cassette(world);
    const out = K.parcel(world, [0, 0, 0], M.cardboard);
    const BY = dy0 + .145, trayTop = R - .5, trayLow = dy0 - .01;
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const W2 = (o, x, y, z) => K.toWorld(ctx, o, [x, y, z]);
    // ================= building (cut-away on the +z side) =================
    K.box(BL + .3, .06, 2 * W + .3, cn, g, [FX - BL / 2, -.026, 0]);
    K.box(BL, .16, 2 * W, cn, g, [FX - BL / 2, F1, 0]);
    K.box(BL, .14, 2 * W, cn, g, [FX - BL / 2, R - .07, 0]);
    K.box(.14, R, 2 * W, cn, g, [FX - BL, R / 2, 0]);
    K.box(BL, R, .14, cn, g, [FX - BL / 2, R / 2, -W]);
    [[BL, .3, .1, [FX - BL / 2, R + .15, -W]], [BL, .3, .1, [FX - BL / 2, R + .15, W]], [.1, .3, 2 * W, [FX - BL, R + .15, 0]]].forEach(a => K.box(a[0], a[1], a[2], cn, g, a[3]));
    const ops = [{ z0: -.36, z1: .36, y0: dy0, y1: dy1 }, { z0: 1.2, z1: 2.1, y0: 1.0, y1: 2.2, gl: 1 }, { z0: -2.1, z1: -1.2, y0: 1.0, y1: 2.2, gl: 1 }, { z0: .8, z1: 1.9, y0: 3.7, y1: 5.0, gl: 1 }, { z0: -1.9, z1: -.8, y0: 3.7, y1: 5.0, gl: 1 }];
    const U = [...new Set([0, R].concat(ops.flatMap(o => [o.y0, o.y1])))].sort((a, b) => a - b);
    for (let i = 0; i < U.length - 1; i++) {
      const ya = U[i], yb = U[i + 1]; let z = -W;
      ops.filter(o => o.y0 <= ya + 1e-6 && o.y1 >= yb - 1e-6).sort((a, b) => a.z0 - b.z0).concat([{ z0: W, z1: W }]).forEach(o => { if (o.z0 > z + 1e-6) K.box(.14, yb - ya, o.z0 - z, cn, g, [FX, (ya + yb) / 2, (z + o.z0) / 2]); z = Math.max(z, o.z1); });
    }
    ops.filter(o => o.gl).forEach(o => { K.box(.02, o.y1 - o.y0, o.z1 - o.z0, M.glass, g, [FX, (o.y0 + o.y1) / 2, (o.z0 + o.z1) / 2]); K.box(.04, .04, o.z1 - o.z0, M.dark, g, [FX + .02, o.y0, (o.z0 + o.z1) / 2]); });
    // interior: stairs, desk, shelves (just enough to read as 2 storeys)
    for (let i = 0; i < 10; i++) K.box(.28, (i + 1) * .3, .9, M.wood, g, [FX - 1.2 - .28 * i, (i + 1) * .15, -1.65]);
    K.box(1.3, .05, .7, M.wood, g, [FX - 2.2, F1 + .8, .9]); [-1, 1].forEach(s => K.box(.05, .72, .6, M.dark, g, [FX - 2.2 + s * .6, F1 + .44, .9]));
    K.box(.04, .26, .4, M.dark, g, [FX - 2.35, F1 + 1.0, .9]); K.box(.5, .02, .3, M.dark, g, [FX - 2.2, F1 + .84, .9]);
    K.box(.35, 1.9, 2.0, M.wood, g, [FX - BL + .3, .95, -.4]); [0, 1, 2, 3].forEach(i => K.box(.36, .03, 2.02, M.dark, g, [FX - BL + .3, .45 + i * .45, -.4]));
    // staff counter, hatch door, screen, bridge
    K.box(1.0, dy0 - .05, 1.7, M.white, g, [-1.2, (dy0 + .05) / 2, 0]); K.box(1.0, .04, 1.7, M.wood, g, [-1.2, dy0, 0]);
    const door = K.box(.03, .55, .68, M.accent, g, [FX + .09, dy0 + .275, 0]);
    const lampOut = K.sphere(.04, M.ledO.clone(), g, [FX + .06, dy1 + .1, .5]), lampIn = K.sphere(.04, M.ledO.clone(), g, [FX - .1, dy1 + .1, .5]);
    const scrM = M.ledB.clone(), scr = K.screen(.5, .3, g, [-1.62, dy0 + .38, -.55], [0, Math.PI / 2, 0], scrM);
    const sbar = K.chargeBar(g, [-1.6, dy0 + .1, -.55], [0, Math.PI / 2, 0], .4);
    const bridge = K.box(1.2, .02, .46, M.steel, g, [-1.2, dy0 + .005, 0]); const brg = k => { bridge.position.x = K.lerp(-1.2, -.05, k); };
    const push2 = K.box(.02, .18, .26, M.accent, g, [-1.43, BY - .01, 0]); const setPush2 = x => { push2.position.x = x; };
    // ================= roof-edge deck =================
    const t = .08, hx = .26, hz = .2, XA = -1.2, XB = 2.0, Zd = 1.0;
    [-1, 1].forEach(s => K.box(XB - XA, t, Zd - hz, M.alu, dk, [(XA + XB) / 2, R - t / 2, s * (hz + Zd) / 2]));
    K.box(-hx - XA, t, 2 * hz, M.alu, dk, [(XA - hx) / 2, R - t / 2, 0]); K.box(XB - hx, t, 2 * hz, M.alu, dk, [(XB + hx) / 2, R - t / 2, 0]);
    [-1, 1].forEach(s => { K.rod([FX - OX, R - 1.7, s * .72], [1.6, R - t, s * .72], .03, M.dark, dk); K.rod([FX - OX, R - 1.0, s * .72], [.5, R - t, s * .72], .025, M.dark, dk); });
    K.box(.1, .03, .6, M.steel, dk, [XB - .05, R - t - .02, 0]);
    K.marker(.3, dk, [-.55, R, .6]);
    // hatch doors over the hole
    const dL = K.box(.52, .02, .2, M.steel, dk, [0, R - .1, -.1]), dR = K.box(.52, .02, .2, M.steel, dk, [0, R - .1, .1]); const hatch = o => { dL.position.z = -.1 - .22 * o; dR.position.z = .1 + .22 * o; };
    // ---- push-bars (A02): z bars + x bars ----
    const ZO = .76, XO = 1.1, ZC = .282, XC = .30, P0 = { x: .2, z: -.18, ry: .14 };
    const sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    const sheets = [], dust = [];
    const zb = [1, -1].map((s, bi) => {
      const b = K.group(dk, [0, R, s * ZO]); K.box(.5, .05, .04, M.accent, b, [0, .025, 0]); K.box(.5, .01, .045, M.rubber, b, [0, .008, 0]); K.box(.4, .1, .14, M.dark, b, [0, 0, s * .09]);
      b.userData.led = K.sphere(.013, M.ledO.clone(), b, [.2, .056, 0], 8);
      K.box(.46, .02, .008, M.yellow, b, [0, .03, -s * .024]); K.box(.48, .02, .025, M.steel, b, [0, .095, -s * .02]);   // gold contacts + air-knife
      const sh = K.box(.46, .003, .06, airM, b, [0, .06, -s * .045], [s * .6, 0, 0]); sh.castShadow = false; sheets.push(sh);
      for (let i = 0; i < 6; i++) dust.push({ m: K.box(.025, .012, .025, sandM, dk, [0, 0, 0]), x: -.22 + i * .088, s });
      return b;
    });
    const xb = [1, -1].map(s => { const b = K.group(dk, [s * XO, R, 0]); K.box(.04, .05, .6, M.accent, b, [0, .025, 0]); K.box(.04, .01, .62, M.rubber, b, [0, .008, 0]); K.box(.14, .1, .4, M.dark, b, [s * .09, 0, 0]); b.userData.led = K.sphere(.013, M.ledO.clone(), b, [0, .056, .26], 8); return b; });
    const place = c => {
      const bz = K.lerp(ZO, ZC, c), bx = K.lerp(XO, XC, c), gz = bz - ZC, gx = bx - XC;
      zb[0].position.z = bz; zb[1].position.z = -bz; xb[0].position.x = bx; xb[1].position.x = -bx;
      return [K.clamp(P0.x, -gx, gx), K.clamp(P0.z, -gz, gz), P0.ry * (1 - K.seg(c, .2, 1))];
    };
    const led = on => zb.concat(xb).forEach(b => b.userData.led.material.emissive.setHex(on ? 0x2fff8a : 0xff7a1a));
    const blow = (u, on) => {
      const b = K.seg(u, .1, .9);
      sheets.forEach(sh => { sh.visible = on; sh.material.opacity = .25 + .25 * Math.abs(Math.sin(u * 40)); });
      dust.forEach((p, i) => { p.m.position.set(p.x + (i % 2 ? 1 : -1) * .7 * b, R + .045 + .12 * Math.sin(b * Math.PI), p.s * (.745 + .12 * b)); p.m.visible = b < .97; });
    };
    // ---- self-cleaning sweeper (G02) ----
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const grains = []; for (let i = 0; i < 80; i++) grains.push({ m: K.box(.035, .01, .03, sandM, dk, [0, 0, 0]), x: -.85 + rnd() * 1.5, z: -.68 + rnd() * 1.36, r: rnd() * 3 });
    K.box(.16, .07, 1.7, M.dark, dk, [-1.0, R - .035, 0]);
    [-1, 1].forEach(s => K.box(2.0, .012, .05, M.steel, dk, [-.05, R + .006, s * .7]));
    const sw = K.group(dk), roll = K.group(sw, [0, R + .05, 0]);
    K.cyl(.035, .035, 1.36, M.dark, roll, [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; K.box(.012, .05, 1.34, M.yellow, roll, [Math.cos(a) * .055, Math.sin(a) * .055, 0], [0, 0, a - Math.PI / 2]); }
    [-1, 1].forEach(s => K.box(.12, .14, .05, M.dark, sw, [0, R + .07, s * .7]));
    const sweep = v => {
      const out2 = K.seg(v, 0, .5), back = K.seg(v, .5, 1), sx = v < .5 ? K.lerp(.7, -.95, out2) : K.lerp(-.95, .7, back), m = v < .5 ? sx : -.95;
      sw.position.x = sx; roll.rotation.z = -sx * 20;
      grains.forEach(q => { const x = Math.min(q.x, m - .06), pushed = x < q.x; q.m.position.set(x, R + .005 - (x < -.93 ? .012 : 0), pushed ? q.z * .6 : q.z); q.m.rotation.y = q.r; q.m.visible = x > -1.07; });
    };
    // ================= winch, guided channel, tray with lift pad =================
    const drumG = K.group(g, [OX, R - .3, .5]); K.cyl(.1, .1, .6, M.accent, drumG, [0, 0, 0], [0, 0, Math.PI / 2]); K.box(.04, .04, .2, M.white, drumG, [0, .1, 0]); K.box(.5, .06, .06, M.dark, g, [OX, R - .38, .5]);
    [-1, 1].forEach(s => {
      K.rod([OX, .08, s * .28], [OX, R - .12, s * .28], .018, M.steel, g);
      K.box(.05, R - .3, .03, M.dark, g, [OX, (R - .12 + .08) / 2, s * .32]);                       // channel back plate
      [1.5, 3.0, 4.5].forEach(y => K.box(OX - FX, .04, .04, M.dark, g, [(OX + FX) / 2, y, s * .32]));  // ties to the facade
      K.box(.3, .04, .12, M.dark, g, [OX, .04, s * .28]);
    });
    const tray = K.group(g, [OX, trayTop, 0]); K.box(.46, .02, .36, M.accent, tray, [0, 0, 0]);
    [-1, 1].forEach(s => { K.box(.46, .06, .02, M.accent, tray, [0, .04, s * .17]); K.box(.07, .07, .1, M.dark, tray, [0, 0, s * .26]); K.box(.04, .02, .1, M.dark, tray, [0, 0, s * .22]); });
    const cab = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const c = K.cyl(.006, .006, 1, M.dark, g, [0, 0, 0]); cab.push([c, sx * .3, sz * .24]); K.box(.08, .01, .1, M.dark, tray, [sx * .27, 0, sz * .22]); }));
    const padG = K.group(tray, [0, .02, 0]); K.box(.42, .02, .3, M.steel, padG, [0, .01, 0]);
    const mast = K.cyl(.03, .03, 1, M.alu, tray, [0, 0, 0]);
    const clips = [-1, 1].map(s => { const c = K.group(padG, [s * .215, .03, 0]); K.box(.025, .05, .08, M.accent, c, [0, .025, 0]); return [c, s]; });
    const push = K.box(.02, .18, .26, M.accent, tray, [.22, .13, 0]);
    const PD = OX + 1.2;
    const setTray = (y, e = 0, clip = 0) => {
      tray.position.y = y; padG.position.y = .02 + e; mast.scale.y = Math.max(.02, e + .02); mast.position.y = (e + .04) / 2;
      cab.forEach(([c, dx, dz]) => { const L = R - .12 - y; c.scale.y = L; c.position.set(OX + dx, y + L / 2, dz); }); drumG.rotation.x = -(R - y) * 3;
      clips.forEach(([c, s]) => c.rotation.z = s * (1 - clip) * .9);
    };
    const onPad = (o, e = 0) => W2(o, OX, tray.position.y + .03 + e + .125, 0);
    // ================= magazine elevator (B04 / E05) on the +x side =================
    const r = .2, xF = 1.42, xc = xF + r, xB = xc + r, yT = CY + .8, Ls = .8, La = Math.PI * r, L = 2 * Ls + 2 * La, N = 14, P = L / N, hI = xF + .2;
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
    K.box(.08, .1, 1.0, M.dark, dk, [xc - .1, R - .1, 0]);
    // status screen on a post beside the magazine
    const rsM = M.ledO.clone(); K.box(.04, .8, .04, M.dark, dk, [xc - .1, R + .4, .72]); K.screen(.44, .28, dk, [xc - .1, R + .92, .74], [0, 0, 0], rsM);
    const rbar = K.chargeBar(dk, [xc - .1, R + .66, .75], [0, 0, 0], .36);
    const cells = [], bars = [], lev = [.12, 1, .9, .95, 1, .85, 1, .9, .95, 1, .8, 1, .9, 1];
    for (let i = 0; i < N; i++) { const c = K.group(dk); K.box(.22, .012, .12, M.steel, c, [0, -.047, 0]); bars.push(K.chargeBar(c, [0, -.07, .08], [0, 0, 0], .12)); bars[i].set(lev[i]); if (i > 0 && i < 13) K.cassette(c, [0, 0, 0]); cells.push(c); }
    const mplace = a => cells.forEach((c, i) => { const p = loop((i + a) * P); c.position.set(p[0], p[1], 0); });
    const cell = (o, i) => { cells[i].add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); };
    const hg = K.group(dk), hh = K.box(.03, .05, .05, M.accent, hg, [0, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [0, CY, 0]);
    const H = x => { hh.position.x = x; span(hr, x, xF + .24); };
    const magSet = s => {
      if (s === 0) { K.casHome(d); cell(spare, 13); mplace(0); H(hI); }
      else if (s === 1) { K.casSlide(d, xF); cell(spare, 13); mplace(0); H(xF + .125); }
      else if (s === 2) { cell(d.cas, 0); cell(spare, 13); mplace(1); H(hI); }
      else { K.casHome(d); cell(spare, 0); mplace(1); H(hI); }
    };
    // ================= state helpers =================
    const deck = [OX, R, 0], hold = () => K.dronePose(d, deck, 0, 0);
    const setScr = k => { const c = [0x58b6ff, 0xff9a2f, 0x2fff8a][k]; [scrM, rsM].forEach(m => { m.color.setHex(c); m.emissive.setHex(c); }); scrM.emissive.setHex([0x3f9fff, 0xff7a1a, 0x2fff8a][k]); lampOut.material.emissive.setHex(k === 2 ? 0x2fff8a : 0xff7a1a); lampIn.material.emissive.setHex(k === 2 ? 0x2fff8a : 0xff7a1a); };
    // fin(k): everything as it is after k steps are complete
    const fin = k => {
      sweep(k >= 1 ? 1 : 0); blow(k >= 2 ? 1 : 0, false); place(k >= 3 && k < 9 ? 1 : 0); led(k >= 3 && k < 9); hatch(k === 4 ? 1 : 0);
      setTray(k >= 5 && k <= 7 ? trayLow : trayTop, 0, 1);
      door.position.y = dy0 + .275 + (k === 6 ? .55 : 0); brg(k === 6 ? 1 : 0); push.position.x = .22; setPush2(-1.43);
      if (k < 4) K.boxHome(d); else if (k <= 5) onPad(d.box); else W2(d.box, -1.2, BY, k === 6 ? 0 : -.5);
      if (k < 7) W2(out, -1.2, BY, .5); else if (k === 7) onPad(out); else { d.root.add(out); out.position.copy(d.boxHome); out.rotation.set(0, 0, 0); }
      magSet(k <= 4 ? 0 : k === 5 ? 1 : k === 6 ? 2 : 3);
      setScr(k < 4 ? 0 : k < 6 ? 1 : k === 6 ? 2 : 0);
      sbar.set(k >= 6 ? 1 : .05); rbar.set(k >= 7 ? .98 : .12);
      d.spin = 0;
    };
    return {
      reset() { fin(0); },
      steps: [
        { t: 'Approach and sweep', c: 'The drone flies in while a brush roller sweeps the roof deck clean.', d: 3.8, f: u => { fin(0); sweep(K.clamp(u / .6)); K.approach(d, [OX + P0.x, R, P0.z], u, [9, R + 4.5, 5.5], P0.ry); } },
        { t: 'Air-knife', c: 'Landed: air-knives blow dust off the clamp contacts.', d: 1.4, f: u => { fin(1); K.dronePose(d, [OX + P0.x, R, P0.z], P0.ry, 0); blow(u, u > 0 && u < 1); } },
        { t: 'Push-bars', c: 'Four bars close and centre and clamp the skids.', d: 1.5, f: u => { fin(2); const p = place(K.seg(u, 0, 1)); K.dronePose(d, [OX + p[0], R, p[1]], p[2], 0); led(u > .95); } },
        { t: 'Box down', c: 'Hatch opens, the lift pad takes the box and lowers it onto the tray.', d: 1.6, f: u => {
          fin(3); hold(); hatch(K.seg(u, 0, .2)); const e = E * (K.seg(u, .2, .45) - K.seg(u, .6, 1)); setTray(trayTop, e, 1);
          if (u < .5) K.boxHome(d); else onPad(d.box, e); } },
        { t: 'Winch down + pull pack', c: 'The winch lowers the box down the facade while a hook pulls the old pack.', d: 2.6, f: u => {
          fin(4); hold(); hatch(1 - K.seg(u, 0, .15)); const y = K.lerp(trayTop, trayLow, K.seg(u, .12, 1)); setTray(y, 0, 1); onPad(d.box);
          setScr(1); const s = xF * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(hI - .06, .125, K.seg(u, 0, .4)) : s + .125); } },
        { t: 'Hatch + pack index', c: 'The hatch opens and the box is pushed to staff while the magazine steps one cell.', d: 2.4, f: u => {
          fin(5); hold(); const op = K.seg(u, 0, .15); door.position.y = dy0 + .275 + .55 * op; brg(K.seg(u, .1, .3));
          const p = K.seg(u, .3, .7), bk = K.seg(u, .72, .95); push.position.x = .22 - PD * (p - bk); W2(d.box, OX - PD * p, BY, 0); setScr(u > .7 ? 2 : 1);
          sbar.set(.05 + .95 * K.seg(u, .6, 1)); cell(d.cas, 0); cell(spare, 13); H(K.lerp(xF + .125, hI, K.seg(u, 0, .2))); mplace(K.seg(u, .2, 1)); } },
        { t: 'Fresh pack + return box', c: 'The fresh pack is pushed in, and staff load the outgoing box onto the tray.', d: 2.8, f: u => {
          fin(6); hold(); const q = K.clamp(u / .8), sw2 = K.seg(u, 0, .18), pf = K.seg(u, .15, .55), pb = K.seg(u, .58, .8), arc = .06 * Math.sin(Math.PI * sw2);
          W2(d.box, -1.2, BY + arc, K.lerp(0, -.5, sw2)); setPush2(-1.43 + PD * (pf - pb));
          W2(out, pf > 0 ? K.lerp(-1.2, OX, pf) : -1.2, BY + (pf > 0 ? 0 : arc), pf > 0 ? 0 : K.lerp(.5, 0, sw2));
          door.position.y = dy0 + .275 + .55 * (1 - K.seg(u, .85, 1)); brg(1 - K.seg(u, .78, .95));
          const s = xF * (1 - K.seg(q, .15, .75)); H(q < .15 ? K.lerp(hI, xF + .125, K.seg(q, 0, .15)) : q < .75 ? s + .125 : K.lerp(.125, hI, K.seg(q, .75, 1)));
          mplace(1); cell(d.cas, 0); if (q >= 1) { K.casHome(d); cell(spare, 0); } else { cell(spare, 13); W2(spare, OX + s, CY, 0); }
          setScr(u > .5 ? 0 : 2); rbar.set(.12 + .86 * K.seg(u, .6, 1)); } },
        { t: 'Winch up + clip', c: 'The tray rides up, the pad lifts the return box into the drone rails and clips it on.', d: 3.0, f: u => {
          fin(7); hold(); const y = K.lerp(trayLow, trayTop, K.seg(u, 0, .4)); const e = E * (K.seg(u, .5, .72) - K.seg(u, .85, 1)), clip = K.seg(u, .72, .8);
          hatch(K.seg(u, .38, .5) * (1 - K.seg(u, .88, 1))); setTray(y, e, clip);
          if (u < .78) onPad(out, e); else { d.root.add(out); out.position.copy(d.boxHome); out.rotation.set(0, 0, 0); } led(u > .78); } },
        { t: 'Bars release', c: 'Bars retract and the props spin up.', d: 1.2, f: u => { fin(8); const p = place(1 - K.seg(u, 0, .7)); K.dronePose(d, [OX + p[0], R, p[1]], 0, K.seg(u, .2, 1)); led(u < .1); } },
        { t: 'Lift-off', c: 'The drone leaves with the return box.', d: 2.4, f: u => { fin(9); K.depart(d, deck, u, [11, R + 5, -4]); } },
      ]
    };
  }
});
