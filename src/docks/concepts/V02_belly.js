// V02 - V1 Belly (finalist). Push-bars clamp the skids; everything else goes DOWN through one deck hatch:
// box -> shuttle -> front bay, old pack -> lift -> revolver, fresh pack up, outgoing box clipped on.
DL.add({
  id: 'V02', fam: 'V', round: 3, from: ['E03', 'B06', 'C06', 'A02', 'G02'], name: 'V1 Belly',
  tag: 'Push-bars clamp the skids, then the box and the battery both drop straight down through the deck into a compact cabinet with a six-pack revolver.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'multi', 'weather'], auto: 5, wild: 4, cost: 54000, turn: 30,
  foot: [1.6, 1.6], h: 1.2, person: [-1.05, 1.15],
  poc: 'Plywood cabinet with a hole in the top: two hand-cranked jacks (box, pack), a sliding plywood tray, a wooden 6-slot pack wheel turned by hand, and two threaded-rod push-bars.',
  pros: ['One hatch does everything: box, pack and charging stay inside, out of sand and rain', 'Small and tidy: 1.6 x 1.6 m, and the revolver keeps six packs charging', 'Drone leaves with a paying load and a full pack; the customer gets a front pickup window'],
  cons: ['Needs the V1 battery bay moved to the underside (and the box must come off first)', 'Many precise vertical alignments: two lifts, one shuttle, one revolver', 'Back-loading of the outgoing box needs staff or a second hatch'],
  hero: .57, cam: [2.8, 1.6, 2.5], look: [0, .88, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 1.1, CY = DY + V.cas.y, deck = [0, DY, 0];
    const g = K.group(world), PI = Math.PI;
    const nb = K.parcel(world, [0, 0, 0], M.cardboard), spare = K.cassette(world);
    const GL = K.mat(0x9fd3ff, { transparent: true, opacity: .13, roughness: .1, metalness: .1, depthWrite: false });
    const glass = (w, h, dd, pos) => { const m = K.box(w, h, dd, GL, g, pos); m.castShadow = false; return m; };
    // ---------- cabinet ----------
    K.box(1.7, .06, 1.7, M.dark, g, [0, .03, 0]); K.box(1.62, .008, 1.62, M.white, g, [0, .064, 0]);
    [-1, 1].forEach(sz => K.box(.05, DY - .06, .05, M.dark, g, [-.775, (DY - .06) / 2 + .03, sz * .775]));   // +x side stays open glass so the inside is visible
    const t = .05, hx = .26, hz = .2;                         // deck plate with a hatch hole in the middle
    [-1, 1].forEach(s => K.box(1.6, t, .8 - hz, M.alu, g, [0, DY - t / 2, s * (.8 + hz) / 2]));
    [-1, 1].forEach(s => K.box(.8 - hx, t, 2 * hz, M.alu, g, [s * (.8 + hx) / 2, DY - t / 2, 0]));
    K.box(1.5, .012, .014, M.ledB, g, [0, DY - .03, .806]);   // front light strip
    K.marker(.3, g, [-.5, DY, .55]);
    K.box(.05, .004, 1.2, M.dark, g, [-.645, DY + .002, 0]);  // sand gutter
    // walls: +x glass, -x and back steel, front = dark side panel + flap window + glass
    glass(.012, DY - .11, 1.56, [.795, (DY - .11) / 2 + .06, 0]);
    K.box(.02, DY - .11, 1.56, M.white, g, [-.79, (DY - .11) / 2 + .06, 0]);
    K.box(1.56, DY - .11, .02, M.white, g, [0, (DY - .11) / 2 + .06, -.79]);
    K.box(.3, DY - .11, .02, M.dark, g, [-.63, (DY - .11) / 2 + .06, .79]);
    glass(.68, .56, .012, [0, .34, .795]); glass(.46, DY - .11, .012, [.55, (DY - .11) / 2 + .06, .795]); glass(.1, DY - .11, .012, [-.39, (DY - .11) / 2 + .06, .795]);
    [-.34, .34].forEach(x => K.box(.03, .42, .03, M.steel, g, [x, .83, .8]));
    const flap = K.group(g, [0, 1.03, .805]); K.box(.64, .4, .02, M.steel, flap, [0, -.2, 0]); K.box(.5, .02, .03, M.accent, flap, [0, -.38, .02]);
    // status screen (front, left panel)
    const scr = K.screen(.22, .16, g, [-.63, .8, .805], [0, 0, 0], K.M.ledB.clone());
    const scrP = scr.children[1]; scrP.material = scrP.material.clone();
    [.05, 0, -.05].forEach((y, i) => K.box(.15 - i * .03, .01, .004, M.white, scr, [-.02 - i * .015, y * .8, .016]));
    const setScr = k => { const h = [0x58b6ff, 0xff9a2f, 0x2fff8a][k | 0]; scrP.material.color.setHex(h); scrP.material.emissive.setHex(h); };
    // interior lamps
    const lamp = K.mat(0xffffff, { emissive: 0xfff2dd, emissiveIntensity: 2 });
    [-1, 1].forEach(s => { K.box(.02, .01, 1.3, lamp, g, [s * .7, DY - .065, 0]).castShadow = false; });
    const pl = new THREE.PointLight(0xfff0dd, 1.6, 2.6); pl.position.set(0, .75, 0); g.add(pl);
    // ---------- deck hatch ----------
    const dl = K.box(.52, .02, .2, M.steel, g, [0, DY - .075, -.1]), dr = K.box(.52, .02, .2, M.steel, g, [0, DY - .075, .1]);
    const hatch = o => { dl.position.z = -.1 - .22 * o; dr.position.z = .1 + .22 * o; };
    // ---------- push-bars (A02) ----------
    const P0 = { x: .16, z: -.14, ry: .12 };
    const zb = [1, -1].map(s => { const b = K.group(g, [0, DY, s * .68]); K.box(.9, .05, .04, M.accent, b, [0, .025, 0]); K.box(.9, .01, .045, M.rubber, b, [0, .008, 0]); K.box(.5, .09, .1, M.dark, b, [0, 0, s * .06]); b.userData.led = K.sphere(.013, M.ledO.clone(), b, [.4, .056, 0], 8); return b; });
    const xb = [1, -1].map(s => { const b = K.group(g, [s * .7, DY, 0]); K.box(.04, .05, .7, M.accent, b, [0, .025, 0]); K.box(.04, .01, .72, M.rubber, b, [0, .008, 0]); K.box(.09, .09, .4, M.dark, b, [s * .055, 0, 0]); b.userData.led = K.sphere(.013, M.ledO.clone(), b, [0, .056, .3], 8); return b; });
    const place = c => {
      const bz = K.lerp(.68, .282, c), bx = K.lerp(.7, .3, c), gz = bz - .282, gx = bx - .3;
      zb[0].position.z = bz; zb[1].position.z = -bz; xb[0].position.x = bx; xb[1].position.x = -bx;
      return [K.clamp(P0.x, -gx, gx), K.clamp(P0.z, -gz, gz), P0.ry * (1 - K.seg(c, .2, 1))];
    };
    const ledAll = on => zb.concat(xb).forEach(b => b.userData.led.material.emissive.setHex(on ? 0x2fff8a : 0xff7a1a));
    // ---------- self-clean (G02): brush roller + air-knives ----------
    const sandM = K.mat(0xd9bf7a, { roughness: 1 }), airM = K.mat(0xffffff, { transparent: true, opacity: .4, depthWrite: false });
    let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const grains = [];
    for (let i = 0; i < 80; i++) { let x, z; do { x = -.55 + rnd() * 1.0; z = -.55 + rnd() * 1.1; } while (Math.abs(x) < .3 && Math.abs(z) < .24); grains.push({ m: K.box(.035, .01, .03, sandM, world, [0, 0, 0]), x, z, r: rnd() * 3 }); }
    [-1, 1].forEach(s => K.box(1.6, .012, .05, M.steel, g, [0, DY + .006, s * .625]));
    const sw = K.group(world), roll = K.group(sw, [0, DY + .05, 0]);
    K.cyl(.035, .035, 1.16, M.dark, roll, [0, 0, 0], [PI / 2, 0, 0]);
    for (let i = 0; i < 10; i++) { const a = i * PI / 5; K.box(.012, .05, 1.14, M.yellow, roll, [Math.cos(a) * .055, Math.sin(a) * .055, 0], [0, 0, a - PI / 2]); }
    [-1, 1].forEach(s => K.box(.12, .14, .04, M.dark, sw, [0, DY + .07, s * .625]));
    const sweep = v => {
      const out = K.seg(v, 0, .5), back = K.seg(v, .5, 1), sx = v < .5 ? K.lerp(.54, -.57, out) : K.lerp(-.57, .54, back), m = v < .5 ? sx : -.57;
      sw.position.x = sx; roll.rotation.z = -sx * 20;
      grains.forEach(q => {
        const x = Math.min(q.x, m - .06), pushed = x < q.x, z = pushed ? q.z * .6 : q.z, inHole = Math.abs(x) < .26 && Math.abs(z) < .2;
        q.m.position.set(x, DY + .005 - (x < -.62 ? .012 : 0) - (inHole ? .07 : 0), z); q.m.rotation.y = q.r; q.m.visible = x > -.68;
      });
    };
    const sheets = [], dust = [];
    zb.forEach((b, bi) => {
      const s = bi ? -1 : 1;
      K.box(.6, .02, .008, M.yellow, b, [0, .03, -s * .024]); K.box(.62, .02, .025, M.steel, b, [0, .095, -s * .02]);
      const sh = K.box(.6, .003, .06, airM, b, [0, .06, -s * .045], [s * .6, 0, 0]); sh.castShadow = false; sheets.push(sh);
      for (let i = 0; i < 8; i++) dust.push({ m: K.box(.025, .012, .025, sandM, world, [0, 0, 0]), x: -.26 + i * .075, s });
    });
    const blow = u => {
      const on = u > 0 && u < 1, b = K.seg(u, .1, .9);
      sheets.forEach(sh => { sh.visible = on; sh.material.opacity = .25 + .25 * Math.abs(Math.sin(u * 40)); });
      dust.forEach((p, i) => { p.m.position.set(p.x + (i % 2 ? 1 : -1) * .5 * b, DY + .045 + .12 * Math.sin(b * PI), p.s * (.665 + .13 * b)); p.m.visible = on && b < .97; });
    };
    // ---------- under the deck: shuttle with two box cradles (C06) ----------
    const CARY = .48, lowY = DY - .42, upY = DY + .045, PA = .27, boxY = y => y + .135;
    [-1, 1].forEach(s => K.rod([s * .38, CARY, -.77], [s * .38, CARY, .77], .012, M.steel, g));
    const carr = K.group(g, [0, CARY, 0]);
    [-1, 1].forEach(s => { K.box(.04, .05, 1.04, M.accent, carr, [s * .255, 0, 0]); [-.42, .42].forEach(z => K.box(.14, .04, .12, M.dark, carr, [s * .33, 0, z])); });
    [-PA, PA].forEach(z => K.box(.5, .04, .07, M.accent, carr, [0, 0, z]));
    [-.5, .5].forEach(z => K.box(.5, .04, .04, M.accent, carr, [0, 0, z]));
    const mkCr = z => {
      const pole = K.box(.05, 1, .05, M.steel, carr, [0, 0, z]), p = K.box(.46, .02, .36, M.accent, carr, [0, 0, z]);
      K.box(.46, .015, .015, M.yellow, p, [0, .012, .17]); K.box(.46, .015, .015, M.yellow, p, [0, .012, -.17]);
      return y => { const h = Math.max(.01, y - CARY - .02); pole.scale.y = h; pole.position.y = h / 2; p.position.y = y - CARY - .01; };
    };
    const crA = mkCr(PA), crB = mkCr(-PA);
    let cz = 0; const car = v => { cz = v; carr.position.z = v; };
    // ---------- pack lift (B06) ----------
    const R = .28, YB = .3, SLOT = YB + .041, FD = YB - .07, FU = CY - .041;
    K.box(.14, .12, .14, M.dark, g, [0, .12, 0]);
    const fork = K.box(.18, .012, .05, M.accent, g, [0, 0, 0]), rod = K.box(.05, 1, .05, M.accent, g, [0, 0, 0]);
    const setFork = f => { fork.position.set(0, f - .006, 0); const h = Math.max(.01, f - .18); rod.scale.y = h; rod.position.set(0, .18 + h / 2, 0); };
    // ---------- revolver (B01): six cradles, charge bars + LEDs ----------
    K.box(.2, .1, .2, M.dark, g, [R, .11, 0]);
    const drum = K.group(g, [R, 0, 0]);
    K.cyl(.07, .07, .2, M.steel, drum, [0, .16, 0]); K.cyl(.05, .05, .03, M.accent, drum, [0, YB + .02, 0]);
    const bars = [], leds = [], lvl = [0, 1, .9, .7, .5, .8];
    for (let i = 0; i < 6; i++) {
      const phi = i * PI / 3 + PI, cr = K.group(drum, [R * Math.cos(phi), 0, R * Math.sin(phi)], [0, -phi, 0]);
      K.box(R - .21, .03, .05, M.steel, cr, [(-R - .07) / 2, YB - .025, 0]);
      [-1, 1].forEach(s => K.box(.22, .02, .03, M.dark, cr, [0, YB - .01, s * .045]));
      K.box(.03, .03, .12, M.dark, cr, [-.125, YB - .015, 0]); K.box(.012, .03, .12, M.accent, cr, [.118, YB + .005, 0]);
      const b = K.chargeBar(cr, [.2, YB + .02, 0], [0, PI / 2, 0], .12); bars.push(b);
      const led = K.sphere(.012, M.ledG.clone(), cr, [.2, YB + .06, 0], 8); leds.push(led);
      if (i >= 2) K.cassette(cr, [0, SLOT, 0]).rotation.y = PI;
    }
    const setLvl = (i, v) => {
      bars[i].set(v || .02); const h = !v ? 0x222a30 : v < .95 ? 0xff9a2f : 0x2fff8a;
      leds[i].material.color.setHex(h); leds[i].material.emissive.setHex(h); leds[i].material.emissiveIntensity = v ? 1.2 : 0;
    };
    const putPack = (obj, i, th, y) => { const a = i * PI / 3 + PI - th; K.toWorld(ctx, obj, [R + R * Math.cos(a), y == null ? SLOT : y, R * Math.sin(a)], PI - a); };
    // ---------- state ----------
    const S0 = { sweep: 1, blow: 0, close: 0, led: 0, hatch: 0, c: -PA, ya: lowY, yb: lowY, fork: FD, th: 0, flap: 0, scr: 0, p0: 0, p1: 1 };
    const apply = o => {
      const s = Object.assign({}, S0, o);
      sweep(s.sweep); blow(s.blow); const p = place(s.close); ledAll(s.led); hatch(s.hatch); car(s.c); crA(s.ya); crB(s.yb); setFork(s.fork);
      drum.rotation.y = s.th; flap.rotation.x = -1.35 * s.flap; setScr(s.scr); setLvl(0, s.p0); setLvl(1, s.p1); [2, 3, 4, 5].forEach(i => setLvl(i, lvl[i]));
      return p;
    };
    const mats = k => { d.box.children[0].material = k ? M.cardboard : M.white; nb.children[0].material = k ? M.white : M.cardboard; };
    const hold = sp => K.dronePose(d, deck, 0, sp || 0);
    const zA = () => cz + PA, zB = () => cz - PA;
    const boxAt = (o, z, y) => K.toWorld(ctx, o, [0, boxY(y), z]);
    const hover = [P0.x, DY, P0.z], HOV = [P0.x, DY + .7, P0.z];
    return {
      reset() { apply({}); mats(0); boxAt(nb, -2 * PA, lowY); putPack(spare, 1, 0); },
      steps: [
        { t: 'Approach', c: 'Drone flies in while a brush roller sweeps the deck clean.', d: 3.8, f: u => { apply({ sweep: K.clamp(u / .85) }); boxAt(nb, -2 * PA, lowY); putPack(spare, 1, 0); K.approach(d, [P0.x, DY - .9, P0.z], .6 * u, undefined, P0.ry); } },
        { t: 'Air-knife', c: 'Hovering, it waits while air-knives blow the dust off the clamp contacts.', d: 1.4, f: u => { apply({ blow: u }); boxAt(nb, -2 * PA, lowY); putPack(spare, 1, 0); K.dronePose(d, HOV, P0.ry, 1); } },
        { t: 'Land', c: 'Clean deck, clean contacts: it lands a little off centre.', d: 1.4, f: u => { apply({}); boxAt(nb, -2 * PA, lowY); putPack(spare, 1, 0); K.dronePose(d, K.lerp3(HOV, hover, K.ease(u)), P0.ry, 1); d.spin = 1 - K.seg(u, .75, 1); } },
        { t: 'Clamp', c: 'Four push-bars close on the skids and centre the drone.', d: 1.5, f: u => { const p = apply({ close: K.seg(u, 0, 1), led: u > .95 }); boxAt(nb, -2 * PA, lowY); putPack(spare, 1, 0); K.dronePose(d, [p[0], DY, p[1]], p[2], 0); } },
        { t: 'Release box', c: 'The hatch opens; a cradle rises, takes the box and lowers it.', d: 2.2, f: u => {
          const y = u < .45 ? K.lerp(lowY, upY, K.seg(u, .1, .45)) : K.lerp(upY, lowY, K.seg(u, .5, 1));
          apply({ close: 1, led: 1, hatch: K.seg(u, 0, .2), ya: y, scr: 1 }); hold(); boxAt(nb, -2 * PA, lowY); putPack(spare, 1, 0);
          if (u < .47) K.boxHome(d); else boxAt(d.box, zA(), y); } },
        { t: 'Shuttle aside', c: 'The shuttle slides the box away to clear the hatch.', d: 1.4, f: u => {
          apply({ close: 1, led: 1, hatch: 1, c: K.lerp(-PA, 0, K.seg(u, 0, 1)), scr: 1 }); hold(); boxAt(d.box, zA(), lowY); boxAt(nb, zB(), lowY); putPack(spare, 1, 0); } },
        { t: 'Pack drops', c: 'The lift rises, the pack unlatches and rides down into the revolver.', d: 1.8, f: u => {
          const f = u < .45 ? K.lerp(FD, FU, K.seg(u, 0, .45)) : K.lerp(FU, FD, K.seg(u, .52, 1));
          apply({ close: 1, led: 1, hatch: 1, c: 0, fork: f, scr: 1, p0: u > .85 ? .15 : 0 }); hold(); boxAt(d.box, zA(), lowY); boxAt(nb, zB(), lowY); putPack(spare, 1, 0);
          if (u < .5) K.casHome(d); else K.toWorld(ctx, d.cas, [0, Math.max(SLOT, f + .041), 0]); } },
        { t: 'Revolver turns', c: 'The revolver turns and brings a fully charged pack under the hatch.', d: 1.5, f: u => {
          const th = PI / 3 * K.seg(u, 0, 1); apply({ close: 1, led: 1, hatch: 1, c: 0, th, scr: 1, p0: .15 }); hold(); boxAt(d.box, zA(), lowY); boxAt(nb, zB(), lowY);
          putPack(d.cas, 0, th); putPack(spare, 1, th); } },
        { t: 'Pack up', c: 'The lift pushes the fresh pack up into the belly until the contacts mate.', d: 2, f: u => {
          const f = u < .7 ? K.lerp(FD, FU, K.seg(u, 0, .7)) : K.lerp(FU, FD, K.seg(u, .76, 1));
          apply({ close: 1, led: 1, hatch: 1, c: 0, fork: f, th: PI / 3, scr: 1, p0: .15, p1: u > .2 ? 0 : 1 }); hold(); boxAt(d.box, zA(), lowY); boxAt(nb, zB(), lowY);
          putPack(spare, 0, PI / 3);
          if (u >= .72) K.casHome(d); else K.toWorld(ctx, d.cas, [0, Math.max(SLOT, f + .041), 0]); } },
        { t: 'Box exchange', c: 'The shuttle moves the old box to the front bay and lifts the new order box onto the drone.', d: 3.2, f: u => {
          const c = K.lerp(0, PA, K.seg(u, 0, .3)), yb = u < .78 ? K.lerp(lowY, upY, K.seg(u, .3, .7)) : K.lerp(upY, lowY, K.seg(u, .78, 1));
          apply({ close: 1, led: 1, hatch: 1, c, yb, th: PI / 3, scr: 1, p0: .15, p1: 0 }); hold(); K.casHome(d); putPack(spare, 0, PI / 3);
          if (u >= .72) { mats(1); K.boxHome(d); boxAt(nb, cz + PA, lowY); } else { mats(0); boxAt(d.box, cz + PA, lowY); boxAt(nb, cz - PA, yb); } } },
        { t: 'Release and lift off', c: 'The flap opens for the customer, the bars release and the drone leaves.', d: 2.8, f: u => {
          apply({ close: 1 - K.seg(u, 0, .35), led: u < .1, hatch: 1 - K.seg(u, 0, .25), c: PA, th: PI / 3, flap: K.seg(u, .4, .8), scr: 2, p0: .15 + .1 * u, p1: 0 });
          mats(1); K.casHome(d); K.boxHome(d); boxAt(nb, PA + PA, lowY); putPack(spare, 0, PI / 3);
          K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } },
      ]
    };
  }
});
