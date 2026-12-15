// K16 - Parcel Chute. Variant of V01 (round 4, parcel path axis).
DL.add({
  id: 'K16', fam: 'K', round: 4, from: ['V01', 'C04', 'C10'], name: 'Parcel Chute',
  tag: "No lift for the delivery: a padded ramp folds out under the hatch and the parcel slides into a locked bin below; the outgoing parcel is posted from a top slot.",
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 3, cost: 1900, turn: 45,
  foot: [2.0, 2.5], h: 1.5, person: [1.9, 1.9],
  poc: "A plywood hatch lid that hinges into a foam-lined ramp over a lockable crate; the outgoing parcel is dropped in a post-box slot and pushed across by hand.",
  pros: ["Delivery drop has no lift: just a ramp, so fewer parts", "Customers post outgoing parcels from the top, like a mailbox", "Locked bin holds the parcel until the customer collects it"],
  cons: ["A 40 cm drop on to the ramp needs padding and a light parcel", "Ramp must retract fully before the cradle can lift", "Post-box adds 0.5 m to the front of the 2.0 x 1.7 m cage"],
  hero: 0.43, cam: [-3.2, 3.0, 5.8], look: [0.1, 0.8, 0.4],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const HX = 1.0, HZ = .85, x0 = -.25, DY = .62, CY = DY + V.cas.y, deck = [x0, DY, 0], P0 = { x: .06, z: -.04, ry: .06 }, deckOff = [x0 + P0.x, DY, P0.z];
    const CARY = DY - .5, lowY = CARY + .09, upY = DY + .04, P = .55, boxY = y => y + .135;
    const g = K.group(world), spare = K.cassette(world), nb = K.parcel(world, [0, 0, 0], M.cardboard);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    // ---- cube frame, floor, glass walls ----
    K.box(2 * HX, .05, 2 * HZ, M.concrete, g, [0, .025, 0]);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { K.box(.05, 1.5, .05, M.dark, g, [sx * (HX - .025), .75, sz * (HZ - .025)]); K.sphere(.016, M.ledB, g, [sx * (HX - .025), 1.5, sz * (HZ - .025)], 8); }));
    [-1, 1].forEach(s => { K.box(2 * HX, .05, .05, M.accent, g, [0, 1.475, s * (HZ - .025)]); K.box(.05, .05, 2 * HZ - .1, M.accent, g, [s * (HX - .025), 1.475, 0]); K.box(2 * HX - .1, .03, .03, M.dark, g, [0, DY + .2, s * (HZ - .025)]); });
    [-1, 1].forEach(s => K.box(.01, DY - .06, 2 * HZ - .1, M.glass, g, [s * (HX - .005), DY / 2, 0])); K.box(2 * HX - .1, DY - .06, .01, M.glass, g, [0, DY / 2, -(HZ - .005)]);
    { const a = -HX + .025, b = x0 - .25, c = x0 + P + .28, e = HX - .025; K.box(b - a, DY - .06, .01, M.glass, g, [(a + b) / 2, DY / 2, HZ - .005]); K.box(e - c, DY - .06, .01, M.glass, g, [(c + e) / 2, DY / 2, HZ - .005]); K.box(.5, .03, .03, M.dark, g, [x0 + .02, .54, HZ - .005]); K.box(.56, .03, .03, M.dark, g, [x0 + P, .52, HZ - .005]); }
    // ---- deck with hatch hole under the drone ----
    const t = .06, hx = .24, hz = .17;
    [-1, 1].forEach(s => K.box(2 * HX, t, HZ - hz, M.alu, g, [0, DY - t / 2, s * (hz + HZ) / 2]));
    K.box(HX + x0 - hx, t, 2 * hz, M.alu, g, [(-HX + x0 - hx) / 2, DY - t / 2, 0]); K.box(HX - x0 - hx, t, 2 * hz, M.alu, g, [(HX + x0 + hx) / 2, DY - t / 2, 0]);
    K.marker(.26, g, [-HX + .2, DY, HZ - .3]);
    // ---- push-bars (A02): two long bars on z, four short bars on x ----
    const mkBar = (len, w, par, pos) => { const b = K.group(par, pos); K.box(len, .05, w, M.accent, b, [0, .025, 0]); K.box(len, .01, w + .005, M.rubber, b, [0, .008, 0]); b.userData.led = K.sphere(.013, M.ledO.clone(), b, [len / 2 - .05, .056, 0], 8); return b; };
    const zb = [1, -1].map(s => { const b = mkBar(.9, .03, g, [x0, DY, s * .675]); K.box(.6, .02, .008, M.yellow, b, [0, .03, -s * .0115]); K.box(.62, .02, .025, M.steel, b, [0, .095, -s * .0115]); return b; });
    const xb = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => { const b = mkBar(.06, .06, g, [x0 + sx * .57, DY, sz * .27]); b.rotation.y = 0; return { sx, sz, b }; });
    xb.forEach(o => { o.b.children[0].scale.x = 1; });
    const place = c => {
      const bz = K.lerp(.675, .277, c), bx = K.lerp(.57, .32, c), gz = bz - .277, gx = bx - .32 + .02;
      zb[0].position.z = bz; zb[1].position.z = -bz; xb.forEach(o => { o.b.position.x = x0 + o.sx * bx; });
      return [K.clamp(P0.x, -gx, gx), K.clamp(P0.z, -gz, gz), P0.ry * (1 - K.seg(c, .2, 1))];
    };
    const ledAll = k => zb.concat(xb.map(o => o.b)).forEach(b => b.userData.led.material.emissive.setHex(k ? 0x2fff8a : 0xff7a1a));
    // ---- self-cleaning deck (G02): brush roller on z-rails, gutter, air-knives on the long bars ----
    const XC = x0 - .14; K.box(1.2, .008, .07, M.dark, g, [XC, DY + .004, -.585]);
    [XC - .6, XC + .6].forEach(x => K.box(.02, .012, 1.2, M.steel, g, [x, DY + .006, 0]));
    const sw = K.group(world), roll = K.group(sw, [0, DY + .055, 0]);
    K.cyl(.035, .035, 1.2, M.dark, roll, [XC, 0, 0], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; K.box(1.2, .05, .012, M.yellow, roll, [XC, Math.sin(a) * .055, Math.cos(a) * .055], [Math.PI / 2 - a, 0, 0]); }
    [XC - .6, XC + .6].forEach(x => K.box(.04, .12, .05, M.dark, sw, [x, DY + .06, 0]));
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const grains = []; for (let i = 0; i < 90; i++) grains.push({ m: K.box(.035, .01, .03, sandM, world, [0, 0, 0]), x: XC - .43 + rnd() * .88, z: -.46 + rnd() * .9, r: rnd() * 3 });
    const sweep = v => {
      const out = K.seg(v, 0, .5), back = K.seg(v, .5, 1), sz = v < .5 ? K.lerp(.55, -.5, out) : K.lerp(-.5, .55, back), m = v < .5 ? sz : -.5;
      sw.position.z = sz; roll.rotation.x = sz * 20;
      grains.forEach(q => { const z = Math.min(q.z, m - .06); q.m.position.set(q.x, DY + .005 - (z < -.5 ? .012 : 0), z); q.m.rotation.y = q.r; q.m.visible = z > -.55; });
    };
    const sheets = [], dust = [];
    zb.forEach((b, bi) => {
      const s = bi ? -1 : 1;
      const sh = K.box(.6, .003, .06, airM, b, [0, .06, -s * .045], [s * .6, 0, 0]); sh.castShadow = false; sheets.push(sh);
      for (let i = 0; i < 8; i++) dust.push({ m: K.box(.025, .012, .025, sandM, world, [0, 0, 0]), x: -.26 + i * .075, s });
    });
    const blow = (u, on) => {
      const b = K.seg(u, .1, .9);
      sheets.forEach(sh => { sh.visible = on; sh.material.opacity = .25 + .25 * Math.abs(Math.sin(u * 40)); });
      dust.forEach((q, i) => { q.m.position.set(x0 + q.x + (i % 2 ? 1 : -1) * .5 * b, DY + .045 + .12 * Math.sin(b * Math.PI), q.s * (.66 - .1 * b)); q.m.visible = on && b < .97; });
    };
    // ---- hatch doors, one carriage plate for the outgoing parcel, a slide-out padded ramp and a locked bin behind the front door ----
    const dl = K.box(.48, .02, .17, M.steel, g, [x0, DY - .09, -.085]), dr = K.box(.48, .02, .17, M.steel, g, [x0, DY - .09, .085]);
    const hatch = o => { dl.position.z = -.085 - .2 * o; dr.position.z = .085 + .2 * o; };
    [-1, 1].forEach(s => K.rod([-HX + .03, CARY - .045, s * .265], [HX - .03, CARY - .045, s * .265], .012, M.steel, g));
    const carr = K.group(g, [x0, CARY, 0]); K.box(.5, .04, .46, M.accent, carr, [P, 0, 0]);
    const plB = K.box(.44, .02, .32, M.accent, carr, [P, 0, 0]), poleB = K.box(.05, 1, .05, M.steel, carr, [P, 0, 0]);
    const crB = y => { plB.position.y = y - CARY - .01; poleB.scale.y = Math.max(.01, y - CARY - .03); poleB.position.y = (y - CARY + .02) / 2; };
    let cx = 0; const car = v => { cx = v; carr.position.x = x0 + v; };
    const Op = (c, y) => [x0 + P + c, boxY(y), 0], ST0 = Op(0, lowY);
    // ramp: hinged at its back edge (z = ZH). Flat it sits under the hatch at yH; tilted by TH it slopes forward down to the bin floor.
    const ZH = -.2, YH = .28, RLn = .46, TH = .33, BFY = .07, BIN = [x0, BFY + .125, .56], ZSTOW = -.58;
    const padM = K.mat(0x3d7a5a, { roughness: .9 });
    const ramp = K.group(g); K.box(.42, .03, RLn, padM, ramp, [0, -.015, RLn / 2]); [-1, 1].forEach(s => K.box(.02, .05, RLn, M.accent, ramp, [s * .22, .01, RLn / 2]));
    const rampSet = (dep, th) => { ramp.position.set(x0, YH, K.lerp(ZH + ZSTOW, ZH, dep)); ramp.rotation.x = th; };
    K.rod([x0 - .26, YH, ZH - .02], [x0 + .26, YH, ZH - .02], .012, M.steel, g);
    // bin behind the front door: floor, glass side walls, back flap, front door in the wall
    K.box(.46, .02, .56, M.steel, g, [x0, BFY - .01, .56]); [-1, 1].forEach(s => K.box(.01, .3, .56, M.glass, g, [x0 + s * .23, BFY + .15, .56]));
    [-1, 1].forEach(s => K.box(.02, .02, .56, M.accent, g, [x0 + s * .23, BFY + .31, .56]));
    // ---- post-box on the front: a glass tower with a top slot, a drop tray, a feed floor into the bay and a pusher ----
    const PXc = x0 + P, PZc = 1.08, TY = .95;
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => K.box(.04, .82, .04, M.dark, g, [PXc + sx * .27, .46, PZc + sz * .21])));
    [-1, 1].forEach(s => K.box(.01, .66, .46, M.glass, g, [PXc + s * .28, .53, PZc])); K.box(.56, .66, .01, M.glass, g, [PXc, .53, PZc + .23]);
    K.box(.56, .03, .06, M.accent, g, [PXc, .87, PZc - .2]); K.box(.56, .03, .06, M.accent, g, [PXc, .87, PZc + .2]); [-1, 1].forEach(s => K.box(.06, .03, .34, M.accent, g, [PXc + s * .25, .87, PZc]));
    K.box(.2, .015, .03, M.yellow, g, [PXc, .886, PZc + .2]);
    K.box(.46, .02, PZc + .2 - .22, M.steel, g, [PXc, .2, (PZc + .2 + .22) / 2]);
    const tray = K.box(.5, .02, .42, M.accent, g, [PXc, TY, PZc]), fp = K.box(.34, .2, .02, M.accent, g, [0, 0, 0]), fr = K.box(.03, .03, 1, M.steel, g, [0, 0, 0]);
    // payload helpers: pose on the ramp (tilt th, distance s from the hinge) and pivoting off its end
    const onRamp = (th, s) => [x0, YH + .125 * Math.cos(th) - s * Math.sin(th), ZH + .125 * Math.sin(th) + s * Math.cos(th)];
    const ZE = ZH + RLn * Math.cos(TH), YE = YH - RLn * Math.sin(TH);
    const pivot = (psi, zf) => [x0, BFY + .15 * Math.sin(psi) + .125 * Math.cos(psi), zf - .15 * Math.cos(psi) + .125 * Math.sin(psi)];
    const mats = k => { d.box.children[0].material = k ? M.cardboard : M.white; nb.children[0].material = k ? M.white : M.cardboard; };
    // BX(inc, out, swapped, tilt): inc = incoming parcel pos, out = outgoing parcel pos ('home' = clipped on the drone). Identity swap after the clip.
    const BX = (inc, out, sw, rz) => {
      mats(sw); const a = sw ? out : inc, b = sw ? inc : out;
      if (a === 'home') K.boxHome(d); else if (a) K.toWorld(ctx, d.box, a); else d.box.visible = false;
      if (b) K.toWorld(ctx, nb, b); else nb.visible = false;
      if (rz) (sw ? nb : d.box).rotation.x = rz;
    };
    const retr = () => { drum.rotation.x = 0; };
    // ---- front face: customer door, status screen ----
    const fd = K.group(g, [x0, .1, HZ + .006]);
    K.box(.5, .04, .02, M.accent, fd, [0, .02, 0]); K.box(.5, .04, .02, M.accent, fd, [0, .44, 0]);
    [-1, 1].forEach(s => K.box(.04, .46, .02, M.accent, fd, [s * .23, .23, 0])); K.box(.42, .38, .006, M.glass, fd, [0, .23, 0]); K.box(.16, .03, .03, M.dark, fd, [0, .37, .02]);
    const scr = K.screen(.3, .16, g, [PXc, .55, PZc + .235], undefined, K.M.ledO.clone()), scrF = scr.children[1];
    K.chargeBar(g, [PXc, .4, PZc + .235], [0, 0, 0], .3).set(.9);
    const stat = ok => scrF.material.emissive.setHex(ok ? 0x2fff8a : 0xff7a1a);
    // ---- revolver drum (B01/E01): axis along x, active chamber on top at pack height, all below the prop plane ----
    const R = .15, DX = .6, Dr = DX - x0, AY = CY - R, drum = K.group(g, [DX, AY, 0]), hs = DX + .15;
    K.cyl(.045, .045, .26, M.accent, drum, [0, 0, 0], [0, 0, Math.PI / 2]);
    [-.115, .115].forEach(x => K.torus(.215, .012, M.steel, drum, [x, 0, 0], [0, Math.PI / 2, 0]));
    K.cyl(.215, .215, .008, M.glass, drum, [.125, 0, 0], [0, 0, Math.PI / 2]);
    [-1, 1].forEach(s => K.box(.03, .05, .2, M.dark, g, [DX + s * .125, DY + .03, 0]));
    K.box(.05, .16, .18, M.white, g, [DX + .225, CY, 0]); K.box(.05, CY - DY - .08, .12, M.dark, g, [DX + .225, (DY + CY - .08) / 2, 0]);
    const cp = k => [0, R * Math.cos(k * Math.PI / 3), -R * Math.sin(k * Math.PI / 3)];
    const lbar = [], lev = [.12, 1, .9, .95, 1, .85];
    for (let k = 0; k < 6; k++) {
      const a = (k + .5) * Math.PI / 3, p = cp(k), rot = [-k * Math.PI / 3, 0, 0];
      K.box(.2, .095, .12, M.glass, drum, p, rot);
      [-.115, .115].forEach(x => K.rod([x, 0, 0], [x, .215 * Math.cos(a), -.215 * Math.sin(a)], .006, M.steel, drum));
      const bg = K.group(drum, [.14, p[1], p[2]], rot); lbar.push(K.chargeBar(bg, [0, 0, 0], [0, Math.PI / 2, 0], .11));
      if (k !== 0 && k !== 1) K.cassette(drum, p).rotation.set(...rot);
    }
    const inDrum = (o, k) => { drum.add(o); o.position.set(...cp(k)); o.rotation.set(-k * Math.PI / 3, 0, 0); o.visible = true; };
    const hg = K.group(g), hh = K.box(.03, .05, .05, M.accent, hg, [0, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [0, CY, 0]);
    const H = x => { hh.position.x = x; span(hr, x, DX + .2); };
    const L = x => lbar.forEach((b, i) => b.set(i === 0 ? x : lev[i]));
    const S = o => {
      o = Object.assign({ sw: 0, blow: 0, bars: 0, led: 0, hatch: 0, ok: 0, car: 0, crB: lowY, door: 0, dep: 0, th: 0, fz: null, ty: TY }, o);
      sweep(o.sw); blow(o.blow, o.blow > 0 && o.blow < 1); const p = place(o.bars); ledAll(o.led); hatch(o.hatch); car(o.car); crB(o.crB); stat(o.ok); fd.rotation.x = 1.5 * o.door; rampSet(o.dep, o.th); tray.position.y = o.ty; d.box.userData.free = 0;
      fp.visible = fr.visible = o.fz != null; if (o.fz != null) { fp.position.set(PXc, boxY(lowY), o.fz + .18); const z1 = PZc + .26; fr.scale.z = z1 - (o.fz + .18); fr.position.set(PXc, boxY(lowY), (z1 + o.fz + .18) / 2); }
      return p;
    };
    const A = { sw: 1 }, B = Object.assign({}, A, { bars: 1, led: 1 }), E = Object.assign({}, B, { car: -P });
    const XS = u => ({}), outBox = () => BX(BIN, 'home', 1);
    const PRE = () => BX('home', ST0, 0);
        return {
      reset() { S({}); BX('home', ST0, 0); retr(); inDrum(spare, 1); H(hs); L(.02); },
      steps: [
        { t: 'Approach', c: 'The drone flies in. A customer posts the outgoing parcel in the top slot; the tray lowers it and a pusher feeds it into the bay.', d: 2.6, f: u => {
          const fall = K.seg(u, .1, .4), feed = K.seg(u, .5, .85), ty = K.lerp(TY, .2, fall), z = K.lerp(PZc, 0, feed), on = u > .06;
          S({ fz: u > .45 && u < .88 ? z : null, ty: u > .45 ? .2 : ty }); BX('home', on ? [PXc, ty + .01 + .125, z] : null, 0); K.approach(d, deckOff, u * .6, undefined, P0.ry); } },
        { t: 'Self-clean', c: 'A brush sweeps the sand off the deck and air-knives blow the contacts clean.', d: 3.2, f: u => { S({ sw: K.clamp(u / .65), blow: K.clamp((u - .4) / .6) }); PRE(); K.approach(d, deckOff, .6, undefined, P0.ry); d.root.position.y += .02 * Math.sin(u * 12); } },
        { t: 'Land', c: 'Clean deck: the drone lands a little off centre and crooked.', d: 1.6, f: u => { S(A); PRE(); K.approach(d, deckOff, .6 + .4 * u, undefined, P0.ry); } },
        { t: 'Push-bars', c: 'Four push-bars close, centre the skids and clamp the drone.', d: 2.0, f: u => { const p = S({ sw: 1, bars: K.seg(u, 0, 1), led: u > .95 ? 1 : 0 }); PRE(); K.dronePose(d, [x0 + p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); } },
        { t: 'Chute drop', c: 'Hatch opens and the padded ramp slides under it. The parcel is released onto it, the ramp tilts and the parcel slides into the locked bin.', d: 3.4, f: u => {
          const dep = K.seg(u, .06, .24), drop = K.seg(u, .26, .36), th = TH * K.seg(u, .4, .48) * (1 - K.seg(u, .8, .88)), sl = K.seg(u, .48, .66), pv = K.seg(u, .66, .78), go = K.seg(u, .78, .86), back = 1 - K.seg(u, .9, 1);
          const dp = u < .9 ? dep : dep * back; let inc, rz = 0;
          if (u < .26) inc = 'home';
          else if (u < .4) { inc = [x0, K.lerp(DY + .175, YH + .125, drop), 0]; }
          else if (u < .48) { inc = onRamp(th, .2); rz = th; }
          else if (u < .66) { inc = onRamp(TH, K.lerp(.2, RLn, sl)); rz = TH; }
          else if (u < .78) { const psi = TH * (1 - pv), e = onRamp(TH, RLn), f2 = [x0, BFY + .125 + .05, ZE + .2]; inc = [x0, K.lerp(e[1], f2[1], pv), K.lerp(e[2], f2[2], pv)]; rz = psi; }
          else { inc = [x0, BFY + .125, K.lerp(ZE + .2, BIN[2], go)]; }
          S(Object.assign({}, B, { hatch: K.seg(u, 0, .12), dep: dp, th })); hold(); if ((u >= .26 && u < .36) || (u >= .66 && u < .78)) { d.box.userData.free = 1; } BX(inc, ST0, 0, rz); } },
        { t: 'Feed and clip', c: 'The ramp is stowed. The carriage slides under the hatch and lifts the outgoing parcel into the clips.', d: 2.4, f: u => {
          const cxv = -P * K.seg(u, 0, .3), y = u < .6 ? K.lerp(lowY, upY, K.seg(u, .36, .6)) : K.lerp(upY, lowY, K.seg(u, .72, 1));
          S(Object.assign({}, B, { hatch: 1, car: cxv, crB: y })); hold(); BX(BIN, u < .6 ? Op(cxv, y) : 'home', u >= .6 ? 1 : 0); } },
        { t: 'Pull pack', c: 'Hatch closes. A hook rod pulls the old battery into the empty drum chamber.', d: 1.8, f: u => {
          S(Object.assign({}, E, { hatch: 1 - K.seg(u, 0, .25) }, XS(u))); hold(); outBox(); retr(); L(.02); const a = K.seg(u, 0, .4), s = Dr * K.seg(u, .4, 1);
          K.casSlide(d, s); H(u < .4 ? K.lerp(hs, x0 + .125, a) : x0 + s + .125); } },
        { t: 'Index', c: 'The drum clicks one chamber round and a charged pack lines up.', d: 1.4, f: u => {
          S(E); hold(); outBox(); H(K.lerp(DX + .125, DX + .17, K.seg(u, 0, .25))); drum.rotation.x = Math.PI / 3 * K.seg(u, .3, 1); inDrum(d.cas, 0); L(.12); } },
        { t: 'Push in', c: 'The rod pushes the fresh battery home and the status light turns green.', d: 1.8, f: u => {
          S(Object.assign({}, E, {}, { ok: u > .8 ? 1 : 0 })); hold(); outBox(); drum.rotation.x = Math.PI / 3; inDrum(d.cas, 0); L(.12);
          const s = Dr * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(DX + .17, DX + .125, K.seg(u, 0, .15)) : u < .75 ? x0 + s + .125 : K.lerp(x0 + .125, DX + .17, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); inDrum(spare, 0); } else K.toWorld(ctx, spare, [x0 + s, CY, 0]); } },
        { t: 'Release and lift-off', c: 'The customer opens the bin and takes the parcel. Bars release; the drone leaves with a fresh battery and a new parcel.', d: 3.2, f: u => {
          S(Object.assign({}, E, { bars: 1 - K.seg(u, 0, .3), led: u < .1 ? 1 : 0, ok: 1 }, { door: K.seg(u, .1, .35) - K.seg(u, .75, .95) })); BX(u < .5 ? BIN : null, 'home', 1); drum.rotation.x = Math.PI / 3; inDrum(spare, 0); H(DX + .17); L(.12 + .3 * u);
          const v = K.clamp((u - .25) / .75); K.depart(d, deck, v); d.spin = K.seg(u, .1, .35); } },
      ]
    };
  }
});
