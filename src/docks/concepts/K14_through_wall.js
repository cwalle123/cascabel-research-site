// K14 - Through-Wall. Variant of V01 (round 4, parcel path axis).
DL.add({
  id: 'K14', fam: 'K', round: 4, from: ['V01', 'C03', 'F02'], name: 'Through-Wall',
  tag: "The cube stands against a shop wall and the parcel carriage runs through a wall hatch into the shop, so staff swap parcels indoors with no customer door.",
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 4, cost: 71000, turn: 50,
  foot: [1.5, 1.7], h: 1.5, person: [-1.5, 1.2],
  poc: "A plywood cube against a shop window or back door; staff slide a parcel tray in and out through a hole in the wall by hand.",
  pros: ["Parcels never touch the street: staff handle them indoors", "Shop picks and packs the outgoing order at its own counter", "Dock needs no customer door, screen is the only interface"],
  cons: ["Needs a building wall with a hole cut at the right height", "Carriage has the longest travel of the variants (1.8 m)", "Wall seal must keep out rain and pests"],
  hero: 0.5, cam: [5.6, 4.6, 0.6], look: [-0.2, 0.4, -1.6],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const x0 = -.05, DY = .62, CY = DY + V.cas.y, deck = [x0, DY, 0], P0 = { x: .12, z: -.12, ry: .1 }, deckOff = [x0 + P0.x, DY, P0.z];
    const CARY = DY - .5, lowY = CARY + .09, upY = DY + .04, P = .44, boxY = y => y + .135;
    const g = K.group(world), spare = K.cassette(world), nb = K.parcel(world, [0, 0, 0], M.cardboard);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    // ---- cube frame, floor, glass walls ----
    K.box(1.5, .05, 1.5, M.concrete, g, [0, .025, 0]);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { K.box(.05, 1.5, .05, M.dark, g, [sx * .725, .75, sz * .725]); K.sphere(.016, M.ledB, g, [sx * .725, 1.5, sz * .725], 8); }));
    [-1, 1].forEach(s => { K.box(1.5, .05, .05, M.accent, g, [0, 1.475, s * .725]); K.box(.05, .05, 1.4, M.accent, g, [s * .725, 1.475, 0]); K.box(1.4, .03, .03, M.dark, g, [0, DY + .2, s * .725]); });
    [-1, 1].forEach(s => K.box(.01, DY - .06, 1.4, M.glass, g, [s * .745, DY / 2, 0])); 
    K.box(1.4, DY - .06, .01, M.glass, g, [0, DY / 2, .745]);
    // ---- deck with hatch hole under the drone ----
    const t = .06, hx = .24, hz = .18;
    [-1, 1].forEach(s => K.box(1.5, t, .75 - hz, M.alu, g, [0, DY - t / 2, s * (hz + .75) / 2]));
    K.box(.75 + x0 - hx, t, 2 * hz, M.alu, g, [(-.75 + x0 - hx) / 2, DY - t / 2, 0]); K.box(.75 - x0 - hx, t, 2 * hz, M.alu, g, [(.75 + x0 + hx) / 2, DY - t / 2, 0]);
    K.marker(.26, g, [-.52, DY, .45]);
    // ---- push-bars (A02): two long bars on z, four short bars on x ----
    const mkBar = (len, w, par, pos) => { const b = K.group(par, pos); K.box(len, .05, w, M.accent, b, [0, .025, 0]); K.box(len, .01, w + .005, M.rubber, b, [0, .008, 0]); b.userData.led = K.sphere(.013, M.ledO.clone(), b, [len / 2 - .05, .056, 0], 8); return b; };
    const zb = [1, -1].map(s => { const b = mkBar(.9, .03, g, [x0, DY, s * .675]); K.box(.6, .02, .008, M.yellow, b, [0, .03, -s * .02]); K.box(.62, .02, .025, M.steel, b, [0, .095, -s * .02]); return b; });
    const xb = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => { const b = mkBar(.06, .06, g, [x0 + sx * .57, DY, sz * .27]); b.rotation.y = 0; return { sx, sz, b }; });
    xb.forEach(o => { o.b.children[0].scale.x = 1; });
    const place = c => {
      const bz = K.lerp(.675, .277, c), bx = K.lerp(.57, .32, c), gz = bz - .277, gx = bx - .32 + .02;
      zb[0].position.z = bz; zb[1].position.z = -bz; xb.forEach(o => { o.b.position.x = x0 + o.sx * bx; });
      return [K.clamp(P0.x, -gx, gx), K.clamp(P0.z, -gz, gz), P0.ry * (1 - K.seg(c, .2, 1))];
    };
    const ledAll = k => zb.concat(xb.map(o => o.b)).forEach(b => b.userData.led.material.emissive.setHex(k ? 0x2fff8a : 0xff7a1a));
    // ---- self-cleaning deck (G02): brush roller on z-rails, gutter, air-knives on the long bars ----
    K.box(1.0, .008, .07, M.dark, g, [-.19, DY + .004, -.585]);
    [-.69, .31].forEach(x => K.box(.02, .012, 1.2, M.steel, g, [x, DY + .006, 0]));
    const sw = K.group(world), roll = K.group(sw, [0, DY + .055, 0]);
    K.cyl(.035, .035, 1.0, M.dark, roll, [-.19, 0, 0], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; K.box(1.0, .05, .012, M.yellow, roll, [-.19, Math.sin(a) * .055, Math.cos(a) * .055], [Math.PI / 2 - a, 0, 0]); }
    [-.69, .31].forEach(x => K.box(.04, .12, .05, M.dark, sw, [x, DY + .06, 0]));
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const grains = []; for (let i = 0; i < 90; i++) grains.push({ m: K.box(.035, .01, .03, sandM, world, [0, 0, 0]), x: -.62 + rnd() * .88, z: -.46 + rnd() * .9, r: rnd() * 3 });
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
    // ---- wall with a hatch, shop behind it, rails through the wall, conveyor to the counter ----
    const Q = .45, z1 = -1.35, brick = K.mat(0xa8573e, { roughness: .95 }), RY = lowY - .04, NB0 = [x0, boxY(lowY - .03), z1], CONV = [x0 + 1.1, boxY(lowY - .03), z1];
    K.box(1.75, 1.3, .2, brick, g, [-1.325, .65, -.85]); K.box(1.85, 1.3, .2, brick, g, [1.275, .65, -.85]); K.box(.8, .7, .2, brick, g, [x0, .95, -.85]);
    K.box(4.4, .05, 3.4, M.wood, g, [0, .025, -2.65]); K.box(4.4, 1.3, .1, M.white, g, [0, .65, -4.35]); K.box(.1, 1.3, 3.4, M.white, g, [-2.2, .65, -2.65]);
    K.box(1.4, .9, .45, M.wood, g, [1.0, .5, -4.1]); K.box(1.0, 1.2, .3, M.concrete, g, [-1.2, .65, -4.15]); [.3, .8, 1.15].forEach(y => K.box(.9, .03, .34, M.wood, g, [-1.2, y, -4.1]));
    K.person(g, [x0 + 1.15, 0, -2.2], Math.PI);
    const shut = K.box(.8, .55, .03, M.steel, g, [x0, .325, -.79]); K.box(.5, .03, .04, M.accent, g, [x0, .55, -.77]);
    [-1, 1].forEach(s => { K.box(1.85, .02, .04, M.steel, g, [x0 + .6, RY, z1 + s * .16]); K.rod([x0 + s * .3, CARY - .045, -2.3], [x0 + s * .3, CARY - .045, .7], .012, M.steel, g); });
    K.box(.7, .18, .5, M.wood, g, [x0 + 1.45, .09, z1]); K.box(.06, .12, .5, M.dark, g, [x0 - .3, .09, z1]);
    const dl = K.box(.48, .02, .18, M.steel, g, [x0, DY - .09, -.09]), dr = K.box(.48, .02, .18, M.steel, g, [x0, DY - .09, .09]);
    const hatch = o => { dl.position.z = -.09 - .2 * o; dr.position.z = .09 + .2 * o; };
    const carr = K.group(g, [x0, CARY, 0]); K.box(.5, .04, Q + .5, M.accent, carr, [0, 0, -Q / 2]);
    const mkCr = z => { const pl = K.box(.34, .02, .26, M.accent, carr, [0, 0, z]); const pole = K.box(.05, 1, .05, M.steel, carr, [0, 0, z]); return y => { pl.position.y = y - CARY - .01; pole.scale.y = Math.max(.01, y - CARY - .03); pole.position.y = (y - CARY + .02) / 2; }; };
    const crA = mkCr(0), crB = mkCr(-Q), car = v => { carr.position.z = v; };
    const mats = k => { d.box.children[0].material = k ? M.cardboard : M.white; nb.children[0].material = k ? M.white : M.cardboard; };
    // BX(inc, out, swapped, tilt): inc = incoming parcel pos, out = outgoing parcel pos ('home' = clipped on the drone). Identity swap after the clip.
    const BX = (inc, out, sw, rz) => {
      mats(sw); const a = sw ? out : inc, b = sw ? inc : out;
      if (a === 'home') K.boxHome(d); else if (a) K.toWorld(ctx, d.box, a); else d.box.visible = false;
      if (b) K.toWorld(ctx, nb, b); else nb.visible = false;
      if (rz) (sw ? nb : d.box).rotation.z = rz;
    };
    const retr = () => { drum.rotation.x = 0; };
    // ---- front face: status screen only ----
    const scr = K.screen(.3, .16, g, [.3, .3, .756], undefined, K.M.ledO.clone()), scrF = scr.children[1];
    K.chargeBar(g, [.3, .17, .756], [0, 0, 0], .3).set(.9);
    const stat = ok => scrF.material.emissive.setHex(ok ? 0x2fff8a : 0xff7a1a);
    // ---- revolver drum (B01/E01): axis along x, active chamber on top at pack height, all below the prop plane ----
    const R = .15, DX = .5, Dr = DX - x0, AY = CY - R, drum = K.group(g, [DX, AY, 0]), hs = DX + .15;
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
      o = Object.assign({ sw: 0, blow: 0, bars: 0, led: 0, hatch: 0, ok: 0, car: 0, crA: lowY, crB: lowY - .07, shut: 0 }, o);
      sweep(o.sw); blow(o.blow, o.blow > 0 && o.blow < 1); const p = place(o.bars); ledAll(o.led); hatch(o.hatch); car(o.car); crA(o.crA); crB(o.crB); stat(o.ok); shut.position.y = .325 + .56 * o.shut;
      return p;
    };
    const A = { sw: 1 }, B = Object.assign({}, A, { bars: 1, led: 1 }), E = Object.assign({}, B, { car: Q, crA: lowY - .07 });
    const XS = u => ({ shut: 1 - K.seg(u, 0, .3) }), outBox = () => BX(CONV, 'home', 1), ry = lowY - .03;
    const PRE = () => BX('home', NB0, 0);
    return {
      reset() { S({}); BX('home', NB0, 0); retr(); inDrum(spare, 1); H(hs); L(.02); },
      steps: [
        { t: 'Approach', c: 'The drone flies in and hovers above the box.', d: 2.2, f: u => { S({}); PRE(); K.approach(d, deckOff, u * .6, undefined, P0.ry); } },
        { t: 'Self-clean', c: 'A brush sweeps the sand off the deck and air-knives blow the contacts clean.', d: 3.2, f: u => { S({ sw: K.clamp(u / .65), blow: K.clamp((u - .4) / .6) }); PRE(); K.approach(d, deckOff, .6, undefined, P0.ry); d.root.position.y += .02 * Math.sin(u * 12); } },
        { t: 'Land', c: 'Clean deck: the drone lands a little off centre and crooked.', d: 1.6, f: u => { S(A); PRE(); K.approach(d, deckOff, .6 + .4 * u, undefined, P0.ry); } },
        { t: 'Push-bars', c: 'Four push-bars close, centre the skids and clamp the drone.', d: 2.0, f: u => { const p = S({ sw: 1, bars: K.seg(u, 0, 1), led: u > .95 ? 1 : 0 }); PRE(); K.dronePose(d, [x0 + p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); } },
        { t: 'Parcel down', c: 'Hatch opens. A cradle rises, takes the parcel and lowers it into the bay.', d: 2.0, f: u => {
          const y = u < .45 ? K.lerp(lowY, upY, K.seg(u, .1, .45)) : K.lerp(upY, lowY, K.seg(u, .5, 1));
          S(Object.assign({}, B, { hatch: K.seg(u, 0, .2), crA: y })); hold(); BX(u < .47 ? 'home' : [x0, boxY(y), 0], NB0, 0); } },
        { t: 'Into the shop', c: 'The wall shutter lifts and the carriage runs through the wall: its second cradle lifts the order, the first sets the parcel down.', d: 3.6, f: u => {
          const c = u < .4 ? K.lerp(0, -.9, K.seg(u, .08, .4)) : K.lerp(-.9, z1, K.seg(u, .5, .68)), yB = K.lerp(lowY - .07, lowY, K.seg(u, .4, .5)), yA = K.lerp(lowY, lowY - .07, K.seg(u, .68, .8));
          S(Object.assign({}, B, { hatch: 1, car: c, crA: yA, crB: yB, shut: K.seg(u, 0, .1) })); hold();
          BX([x0, boxY(Math.max(yA, ry)), c], u < .4 ? NB0 : [x0, boxY(Math.max(yB, ry)), c - Q], 0); } },
        { t: 'Swap and clip', c: 'The parcel rolls away on the counter belt. The carriage returns and lifts the order into the clips.', d: 3.0, f: u => {
          const c = K.lerp(z1, Q, K.seg(u, .25, .62)), yB = u < .65 ? lowY : u < .82 ? K.lerp(lowY, upY, K.seg(u, .65, .8)) : K.lerp(upY, lowY, K.seg(u, .87, 1));
          S(Object.assign({}, B, { hatch: 1, car: c, crA: lowY - .07, crB: yB, shut: 1 })); hold();
          BX([x0 + 1.1 * K.seg(u, 0, .3), boxY(ry), z1], u < .8 ? [x0, boxY(Math.max(yB, ry)), c - Q] : 'home', u >= .8 ? 1 : 0); } },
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
        { t: 'Release and lift-off', c: 'Shop staff take the parcel off the counter. Bars release; the drone leaves with a fresh battery and the shop order.', d: 3.2, f: u => {
          S(Object.assign({}, E, { bars: 1 - K.seg(u, 0, .3), led: u < .1 ? 1 : 0, ok: 1 }, {})); BX(u < .4 ? CONV : null, 'home', 1); drum.rotation.x = Math.PI / 3; inDrum(spare, 0); H(DX + .17); L(.12 + .3 * u);
          const v = K.clamp((u - .25) / .75); K.depart(d, deck, v); d.spin = K.seg(u, .1, .35); } },
      ]
    };
  }
});
