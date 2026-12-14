// K17 - Twin Pad Box. Variant of V01 (round 4, parcel path axis).
DL.add({
  id: 'K17', fam: 'K', round: 4, from: ['V01', 'C06', 'B01', 'G07'], name: 'Twin Pad Box',
  tag: "A long 3.1 x 1.5 m box with two landing pads, two sets of push-bars and one shared battery wheel in the middle, so two drones are served at once.",
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 5, cost: 112000, turn: 48,
  foot: [3.1, 1.5], h: 1.5, person: [-2.3, -0.9],
  poc: "Two plywood pads side by side with one hand-turned battery wheel between them; one person swaps packs and parcels at both pads.",
  pros: ["Two drones served in one 48 s cycle: double throughput on one site", "One shared battery wheel and one brain for both pads", "Cost per drone served is about 15 percent lower than two cubes"],
  cons: ["Footprint 4.65 square metres, twice the cube", "Both drones need their wind window at the same time", "Wheel is a single point of failure for both pads"],
  hero: 0.7, cam: [4.4, 3.2, 6.0], look: [0, 0.85, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const d2 = K.makeDrone(); world.add(d2.root);
    const DY = .62, CY = DY + V.cas.y, CARY = DY - .5, lowY = CARY + .09, upY = DY + .04, P = .42, boxY = y => y + .135;
    const g = K.group(world), sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    // ---- long frame, floor, glass ----
    K.box(3.1, .05, 1.5, M.concrete, g, [0, .025, 0]);
    [-1.55, 0, 1.55].forEach(sx => [-1, 1].forEach(sz => { K.box(.05, 1.5, .05, M.dark, g, [sx, .75, sz * .725]); K.sphere(.016, M.ledB, g, [sx, 1.5, sz * .725], 8); }));
    [-1, 1].forEach(s => { K.box(3.1, .05, .05, M.accent, g, [0, 1.475, s * .725]); K.box(.05, .05, 1.4, M.accent, g, [s * 1.55, 1.475, 0]); K.box(3.1, .03, .03, M.dark, g, [0, DY + .2, s * .725]); K.box(.01, DY - .06, 1.4, M.glass, g, [s * 1.57, DY / 2, 0]); });
    K.box(3.1, DY - .06, .01, M.glass, g, [0, DY / 2, -.745]);
    [[.82, -1.14], [.46, 0], [.82, 1.14]].forEach(([w, c]) => K.box(w, DY - .06, .01, M.glass, g, [c, DY / 2, .745]));
    // ---- deck with two hatch holes ----
    const t = .06, hx = .24, hz = .18;
    [-1, 1].forEach(s => K.box(3.1, t, .75 - hz, M.alu, g, [0, DY - t / 2, s * (hz + .75) / 2]));
    [[.41, -1.345], [1.32, 0], [.41, 1.345]].forEach(([w, c]) => K.box(w, t, 2 * hz, M.alu, g, [c, DY - t / 2, 0]));
    // ---- shared battery wheel between the pads: axis along z, slots radial, packs enter horizontally at 3 and 9 o'clock ----
    K.box(.7, .08, .34, M.dark, g, [0, DY + .04, 0]); [-1, 1].forEach(s => K.box(.06, CY - DY - .08, .06, M.dark, g, [0, (DY + .08 + CY) / 2, s * .2]));
    K.cyl(.03, .03, .5, M.steel, g, [0, CY, 0], [Math.PI / 2, 0, 0]);
    const wh = K.group(g, [0, CY, 0]), WR = .18, th = k => k * Math.PI / 3;
    K.cyl(.07, .07, .16, M.accent, wh, [0, 0, 0], [Math.PI / 2, 0, 0]); [-1, 1].forEach(s => K.torus(.3, .012, M.steel, wh, [0, 0, s * .07]));
    for (let k = 0; k < 6; k++) { const a = th(k); K.box(.22, .095, .12, M.glass, wh, [.19 * Math.cos(a), .19 * Math.sin(a), 0], [0, 0, a]); K.box(.012, .12, .13, M.steel, wh, [.3 * Math.cos(a), .3 * Math.sin(a), 0], [0, 0, a]); if (k === 2 || k === 5) K.cassette(wh).userData.fixed = (() => { const c = wh.children[wh.children.length - 1]; c.position.set(WR * Math.cos(a), WR * Math.sin(a), 0); c.rotation.set(0, 0, a + Math.PI); return 1; })(); }
    const inWheel = (o, k) => { wh.add(o); o.position.set(WR * Math.cos(th(k)), WR * Math.sin(th(k)), 0); o.rotation.set(0, 0, th(k) + Math.PI); o.visible = true; };
    // ---- pads ----
    const mkBar = (len, w, par, pos) => { const b = K.group(par, pos); K.box(len, .05, w, M.accent, b, [0, .025, 0]); K.box(len, .01, w + .005, M.rubber, b, [0, .008, 0]); b.userData.led = K.sphere(.013, M.ledO.clone(), b, [len / 2 - .05, .056, 0], 8); return b; };
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const mkPad = (x, o, dr, ry, from, to) => {
      const p = { x, o, d: dr, ry, from, to, nb: K.parcel(world, [0, 0, 0], M.cardboard), deck: [x, DY, 0], off: [x - o * .12, DY, -.12] };
      p.zb = [1, -1].map(s => { const b = mkBar(.9, .03, g, [x, DY, s * .675]); K.box(.6, .02, .008, M.yellow, b, [0, .03, -s * .02]); K.box(.62, .02, .025, M.steel, b, [0, .095, -s * .02]); return b; });
      p.xb = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => ({ sx, b: mkBar(.06, .06, g, [x + sx * .57, DY, sz * .27]) }));
      // brush roller on z-rails, gutter
      K.box(1.2, .008, .07, M.dark, g, [x, DY + .004, -.585]); [-.64, .64].forEach(dx => { K.box(.02, .012, 1.2, M.steel, g, [x + dx, DY + .006, 0]); });
      p.sw = K.group(world); p.roll = K.group(p.sw, [0, DY + .055, 0]);
      K.cyl(.035, .035, 1.2, M.dark, p.roll, [x, 0, 0], [0, 0, Math.PI / 2]);
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; K.box(1.2, .05, .012, M.yellow, p.roll, [x, Math.sin(a) * .055, Math.cos(a) * .055], [Math.PI / 2 - a, 0, 0]); }
      [-.64, .64].forEach(dx => K.box(.04, .12, .05, M.dark, p.sw, [x + dx, DY + .06, 0]));
      p.grains = []; for (let i = 0; i < 70; i++) p.grains.push({ m: K.box(.035, .01, .03, sandM, world, [0, 0, 0]), x: x - .56 + rnd() * 1.12, z: -.46 + rnd() * .9, r: rnd() * 3 });
      p.sheets = []; p.dust = [];
      p.zb.forEach((b, bi) => { const s = bi ? -1 : 1; const sh = K.box(.6, .003, .06, airM, b, [0, .06, -s * .045], [s * .6, 0, 0]); sh.castShadow = false; p.sheets.push(sh); for (let i = 0; i < 8; i++) p.dust.push({ m: K.box(.025, .012, .025, sandM, world, [0, 0, 0]), x: -.26 + i * .075, s }); });
      // hatch, carriage with two cradles (inc at 0, out at o*P)
      p.dl = K.box(.48, .02, .18, M.steel, g, [x, DY - .09, -.09]); p.dr = K.box(.48, .02, .18, M.steel, g, [x, DY - .09, .09]);
      p.carr = K.group(g, [x, CARY, 0]); K.box(P + .46, .04, .46, M.accent, p.carr, [o * P / 2, 0, 0]);
      const mkCr = xl => { const pl = K.box(.46, .02, .36, M.accent, p.carr, [xl, 0, 0]); const pole = K.box(.05, 1, .05, M.steel, p.carr, [xl, 0, 0]); return y => { pl.position.y = y - CARY - .01; pole.scale.y = Math.max(.01, y - CARY - .03); pole.position.y = (y - CARY + .02) / 2; }; };
      p.crI = mkCr(0); p.crO = mkCr(o * P);
      // customer door
      p.fd = K.group(g, [x - o * P, .1, .756]);
      K.box(.5, .04, .02, M.accent, p.fd, [0, .02, 0]); K.box(.5, .04, .02, M.accent, p.fd, [0, .44, 0]); [-1, 1].forEach(s => K.box(.04, .46, .02, M.accent, p.fd, [s * .23, .23, 0])); K.box(.42, .38, .006, M.glass, p.fd, [0, .23, 0]); K.box(.16, .03, .03, M.dark, p.fd, [0, .37, .02]);
      p.spare = K.cassette(world); p.cx = 0;
      p.mats = k => { p.d.box.children[0].material = k ? M.cardboard : M.white; p.nb.children[0].material = k ? M.white : M.cardboard; };
      p.BX = (inc, out, sw) => { p.mats(sw); const a = sw ? out : inc, b = sw ? inc : out; if (a === 'home') K.boxHome(p.d); else if (a) K.toWorld(ctx, p.d.box, a); else p.d.box.visible = false; if (b) K.toWorld(ctx, p.nb, b); else p.nb.visible = false; };
      p.Ip = (cf, y) => [x - o * P * cf, boxY(y), 0]; p.Op = (cf, y) => [x + o * P - o * P * cf, boxY(y), 0];
      p.hold = () => K.dronePose(p.d, p.deck, p.ry, 0);
      p.hh = K.box(.03, .05, .05, M.accent, g, [x, CY, 0]); p.hr = K.box(1, .016, .016, M.accent, g, [x, CY, 0]);
      p.H = hx0 => { p.hh.position.x = hx0; span(p.hr, hx0, -o * .05); };
      return p;
    };
    const pads = [mkPad(-.9, -1, d, 0, [-6, 5, -3], [-6, 6, 3]), mkPad(.9, 1, d2, Math.PI, [6, 5, -3], [6, 6, 3])];
    [-1, 1].forEach(s => K.rod([-1.5, CARY - .045, s * .34], [1.5, CARY - .045, s * .34], .012, M.steel, g));
    // front: shared screen and charge bars
    const scr = K.screen(.3, .16, g, [0, .3, .756], undefined, K.M.ledO.clone()), scrF = scr.children[1];
    [-.1, .1].forEach(s => K.chargeBar(g, [s, .17, .756], [0, 0, 0], .12).set(.9));
    const stat = ok => scrF.material.emissive.setHex(ok ? 0x2fff8a : 0xff7a1a);
    // ---- per-frame helpers ----
    const place = (p, c) => { const bz = K.lerp(.675, .277, c), bx = K.lerp(.57, .32, c), gz = bz - .277, gx = bx - .32 + .02; p.zb[0].position.z = bz; p.zb[1].position.z = -bz; p.xb.forEach(q => { q.b.position.x = p.x + q.sx * bx; }); return [K.clamp(-p.o * .12, -gx, gx), K.clamp(-.12, -gz, gz), p.ry + .1 * (1 - K.seg(c, .2, 1))]; };
    const sweep = v => { const out = K.seg(v, 0, .5), back = K.seg(v, .5, 1), sz = v < .5 ? K.lerp(.55, -.5, out) : K.lerp(-.5, .55, back), m = v < .5 ? sz : -.5;
      pads.forEach(p => { p.sw.position.z = sz; p.roll.rotation.x = sz * 20; p.grains.forEach(q => { const z = Math.min(q.z, m - .06); q.m.position.set(q.x, DY + .005 - (z < -.5 ? .012 : 0), z); q.m.rotation.y = q.r; q.m.visible = z > -.55; }); }); };
    const blow = (u, on) => { const b = K.seg(u, .1, .9); pads.forEach(p => { p.sheets.forEach(sh => { sh.visible = on; sh.material.opacity = .25 + .25 * Math.abs(Math.sin(u * 40)); }); p.dust.forEach((q, i) => { q.m.position.set(p.x + q.x + (i % 2 ? 1 : -1) * .5 * b, DY + .045 + .12 * Math.sin(b * Math.PI), q.s * (.66 - .1 * b)); q.m.visible = on && b < .97; }); }); };
    const spin2 = ph => { d2.props.forEach((q, i) => { if (d2.spin > .01) q.rotation.y = ph * (i % 2 ? 1 : -1); q.userData.disc.material.opacity = d2.spin * .22; q.children[0].visible = d2.spin < .3; }); };
    const S = o => {
      o = Object.assign({ sw: 0, blow: 0, bars: 0, led: 0, hatch: 0, ok: 0, cf: 0, crA: lowY, crB: lowY, door: 0 }, o);
      sweep(o.sw); blow(o.blow, o.blow > 0 && o.blow < 1); stat(o.ok); const r = [];
      pads.forEach(p => { r.push(place(p, o.bars)); p.zb.concat(p.xb.map(q => q.b)).forEach(b => b.userData.led.material.emissive.setHex(o.led ? 0x2fff8a : 0xff7a1a)); p.dl.position.z = -.09 - .2 * o.hatch; p.dr.position.z = .09 + .2 * o.hatch; p.carr.position.x = p.x - p.o * P * o.cf; p.crI(o.crA); p.crO(o.crB); p.fd.rotation.x = 1.5 * o.door; });
      return r;
    };
    const A = { sw: 1 }, B = Object.assign({}, A, { bars: 1, led: 1 }), E = Object.assign({}, B, { cf: 1 });
    const BXall = (fn, sw) => pads.forEach(p => { const r = fn(p); p.BX(r[0], r[1], sw); });
    const PRE = () => BXall(p => ['home', p.Op(0, lowY)], 0);
    const outBox = () => BXall(p => [p.Ip(1, lowY), 'home'], 1);
    const SA = .9 - WR, hhome = p => -p.o * .07, hpos = (p, s) => p.x - p.o * 0 + (p.o < 0 ? s + .125 : -s - .125) ;
    const HH = (fn) => pads.forEach(p => p.H(fn(p)));
    const appr = (uu, fl) => pads.forEach(p => K.approach(p.d, p.off, uu, p.from, p.ry + .1));
    const syn = ph => spin2(ph);
    return {
      reset() { S({}); PRE(); inWheel(pads[0].spare, 4); inWheel(pads[1].spare, 1); wh.rotation.z = 0; HH(hhome); },
      steps: [
        { t: 'Two arrive', c: 'Two drones fly in and hover above their pads.', d: 2.4, f: u => { S({}); PRE(); inWheel(pads[0].spare, 4); inWheel(pads[1].spare, 1); wh.rotation.z = 0; HH(hhome); appr(u * .6); syn(u * 30); } },
        { t: 'Self-clean', c: 'Two brushes sweep the sand off both decks and air-knives blow the contacts clean.', d: 3.0, f: u => { S({ sw: K.clamp(u / .65), blow: K.clamp((u - .4) / .6) }); PRE(); appr(.6); pads.forEach(p => p.d.root.position.y += .02 * Math.sin(u * 12)); syn(u * 30 + 30); } },
        { t: 'Land', c: 'Clean decks: both drones land a little off centre.', d: 1.6, f: u => { S(A); PRE(); appr(.6 + .4 * u); syn(u * 30 + 60); } },
        { t: 'Push-bars', c: 'Two sets of push-bars centre and clamp both drones.', d: 2.0, f: u => { const r = S({ sw: 1, bars: K.seg(u, 0, 1), led: u > .95 ? 1 : 0 }); PRE(); pads.forEach((p, i) => K.dronePose(p.d, [p.x + r[i][0], DY, r[i][1]], r[i][2], 1 - K.seg(u, 0, .25))); syn(u * 20 + 90); } },
        { t: 'Parcels down', c: 'Both hatches open and both cradles take their parcels down into the bay.', d: 2.0, f: u => {
          const y = u < .45 ? K.lerp(lowY, upY, K.seg(u, .1, .45)) : K.lerp(upY, lowY, K.seg(u, .5, 1));
          S(Object.assign({}, B, { hatch: K.seg(u, 0, .2), crA: y })); pads.forEach(p => { p.hold(); p.BX(u < .47 ? 'home' : p.Ip(0, y), p.Op(0, lowY), 0); }); } },
        { t: 'Swap boxes', c: 'Each carriage slides across and lifts the outgoing parcel into the clips.', d: 2.6, f: u => {
          const cf = K.seg(u, 0, .32), y = u < .6 ? K.lerp(lowY, upY, K.seg(u, .36, .6)) : K.lerp(upY, lowY, K.seg(u, .72, 1));
          S(Object.assign({}, B, { hatch: 1, cf, crB: y })); pads.forEach(p => { p.hold(); p.BX(p.Ip(cf, lowY), u < .6 ? p.Op(cf, y) : 'home', u >= .6 ? 1 : 0); }); } },
        { t: 'Pull packs', c: 'Hatches close. Two hook rods pull both old batteries into the wheel.', d: 1.8, f: u => {
          S(Object.assign({}, E, { hatch: 1 - K.seg(u, 0, .25) })); outBox(); pads.forEach(p => p.hold()); wh.rotation.z = 0; const a = K.seg(u, 0, .4), s = SA * K.seg(u, .4, 1);
          pads.forEach(p => { K.casSlide(p.d, s); p.H(u < .4 ? K.lerp(hhome(p), hpos(p, 0), a) : hpos(p, s)); }); } },
        { t: 'Index', c: 'The wheel turns one step and two charged packs line up.', d: 1.4, f: u => {
          S(E); outBox(); pads.forEach(p => p.hold()); wh.rotation.z = -Math.PI / 3 * K.seg(u, .3, 1); inWheel(pads[0].d.cas, 3); inWheel(pads[1].d.cas, 0); pads.forEach(p => p.H(K.lerp(hpos(p, SA), hhome(p), K.seg(u, 0, .25)))); } },
        { t: 'Push in', c: 'The rods push the fresh batteries home. Both customer doors open.', d: 1.8, f: u => {
          S(Object.assign({}, E, { door: K.seg(u, .2, .5), ok: u > .8 ? 1 : 0 })); outBox(); pads.forEach(p => p.hold()); wh.rotation.z = -Math.PI / 3; inWheel(pads[0].d.cas, 3); inWheel(pads[1].d.cas, 0);
          const s = SA * (1 - K.seg(u, .15, .75));
          pads.forEach(p => p.H(u < .15 ? K.lerp(hhome(p), hpos(p, SA), K.seg(u, 0, .15)) : u < .75 ? hpos(p, s) : K.lerp(hpos(p, 0), hhome(p), K.seg(u, .75, 1))));
          if (u >= 1) { pads.forEach((p, i) => { K.casHome(p.d); inWheel(p.spare, i ? 0 : 3); }); } else { K.toWorld(ctx, pads[0].spare, [pads[0].x + s, CY, 0], 0); K.toWorld(ctx, pads[1].spare, [pads[1].x - s, CY, 0], Math.PI); } } },
        { t: 'Release and lift-off', c: 'Both customers take their parcels. Bars release and both drones leave with fresh batteries and new parcels.', d: 3.2, f: u => {
          S(Object.assign({}, E, { bars: 1 - K.seg(u, 0, .3), led: u < .1 ? 1 : 0, ok: 1, door: K.seg(u, .1, .35) - K.seg(u, .75, .95) })); BXall(p => [u < .5 ? p.Ip(1, lowY) : null, 'home'], 1);
          wh.rotation.z = -Math.PI / 3; inWheel(pads[0].spare, 3); inWheel(pads[1].spare, 0); pads.forEach(p => p.H(hhome(p)));
          const v = K.clamp((u - .25) / .75); pads.forEach(p => K.depart(p.d, p.deck, v, p.to, p.ry)); d.spin = K.seg(u, .1, .35); d2.spin = d.spin; spin2(u * 40 + 120); } },
      ]
    };
  }
});
