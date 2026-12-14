// E06 – hook clamps & wind fence (A10) + carousel ring (B05) + smart mailbox (C10): a garden mailbox with a pack carousel on its roof.
DL.add({
  id: 'E06', fam: 'E', round: 2, from: ['A10', 'B05', 'C10'], name: 'Hooks, carousel & mailbox',
  tag: 'Wind fence up, two hook bars clamp the drone, a carousel ring swaps the pack, and a mailbox drawer presents the parcel to the resident.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'weather', 'shelter', 'multi'], auto: 5, wild: 3, cost: 52000, turn: 46,
  foot: [2.5, 2.4], h: 1.9, poc: 'Wooden mailbox on legs with a hole in its lid, two hinged hook bars, a hand-turned plywood ring with six slots, and fold-down wind boards.',
  pros: ['Works in trade-wind sites: fence plus hooks', 'Twelve pack cradles in one flat ring', 'Resident collects at normal hand height'], cons: ['Ring plus fence makes it the widest hybrid', 'Fence panels need a clear area around the dock', 'Drawer and door add weather-sealing work'],
  hero: .5, cam: [3.4, 2.6, 4.2], look: [0, .9, .2],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 1.15, CY = DY + V.cas.y, deck = [0, DY, 0];
    const base = K.group(world), spare = K.cassette(world);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, 0, 0);
    // ---- cabinet (C10): wood deck with hole, glass sides, front door, lid, cradle ----
    const t = .08, Lx = 1.6, Lz = 1.4, hx = .26, hz = .2, FZ = .68;
    [-1, 1].forEach(s => K.box(Lx, t, Lz / 2 - hz, M.wood, base, [0, DY - t / 2, s * (hz + (Lz / 2 - hz) / 2)]));
    [-1, 1].forEach(s => K.box(Lx / 2 - hx, t, 2 * hz, M.wood, base, [s * (hx + (Lx / 2 - hx) / 2), DY - t / 2, 0]));
    K.box(1.5, DY - .1, .04, M.wood, base, [0, (DY - .1) / 2 + .1, -FZ]);
    [-1, 1].forEach(s => { K.box(.04, DY - .1, Lz - .08, M.glass, base, [s * .74, (DY - .1) / 2 + .1, 0]); K.box(.06, DY, .06, M.wood, base, [s * .75, DY / 2, FZ - .02]); K.box(.06, DY, .06, M.wood, base, [s * .75, DY / 2, -FZ + .02]); });
    K.box(1.6, .1, 1.4, M.dark, base, [0, .05, 0]); K.box(1.5, .35, .04, M.wood, base, [0, .27, FZ]); K.box(1.5, .1, .04, M.wood, base, [0, DY - .1, FZ]);
    K.screen(.34, .2, base, [.45, DY - .2, FZ + .04], [0, 0, 0], M.ledB.clone()); const led = K.sphere(.03, M.ledO.clone(), base, [.62, DY - .1, FZ + .03]);
    const fd = K.group(base, [0, .5, FZ]); K.box(.6, .5, .03, M.accent, fd, [0, .25, 0]); K.box(.3, .03, .03, M.dark, fd, [0, .45, .03]);
    const lid = K.box(.58, .02, .46, M.accent, base, [0, DY - .1, 0]);
    const dr = K.group(base); K.box(.46, .02, .36, M.accent, dr, [0, 0, 0]); K.box(.46, .08, .02, M.accent, dr, [0, .04, .17]); K.box(.46, .08, .02, M.accent, dr, [0, .04, -.17]);
    const pole = K.cyl(.02, .02, 1, M.steel, base, [0, 0, -.3]), spring = K.cyl(.035, .035, 1, M.yellow, base, [0, 0, -.3]);
    const low = DY - .55, up = DY + .04, outY = .5 + .04, bo = .135;
    const setDr = (y, z) => { dr.position.set(0, y, z); const L = Math.max(.02, y - .12); pole.scale.y = L; pole.position.y = .12 + L / 2; spring.scale.y = L * .6; spring.position.y = .12 + L * .3; spring.visible = pole.visible = z < .05; };
    const lidO = o => { lid.position.x = o * .56; };
    // ---- hook bars (A10) ----
    const bars = [1, -1].map(s => { const g = K.group(base, [0, DY, s * .48]); K.box(.9, .045, .04, M.accent, g, [0, .0225, 0]); K.box(.5, .08, .12, M.dark, g, [0, 0, s * .1]);
      const hs = []; [-.24, -.07, .07, .24].forEach(x => { K.box(.05, .03, .03, M.dark, g, [x, .06, 0]); const hg = K.group(g, [x, .075, 0]); K.box(.04, .025, .1, M.accent, hg, [0, 0, -s * .05]); K.box(.04, .04, .02, M.accent, hg, [0, -.02, -s * .09]); hs.push(hg); }); return { g, s, hs }; });
    const hset = c => bars.forEach(b => b.hs.forEach(g => g.rotation.x = b.s * Math.PI / 2 * (1 - c)));
    const P0 = { z: -.1 };
    const place = c => { const bz = K.lerp(.48, .282, c), gp = bz - .282; bars[0].g.position.z = bz; bars[1].g.position.z = -bz; return K.clamp(P0.z, -gp, gp); };
    // ---- wind fence panels (A10): hinged at the ground, fold up ----
    const mkPanel = (len, pos, ry) => { const g = K.group(base, pos, [0, ry, 0]), hg = K.group(g); for (let i = 0; i < 5; i++) K.box(len, .27, .025, i % 2 ? M.accent : M.white, hg, [0, .15 + i * .32, 0]); [-1, 1].forEach(s => K.box(.04, 1.65, .03, M.dark, hg, [s * len / 2, .82, 0])); return hg; };
    const pW = mkPanel(2.4, [-1.45, 0, 0], Math.PI / 2), pN = mkPanel(2.6, [0, 0, -1.45], 0);
    const fence = k => { pW.rotation.set((1 - k) * Math.PI / 2, 0, 0); pN.rotation.set(-(1 - k) * Math.PI / 2, 0, 0); };
    const wm = K.mat(0xffffff, { transparent: true, opacity: .45, depthWrite: false }), wind = []; for (let i = 0; i < 6; i++) { const w = K.box(.6, .012, .012, wm, world, [0, 0, 0]); w.castShadow = false; wind.push(w); }
    const wset = ph => wind.forEach((w, i) => { w.visible = ph >= 0; w.position.set(-3.4 + ((ph * 2 + i * .41) % 1) * 2, .9 + (i % 3) * .35, (i - 2.5) * .5); });
    // ---- carousel ring (B05) ----
    const ring = K.group(base, [0, DY, 0]), RH = V.cas.y, RO = .9, A = Math.PI / 6, XS = RO;
    K.lathe([[.72, .22], [1.16, .22], [1.16, .26], [.72, .26]], M.steel, ring, [0, 0, 0], 64);
    K.torus(1.16, .015, M.accent, ring, [0, .26, 0], [Math.PI / 2, 0, 0]); K.torus(.72, .015, M.accent, ring, [0, .26, 0], [Math.PI / 2, 0, 0]);
    const slot = (o, k) => { const a = k * A; ring.add(o); o.position.set(RO * Math.cos(a), RH, -RO * Math.sin(a)); o.rotation.set(0, a, 0); };
    const rb = [], lev = [.02, 1, .9, 1, .85, 1, .95, .8, 1, .9, 1, .7];
    for (let k = 0; k < 12; k++) { const a = k * A; K.box(.24, .02, .13, M.dark, ring, [RO * Math.cos(a), RH - .052, -RO * Math.sin(a)], [0, a, 0]); const b = K.chargeBar(ring, [1.1 * Math.cos(a), RH - .04, -1.1 * Math.sin(a)], [0, a + Math.PI / 2, 0], .1); rb.push(b); b.set(lev[k]); if (k > 1) slot(K.cassette(), k); }
    for (let k = 0; k < 6; k++) K.cyl(.05, .05, DY + .2, M.dark, base, [.95 * Math.cos(k * 1.047), (DY + .2) / 2, .95 * Math.sin(k * 1.047)]);
    K.box(.2, .14, .26, M.white, base, [1.55, CY - .03, 0]);
    const hg = K.group(base), hh = K.box(.03, .05, .05, M.accent, hg, [0, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [0, CY, 0]);
    const H = x => { hh.position.x = x; span(hr, x, 1.46); };
    const boxAt = (y, z) => K.toWorld(ctx, d.box, [0, y + bo, z]);
    return {
      reset() { lidO(0); setDr(low, 0); fd.rotation.x = 0; led.material = M.ledO.clone(); fence(0); hset(0); place(0); wset(-1); ring.rotation.y = 0; slot(spare, 1); H(1.3); rb[0].set(.02); },
      steps: [
        { t: 'Approach', c: 'Fence panels swing up against the trade wind while the drone lands on the roof.', d: 3, f: u => { place(0); hset(0); fence(K.seg(u, 0, .35)); wset(u); K.approach(d, [0, DY, P0.z], u); } },
        { t: 'Clamp & hook', c: 'Two bars slide in to square the drone and hooks fold over the skids.', d: 2, f: u => { fence(1); wset(-1); const z = place(K.seg(u, 0, .6)); hset(K.seg(u, .55, 1)); K.dronePose(d, [0, DY, z], 0, 1 - K.seg(u, 0, .3)); } },
        { t: 'Catch parcel', c: 'The lid slides open; a sprung cradle rises, catches the box and lowers it.', d: 2.4, f: u => {
          fence(1); place(1); hset(1); hold(); lidO(K.seg(u, 0, .2)); const y = u < .5 ? K.lerp(low, up, K.seg(u, .1, .45)) : K.lerp(up, low, K.seg(u, .5, 1)); setDr(y, 0); if (u < .47) K.boxHome(d); else boxAt(y, 0); } },
        { t: 'Pull + present', c: 'The hook rod pulls the old pack while the drawer slides the parcel out to the resident.', d: 2.8, f: u => {
          fence(1); place(1); hset(1); hold(); lidO(1 - K.seg(u, 0, .25)); fd.rotation.x = 1.55 * K.seg(u, .1, .35); const z = .95 * K.seg(u, .35, .8), y = low + (outY - low) * K.seg(u, .35, .8); setDr(y, z); boxAt(y, z); led.material = u > .25 ? M.ledG : M.ledO;
          slot(spare, 1); const s = XS * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(1.3, .125, K.seg(u, 0, .4)) : s + .125); } },
        { t: 'Turn ring', c: 'The ring turns 30 degrees; a charged cradle comes round to the drone.', d: 1.8, f: u => {
          fence(1); place(1); hset(1); hold(); lidO(0); fd.rotation.x = 1.55; setDr(outY, .95); boxAt(outY, .95); led.material = M.ledG; H(K.lerp(XS + .125, 1.3, K.seg(u, 0, .2))); ring.rotation.y = -A * K.seg(u, .25, 1); slot(d.cas, 0); rb[0].set(.12); } },
        { t: 'Push', c: 'The rod pushes the fresh pack in; the resident takes the parcel.', d: 2.2, f: u => {
          fence(1); place(1); hset(1); hold(); lidO(0); fd.rotation.x = 1.55; setDr(outY, .95); d.box.visible = u < .3; boxAt(outY, .95); led.material = M.ledG; ring.rotation.y = -A; slot(d.cas, 0); rb[0].set(.12);
          const s = XS * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(1.3, XS + .125, K.seg(u, 0, .15)) : u < .75 ? s + .125 : K.lerp(.125, 1.3, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); slot(spare, 0); } else K.toWorld(ctx, spare, [s, CY, 0]); } },
        { t: 'Release', c: 'Hooks and bars open, the drawer closes, the drone leaves; the fence stays up.', d: 2.6, f: u => {
          fence(1); ring.rotation.y = -A; slot(spare, 0); H(1.3); rb[0].set(.12 + .2 * u); d.box.visible = false; led.material = M.ledG;
          hset(1 - K.seg(u, 0, .12)); place(1 - K.seg(u, .1, .35)); const c = K.seg(u, .2, .7); setDr(outY + (low - outY) * c, .95 * (1 - c)); fd.rotation.x = 1.55 * (1 - K.seg(u, .6, .9)); lidO(0); K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } },
      ]
    };
  }
});
