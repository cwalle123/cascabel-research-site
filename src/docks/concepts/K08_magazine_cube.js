// K08 - Magazine Cube
DL.add({
  id: 'K08', fam: 'K', round: 4,
  from: ['V01', 'B04', 'B01'], name: 'Magazine Cube',
  tag: 'The drum is replaced by a tall gravity magazine on the +x face: eight packs stacked, the fresh one drops into place and the spent one falls to a charging tray below.',
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter', 'weather'], auto: 5, wild: 4, cost: 68000, turn: 46,
  foot: [1.75, 1.5], h: 1.8, person: [-1.4, -.7],
  poc: 'Plywood cube plus a clear acrylic tube magazine: packs stacked by hand, a servo trap door and a hand-pushed rod.',
  pros: ['Gravity does the indexing: no drum, no carriage', 'Eight fresh packs ready, the most of any variant', 'Spent packs charge in a stack you can see at a glance'],
  cons: ['Tower makes the dock 0.3 m wider and 0.3 m taller than the cube', 'Stack jams if one pack is slightly off', 'Trap door and hook still have to be timed together'],
  hero: 0.7, cam: [4.4, 2.9, 4.8], look: [.25, 1.0, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M;
    const CARYD = .5, HYD = .09, YAW = 0;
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

    // ---- gravity magazine tower on the +x face: 8 fresh packs above a transfer chamber, spent packs charge in a tray below ----
    const TX = .86, CLP = .118, HR = TX + CLP, HX0 = x0 + CLP, PIT = .09;
    const tw = K.group(g);
    K.box(.36, .05, .5, M.concrete, tw, [.89, .025, 0]);
    K.box(.22, CY - .36 - .05, .16, M.dark, tw, [TX, (.05 + CY - .36) / 2, 0]);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => K.box(.02, 1.13, .02, M.steel, tw, [TX + sx * .115, 1.205, sz * .075])));
    K.box(.24, .78, .16, M.glass, tw, [TX, CY + .43, 0]); K.box(.24, .32, .16, M.glass, tw, [TX, CY - .21, 0]);
    K.box(.26, .03, .18, M.dark, tw, [TX, 1.78, 0]); K.sphere(.016, M.ledG, tw, [TX, 1.81, 0], 8);
    K.box(.26, .02, .18, M.accent, tw, [TX, CY + .09 - .05, 0]);           // gate under the stack (open window in the middle)
    K.box(.03, .12, .12, M.white, tw, [1.005, CY, 0]);
    const td = [-1, 1].map(s => K.box(.22, .01, .06, M.steel, tw, [TX, CY - .052, s * .03]));
    const tdo = o => td.forEach((m, i) => { m.position.z = (i ? 1 : -1) * (.03 + .06 * o); });
    K.cassette(tw, [TX, CY - .21, 0]); K.cassette(tw, [TX, CY - .30, 0]);
    const tb = [CY - .12, CY - .21, CY - .30].map((y, i) => K.chargeBar(tw, [TX, y, .095], [0, 0, 0], .12));
    tb[1].set(.55); tb[2].set(.3);
    const stk = K.group(tw); for (let k = 0; k < 7; k++) K.cassette(stk, [TX, CY + .18 + PIT * k, 0]);
    const hg = K.group(g), hh = K.box(.03, .036, .05, M.accent, hg, [HR, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [HR, CY, 0]);
    const bat = p => {
      let hx = K.lerp(HR, HX0, sg(p, 0, .20)); hx = K.lerp(hx, HR, sg(p, .20, .42)); hx = K.lerp(hx, HX0, sg(p, .72, .90)); hx = K.lerp(hx, HR, sg(p, .90, .98));
      hh.position.x = hx; span(hr, hx, 1.0);
      tdo(sg(p, .42, .47) * (1 - sg(p, .57, .62)));
      const ya = CY - .12 * sg(p, .47, .57);
      if (p < .20) K.casHome(d); else K.toWorld(ctx, d.cas, [p <= .42 ? hx - CLP : TX, p <= .42 ? CY : ya, 0]);
      const yb = CY + PIT - PIT * sg(p, .62, .72);
      if (p < .72) K.toWorld(ctx, spare, [TX, yb, 0]); else if (p <= .90) K.toWorld(ctx, spare, [hx - CLP, CY, 0]); else K.toWorld(ctx, spare, [x0, CY, 0]);
      stk.position.y = -PIT * sg(p, .90, .96); tb[0].set(p > .57 ? .12 : .02);
      if (p >= 1) { K.casHome(d); K.toWorld(ctx, spare, [TX, CY - .12, 0]); }
    };
    return {
      reset() { S({}); nbAt(P, lowY); bat(0); },
      steps: [st.appr, st.clean, st.land, st.bars, st.parcel, st.shuttle, clipOn(),
        ST('Pull pack', 'A hook pulls the old pack out into the transfer chamber of the tower.', 2.2, 0, .42, u => ({ hatch: 1 - K.seg(u, 0, .25) })),
        ST('Drop and reload', 'Trap door opens: the old pack falls into the charging tray and a fresh one drops down.', 1.8, .42, .72),
        ST('Push in', 'The hook pushes the fresh pack into the drone. The stack drops one place.', 2.0, .72, 1, u => ({ door: K.seg(u, .5, .85) })),
        release(() => bat(1))]
    };
  }
});
