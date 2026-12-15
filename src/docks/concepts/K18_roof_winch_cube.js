// K18 - Roof Winch Cube. Variant of V01 (round 4, parcel path axis).
DL.add({
  id: 'K18', fam: 'K', round: 4, from: ['V01', 'C05', 'E05'], name: 'Roof Winch Cube',
  tag: "The drone stays clamped on the deck and a dock winch hooks the parcel and lowers it on two cables through the hatch; a front-to-back shelf then swaps the parcels.",
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 4, cost: 2000, turn: 45,
  foot: [2.0, 1.7], h: 1.5, person: [-1.75, -0.6],
  poc: "A hand-cranked fishing winch under a plywood deck, a hook on a rope and a plain shelf in the bay; the parcel is hooked and unhooked by hand.",
  pros: ["No lifting poles: two cables with side hooks replace two lift cradles", "Parcel never needs to be pushed through a tight lift guide", "Cheapest parcel path of the six variants"],
  cons: ["Parcel can swing on the cable in wind, even inside the hatch", "Hook must find the latch bar on every parcel", "Winch cable is a wear part and needs a brake"],
  hero: 0.45, cam: [4.3, 3.0, 5.4], look: [0, 1.0, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const HX = 1.0, HZ = .85, x0 = -.25, DY = .62, CY = DY + V.cas.y, deck = [x0, DY, 0], P0 = { x: .06, z: -.04, ry: .06 }, deckOff = [x0 + P0.x, DY, P0.z];
    const CARY = DY - .5, lowY = CARY + .09, upY = DY + .04, P = .6, boxY = y => y + .135;
    const g = K.group(world), spare = K.cassette(world), nb = K.parcel(world, [0, 0, 0], M.cardboard);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    // ---- cube frame, floor, glass walls ----
    K.box(2 * HX, .05, 2 * HZ, M.concrete, g, [0, .025, 0]);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { K.box(.05, 1.5, .05, M.dark, g, [sx * (HX - .025), .75, sz * (HZ - .025)]); K.sphere(.016, M.ledB, g, [sx * (HX - .025), 1.5, sz * (HZ - .025)], 8); }));
    [-1, 1].forEach(s => { K.box(2 * HX, .05, .05, M.accent, g, [0, 1.475, s * (HZ - .025)]); K.box(.05, .05, 2 * HZ - .1, M.accent, g, [s * (HX - .025), 1.475, 0]); K.box(2 * HX - .1, .03, .03, M.dark, g, [0, DY + .2, s * (HZ - .025)]); });
    [-1, 1].forEach(s => K.box(.01, DY - .06, 2 * HZ - .1, M.glass, g, [s * (HX - .005), DY / 2, 0])); K.box(2 * HX - .1, DY - .06, .01, M.glass, g, [0, DY / 2, -(HZ - .005)]);
    { const a = -HX + .025, b = x0 - .25, c = x0 + .25, e = HX - .025; K.box(b - a, DY - .06, .01, M.glass, g, [(a + b) / 2, DY / 2, HZ - .005]); K.box(e - c, DY - .06, .01, M.glass, g, [(c + e) / 2, DY / 2, HZ - .005]); }
    // ---- deck with hatch hole under the drone ----
    const t = .06, hx = .30, hz = .17;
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
    // ---- bay: hatch doors, a shelf carriage that slides front-to-back on rails (no lift poles: the winch does the lifting) ----
    const dl = K.box(.6, .02, .17, M.steel, g, [x0, DY - .09, -.085]), dr = K.box(.6, .02, .17, M.steel, g, [x0, DY - .09, .085]);
    const hatch = o => { dl.position.z = -.085 - .2 * o; dr.position.z = .085 + .2 * o; };
    [-1, 1].forEach(s => K.rod([x0 + s * .34, CARY - .045, -HZ + .03], [x0 + s * .34, CARY - .045, HZ - .03], .012, M.steel, g));
    const carr = K.group(g, [x0, CARY, 0]); K.box(.5, .04, P + .46, M.accent, carr, [0, 0, -P / 2]);
    const mkCr = z => { K.box(.44, .02, .32, M.accent, carr, [0, .08, z]); K.box(.3, .05, .2, M.steel, carr, [0, .045, z]); };
    mkCr(0); mkCr(-P); let cx = 0; const car = v => { cx = v; carr.position.z = v; };
    const crA = () => { }, crB = () => { };
    const mats = k => { d.box.children[0].material = k ? M.cardboard : M.white; nb.children[0].material = k ? M.white : M.cardboard; };
    // BX(inc, out, swapped, tilt): inc = incoming parcel pos, out = outgoing parcel pos ('home' = clipped on the drone). Identity swap after the clip.
    const BX = (inc, out, sw, rz) => {
      mats(sw); const a = sw ? out : inc, b = sw ? inc : out;
      if (a === 'home') K.boxHome(d); else if (a) K.toWorld(ctx, d.box, a); else d.box.visible = false;
      if (b) K.toWorld(ctx, nb, b); else nb.visible = false;
      if (rz) (sw ? nb : d.box).rotation.z = rz;
    };
    const retr = () => { drum.rotation.x = 0; };
    // ---- front face: customer door, status screen ----
    const fd = K.group(g, [x0, .1, HZ + .006]);
    K.box(.5, .04, .02, M.accent, fd, [0, .02, 0]); K.box(.5, .04, .02, M.accent, fd, [0, .44, 0]);
    [-1, 1].forEach(s => K.box(.04, .46, .02, M.accent, fd, [s * .23, .23, 0])); K.box(.42, .38, .006, M.glass, fd, [0, .23, 0]); K.box(.16, .03, .03, M.dark, fd, [0, .37, .02]);
    const scr = K.screen(.3, .16, g, [.3, .3, HZ + .006], undefined, K.M.ledO.clone()), scrF = scr.children[1];
    K.chargeBar(g, [.3, .17, HZ + .006], [0, 0, 0], .3).set(.9);
    const stat = ok => scrF.material.emissive.setHex(ok ? 0x2fff8a : 0xff7a1a);
    // ---- dock winch under the deck: two cables with side hooks run down beside the parcel, round pulleys under the hatch edge and out to two drums ----
    const PUY = .27, CXo = .247, WXd = .62, ST0 = [x0, boxY(lowY), -P], INC = [x0, boxY(lowY), P];
    const hooks = [-1, 1].map(sg => K.box(.04, .03, .05, M.accent, g)), cabV = [-1, 1].map(() => K.cyl(.004, .004, 1, M.dark, g)), cabH = [-1, 1].map(sg => K.rod([x0 + sg * CXo, PUY - .03, 0], [x0 + sg * WXd, PUY - .03, 0], .004, M.dark, g));
    const drumsW = [-1, 1].map(sg => { const dw = K.group(g, [x0 + sg * (WXd + .09), PUY - .03, 0]); K.cyl(.06, .06, .16, M.accent, dw, [0, 0, 0], [Math.PI / 2, 0, 0]); K.box(.03, .03, .16, M.white, dw, [0, 0, 0]); K.box(.12, .2, .03, M.dark, g, [x0 + sg * (WXd + .09), PUY - .12, .1]); K.box(.12, .2, .03, M.dark, g, [x0 + sg * (WXd + .09), PUY - .12, -.1]); return dw; });
    [-1, 1].forEach(sg => { K.cyl(.03, .03, .02, M.steel, g, [x0 + sg * (CXo + .03), PUY, 0], [Math.PI / 2, 0, 0]); K.box(.03, DY - .06 - PUY, .03, M.dark, g, [x0 + sg * .33, (DY - .06 + PUY) / 2, 0]); K.box(.1, .02, .02, M.dark, g, [x0 + sg * .31, PUY, 0]); });
    const winch = py => { hooks.forEach(h => h.visible = py != null); cabV.forEach(c => c.visible = py != null); if (py == null) return; hooks.forEach((h, i) => h.position.set(x0 + (i ? 1 : -1) * (CXo - .022), py, 0)); cabV.forEach((c, i) => { const xc = x0 + (i ? 1 : -1) * CXo, y1 = PUY, y0 = py - .015; c.position.set(xc, (y0 + y1) / 2, 0); c.scale.set(1, Math.max(.001, y0 - y1), 1); }); drumsW.forEach(dw => { dw.rotation.z = -py * 12; }); };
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
      o = Object.assign({ sw: 0, blow: 0, bars: 0, led: 0, hatch: 0, ok: 0, car: 0, door: 0, wy: null }, o);
      sweep(o.sw); blow(o.blow, o.blow > 0 && o.blow < 1); const p = place(o.bars); ledAll(o.led); hatch(o.hatch); car(o.car); crA(lowY); crB(lowY); stat(o.ok); fd.rotation.x = 1.5 * o.door; winch(o.wy);
      return p;
    };
    const A = { sw: 1 }, B = Object.assign({}, A, { bars: 1, led: 1 }), E = Object.assign({}, B, { car: P });
    const XS = u => ({}), outBox = () => BX(INC, 'home', 1);
    const PRE = () => BX('home', ST0, 0);
    return {
      reset() { S({}); BX('home', ST0, 0); retr(); inDrum(spare, 1); H(hs); L(.02); },
      steps: [
        { t: 'Approach', c: 'The drone flies in and hovers above the box.', d: 2.2, f: u => { S({}); PRE(); K.approach(d, deckOff, u * .6, undefined, P0.ry); } },
        { t: 'Self-clean', c: 'A brush sweeps the sand off the deck and air-knives blow the contacts clean.', d: 3.2, f: u => { S({ sw: K.clamp(u / .65), blow: K.clamp((u - .4) / .6) }); PRE(); K.approach(d, deckOff, .6, undefined, P0.ry); d.root.position.y += .02 * Math.sin(u * 12); } },
        { t: 'Land', c: 'Clean deck: the drone lands a little off centre and crooked.', d: 1.6, f: u => { S(A); PRE(); K.approach(d, deckOff, .6 + .4 * u, undefined, P0.ry); } },
        { t: 'Push-bars', c: 'Four push-bars close, centre the skids and clamp the drone.', d: 2.0, f: u => { const p = S({ sw: 1, bars: K.seg(u, 0, 1), led: u > .95 ? 1 : 0 }); PRE(); K.dronePose(d, [x0 + p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); } },
        { t: 'Winch down', c: 'Hatch opens. A hook on each side of the parcel takes it and the winch lowers it onto the front-back shelf.', d: 2.4, f: u => {
          const Y = K.lerp(upY, lowY, K.seg(u, .3, .9));
          S(Object.assign({}, B, { hatch: K.seg(u, 0, .2), wy: u > .15 && u < .96 ? boxY(Y) : null })); hold(); BX(u < .3 ? 'home' : [x0, boxY(Y), 0], ST0, 0); } },
        { t: 'Shuttle', c: 'The shelf slides forward: the delivered parcel moves to the front door and the outgoing parcel comes under the hatch.', d: 1.4, f: u => {
          const cz = P * K.seg(u, 0, 1); S(Object.assign({}, B, { hatch: 1, car: cz })); hold(); BX([x0, boxY(lowY), cz], [x0, boxY(lowY), cz - P], 0); } },
        { t: 'Winch up', c: 'The hooks drop beside the outgoing parcel, catch it and the winch hauls it up into the drone clips.', d: 2.6, f: u => {
          const Y = K.lerp(lowY, upY, K.seg(u, .3, .75)), wy = u < .3 ? K.lerp(DY + .175, boxY(lowY), K.seg(u, 0, .28)) : boxY(Y);
          S(Object.assign({}, B, { hatch: 1, car: P, wy: u < .8 ? wy : null })); hold(); BX(INC, u < .75 ? [x0, boxY(Y), 0] : 'home', u >= .75 ? 1 : 0); } },
        { t: 'Pull pack', c: 'Hatch closes. A hook rod pulls the old battery into the empty drum chamber.', d: 1.8, f: u => {
          S(Object.assign({}, E, { hatch: 1 - K.seg(u, 0, .25) }, XS(u))); hold(); outBox(); retr(); L(.02); const a = K.seg(u, 0, .4), s = Dr * K.seg(u, .4, 1);
          K.casSlide(d, s); H(u < .4 ? K.lerp(hs, x0 + .125, a) : x0 + s + .125); } },
        { t: 'Index', c: 'The drum clicks one chamber round and a charged pack lines up.', d: 1.4, f: u => {
          S(E); hold(); outBox(); H(K.lerp(DX + .125, DX + .17, K.seg(u, 0, .25))); drum.rotation.x = Math.PI / 3 * K.seg(u, .3, 1); inDrum(d.cas, 0); L(.12); } },
        { t: 'Push in', c: 'The rod pushes the fresh battery home and the status light turns green.', d: 1.8, f: u => {
          S(Object.assign({}, E, { door: K.seg(u, .2, .5) }, { ok: u > .8 ? 1 : 0 })); hold(); outBox(); drum.rotation.x = Math.PI / 3; inDrum(d.cas, 0); L(.12);
          const s = Dr * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(DX + .17, DX + .125, K.seg(u, 0, .15)) : u < .75 ? x0 + s + .125 : K.lerp(x0 + .125, DX + .17, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); inDrum(spare, 0); } else K.toWorld(ctx, spare, [x0 + s, CY, 0]); } },
        { t: 'Release and lift-off', c: 'The customer takes the parcel. Bars release; the drone leaves with a fresh battery and a new parcel.', d: 3.2, f: u => {
          S(Object.assign({}, E, { bars: 1 - K.seg(u, 0, .3), led: u < .1 ? 1 : 0, ok: 1 }, { door: 1 - K.seg(u, .15, .4) })); outBox(); nb.visible = u < .15; drum.rotation.x = Math.PI / 3; inDrum(spare, 0); H(DX + .17); L(.12 + .3 * u);
          const v = K.clamp((u - .25) / .75); K.depart(d, deck, v); d.spin = K.seg(u, .1, .35); } },
      ]
    };
  }
});
