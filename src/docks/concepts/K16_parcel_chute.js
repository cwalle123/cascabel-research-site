// K16 - Parcel Chute. Variant of V01 (round 4, parcel path axis).
DL.add({
  id: 'K16', fam: 'K', round: 4, from: ['V01', 'C04', 'C10'], name: 'Parcel Chute',
  tag: "No lift for the delivery: a padded ramp folds out under the hatch and the parcel slides into a locked bin below; the outgoing parcel is posted from a top slot.",
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 3, cost: 60000, turn: 45,
  foot: [1.5, 2.0], h: 1.5, person: [2.0, 1.4],
  poc: "A plywood hatch lid that hinges into a foam-lined ramp over a lockable crate; the outgoing parcel is dropped in a post-box slot and pushed across by hand.",
  pros: ["Delivery drop has no lift: just a ramp, so fewer parts", "Customers post outgoing parcels from the top, like a mailbox", "Locked bin holds the parcel until the customer collects it"],
  cons: ["A 40 cm drop on to the ramp needs padding and a light parcel", "Ramp must retract fully before the cradle can lift", "Post-box adds 0.45 m to the front of the dock"],
  hero: 0.43, cam: [-2.4, 2.5, 4.7], look: [0.1, 0.8, 0.3],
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
    [-1, 1].forEach(s => K.box(.01, DY - .06, 1.4, M.glass, g, [s * .745, DY / 2, 0])); K.box(1.4, DY - .06, .01, M.glass, g, [0, DY / 2, -.745]);
    K.box(.33, DY - .06, .01, M.glass, g, [-.055, DY / 2, .745]); K.box(.055, DY - .06, .01, M.glass, g, [.6975, DY / 2, .745]);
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
    // ---- hatch doors, carriage with ONE cradle (outgoing parcel), padded ramp and locked bin ----
    const dl = K.box(.48, .02, .18, M.steel, g, [x0, DY - .09, -.09]), dr = K.box(.48, .02, .18, M.steel, g, [x0, DY - .09, .09]);
    const hatch = o => { dl.position.z = -.09 - .2 * o; dr.position.z = .09 + .2 * o; };
    [-1, 1].forEach(s => K.rod([-.72, CARY - .045, s * .34], [.72, CARY - .045, s * .34], .012, M.steel, g));
    const carr = K.group(g, [x0, CARY, 0]); K.box(.5, .04, .46, M.accent, carr, [P, 0, 0]);
    const plB = K.box(.46, .02, .36, M.accent, carr, [P, 0, 0]), poleB = K.box(.05, 1, .05, M.steel, carr, [P, 0, 0]);
    const crB = y => { plB.position.y = y - CARY - .01; poleB.scale.y = Math.max(.01, y - CARY - .03); poleB.position.y = (y - CARY + .02) / 2; };
    let cx = 0; const car = v => { cx = v; carr.position.x = x0 + v; };
    const Op = (c, y) => [x0 + P + c, boxY(y), 0], ST0 = Op(0, lowY), BIN = [-.52, .195, 0], TH = .61, RW = .48;
    const padM = K.mat(0x3d7a5a, { roughness: .9 });
    const ramp = K.group(g); K.box(RW, .03, .36, padM, ramp, [-RW / 2, 0, 0]); [-1, 1].forEach(s => K.box(RW, .05, .02, M.accent, ramp, [-RW / 2, .025, s * .18]));
    const rampSet = rp => { ramp.position.set(K.lerp(-.24, .19, rp), K.lerp(.45, .53, rp), 0); ramp.rotation.z = TH * K.seg(rp, .5, 1); };
    K.box(.43, .02, .44, M.steel, g, [-.515, .06, 0]); [-1, 1].forEach(s => K.box(.43, .3, .02, M.glass, g, [-.515, .21, s * .22]));
    K.box(.43, .02, .02, M.accent, g, [-.515, .37, .22]); K.box(.43, .02, .02, M.accent, g, [-.515, .37, -.22]);
    // ---- post-box on the front: glass tower with a top slot; the outgoing parcel is dropped in and a pusher feeds it to the cradle ----
    const PXc = x0 + P, PZc = .98;
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => K.box(.04, .82, .04, M.dark, g, [PXc + sx * .27, .46, PZc + sz * .21])));
    K.box(.56, .03, .46, M.dark, g, [PXc, .185, PZc]);
    [-1, 1].forEach(s => K.box(.01, .66, .46, M.glass, g, [PXc + s * .28, .53, PZc])); K.box(.56, .66, .01, M.glass, g, [PXc, .53, PZc + .23]);
    K.box(.56, .03, .06, M.accent, g, [PXc, .87, PZc - .2]); K.box(.56, .03, .06, M.accent, g, [PXc, .87, PZc + .2]); [-1, 1].forEach(s => K.box(.06, .03, .34, M.accent, g, [PXc + s * .25, .87, PZc]));
    K.box(.2, .015, .03, M.yellow, g, [PXc, .886, PZc + .2]);
    const fp = K.box(.34, .2, .02, M.accent, g, [0, 0, 0]);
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
    const fd = K.group(g, [x0 - P * 1 + .02, .1, .756]);
    K.box(.5, .04, .02, M.accent, fd, [0, .02, 0]); K.box(.5, .04, .02, M.accent, fd, [0, .44, 0]);
    [-1, 1].forEach(s => K.box(.04, .46, .02, M.accent, fd, [s * .23, .23, 0])); K.box(.42, .38, .006, M.glass, fd, [0, .23, 0]); K.box(.16, .03, .03, M.dark, fd, [0, .37, .02]);
    const scr = K.screen(.3, .16, g, [.39, .55, 1.225], undefined, K.M.ledO.clone()), scrF = scr.children[1];
    K.chargeBar(g, [.39, .4, 1.225], [0, 0, 0], .3).set(.9);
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
      o = Object.assign({ sw: 0, blow: 0, bars: 0, led: 0, hatch: 0, ok: 0, car: 0, crB: lowY, door: 0, rp: 0, fz: null }, o);
      sweep(o.sw); blow(o.blow, o.blow > 0 && o.blow < 1); const p = place(o.bars); ledAll(o.led); hatch(o.hatch); car(o.car); crB(o.crB); stat(o.ok); fd.rotation.x = 1.5 * o.door; rampSet(o.rp);
      fp.visible = o.fz != null; if (o.fz != null) fp.position.set(PXc, boxY(lowY), o.fz + .19);
      return p;
    };
    const A = { sw: 1 }, B = Object.assign({}, A, { bars: 1, led: 1 }), E = Object.assign({}, B, { car: -P });
    const XS = u => ({}), outBox = () => BX(BIN, 'home', 1);
    const PRE = () => BX('home', ST0, 0);
    const surf = s => [.19 - s * Math.cos(TH) + Math.sin(TH) * .14, .53 - s * Math.sin(TH) + Math.cos(TH) * .14, 0];
    return {
      reset() { S({}); BX('home', ST0, 0); retr(); inDrum(spare, 1); H(hs); L(.02); },
      steps: [
        { t: 'Approach', c: 'The drone flies in. A customer posts the outgoing parcel into the top slot and it is pushed inside.', d: 2.6, f: u => {
          const fall = K.seg(u, .08, .4), feed = K.seg(u, .5, .85), y = K.lerp(1.4, boxY(lowY), fall * fall), z = K.lerp(PZc, 0, feed);
          S({ fz: u > .45 && u < .88 ? z : null }); BX('home', [PXc, y, z], 0); K.approach(d, deckOff, u * .6, undefined, P0.ry); } },
        { t: 'Self-clean', c: 'A brush sweeps the sand off the deck and air-knives blow the contacts clean.', d: 3.2, f: u => { S({ sw: K.clamp(u / .65), blow: K.clamp((u - .4) / .6) }); PRE(); K.approach(d, deckOff, .6, undefined, P0.ry); d.root.position.y += .02 * Math.sin(u * 12); } },
        { t: 'Land', c: 'Clean deck: the drone lands a little off centre and crooked.', d: 1.6, f: u => { S(A); PRE(); K.approach(d, deckOff, .6 + .4 * u, undefined, P0.ry); } },
        { t: 'Push-bars', c: 'Four push-bars close, centre the skids and clamp the drone.', d: 2.0, f: u => { const p = S({ sw: 1, bars: K.seg(u, 0, 1), led: u > .95 ? 1 : 0 }); PRE(); K.dronePose(d, [x0 + p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); } },
        { t: 'Chute drop', c: 'Hatch opens, a padded ramp swings out. The parcel is released, slides down and drops into the locked bin.', d: 3.0, f: u => {
          const rp = u < .86 ? K.seg(u, .08, .3) : 1 - K.seg(u, .86, 1), s0 = .3, L0 = .48; let inc, rz = 0;
          if (u < .3) inc = 'home';
          else if (u < .42) { const t = K.seg(u, .3, .42), a = surf(s0); inc = [K.lerp(x0, a[0], t), K.lerp(DY + .175, a[1], t), 0]; rz = TH * t; }
          else if (u < .64) { inc = surf(K.lerp(s0, L0, K.seg(u, .42, .64))); rz = TH; }
          else { const t = K.seg(u, .64, .86), a = surf(L0); inc = [K.lerp(a[0], BIN[0], t), K.lerp(a[1], BIN[1], t * t), 0]; rz = TH * (1 - t); }
          S(Object.assign({}, B, { hatch: K.seg(u, 0, .12), rp })); hold(); BX(inc, ST0, 0, rz); } },
        { t: 'Feed and clip', c: 'The ramp is stowed. The carriage slides over and lifts the outgoing parcel into the clips.', d: 2.4, f: u => {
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
