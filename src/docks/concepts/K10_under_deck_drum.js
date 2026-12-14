// K10 - Under-Deck Drum
DL.add({
  id: 'K10', fam: 'K', round: 4,
  from: ['V01', 'B06', 'B01'], name: 'Under-Deck Drum',
  tag: 'The revolver now lies flat under the deck on a drawer; it slides under the hatch and a tray drops the old pack down and lifts the fresh one up through the deck centre.',
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 4, cost: 64000, turn: 50,
  foot: [2.0, 1.5], h: 1.5, person: [-1.4, -.7],
  poc: 'Hand-spun printed flat carousel in a drawer under a plywood deck; trays lifted by hand through the hatch.',
  pros: ['Nothing beside the drone: the deck above stays completely clear', 'Pack moves straight up and down, no hook or sideways pull', 'Drum is protected from rain and sand under the deck'],
  cons: ['Drawer sticks out 0.5 m on the +x side', 'Drum must park out of the way every time the parcel cradle rises', 'Hatch stays open longer, so more dust can fall in'],
  hero: 0.7, cam: [4.7, 1.7, 3.8], look: [.25, .8, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const CARYD = .55, HYD = .03, YAW = 0;
    const x0 = -.05, DY = .62, CY = DY + V.cas.y, deck = [x0, DY, 0], P0 = { x: .12, z: -.12, ry: .1 }, deckOff = [x0 + P0.x, DY, P0.z];
    const CARY = DY - CARYD, lowY = CARY + .09, upY = DY + .04, P = .44, boxY = y => y + .135;
    const g = K.group(world), spare = K.cassette(world), nb = K.parcel(world, [0, 0, 0], M.cardboard);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, YAW, 0);
    const sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    // ---- cube frame, floor, glass walls ----
    K.box(1.5, .05, 1.5, M.concrete, g, [0, .025, 0]);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { K.box(.05, 1.5, .05, M.dark, g, [sx * .725, .75, sz * .725]); K.sphere(.016, M.ledB, g, [sx * .725, 1.5, sz * .725], 8); }));
    [-1, 1].forEach(s => { K.box(1.5, .05, .05, M.accent, g, [0, 1.475, s * .725]); K.box(.05, .05, 1.4, M.accent, g, [s * .725, 1.475, 0]); K.box(1.4, .03, .03, M.dark, g, [0, DY + .2, s * .725]); });
    [-1, 1].forEach(s => K.box(.01, DY - .06, 1.4, M.glass, g, [s * .745, DY / 2, 0])); K.box(1.4, DY - .06, .01, M.glass, g, [0, DY / 2, -.745]);
    K.box(.945, DY - .06, .01, M.glass, g, [.2525, DY / 2, .745]);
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
      return [K.clamp(P0.x, -gx, gx), K.clamp(P0.z, -gz, gz), YAW + P0.ry * (1 - K.seg(c, .2, 1))];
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
    // ---- shuttle (C06): hatch doors, two lift cradles on a sliding carriage ----
    const dl = K.box(.48, .02, .18, M.steel, g, [x0, DY - HYD, -.09]), dr = K.box(.48, .02, .18, M.steel, g, [x0, DY - HYD, .09]);
    const hatch = o => { dl.position.z = -.09 - .2 * o; dr.position.z = .09 + .2 * o; };
    [-1, 1].forEach(s => K.rod([-.72, CARY - .045, s * .34], [.72, CARY - .045, s * .34], .012, M.steel, g));
    const carr = K.group(g, [x0, CARY, 0]); K.box(P + .46, .04, .46, M.accent, carr, [P / 2, 0, 0]);
    const mkCr = x => { const pl = K.box(.46, .02, .36, M.accent, carr, [x, 0, 0]); const pole = K.box(.05, 1, .05, M.steel, carr, [x, 0, 0]); return y => { pl.position.y = y - CARY - .01; pole.scale.y = Math.max(.01, y - CARY - .03); pole.position.y = (y - CARY + .02) / 2; }; };
    const crA = mkCr(0), crB = mkCr(P); let cx = 0; const car = v => { cx = v; carr.position.x = x0 + v; };
    const mats = k => { d.box.children[0].material = k ? M.cardboard : M.white; nb.children[0].material = k ? M.white : M.cardboard; };
    // ---- front face: customer door, status screen ----
    const fd = K.group(g, [x0 - P * 1 + .02, .1, .756]);
    K.box(.5, .04, .02, M.accent, fd, [0, .02, 0]); K.box(.5, .04, .02, M.accent, fd, [0, .44, 0]);
    [-1, 1].forEach(s => K.box(.04, .46, .02, M.accent, fd, [s * .23, .23, 0])); K.box(.42, .38, .006, M.glass, fd, [0, .23, 0]); K.box(.16, .03, .03, M.dark, fd, [0, .37, .02]);
    const scr = K.screen(.3, .16, g, [.3, .3, .756], undefined, K.M.ledO.clone()), scrF = scr.children[1];
    K.chargeBar(g, [.3, .17, .756], [0, 0, 0], .3).set(.9);
    const stat = ok => scrF.material.emissive.setHex(ok ? 0x2fff8a : 0xff7a1a);

    const bxA = () => K.toWorld(ctx, d.box, [x0 + cx, boxY(lowY), 0]), nbAt = (x, y) => K.toWorld(ctx, nb, [x0 + x, boxY(y), 0]);
    const S = o => {
      o = Object.assign({ sw: 0, blow: 0, bars: 0, led: 0, hatch: 0, car: 0, crA: lowY, crB: lowY, mats: 0, door: 0, ok: 0 }, o);
      sweep(o.sw); blow(o.blow, o.blow > 0 && o.blow < 1); const p = place(o.bars); ledAll(o.led); hatch(o.hatch); car(o.car); crA(o.crA); crB(o.crB); mats(o.mats);
      fd.rotation.x = 1.5 * o.door; stat(o.ok); return p;
    };
    const A0 = { sw: 1 }, B = Object.assign({}, A0, { bars: 1, led: 1 });
    const C = Object.assign({}, B, { hatch: 1, car: -P }), E = Object.assign({}, B, { car: -P, mats: 1 });
    const outBox = () => { K.boxHome(d); nbAt(-P, lowY); };
    const RY0 = YAW + P0.ry, sg = (p, a, b) => K.seg(p, a, b);
    const st = {
      appr: { t: 'Approach', c: 'The drone flies in and hovers above the cube.', d: 2.2, f: u => { S({}); nbAt(P, lowY); K.approach(d, deckOff, u * .6, undefined, RY0); } },
      clean: { t: 'Self-clean', c: 'While it hovers, a brush sweeps sand into a gutter and air-knives blow the contacts clean.', d: 3.2, f: u => { S({ sw: K.clamp(u / .65), blow: K.clamp((u - .4) / .6) }); nbAt(P, lowY); K.approach(d, deckOff, .6, undefined, RY0); d.root.position.y += .02 * Math.sin(u * 12); } },
      land: { t: 'Land', c: 'Clean deck: the drone lands, a little off centre and crooked.', d: 1.6, f: u => { S(A0); nbAt(P, lowY); K.approach(d, deckOff, .6 + .4 * u, undefined, RY0); } },
      bars: { t: 'Push-bars', c: 'Four push-bars close, centre the skids to the millimetre and clamp.', d: 2.0, f: u => { const p = S({ sw: 1, bars: K.seg(u, 0, 1), led: u > .95 ? 1 : 0 }); nbAt(P, lowY); K.dronePose(d, [x0 + p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); } },
      parcel: { t: 'Parcel out', c: 'Hatch opens. A cradle rises, takes the parcel and lowers it into the bay.', d: 2.0, f: u => {
        const y = u < .45 ? K.lerp(lowY, upY, K.seg(u, .1, .45)) : K.lerp(upY, lowY, K.seg(u, .5, 1));
        S(Object.assign({}, B, { hatch: K.seg(u, 0, .2), crA: y })); hold(); nbAt(P, lowY);
        if (u < .47) K.boxHome(d); else K.toWorld(ctx, d.box, [x0, boxY(y), 0]); } },
      shuttle: { t: 'Shuttle', c: 'The shuttle slides: the outgoing box moves under the hatch.', d: 1.0, f: u => { S(Object.assign({}, C, { car: -P * K.seg(u, 0, 1) })); hold(); bxA(); nbAt(P * (1 - K.seg(u, 0, 1)), lowY); nb.position.x = x0 + cx + P; } },
    };
    const clipOn = (hf, post) => ({ t: 'Clip on', c: 'The second cradle lifts the outgoing box and clips it to the drone.', d: 1.4, f: u => {
      const y = u < .7 ? K.lerp(lowY, upY, K.seg(u, 0, .7)) : K.lerp(upY, lowY, K.seg(u, .75, 1));
      S(Object.assign({}, C, { crB: y, mats: u >= .72 ? 1 : 0, hatch: hf ? hf(u) : 1 })); hold(); bxA();
      if (u >= .72) { K.boxHome(d); nb.position.set(x0 + cx, boxY(lowY), 0); } else { nbAt(0, y); nb.position.x = x0 + cx + P; }
      if (post) post(u); } });
    const release = fin => ({ t: 'Release and lift-off', c: 'The customer takes the box. Bars release and the drone leaves with a fresh pack and parcel.', d: 3.2, f: u => {
      S(Object.assign({}, E, { bars: 1 - K.seg(u, 0, .3), led: u < .1 ? 1 : 0, door: 1 - K.seg(u, .15, .4), ok: 1 })); outBox(); nb.visible = u < .15; fin(u);
      const v = K.clamp((u - .25) / .75); K.depart(d, deck, v, [6, 6, 3], YAW); d.spin = K.seg(u, .1, .35); } });
    const bt = (def) => Object.assign({ f: null }, def);
    const ST = (t, c, dd, a, b, o) => ({ t, c, d: dd, f: u => { S(Object.assign({}, E, o ? o(u) : {})); hold(); outBox(); bat(a + (b - a) * u); } });

    // ---- under-deck flat drum on a drawer: slides in under the hatch, trays lift packs up and down through the hatch ----
    const YD = .50, RD = .30, PK = x0 + .85, ACT = x0 + .30, REST = -.047, UPT = CY - YD - .047, lev10 = [.12, 1, .9, .95, 1, .85];
    K.box(.52, .22, .92, M.glass, g, [1.0, .50, 0]); K.box(.52, .02, .92, M.dark, g, [1.0, .385, 0]); [-1, 1].forEach(s => K.box(.04, .33, .04, M.dark, g, [1.22, .22, s * .42]));
    const ds = K.group(g, [PK, 0, 0]), drum = K.group(ds, [0, YD, 0]);
    K.cyl(.05, .05, .14, M.accent, drum, [0, 0, 0]);
    const cpf = k => [-RD * Math.cos(k * Math.PI / 3), 0, RD * Math.sin(k * Math.PI / 3)], lb10 = [], trays = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3, c = cpf(k);
      K.box(.2, .095, .12, M.glass, drum, c, [0, a, 0]);
      K.rod([-.04 * Math.cos(a), -.055, .04 * Math.sin(a)], [-.22 * Math.cos(a), -.055, .22 * Math.sin(a)], .006, M.steel, drum);
      const bgk = K.group(drum, [c[0], .06, c[2]], [0, a, 0]); lb10.push(K.chargeBar(bgk, [0, 0, 0], [-Math.PI / 2, 0, 0], .12));
      if (k >= 2) K.cassette(drum, c).rotation.set(0, a, 0);
      if (k < 2) { const tg = K.group(drum, c, [0, a, 0]); trays.push({ plate: K.box(.19, .01, .09, M.accent, tg, [0, REST, 0]), pole: K.box(.03, 1, .03, M.steel, tg, [0, REST, 0]) }); }
    }
    const tray = (i, y) => { const t = trays[i]; t.plate.position.y = y; t.pole.scale.y = Math.max(.002, y + .052); t.pole.position.y = (y - .052) / 2; };
    const inDrum = (o, k, y) => { drum.add(o); const c = cpf(k); o.position.set(c[0], y || 0, c[2]); o.rotation.set(0, k * Math.PI / 3, 0); o.visible = true; };
    const bat = p => {
      ds.position.x = K.lerp(PK, ACT, sg(p, 0, .10) * (1 - sg(p, .88, 1)));
      let ta = K.lerp(REST, UPT, sg(p, .10, .22)); ta = K.lerp(ta, REST, sg(p, .24, .38));
      let tb = K.lerp(REST, UPT, sg(p, .58, .70)); tb = K.lerp(tb, REST, sg(p, .74, .86));
      drum.rotation.y = -Math.PI / 3 * sg(p, .42, .56);
      tray(0, ta); tray(1, tb);
      if (p < .24) K.casHome(d); else if (p < .38) K.toWorld(ctx, d.cas, [x0, YD + ta + .047, 0]); else inDrum(d.cas, 0, 0);
      if (p < .73) inDrum(spare, 1, tb + .047); else K.toWorld(ctx, spare, [x0, CY, 0]);
      lb10.forEach((b, i) => b.set(i === 0 ? (p > .38 ? .12 : .02) : i === 1 ? (p > .73 ? .02 : 1) : lev10[i]));
      if (p >= 1) { K.casHome(d); inDrum(spare, 0, 0); }
    };
    const park = () => { S(Object.assign({}, C, { car: -P })); hold(); bxA(); K.toWorld(ctx, nb, [x0, boxY(lowY), 0]); };
    const BS = (t, c, dd, a, b) => ({ t, c, d: dd, f: u => { park(); bat(a + (b - a) * u); } });
    return {
      reset() { S({}); nbAt(P, lowY); bat(0); },
      steps: [st.appr, st.clean, st.land, st.bars, st.parcel, st.shuttle,
        BS('Drum in, pack down', 'The drum slides in under the open hatch; a tray lifts out the old pack and lowers it into the empty chamber.', 2.6, 0, .40),
        BS('Index', 'The flat drum turns and a charged pack comes under the hatch.', 1.2, .40, .58),
        BS('Pack up', 'The tray lifts the charged pack into the drone, then the drum slides back out.', 2.6, .58, 1),
        clipOn(u => 1 - K.seg(u, .8, 1), () => bat(1)),
        release(() => bat(1))]
    };
  }
});
