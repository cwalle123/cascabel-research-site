// W01 - V1 Best Case. Round 5 headline concept: K01 long low box + K18 roof winch + K16 padded chute + K13 side lockers + V01/B01 six-pack revolver drum.
DL.add({
  id: 'W01', fam: 'W', round: 5, from: ['K01', 'K18', 'K16', 'K13', 'V01', 'B01'], name: 'V1 Best Case',
  tag: "Combines the four loved variants: long low box, roof winch, padded chute and side lockers, plus the six-pack revolver drum.",
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 4, cost: 78000, turn: 52,
  foot: [2.2, 1.3], h: 1.0, person: [-2.0, -1.1],
  poc: "Long plywood box with hand-pulled broom, four wooden push-bars, a hand-spun printed drum, a hand-cranked winch, a foam-lined ramp and four latched locker doors.",
  pros: ["Drone never moves: it stays clamped while winch, chute and drum do the work", "Four lockers on the long face serve several customers without staff", "Low 1.0 m body is easy to carry in, hide on a roof and service"],
  cons: ["Most parts of any V1 variant: winch, ramp, lift, drum and four locker doors", "Parcel is limited to the 0.40 x 0.25 x 0.30 m box and a gentle slide", "Costs about 78 000 euro to build, so it is a headline, not a first prototype"],
  hero: .76, cam: [3.3, 3.1, 5.3], look: [0, .5, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const HX = 1.1, HZ = .65, HT = 1.0, NCH = 6;
    const x0 = -.43, DY = .62, CY = DY + V.cas.y, deck = [x0, DY, 0], P0 = { x: .12, z: -.12, ry: .1 }, deckOff = [x0 + P0.x, DY, P0.z];
    const BZ = .6, BX0 = .57, RL = 1.0, RZ = 1.2, GZ = -.585, XC = x0 - .1, FZ = HZ + .006;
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
    const t = .06, hx = .24, hz = .18;
    [-1, 1].forEach(s => K.box(2 * HX, t, HZ - hz, M.alu, g, [0, DY - t / 2, s * (hz + HZ) / 2]));
    K.box(HX + x0 - hx, t, 2 * hz, M.alu, g, [(-HX + x0 - hx) / 2, DY - t / 2, 0]); K.box(HX - x0 - hx, t, 2 * hz, M.alu, g, [(HX + x0 + hx) / 2, DY - t / 2, 0]);
    K.marker(.26, g, [-HX + .2, DY, HZ - .3]);
    // ---- push-bars (A02) ----
    const mkBar = (len, w, par, pos) => { const b = K.group(par, pos); K.box(len, .05, w, M.accent, b, [0, .025, 0]); K.box(len, .01, w + .005, M.rubber, b, [0, .008, 0]); b.userData.led = K.sphere(.013, M.ledO.clone(), b, [len / 2 - .05, .056, 0], 8); return b; };
    const zb = [1, -1].map(s => { const b = mkBar(.9, .03, g, [x0, DY, s * BZ]); K.box(.6, .02, .008, M.yellow, b, [0, .03, -s * .02]); K.box(.62, .02, .025, M.steel, b, [0, .095, -s * .02]); return b; });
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
    const dl = K.box(.48, .02, .18, M.steel, g, [x0, HDY, -.09]), dr = K.box(.48, .02, .18, M.steel, g, [x0, HDY, .09]);
    const hatch = o => { dl.position.z = -.09 - .2 * o; dr.position.z = .09 + .2 * o; };
    // ---- bay: parcel lift (outgoing parcel waits here), padded chute ramp (K16), roof winch (K18) ----
    const hp = .13, yT = .515, Lr = .44;
    const pole = K.box(.06, 1, .06, M.steel, g), plate = K.box(.44, .02, .34, M.accent, g);
    const lift = lt => { plate.position.set(x0, lt - .01, 0); pole.scale.y = Math.max(.01, lt - .07); pole.position.set(x0, .05 + (lt - .07) / 2, 0); };
    const rp = K.group(g, [x0, yT, -.62]);
    K.box(.42, .02, Lr, M.white, rp, [0, -.01, Lr / 2]);
    [-1, 1].forEach(s => K.box(.025, .05, Lr, M.accent, rp, [s * .2, .015, Lr / 2]));
    for (let i = 0; i < 4; i++) K.box(.36, .008, .05, M.dark, rp, [0, .004, .07 + i * .1]);
    [-1, 1].forEach(s => K.box(.02, .02, .95, M.steel, g, [x0 + s * .25, .495, -.15]));
    const ramp = (a, zp) => { rp.position.z = zp; rp.rotation.x = a; };
    const PY = .47, WX = x0 + .5, PXx = x0 + .29;
    const drumW = K.group(g, [WX, PY, 0]); K.cyl(.07, .07, .3, M.accent, drumW, [0, 0, 0], [Math.PI / 2, 0, 0]); K.box(.03, .03, .3, M.white, drumW, [0, 0, 0]);
    K.box(.2, .03, .4, M.dark, g, [WX, DY - .075, 0]); K.box(.12, .1, .1, M.white, g, [WX + .14, PY, 0]); K.box(.05, .05, .08, M.dark, g, [PXx, DY - .085, 0]);
    K.cyl(.035, .035, .03, M.steel, g, [PXx, .5, 0], [Math.PI / 2, 0, 0]);
    const cab1 = K.cyl(.004, .004, 1, M.dark, g), cab2 = K.cyl(.004, .004, 1, M.dark, g), hook = K.box(.05, .03, .05, M.accent, g);
    const rodSet = (m, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); m.position.copy(A).add(B).multiplyScalar(.5); m.scale.set(1, Math.max(.001, L), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
    const winch = wy => { [cab1, cab2, hook].forEach(m => m.visible = wy != null); if (wy == null) return; rodSet(cab1, [WX, PY + .07, 0], [PXx, .535, 0]); rodSet(cab2, [PXx, .535, 0], [x0, wy, 0]); hook.position.set(x0, wy + .015, 0); drumW.rotation.z = -wy * 12; };
    // ---- side lockers on the long front face (K13): four lockers, glass door, LED and number each ----
    const LP = .44, LXc = [0, 1, 2, 3].map(i => x0 + (i - 1) * LP), LZ0 = .17, LF = .24, TG = 1, FIN = [LXc[TG], LF + hp, .43];
    K.box(4 * LP, .02, HZ - LZ0, M.alu, g, [x0 + LP, LF - .01, (LZ0 + HZ) / 2]);
    for (let i = 0; i <= 4; i++) K.box(.02, DY - .06 - LF, HZ - LZ0, M.dark, g, [x0 + (i - 1.5) * LP - LP / 2 + LP / 2 - LP / 2 + LP / 2, (LF + DY - .06) / 2, (LZ0 + HZ) / 2]);
    K.box(2 * HX - .1, .17, .02, M.dark, g, [0, .135, HZ - .01]);
    const lockDoors = LXc.map(xc => { const dg = K.group(g, [xc, LF - .02, FZ]); K.box(LP - .04, .33, .012, M.glass, dg, [0, .17, 0]); K.box(LP - .03, .025, .02, M.accent, dg, [0, .005, 0]); K.box(LP - .03, .025, .02, M.accent, dg, [0, .335, 0]); K.box(.1, .025, .03, M.dark, dg, [0, .29, .01]); return dg; });
    const lockLeds = LXc.map((xc, i) => K.sphere(.02, M.ledB.clone(), g, [xc + .1, .135, HZ + .012], 8));
    const digit = n => { try { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#1b2230'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#ffffff'; x.font = 'bold 46px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 32, 35); return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }); } catch (e) { return M.white; } };
    LXc.forEach((xc, i) => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.09, .09), digit(i + 1)); pl.position.set(xc - .09, .135, HZ + .003); g.add(pl); });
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
    const LT0 = .045, OUT0 = [x0, LT0 + hp, 0], RZ0 = -.62, RZ1 = -.15, TA = .62;
    // incoming parcel on the ramp: w 0..1 slides down and into locker 2
    const slide = (w, a, zp) => {
      const s = K.lerp(.15, .40, K.seg(w, 0, .65)), c = Math.cos(a), n = Math.sin(a);
      const r = [x0, yT + hp * c - s * n, zp + hp * n + s * c], tt = K.seg(w, .65, 1), e = [x0, yT + hp * Math.cos(TA) - .4 * Math.sin(TA), zp + hp * Math.sin(TA) + .4 * Math.cos(TA)];
      if (w <= .65) return [r, a];
      return [K.lerp3(e, FIN, tt), TA * (1 - tt)];
    };
    const S = o => {
      o = Object.assign({ sw: 0, blow: 0, bars: 0, led: 0, hatch: 0, ra: 0, rz: RZ0, lt: LT0, wy: null, ld: 0, lk: 0, ok: 0 }, o);
      sweep(o.sw); blow(o.blow, o.blow > 0 && o.blow < 1); const p = place(o.bars); ledAll(o.led); hatch(o.hatch); ramp(o.ra, o.rz); lift(o.lt); winch(o.wy);
      stat(o.ok); setLed(o.lk); lockDoors[TG].rotation.x = 1.4 * o.ld; return p;
    };
    const A = { sw: 1 }, B = Object.assign({}, A, { bars: 1, led: 1 });
    const PRE = () => BX('home', OUT0, 0), outBox = () => BX(FIN, 'home', 1);
    const retr = () => { drum.rotation.x = 0; };
    const steps = [
      { t: 'Approach', c: '', d: 2.0, f: u => { S({ lk: 1 }); PRE(); K.approach(d, deckOff, u * .6, undefined, P0.ry); } },
      { t: 'Self-clean', c: '', d: 2.8, f: u => { S({ sw: K.clamp(u / .65), blow: K.clamp((u - .4) / .6), lk: 1 }); PRE(); K.approach(d, deckOff, .6, undefined, P0.ry); d.root.position.y += .02 * Math.sin(u * 12); } },
      { t: 'Land', c: '', d: 1.4, f: u => { S(Object.assign({ lk: 1 }, A)); PRE(); K.approach(d, deckOff, .6 + .4 * u, undefined, P0.ry); } },
      { t: 'Push-bars', c: '', d: 1.8, f: u => { const p = S({ sw: 1, bars: K.seg(u, 0, 1), led: u > .95 ? 1 : 0, lk: 1 }); PRE(); K.dronePose(d, [x0 + p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); } },
      { t: 'Winch down', c: '', d: 2.4, f: u => {
        const Y = K.lerp(DY + .175, yT + hp, K.seg(u, .35, .95));
        S(Object.assign({}, B, { lk: 1, hatch: K.seg(u, 0, .2), rz: K.lerp(RZ0, RZ1, K.seg(u, .1, .4)), wy: u > .12 ? Y + .125 : null })); hold(); BX([x0, Y, 0], OUT0, 0); } },
      { t: 'Chute', c: '', d: 3.0, f: u => {
        const a = TA * K.seg(u, 0, .25) * (1 - K.seg(u, .72, .85)), zp = K.lerp(RZ1, RZ0, K.seg(u, .85, 1)), q = slide(K.seg(u, .2, .7), TA * K.seg(u, 0, .25), RZ1);
        S(Object.assign({}, B, { hatch: 1, ra: a, rz: zp, lk: u > .7 ? 2 : 1 })); hold(); BX(u < .72 ? q[0] : FIN, OUT0, 0, u < .72 ? q[1] : 0); } },
      { t: 'Lift and winch up', c: '', d: 3.0, f: u => {
        const lt = LT0 + .255 * K.seg(u, 0, .35) - .255 * K.seg(u, .6, .92), cy = K.lerp(LT0 + .255 + hp, DY + .175, K.seg(u, .45, .9)), cy0 = lt + hp, Y = u < .45 ? cy0 : cy;
        const wy = u < .3 ? null : u < .45 ? K.lerp(.6, cy0 + .125, K.seg(u, .3, .45)) : u < .93 ? Y + .125 : null;
        S(Object.assign({}, B, { hatch: 1, lt, wy, lk: 2 })); hold(); if (u < .9) BX(FIN, [x0, Y, 0], 0); else outBox(); } },
      { t: 'Pull pack', c: '', d: 1.6, f: u => {
        S(Object.assign({}, B, { hatch: 1 - K.seg(u, 0, .25), lk: 2 })); hold(); outBox(); retr(); L(.02); const a = K.seg(u, 0, .4), s = Dr * K.seg(u, .4, 1);
        K.casSlide(d, s); H(u < .4 ? K.lerp(hs, x0 + .125, a) : x0 + s + .125); } },
      { t: 'Index', c: '', d: 1.2, f: u => {
        S(Object.assign({}, B, { lk: 2 })); hold(); outBox(); H(K.lerp(DX + .125, DX + .17, K.seg(u, 0, .25))); drum.rotation.x = ST * K.seg(u, .3, 1); inDrum(d.cas, 0); L(.12); } },
      { t: 'Push in', c: '', d: 1.6, f: u => {
        S(Object.assign({}, B, { lk: 2, ok: u > .8 ? 1 : 0 })); hold(); outBox(); drum.rotation.x = ST; inDrum(d.cas, 0); L(.12);
        const s = Dr * (1 - K.seg(u, .15, .75));
        H(u < .15 ? K.lerp(DX + .17, DX + .125, K.seg(u, 0, .15)) : u < .75 ? x0 + s + .125 : K.lerp(x0 + .125, DX + .17, K.seg(u, .75, 1)));
        if (u >= 1) { K.casHome(d); inDrum(spare, 0); } else K.toWorld(ctx, spare, [x0 + s, CY, 0]); } },
      { t: 'Release and lift-off', c: '', d: 3.2, f: u => {
        S(Object.assign({}, B, { bars: 1 - K.seg(u, 0, .3), led: u < .1 ? 1 : 0, ok: 1, ld: K.seg(u, .12, .35) - K.seg(u, .75, .95), lk: u < .5 ? 2 : 0 })); BX(u < .5 ? FIN : null, 'home', 1); drum.rotation.x = ST; inDrum(spare, 0); H(DX + .17); L(.12 + .3 * u);
        const v = K.clamp((u - .25) / .75); K.depart(d, deck, v); d.spin = K.seg(u, .1, .35); } },
    ];
    const CAPS = ["The drone flies in and hovers above the box.", "A brush sweeps the sand off the deck and air-knives blow the contacts clean.", "Clean deck: the drone lands a little off centre.", "Four push-bars close, centre the skids and clamp the drone.", "Hatch opens. The winch hooks the parcel and lowers it onto the padded chute.", "The chute tilts. The parcel slides into locker 2 and its light turns green.", "The waiting parcel rises on the lift; the winch hooks it and clips it to the drone.", "Hatch closes. A hook rod pulls the old battery into the empty drum chamber.", "The drum clicks one chamber round and a charged battery lines up.", "The rod pushes the fresh battery home. The status light turns green.", "The customer opens locker 2 and takes the parcel. Bars release; the drone leaves."];
    steps.forEach((s, i) => { s.c = CAPS[i]; });
    return { reset() { S({}); PRE(); retr(); inDrum(spare, 1); H(hs); L(.02); }, steps };
  }
});
