// K01 - "Long Low Box": variant of V01 (V1 Cube). V01 stretched into a 2.2 x 1.3 m box that is only 1.0 m high, with a long parcel bay that holds a second waiting parcel.
DL.add({
  id: 'K01', fam: 'K', round: 4, from: ['V01', 'A02', 'G02', 'B01', 'C06'], name: "Long Low Box",
  tag: "V01 stretched into a 2.2 x 1.3 m box that is only 1.0 m high, with a long parcel bay that holds a second waiting parcel.",
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 3, cost: 2150, turn: 50,
  foot: [2.2, 1.3], h: 1.0, person: [-1.75, -0.5],
  poc: "Long plywood box with a hand-pulled broom, four wooden bars, a hand-spun printed drum and a person swapping boxes through the front window.",
  pros: ["Low and calm: only 1.0 m high, easy to carry in and hide on a roof", "Long bay keeps a second parcel waiting beside the swap", "Revolver sits at the far end, well away from the landing area"],
  cons: ["Twice the footprint of the cube: 2.9 square metres", "Hook rod pulls the pack almost a metre, so the swap is slower", "Longer rails and carriage to keep straight and clean"],
  hero: .72, cam: [4.4, 2.5, 4.8], look: [-0.1, 0.65, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    // ---- variant parameters ----
    const HX = 1.1, HZ = .65, HT = 1.0, FR = 'ends', GL = 1, UP = 0, LID = 0, UD = 0, NCH = 6, SKEL = FR === 'skel', Q2 = 1;
    const P = .44, CW = .44, x0 = -.35, DY = .62, CARY = DY - .5, DX = .6, HO = .225, DW = .5, DOORX = x0 - P + .02, SCRX = .3;
    const BZ = .6, BX0 = .57, P0 = { x: .06, z: -.04, ry: .06 }, RL = 1.2, RZ = 1.2, GZ = -.585, DURF = 1;
    const CY = DY + V.cas.y, deck = [x0, DY, 0], deckOff = [x0 + P0.x, DY, P0.z], FZ = HZ + .006, XC = x0 - .14;
    const lowY = CARY + .09, upY = DY + .04, boxY = y => y + .135;
    const g = K.group(world), spare = K.cassette(world), nb = K.parcel(world, [0, 0, 0], M.cardboard);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    // ---- frame, floor, walls ----
    const pw = SKEL ? .035 : .05, pm = SKEL ? M.alu : M.dark;
    K.box(2 * HX, .05, 2 * HZ, SKEL ? M.dark : M.concrete, g, [0, .025, 0]);
    if (FR === 'low') {
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => { K.box(.06, DY - .06, .06, M.dark, g, [sx * (HX - .03), (DY - .06) / 2 + .0, sz * (HZ - .03)]); K.sphere(.016, M.ledB, g, [sx * (HX - .03), DY + .02, sz * (HZ - .03)], 8); }));
      [-1, 1].forEach(s => { K.box(2 * HX, .04, .04, M.accent, g, [0, DY - .08, s * (HZ - .02)]); K.box(.04, .04, 2 * HZ - .08, M.accent, g, [s * (HX - .02), DY - .08, 0]); });
    } else {
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => { K.box(pw, HT, pw, pm, g, [sx * (HX - pw / 2), HT / 2, sz * (HZ - pw / 2)]); K.sphere(.016, M.ledB, g, [sx * (HX - .025), HT, sz * (HZ - .025)], 8); }));
      if (FR === 'full' || FR === 'skel') [-1, 1].forEach(s => { K.box(2 * HX, pw, pw, M.accent, g, [0, HT - pw / 2, s * (HZ - pw / 2)]); K.box(pw, pw, 2 * HZ - 2 * pw, M.accent, g, [s * (HX - pw / 2), HT - pw / 2, 0]); });
      if (FR === 'ends') [-1, 1].forEach(s => K.box(pw, pw, 2 * HZ - 2 * pw, M.accent, g, [s * (HX - pw / 2), HT - pw / 2, 0]));
      if (FR === 'corner' || FR === 'ends') [-1, 1].forEach(sx => [-1, 1].forEach(sz => { K.box(.24, pw, pw, M.accent, g, [sx * (HX - .12), HT - pw / 2, sz * (HZ - pw / 2)]); if (FR === 'corner') K.box(pw, pw, .24, M.accent, g, [sx * (HX - pw / 2), HT - pw / 2, sz * (HZ - .12)]); }));
      [-1, 1].forEach(s => K.box(2 * HX - .1, .03, .03, M.dark, g, [0, DY + .2, s * (HZ - .025)]));
    }
    if (SKEL) {
      [-1, 1].forEach(s => { K.box(2 * HX, .04, .04, M.alu, g, [0, DY - .03, s * (HZ - .02)]); K.box(.04, .04, 2 * HZ - .08, M.alu, g, [s * (HX - .02), DY - .03, 0]); });
      [-1, 1].forEach(s => { K.rod([-HX + .03, .06, -(HZ - .02)], [HX - .03, DY - .06, -(HZ - .02)], .007, M.alu, g); K.rod([HX - .03, .06, -(HZ - .02)], [-HX + .03, DY - .06, -(HZ - .02)], .007, M.alu, g); K.rod([s * (HX - .02), .06, -HZ + .03], [s * (HX - .02), DY - .06, HZ - .03], .007, M.alu, g); });
      [-1, 1].forEach(s => K.rod([s * (HX - .02), .06, HZ - .03], [s * (HX - .02), DY - .06, -HZ + .03], .007, M.alu, g));
    }
    if (GL) {
      [-1, 1].forEach(s => K.box(.01, DY - .06, 2 * HZ - .1, M.glass, g, [s * (HX - .005), DY / 2, 0])); K.box(2 * HX - .1, DY - .06, .01, M.glass, g, [0, DY / 2, -(HZ - .005)]);
      const xl = DOORX + DW / 2; K.box(HX - .025 - xl, DY - .06, .01, M.glass, g, [(xl + HX - .025) / 2, DY / 2, HZ - .005]);
    }
    if (UP) {
      const uh = HT - DY - .06, uy = (HT + DY) / 2 - .01;
      [-1, 1].forEach(s => K.box(.01, uh, 2 * HZ - .1, M.glass, g, [s * (HX - .005), uy, 0])); [-1, 1].forEach(s => K.box(2 * HX - .1, uh, .01, M.glass, g, [0, uy, s * (HZ - .005)]));
    }
    // ---- deck with hatch hole under the drone (and a pack slot when the drum is under the deck) ----
    const t = .06, hx = .24, hz = .17;
    [-1, 1].forEach(s => K.box(2 * HX, t, HZ - hz, M.alu, g, [0, DY - t / 2, s * (hz + HZ) / 2]));
    const seg3 = (a, b, zh) => { if (b - a > .001) K.box(b - a, t, 2 * zh, M.alu, g, [(a + b) / 2, DY - t / 2, 0]); };
    seg3(-HX, x0 - hx, hz);
    if (!UD) seg3(x0 + hx, HX, hz);
    else { const sx0 = DX - .13, sx1 = DX + .13, sz = .11; seg3(x0 + hx, sx0, hz); seg3(sx1, HX, hz); [-1, 1].forEach(s => K.box(sx1 - sx0, t, hz - sz, M.alu, g, [DX, DY - t / 2, s * (hz + sz) / 2])); [-1, 1].forEach(s => { K.box(.28, .012, .02, M.accent, g, [DX, DY + .006, s * (sz + .01)]); K.box(.02, .012, 2 * sz, M.accent, g, [DX + s * .14, DY + .006, 0]); }); }
    K.marker(.26, g, [-HX + .2, DY, HZ - .3]);
    // ---- push-bars (A02) ----
    const mkBar = (len, w, par, pos) => { const b = K.group(par, pos); K.box(len, .05, w, M.accent, b, [0, .025, 0]); K.box(len, .01, w + .005, M.rubber, b, [0, .008, 0]); b.userData.led = K.sphere(.013, M.ledO.clone(), b, [len / 2 - .05, .056, 0], 8); return b; };
    const zb = [1, -1].map(s => { const b = mkBar(.9, .03, g, [x0, DY, s * BZ]); K.box(.6, .02, .008, M.yellow, b, [0, .03, -s * .0115]); K.box(.62, .02, .025, M.steel, b, [0, .095, -s * .0115]); return b; });
    const xb = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => { const b = mkBar(.06, .06, g, [x0 + sx * BX0, DY, sz * .27]); b.rotation.y = 0; return { sx, sz, b }; });
    xb.forEach(o => { o.b.children[0].scale.x = 1; });
    const place = c => {
      const bz = K.lerp(BZ, .277, c), bx = K.lerp(BX0, .32, c), gz = bz - .277, gx = bx - .32 + .02;
      zb[0].position.z = bz; zb[1].position.z = -bz; xb.forEach(o => { o.b.position.x = x0 + o.sx * bx; });
      return [K.clamp(P0.x, -gx, gx), K.clamp(P0.z, -gz, gz), P0.ry * (1 - K.seg(c, .2, 1))];
    };
    const ledAll = k => zb.concat(xb.map(o => o.b)).forEach(b => b.userData.led.material.emissive.setHex(k ? 0x2fff8a : 0xff7a1a));
    // ---- self-cleaning deck (G02) ----
    K.box(RL, .008, .07, M.dark, g, [XC, DY + .004, GZ]);
    [XC - RL / 2, XC + RL / 2].forEach(x => K.box(.02, .012, RZ, M.steel, g, [x, DY + .006, 0]));
    const sw = K.group(world), roll = K.group(sw, [0, DY + .055, 0]);
    K.cyl(.035, .035, RL, M.dark, roll, [XC, 0, 0], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; K.box(RL, .05, .012, M.yellow, roll, [XC, Math.sin(a) * .055, Math.cos(a) * .055], [Math.PI / 2 - a, 0, 0]); }
    [XC - RL / 2, XC + RL / 2].forEach(x => K.box(.04, .12, .05, M.dark, sw, [x, DY + .06, 0]));
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const grains = []; for (let i = 0; i < 90; i++) grains.push({ m: K.box(.035, .01, .03, sandM, world, [0, 0, 0]), x: XC - .43 * RL + rnd() * .88 * RL, z: -.46 + rnd() * .9, r: rnd() * 3 });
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
      dust.forEach((q, i) => { q.m.position.set(x0 + q.x + (i % 2 ? 1 : -1) * .5 * b, DY + .045 + .12 * Math.sin(b * Math.PI), q.s * (BZ - .01 - .1 * b)); q.m.visible = on && b < .97; });
    };
    // ---- sliding two-piece roof (K05) ----
    let lidSet = () => { };
    if (LID) {
      const lp = [-1, 1].map(s => { const p = K.group(g, [s * .385, HT + .05, 0]); K.box(.77, .04, 1.62, M.white, p, [0, 0, 0]); K.box(.7, .01, .02, M.accent, p, [0, .025, .3]); K.box(.7, .01, .02, M.accent, p, [0, .025, -.3]); K.sphere(.015, M.ledB, p, [-s * .3, .03, .7], 8); return p; });
      [-1, 1].forEach(s => K.box(3.7, .03, .05, M.dark, g, [0, HT + .02, s * .79]));
      lidSet = o => lp.forEach((p, i) => { p.position.x = (i ? 1 : -1) * (.385 + .9 * o); });
    }
    // ---- shuttle (C06): hatch doors, two lift cradles on a sliding carriage ----
    const dl = K.box(.48, .02, .17, M.steel, g, [x0, DY - .09, -.085]), dr = K.box(.48, .02, .17, M.steel, g, [x0, DY - .09, .085]);
    const hatch = o => { dl.position.z = -.085 - .2 * o; dr.position.z = .085 + .2 * o; };
    [-1, 1].forEach(s => K.rod([-HX + .03, CARY - .045, s * .34], [HX - .03, CARY - .045, s * .34], .012, M.steel, g));
    const carr = K.group(g, [x0, CARY, 0]); K.box(P + CW, .04, .46, M.accent, carr, [P / 2, 0, 0]);
    const mkCr = x => { const pl = K.box(CW, .02, .32, M.accent, carr, [x, 0, 0]); const pole = K.box(.05, 1, .05, M.steel, carr, [x, 0, 0]); return y => { pl.position.y = y - CARY - .01; pole.scale.y = Math.max(.01, y - CARY - .03); pole.position.y = (y - CARY + .02) / 2; }; };
    const crA = mkCr(0), crB = mkCr(P); let cx = 0; const car = v => { cx = v; carr.position.x = x0 + v; };
    const mats = k => { d.box.children[0].material = k ? M.cardboard : M.white; nb.children[0].material = k ? M.white : M.cardboard; };
    if (Q2) { const qx = x0 + 2 * P + .06; K.parcel(g, [qx, boxY(lowY), 0], M.cardboard); K.box(.44, .02, .32, M.accent, g, [qx, lowY - .01, 0]); [-1, 1].forEach(a => [-1, 1].forEach(b => K.box(.04, lowY - .06, .04, M.steel, g, [qx + a * .19, (lowY + .05) / 2 - .01, b * .13]))); }
    // ---- front face: customer door, status screen ----
    const fd = K.group(g, [DOORX, CARY - .02, FZ]);
    K.box(DW, .04, .02, M.accent, fd, [0, .02, 0]); K.box(DW, .04, .02, M.accent, fd, [0, .44, 0]);
    [-1, 1].forEach(s => K.box(.04, .46, .02, M.accent, fd, [s * (DW / 2 - .02), .23, 0])); K.box(DW - .08, .38, .006, M.glass, fd, [0, .23, 0]); K.box(.16, .03, .03, M.dark, fd, [0, .37, .02]);
    if (SKEL) K.box(.36, .24, .01, M.dark, g, [SCRX, CARY + .12, FZ - .012]);
    const scr = K.screen(.3, .16, g, [SCRX, CARY + .18, FZ], undefined, K.M.ledO.clone()), scrF = scr.children[1];
    K.chargeBar(g, [SCRX, CARY + .05, FZ], [0, 0, 0], .3).set(.9);
    const stat = ok => scrF.material.emissive.setHex(ok ? 0x2fff8a : 0xff7a1a);
    // ---- revolver drum (B01/E01) ----
    const R = .15, AY = UD ? DY - .3 : CY - R, chY = AY + R, ST = 2 * Math.PI / NCH, drum = K.group(g, [DX, AY, 0]), hs = DX + .15, Dr = DX - x0;
    K.cyl(.045, .045, .26, M.accent, drum, [0, 0, 0], [0, 0, Math.PI / 2]);
    [-.115, .115].forEach(x => K.torus(.215, .012, M.steel, drum, [x, 0, 0], [0, Math.PI / 2, 0]));
    K.cyl(.215, .215, .008, M.glass, drum, [.125, 0, 0], [0, 0, Math.PI / 2]);
    if (!UD) {
      [-1, 1].forEach(s => K.box(.03, .05, .2, M.dark, g, [DX + s * .125, DY + .03, 0]));
      K.box(.05, .16, .18, M.white, g, [DX + HO, CY, 0]); K.box(.05, CY - DY - .08, .12, M.dark, g, [DX + HO, (DY + CY - .08) / 2, 0]);
    } else {
      [-1, 1].forEach(s => K.box(.03, DY - .06 - AY, .12, M.dark, g, [DX + s * .135, (AY + DY - .06) / 2, 0]));
      K.box(.05, .16, .18, M.white, g, [DX + .225, DY + V.cas.y, 0]); K.box(.05, V.cas.y - .08, .12, M.dark, g, [DX + .225, DY + (V.cas.y - .08) / 2 + .04, 0]);
    }
    const cp = k => [0, R * Math.cos(k * ST), -R * Math.sin(k * ST)];
    const lbar = [], lev = NCH === 6 ? [.12, 1, .9, .95, 1, .85] : [.12, 1, .9, .95];
    for (let k = 0; k < NCH; k++) {
      const a = (k + .5) * ST, p = cp(k), rot = [-k * ST, 0, 0];
      K.box(.2, .095, .12, M.glass, drum, p, rot);
      [-.115, .115].forEach(x => K.rod([x, 0, 0], [x, .215 * Math.cos(a), -.215 * Math.sin(a)], .006, M.steel, drum));
      const bg = K.group(drum, [.14, p[1], p[2]], rot); lbar.push(K.chargeBar(bg, [0, 0, 0], [0, Math.PI / 2, 0], .11));
      if (k !== 0 && k !== 1) K.cassette(drum, p).rotation.set(...rot);
    }
    const inDrum = (o, k) => { drum.add(o); o.position.set(...cp(k)); o.rotation.set(-k * ST, 0, 0); o.visible = true; };
    const hg = K.group(g), hh = K.box(.03, .05, .05, M.accent, hg, [0, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [0, CY, 0]);
    const H = x => { hh.position.x = x; span(hr, x, DX + .2); };
    const L = x => lbar.forEach((b, i) => b.set(i === 0 ? x : lev[i]));
    const bxA = () => K.toWorld(ctx, d.box, [x0 + cx, boxY(lowY), 0]), nbAt = (x, y) => K.toWorld(ctx, nb, [x0 + x, boxY(y), 0]);
    const S = o => {
      o = Object.assign({ sw: 0, blow: 0, bars: 0, led: 0, hatch: 0, car: 0, crA: lowY, crB: lowY, mats: 0, door: 0, ok: 0, lid: 1 }, o);
      sweep(o.sw); blow(o.blow, o.blow > 0 && o.blow < 1); const p = place(o.bars); ledAll(o.led); hatch(o.hatch); car(o.car); crA(o.crA); crB(o.crB); mats(o.mats);
      lidSet(o.lid); fd.rotation.x = 1.5 * o.door; stat(o.ok); return p;
    };
    const A = { sw: 1 }, B = Object.assign({}, A, { bars: 1, led: 1, lid: 0 });
    const C = Object.assign({}, B, { hatch: 1, car: -P }), E = Object.assign({}, B, { car: -P, mats: 1 });
    const outBox = () => { K.boxHome(d); nbAt(-P, lowY); };
    const retr = () => { drum.rotation.x = 0; };
    const pullPack = UD ? { t: 'Pull pack', c: '', d: 2.2, f: u => {
      S(Object.assign({}, E, { hatch: 1 - K.seg(u, 0, .25) })); hold(); outBox(); retr(); L(.02);
      const a = K.seg(u, 0, .3), s = Dr * K.seg(u, .3, .7), dn = K.seg(u, .72, 1);
      H(u < .3 ? K.lerp(hs, x0 + .125, a) : x0 + s + .125);
      if (u < .72) K.casSlide(d, s); else K.toWorld(ctx, d.cas, [DX, K.lerp(CY, chY, dn), 0]);
    } } : { t: 'Pull pack', c: '', d: 1.8, f: u => {
      S(Object.assign({}, E, { hatch: 1 - K.seg(u, 0, .25) })); hold(); outBox(); retr(); L(.02); const a = K.seg(u, 0, .4), s = Dr * K.seg(u, .4, 1);
      K.casSlide(d, s); H(u < .4 ? K.lerp(hs, x0 + .125, a) : x0 + s + .125); } };
    const pushIn = UD ? { t: 'Push in', c: '', d: 2.2, f: u => {
      S(Object.assign({}, E, { door: K.seg(u, .5, .8) })); hold(); outBox(); drum.rotation.x = ST; inDrum(d.cas, 0); L(.12);
      const rise = K.seg(u, 0, .28), s = Dr * (1 - K.seg(u, .32, .8)), y = K.lerp(chY, CY, rise);
      H(u < .3 ? K.lerp(DX + .17, DX + .125, K.seg(u, .22, .3)) : u < .8 ? x0 + s + .125 : K.lerp(x0 + .125, DX + .17, K.seg(u, .8, 1)));
      if (u >= 1) { K.casHome(d); inDrum(spare, 0); } else K.toWorld(ctx, spare, [x0 + s, y, 0]);
    } } : { t: 'Push in', c: '', d: 1.8, f: u => {
      S(Object.assign({}, E, { door: K.seg(u, .2, .5) })); hold(); outBox(); drum.rotation.x = ST; inDrum(d.cas, 0); L(.12);
      const s = Dr * (1 - K.seg(u, .15, .75));
      H(u < .15 ? K.lerp(DX + .17, DX + .125, K.seg(u, 0, .15)) : u < .75 ? x0 + s + .125 : K.lerp(x0 + .125, DX + .17, K.seg(u, .75, 1)));
      if (u >= 1) { K.casHome(d); inDrum(spare, 0); } else K.toWorld(ctx, spare, [x0 + s, CY, 0]); } };
    const steps = [
      { t: 'Approach', c: '', d: 2.2, f: u => { S({}); nbAt(P, lowY); K.approach(d, deckOff, u * .6, undefined, P0.ry); } },
      { t: 'Self-clean', c: '', d: 3.2, f: u => { S({ sw: K.clamp(u / .65), blow: K.clamp((u - .4) / .6) }); nbAt(P, lowY); K.approach(d, deckOff, .6, undefined, P0.ry); d.root.position.y += .02 * Math.sin(u * 12); } },
      { t: 'Land', c: '', d: 1.6, f: u => { S(A); nbAt(P, lowY); K.approach(d, deckOff, .6 + .4 * u, undefined, P0.ry); } },
      { t: 'Push-bars', c: '', d: 2.0, f: u => { const p = S({ sw: 1, bars: K.seg(u, 0, 1), led: u > .95 ? 1 : 0, lid: 1 - K.seg(u, .3, 1) }); nbAt(P, lowY); K.dronePose(d, [x0 + p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); } },
      { t: 'Parcel out', c: '', d: 2.0, f: u => {
        const y = u < .45 ? K.lerp(lowY, upY, K.seg(u, .1, .45)) : K.lerp(upY, lowY, K.seg(u, .5, 1));
        S(Object.assign({}, B, { hatch: K.seg(u, 0, .2), crA: y })); hold(); nbAt(P, lowY);
        if (u < .47) K.boxHome(d); else K.toWorld(ctx, d.box, [x0, boxY(y), 0]); } },
      { t: 'Shuttle', c: '', d: 1.0, f: u => { S(Object.assign({}, C, { car: -P * K.seg(u, 0, 1) })); hold(); bxA(); nb.position.x = x0 + cx + P; nb.position.y = boxY(lowY); } },
      { t: 'Clip on', c: '', d: 1.4, f: u => {
        const y = u < .7 ? K.lerp(lowY, upY, K.seg(u, 0, .7)) : K.lerp(upY, lowY, K.seg(u, .75, 1)); S(Object.assign({}, C, { crB: y, mats: u >= .72 ? 1 : 0 })); hold(); bxA();
        if (u >= .72) { K.boxHome(d); nbAt(-P, lowY); } else nbAt(0, y); nb.position.x = x0 + cx + P; if (u >= .72) nb.position.set(x0 + cx, boxY(lowY), 0); } },
      pullPack,
      { t: 'Index', c: '', d: 1.4, f: u => {
        S(E); hold(); outBox(); H(K.lerp(DX + .125, DX + .17, K.seg(u, 0, .25))); drum.rotation.x = ST * K.seg(u, .3, 1); inDrum(d.cas, 0); L(.12); } },
      pushIn,
      { t: 'Release and lift-off', c: '', d: 3.2, f: u => {
        S(Object.assign({}, E, { bars: 1 - K.seg(u, 0, .3), led: u < .1 ? 1 : 0, door: 1 - K.seg(u, .15, .4), ok: 1, lid: K.seg(u, 0, .25) })); outBox(); nb.visible = u < .15; drum.rotation.x = ST; inDrum(spare, 0); H(DX + .17); L(.12 + .3 * u);
        const v = K.clamp((u - .25) / .75); K.depart(d, deck, v); d.spin = K.seg(u, .1, .35); } },
    ];
    const CAPS = ["The drone flies in and hovers above the dock.", "While it hovers, a brush sweeps sand into a gutter and air-knives blow the contacts clean.", "Clean deck: the drone lands, a little off centre and crooked.", "Four push-bars close, centre the skids to the millimetre and clamp.", "Hatch opens. A cradle takes the parcel down into the long bay; a second parcel waits in the queue.", "The shuttle slides along the long bay: the outgoing box moves under the hatch.", "The second cradle lifts the outgoing box and clips it to the drone.", "The hatch closes. A hook rod pulls the old pack the whole way along the box into the empty chamber.", "The drum clicks one chamber round and a charged pack lines up.", "The rod pushes the fresh pack all the way back. The customer opens the front door.", "The customer takes the box. Bars release and the drone leaves with a fresh pack and parcel."];
    steps.forEach((s, i) => { s.c = CAPS[i]; if (s.t === 'Parcel out' || s.t === 'Clip on') s.d *= DURF; });
    return {
      reset() { S({}); nbAt(P, lowY); retr(); inDrum(spare, 1); H(hs); L(.02); },
      steps
    };
  }
});
