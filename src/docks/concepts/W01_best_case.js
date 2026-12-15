// W01 - V1 Best Case. Round 5 headline concept: K01 long low box + K18 roof winch + K16 padded chute + K13 side lockers + V01/B01 six-pack revolver drum.
DL.add({
  id: 'W01', fam: 'W', round: 5, from: ['K01', 'K18', 'K16', 'K13', 'V01', 'B01'], name: 'V1 Best Case',
  tag: "Combines the four loved variants: long low box, winch, padded chute and front lockers, plus the six-pack revolver drum.",
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 4, cost: 2450, turn: 52,
  foot: [2.2, 1.6], h: 1.0, person: [-2.0, -1.2],
  poc: "Long plywood box with hand-pulled broom, four wooden push-bars, a hand-spun printed drum, a hand-cranked winch, a foam-lined hinged ramp and four latched locker doors.",
  pros: ["Drone never moves: it stays clamped while winch, chute and drum do the work", "Four lockers on the long face serve several customers without staff", "Low 1.0 m body (2.2 x 1.6 m) is easy to carry in, hide on a roof and service"],
  cons: ["Most parts of any V1 variant: winch, sliding ramp, shelf carriage, drum and four locker doors", "Parcel is limited to the 0.40 x 0.25 x 0.30 m box and a gentle 19 degree slide", "Costs about 78 000 euro to build, so it is a headline, not a first prototype"],
  hero: .76, cam: [3.6, 3.2, 5.6], look: [0, .5, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const HX = 1.1, HZ = .8, HT = 1.0, NCH = 6;
    const x0 = -.43, DY = .68, CY = DY + V.cas.y, deck = [x0, DY, 0], P0 = { x: .06, z: -.04, ry: .06 }, deckOff = [x0 + P0.x, DY, P0.z];
    const BZ = .6, BX0 = .57, RL = 1.2, RZ = 1.2, GZ = -.585, XC = x0 - .1, FZ = HZ + .006;
    const g = K.group(world), spare = K.cassette(world), nb = K.parcel(world, [0, 0, 0], M.cardboard);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    // ---- floor, frame, glass ----
    const pw = .05;
    K.box(2 * HX, .05, 2 * HZ, M.concrete, g, [0, .025, 0]);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { K.box(pw, HT, pw, M.dark, g, [sx * (HX - pw / 2), HT / 2, sz * (HZ - pw / 2)]); K.sphere(.016, M.ledB, g, [sx * (HX - .025), HT, sz * (HZ - .025)], 8); }));
    [-1, 1].forEach(s => K.box(pw, pw, 2 * HZ - 2 * pw, M.accent, g, [s * (HX - pw / 2), HT - pw / 2, 0]));
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => K.box(.24, pw, pw, M.accent, g, [sx * (HX - .12), HT - pw / 2, sz * (HZ - pw / 2)])));
    [-1, 1].forEach(s => K.box(2 * HX - .1, .03, .03, M.dark, g, [0, DY + .2, s * (HZ - .025)]));
    [-1, 1].forEach(s => K.box(.01, DY - .06, 2 * HZ - .1, M.glass, g, [s * (HX - .005), DY / 2, 0])); K.box(2 * HX - .1, DY - .06, .01, M.glass, g, [0, DY / 2, -(HZ - .005)]);
    // ---- deck with hatch hole under the drone ----
    const t = .06, hx = .30, hz = .17;
    [-1, 1].forEach(s => K.box(2 * HX, t, HZ - hz, M.alu, g, [0, DY - t / 2, s * (hz + HZ) / 2]));
    K.box(HX + x0 - hx, t, 2 * hz, M.alu, g, [(-HX + x0 - hx) / 2, DY - t / 2, 0]); K.box(HX - x0 - hx, t, 2 * hz, M.alu, g, [(HX + x0 + hx) / 2, DY - t / 2, 0]);
    K.marker(.26, g, [-HX + .2, DY, HZ - .3]);
    // ---- push-bars (A02) ----
    const mkBar = (len, w, par, pos) => { const b = K.group(par, pos); K.box(len, .05, w, M.accent, b, [0, .025, 0]); K.box(len, .01, w + .005, M.rubber, b, [0, .008, 0]); b.userData.led = K.sphere(.013, M.ledO.clone(), b, [len / 2 - .05, .056, 0], 8); return b; };
    const zb = [1, -1].map(s => { const b = mkBar(.9, .03, g, [x0, DY, s * BZ]); K.box(.6, .02, .008, M.yellow, b, [0, .03, -s * .0115]); K.box(.62, .02, .025, M.steel, b, [0, .095, -s * .0115]); return b; });
    const xb = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => ({ sx, sz, b: mkBar(.06, .06, g, [x0 + sx * BX0, DY, sz * .27]) }));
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
    // ---- hatch doors (just under the deck) ----
    const HDY = DY - .075;
    const dl = K.box(.6, .02, .17, M.steel, g, [x0, HDY, -.085]), dr = K.box(.6, .02, .17, M.steel, g, [x0, HDY, .085]);
    const hatch = o => { dl.position.z = -.085 - .2 * o; dr.position.z = .085 + .2 * o; };
    // ---- bay: shelf carriage with a lift plate (the waiting outgoing parcel rides on it), hinged padded ramp (K16), two-cable winch with side hooks (K18) ----
    const hp = .125, LT0 = .125, LTU = DY + .04, P = .55, lpos = (lt, cv) => [x0 + P + (cv || 0), lt + hp + .005, 0];
    [-1, 1].forEach(s => K.box(2 * HX - .1, .03, .04, M.steel, g, [0, .065, s * .235]));
    const carr = K.group(g, [x0, 0, 0]); K.box(.5, .03, .46, M.accent, carr, [P, .09, 0]);
    const plate = K.box(.40, .02, .30, M.accent, carr, [P, 0, 0]), pole = K.box(.06, 1, .06, M.steel, carr, [P, 0, 0]);
    const lift = lt => { plate.position.y = lt - .01; pole.scale.y = Math.max(.01, lt - .125); pole.position.y = .105 + (lt - .125) / 2; };
    let cx = 0; const car = v => { cx = v; carr.position.x = x0 + v; };
    const ZH = -.2, YH = .36, RLn = .46, TH = .33, LFT = .16, ZSTOW = -.46, ZE = ZH + RLn * Math.cos(TH);
    const padM = K.mat(0x3d7a5a, { roughness: .9 });
    const ramp = K.group(g); K.box(.42, .03, RLn, padM, ramp, [0, -.015, RLn / 2]); [-1, 1].forEach(s => K.box(.02, .05, RLn, M.accent, ramp, [s * .22, .01, RLn / 2]));
    for (let i = 0; i < 4; i++) K.box(.36, .008, .04, M.dark, ramp, [0, .004, .07 + i * .1]);
    K.rod([x0 - .235, YH, ZH - .02], [x0 + .235, YH, ZH - .02], .012, M.steel, g);
    const rampSet = (dep, th) => { ramp.position.set(x0, YH, K.lerp(ZH + ZSTOW, ZH, dep)); ramp.rotation.x = th; };
    const onRamp = (th, s) => [x0, YH + hp * Math.cos(th) - s * Math.sin(th), ZH + hp * Math.sin(th) + s * Math.cos(th)];
    // winch: hooks beside the parcel, cables down to wheels under the hatch edge, then back along the bay to two drums at the rear wall
    const PUY = .43, CXo = .247, WZ = -.7, PK = YH + hp;
    const hooks = [-1, 1].map(() => K.box(.04, .03, .05, M.accent, g)), cabV = [-1, 1].map(() => K.cyl(.004, .004, 1, M.dark, g));
    [-1, 1].forEach(sg => { K.rod([x0 + sg * CXo, PUY - .03, -.03], [x0 + sg * CXo, PUY - .03, WZ + .062], .004, M.dark, g); K.cyl(.03, .03, .02, M.steel, g, [x0 + sg * CXo, PUY, 0], [0, 0, Math.PI / 2]); K.box(.03, DY - .06 - PUY, .03, M.dark, g, [x0 + sg * .33, (DY - .06 + PUY) / 2, 0]); K.box(.1, .02, .02, M.dark, g, [x0 + sg * .31, PUY, 0]); K.box(.1, .12, .06, M.dark, g, [x0 + sg * CXo, PUY - .09, WZ]); });
    const drumsW = [-1, 1].map(sg => { const dw = K.group(g, [x0 + sg * CXo, PUY - .03, WZ]); K.cyl(.05, .05, .08, M.accent, dw, [0, 0, 0], [0, 0, Math.PI / 2]); K.box(.085, .03, .03, M.white, dw, [0, 0, 0]); return dw; });
    const winch = py => { hooks.forEach(h => h.visible = py != null); cabV.forEach(c => c.visible = py != null); if (py == null) return; hooks.forEach((h, i) => h.position.set(x0 + (i ? 1 : -1) * (CXo - .022), py, 0)); cabV.forEach((c, i) => { const y0 = py - .015, y1 = PUY + .03; c.position.set(x0 + (i ? 1 : -1) * CXo, (y0 + y1) / 2, 0); c.scale.set(1, Math.max(.001, y0 - y1), 1); }); drumsW.forEach(dw => { dw.rotation.x = -py * 12; }); };
    // ---- front lockers (K13): four lockers under the deck edge, glass door, light and number each ----
    const LP = .44, LXc = [0, 1, 2, 3].map(i => x0 + (i - 1) * LP), LZ0 = .25, LF = LFT, TG = 1, FIN = [LXc[TG], LF + hp, .55];
    K.box(4 * LP, .02, HZ - LZ0, M.alu, g, [x0 + LP, LF - .01, (LZ0 + HZ) / 2]);
    for (let i = 0; i <= 4; i++) K.box(.02, DY - .06 - LF, HZ - LZ0, M.dark, g, [x0 + (i - 1.5) * LP, (LF + DY - .06) / 2, (LZ0 + HZ) / 2]);
    K.box(2 * HX - .1, .1, .02, M.dark, g, [0, .1, HZ - .01]);
    const lockDoors = LXc.map(xc => { const dg = K.group(g, [xc, LF - .02, FZ]); K.box(LP - .04, .43, .012, M.glass, dg, [0, .22, 0]); K.box(LP - .03, .025, .02, M.accent, dg, [0, .005, 0]); K.box(LP - .03, .025, .02, M.accent, dg, [0, .435, 0]); K.box(.1, .025, .03, M.dark, dg, [0, .39, .01]); return dg; });
    const lockLeds = LXc.map((xc, i) => K.sphere(.016, M.ledB.clone(), g, [xc + .1, DY - .03, HZ + .005], 8));
    const digit = n => { try { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#1b2230'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#ffffff'; x.font = 'bold 46px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 32, 35); return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }); } catch (e) { return M.white; } };
    LXc.forEach((xc, i) => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.05, .05), digit(i + 1)); pl.position.set(xc - .09, DY - .03, HZ + .003); g.add(pl); });
    K.box(.40, .34, .02, M.dark, g, [.89, .39, HZ - .01]);
    const scr = K.screen(.28, .14, g, [.89, .45, FZ + .006], undefined, K.M.ledO.clone()), scrF = scr.children[1];
    K.chargeBar(g, [.89, .31, FZ + .006], [0, 0, 0], .28).set(.9);
    const stat = ok => scrF.material.emissive.setHex(ok ? 0x2fff8a : 0xff7a1a);
    const setLed = k => lockLeds.forEach((l, i) => l.material.emissive.setHex(i !== TG ? 0x3a8cff : k === 2 ? 0x2fff8a : k === 1 ? 0xff7a1a : 0x3a8cff));
    // ---- revolver drum (B01/E01) ----
    const R = .15, DX = .62, AY = CY - R, chY = AY + R, ST = 2 * Math.PI / NCH, drum = K.group(g, [DX, AY, 0]), hs = DX + .15, Dr = DX - x0, HO = .225;
    K.cyl(.045, .045, .26, M.accent, drum, [0, 0, 0], [0, 0, Math.PI / 2]);
    [-.115, .115].forEach(x => K.torus(.215, .012, M.steel, drum, [x, 0, 0], [0, Math.PI / 2, 0]));
    K.cyl(.215, .215, .008, M.glass, drum, [.125, 0, 0], [0, 0, Math.PI / 2]);
    [-1, 1].forEach(s => K.box(.03, .05, .2, M.dark, g, [DX + s * .125, DY + .03, 0]));
    K.box(.05, .16, .18, M.white, g, [DX + HO, CY, 0]); K.box(.05, CY - DY - .08, .12, M.dark, g, [DX + HO, (DY + CY - .08) / 2, 0]);
    const cp = k => [0, R * Math.cos(k * ST), -R * Math.sin(k * ST)];
    const lbar = [], lev = [.12, 1, .9, .95, 1, .85];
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
    // ---- parcels ----
    const mats = k => { d.box.children[0].material = k ? M.cardboard : M.white; nb.children[0].material = k ? M.white : M.cardboard; };
    const put = (o, p, rx) => { K.toWorld(ctx, o, p, 0); o.rotation.x = rx || 0; };
    const BX = (inc, out, swp, irx, orx) => {
      mats(swp); const a = swp ? out : inc, b = swp ? inc : out, ar = swp ? orx : irx, br = swp ? irx : orx;
      if (a === 'home') K.boxHome(d); else if (a) put(d.box, a, ar); else d.box.visible = false;
      if (b) put(nb, b, br); else nb.visible = false;
    };
    const ST0 = lpos(LT0, 0);
    const S = o => {
      o = Object.assign({ sw: 0, blow: 0, bars: 0, led: 0, hatch: 0, dep: 0, th: 0, lt: LT0, car: 0, wy: null, ld: 0, lk: 0, ok: 0 }, o);
      sweep(o.sw); blow(o.blow, o.blow > 0 && o.blow < 1); const p = place(o.bars); ledAll(o.led); hatch(o.hatch); rampSet(o.dep, o.th); car(o.car); lift(o.lt); winch(o.wy);
      stat(o.ok); setLed(o.lk); lockDoors[TG].rotation.x = 1.4 * o.ld; d.box.userData.free = 0; return p;
    };
    const A = { sw: 1 }, B = Object.assign({}, A, { bars: 1, led: 1 }), C = Object.assign({}, B, { hatch: 1, car: -P, lk: 2, wy: PK });
    const PRE = () => BX('home', ST0, 0), outBox = () => BX(FIN, 'home', 1);
    const retr = () => { drum.rotation.x = 0; };
    const steps = [
      { t: 'Approach', c: '', d: 2.0, f: u => { S({ lk: 1 }); PRE(); K.approach(d, deckOff, u * .6, undefined, P0.ry); } },
      { t: 'Self-clean', c: '', d: 2.8, f: u => { S({ sw: K.clamp(u / .65), blow: K.clamp((u - .4) / .6), lk: 1 }); PRE(); K.approach(d, deckOff, .6, undefined, P0.ry); d.root.position.y += .02 * Math.sin(u * 12); } },
      { t: 'Land', c: '', d: 1.4, f: u => { S(Object.assign({ lk: 1 }, A)); PRE(); K.approach(d, deckOff, .6 + .4 * u, undefined, P0.ry); } },
      { t: 'Push-bars', c: '', d: 1.8, f: u => { const p = S({ sw: 1, bars: K.seg(u, 0, 1), led: u > .95 ? 1 : 0, lk: 1 }); PRE(); K.dronePose(d, [x0 + p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); } },
      { t: 'Winch down', c: '', d: 2.8, f: u => {
        const Y = K.lerp(DY + .175, YH + hp, K.seg(u, .45, .92)), wy = u < .4 ? K.lerp(PK, DY + .175, K.seg(u, .15, .38)) : Y;
        S(Object.assign({}, B, { lk: 1, hatch: K.seg(u, 0, .15), dep: K.seg(u, .1, .38), wy: u > .14 ? wy : null })); hold(); BX(u < .45 ? 'home' : [x0, Y, 0], ST0, 0); } },
      { t: 'Chute', c: '', d: 3.6, f: u => {
        const th = TH * K.seg(u, .12, .24) * (1 - K.seg(u, .74, .82)), sl = K.seg(u, .24, .46), tip = K.seg(u, .46, .56), go = K.seg(u, .56, .7), dep = 1 - K.seg(u, .84, 1);
        let inc, rz = 0;
        if (u < .12) inc = [x0, YH + hp, 0];
        else if (u < .24) { inc = onRamp(th, .2); rz = th; }
        else if (u < .46) { inc = onRamp(TH, K.lerp(.2, RLn, sl)); rz = TH; }
        else if (u < .56) { const e = onRamp(TH, RLn), f2 = [x0, LF + hp + .05, ZE + .2]; inc = [x0, K.lerp(e[1], f2[1], tip), K.lerp(e[2], f2[2], tip)]; rz = TH * (1 - tip); }
        else inc = [x0, LF + hp, K.lerp(ZE + .2, FIN[2], go)];
        S(Object.assign({}, B, { hatch: 1, dep, th, wy: PK, lk: u > .7 ? 2 : 1 })); hold(); BX(inc, ST0, 0, rz); if (u >= .46 && u < .56) d.box.userData.free = 1; } },
      { t: 'Shuttle', c: '', d: 1.4, f: u => {
        const cv = -P * K.seg(u, 0, 1); S(Object.assign({}, B, { hatch: 1, car: cv, wy: PK, lk: 2 })); hold(); BX(FIN, lpos(LT0, cv), 0); } },
      { t: 'Lift and clip', c: '', d: 3.0, f: u => {
        const lt = K.lerp(LT0, LTU, K.seg(u, .08, .5)) - (LTU - LT0) * K.seg(u, .62, .95) * (u > .5 ? 1 : 0);
        S(Object.assign({}, C, { lt })); hold(); if (u < .55) BX(FIN, lpos(lt, -P), 0); else outBox(); } },
      { t: 'Pull pack', c: '', d: 1.6, f: u => {
        S(Object.assign({}, C, { hatch: 1 - K.seg(u, 0, .25) })); hold(); outBox(); retr(); L(.02); const a = K.seg(u, 0, .4), s = Dr * K.seg(u, .4, 1);
        K.casSlide(d, s); H(u < .4 ? K.lerp(hs, x0 + .125, a) : x0 + s + .125); } },
      { t: 'Index', c: '', d: 1.2, f: u => {
        S(Object.assign({}, C, { hatch: 0 })); hold(); outBox(); H(K.lerp(DX + .125, DX + .17, K.seg(u, 0, .25))); drum.rotation.x = ST * K.seg(u, .3, 1); inDrum(d.cas, 0); L(.12); } },
      { t: 'Push in', c: '', d: 1.6, f: u => {
        S(Object.assign({}, C, { hatch: 0, ok: u > .8 ? 1 : 0 })); hold(); outBox(); drum.rotation.x = ST; inDrum(d.cas, 0); L(.12);
        const s = Dr * (1 - K.seg(u, .15, .75));
        H(u < .15 ? K.lerp(DX + .17, DX + .125, K.seg(u, 0, .15)) : u < .75 ? x0 + s + .125 : K.lerp(x0 + .125, DX + .17, K.seg(u, .75, 1)));
        if (u >= 1) { K.casHome(d); inDrum(spare, 0); } else K.toWorld(ctx, spare, [x0 + s, CY, 0]); } },
      { t: 'Release and lift-off', c: '', d: 3.2, f: u => {
        S(Object.assign({}, C, { hatch: 0, bars: 1 - K.seg(u, 0, .3), led: u < .1 ? 1 : 0, ok: 1, ld: K.seg(u, .12, .35) - K.seg(u, .75, .95), lk: u < .5 ? 2 : 0 })); BX(u < .5 ? FIN : null, 'home', 1); drum.rotation.x = ST; inDrum(spare, 0); H(DX + .17); L(.12 + .3 * u);
        const v = K.clamp((u - .25) / .75); K.depart(d, deck, v); d.spin = K.seg(u, .1, .35); } },
    ];
    const CAPS = ["The drone flies in and hovers above the box.", "A brush sweeps the sand off the deck and air-knives blow the contacts clean.", "Clean deck: the drone lands a little off centre.", "Four push-bars close, centre the skids and clamp the drone.", "Hatch opens and the ramp slides under it. A spring lifts the two side hooks to the parcel; the winch lowers it onto the ramp.", "The ramp tilts and the parcel slides into locker 2; its light turns green and the ramp stows.", "The shelf carriage slides across and brings the waiting outgoing parcel under the hatch.", "Its lift plate raises the parcel through the hatch and clips it to the drone.", "Hatch closes. A hook rod pulls the old battery into the empty drum chamber.", "The drum clicks one chamber round and a charged battery lines up.", "The rod pushes the fresh battery home. The status light turns green.", "The customer opens locker 2 and takes the parcel. Bars release; the drone leaves."];
    steps.forEach((s, i) => { s.c = CAPS[i]; });
    return { reset() { S({}); PRE(); retr(); inDrum(spare, 1); H(hs); L(.02); }, steps };
  }
});
