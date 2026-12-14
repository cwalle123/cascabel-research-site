// E08 – "the cube": magnet rails (A03) + revolver drum (B01) + two-box exchange (C06) packed into a 1.5 x 1.5 x 1.5 m cube.
DL.add({
  id: 'E08', fam: 'E', round: 2, from: ['A03', 'B01', 'C06'], name: 'The cube',
  tag: 'A 1.5 m cube: magnet rails lock the drone on top, a revolver drum swaps the pack, a shuttle inside swaps the parcel boxes.',
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi', 'shelter'], auto: 5, wild: 4, cost: 58000, turn: 38,
  foot: [1.5, 1.5], h: 1.5, poc: 'A plywood cube with two steel strips, a hand-spun printed drum, and a person swapping the boxes from a front hatch.',
  pros: ['Smallest footprint of all docks: 2.25 square metres', 'Drone, drum and boxes all inside one 1.5 m envelope', 'Fast: no long travel anywhere'], cons: ['Everything is tight, props clear the frame by only 10 cm', 'Drum limits spare packs to five', 'Parcel pickup door is on the street side'],
  hero: .5, cam: [2.4, 2.0, 3.0], look: [0, .75, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .62, RH = .07, RY = DY + RH, CY = RY + V.cas.y, deck = [0, RY, 0];
    const CARY = DY - .5, lowY = CARY + .09, upY = RY + .04, P = .5, boxY = y => y + .135;
    const g = K.group(world), spare = K.cassette(world), nb = K.parcel(world, [0, 0, 0], M.cardboard);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, 0, 0);
    // ---- cube frame, floor, glass, deck with hole ----
    K.box(1.5, .05, 1.5, M.concrete, g, [0, .025, 0]);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => K.box(.05, 1.5, .05, M.dark, g, [sx * .725, .75, sz * .725])));
    [-1, 1].forEach(s => { K.box(1.5, .05, .05, M.accent, g, [0, 1.475, s * .725]); K.box(.05, .05, 1.4, M.accent, g, [s * .725, 1.475, 0]); });
    [-1, 1].forEach(s => K.box(.01, DY - .06, 1.4, M.glass, g, [s * .745, DY / 2 + .0, 0])); K.box(1.4, DY - .06, .01, M.glass, g, [0, DY / 2, -.745]);
    const t = .06, hx = .24, hz = .18;
    [-1, 1].forEach(s => K.box(1.5, t, .75 - hz, M.alu, g, [0, DY - t / 2, s * (hz + .75) / 2]));
    [-1, 1].forEach(s => K.box(.75 - hx, t, 2 * hz, M.alu, g, [s * (hx + .75) / 2, DY - t / 2, 0]));
    K.marker(.28, g, [-.55, DY, .5]);
    // ---- magnet rails (A03) ----
    const rings = [], blue = K.mat(0x58b6ff, { emissive: 0x3f9fff, emissiveIntensity: .2, transparent: true, opacity: .8 });
    [-1, 1].forEach(s => {
      K.box(.76, RH, .14, M.steel, g, [-.1, DY + RH / 2, s * .27]); K.box(.72, .004, .02, M.yellow, g, [-.1, RY + .002, s * .27]);
      for (let i = -2; i <= 2; i++) { K.cyl(.032, .032, .006, M.dark, g, [-.1 + i * .17, RY + .003, s * .27], [0, 0, 0], 20); const r = K.torus(.036, .005, blue.clone(), g, [-.1 + i * .17, RY + .008, s * .27], [Math.PI / 2, 0, 0]); r.castShadow = false; rings.push(r); }
    });
    const pulse = (k, ph) => rings.forEach((r, i) => { const w = k ? 1 + .7 * ((ph * 3 + i * .15) % 1) : 1; r.scale.set(w, w, w); r.material.emissiveIntensity = k * 1.5 + .1; r.material.opacity = k ? .85 - .5 * ((ph * 3 + i * .15) % 1) : .2; });
    // ---- hatch + two-cradle shuttle (C06) ----
    const dl = K.box(.48, .02, .18, M.steel, g, [0, DY - .09, -.09]), dr = K.box(.48, .02, .18, M.steel, g, [0, DY - .09, .09]); const hatch = o => { dl.position.z = -.09 - .2 * o; dr.position.z = .09 + .2 * o; };
    [-1, 1].forEach(s => K.rod([-.72, CARY - .045, s * .34], [.72, CARY - .045, s * .34], .012, M.steel, g));
    const carr = K.group(g, [0, CARY, 0]); K.box(1.0, .04, .46, M.accent, carr, [P / 2, 0, 0]);
    const mkCr = x => { const pl = K.box(.46, .02, .36, M.accent, carr, [x, 0, 0]); const pole = K.box(.05, 1, .05, M.steel, carr, [x, 0, 0]); return y => { pl.position.y = y - CARY - .01; pole.scale.y = Math.max(.01, y - CARY - .03); pole.position.y = (y - CARY + .02) / 2; }; };
    const crA = mkCr(0), crB = mkCr(P); let cx = 0; const car = v => { cx = v; carr.position.x = v; };
    const mats = k => { d.box.children[0].material = k ? M.cardboard : M.white; nb.children[0].material = k ? M.white : M.cardboard; };
    const fd = K.group(g, [-.5, .12, .745]); K.box(.5, .4, .02, M.accent, fd, [0, .2, 0]); K.box(.2, .03, .03, M.dark, fd, [0, .34, .02]);
    // ---- revolver drum (B01) on top, +x side ----
    const R = .17, DX = .46, AY = CY + R, drum = K.group(g, [DX, AY, 0]);
    K.box(.16, .3, .2, M.dark, g, [DX, RY + .15, 0]); K.box(.1, .15, .2, M.white, g, [DX + .26, CY, 0]);
    K.cyl(.05, .05, .26, M.accent, drum, [0, 0, 0], [0, 0, Math.PI / 2]);
    [-.12, .12].forEach(x => K.torus(.235, .012, M.steel, drum, [x, 0, 0], [0, Math.PI / 2, 0]));
    const lbar = [], lev = [.12, 1, .9, .95, 1, .85];
    for (let k = 0; k < 6; k++) {
      const f = k * Math.PI / 3, a = f + Math.PI / 6;
      K.box(.2, .095, .12, M.glass, drum, [0, -R * Math.cos(f), R * Math.sin(f)], [-f, 0, 0]);
      [-.12, .12].forEach(x => K.rod([x, 0, 0], [x, -.235 * Math.cos(a), .235 * Math.sin(a)], .006, M.steel, drum));
      lbar.push(K.chargeBar(drum, [0, -(R + .085) * Math.cos(f), (R + .085) * Math.sin(f)], [-f, 0, 0], .18));
      if (k !== 0 && k !== 1) K.cassette(drum, [0, -R * Math.cos(f), R * Math.sin(f)]).rotation.set(-f, 0, 0);
    }
    const inDrum = (o, k) => { const f = k * Math.PI / 3; drum.add(o); o.position.set(0, -R * Math.cos(f), R * Math.sin(f)); o.rotation.set(-f, 0, 0); };
    const hg = K.group(g), hh = K.box(.03, .05, .05, M.accent, hg, [0, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [0, CY, 0]);
    const H = x => { hh.position.x = x; span(hr, x, DX + .22); }, hs = DX + .15;
    const L = x => lbar.forEach((b, i) => b.set(i === 0 ? x : lev[i]));
    const P0 = { x: .12, z: .05, ry: .07 };
    const bxA = () => K.toWorld(ctx, d.box, [cx, boxY(lowY), 0]);
    return {
      reset() { car(0); hatch(0); pulse(0, 0); crA(lowY); crB(lowY); mats(0); fd.rotation.x = 0; K.toWorld(ctx, nb, [P, boxY(lowY), 0]); drum.rotation.x = 0; inDrum(spare, 1); H(hs); L(.02); },
      steps: [
        { t: 'Approach', c: 'The drone settles on the two steel rails on top of the cube.', d: 2.8, f: u => K.approach(d, [P0.x, RY, P0.z], u, undefined, P0.ry) },
        { t: 'Magnet lock', c: 'Magnets pull the skids to centre and hold with no power.', d: 1.4, f: u => { const m = K.seg(u, .1, 1); K.dronePose(d, [P0.x * (1 - m), RY, P0.z * (1 - m)], P0.ry * (1 - m), 1 - K.seg(u, 0, .3)); pulse(u < .8 ? 1 : 0, u); } },
        { t: 'Take parcel', c: 'The hatch opens; a cradle rises, takes the parcel and lowers it inside the cube.', d: 2, f: u => {
          hold(); pulse(0, 0); hatch(K.seg(u, 0, .2)); const y = u < .45 ? K.lerp(lowY, upY, K.seg(u, .1, .45)) : K.lerp(upY, lowY, K.seg(u, .5, 1)); crA(y); if (u < .47) K.boxHome(d); else K.toWorld(ctx, d.box, [0, boxY(y), 0]); } },
        { t: 'Shuttle', c: 'The shuttle slides: the new order box moves under the hatch.', d: 1, f: u => { hold(); hatch(1); car(-P * K.seg(u, 0, 1)); crA(lowY); bxA(); K.toWorld(ctx, nb, [cx + P, boxY(lowY), 0]); } },
        { t: 'Clip on', c: 'Cradle B lifts the new box into the drone clips.', d: 1.6, f: u => {
          hold(); hatch(1); car(-P); crA(lowY); const y = u < .7 ? K.lerp(lowY, upY, K.seg(u, 0, .7)) : K.lerp(upY, lowY, K.seg(u, .75, 1)); crB(y);
          if (u >= .72) { mats(1); K.boxHome(d); K.toWorld(ctx, nb, [cx, boxY(lowY), 0]); } else { mats(0); bxA(); K.toWorld(ctx, nb, [cx + P, boxY(y), 0]); } } },
        { t: 'Pull', c: 'A hook rod grabs the handle and pulls the old pack into the drum.', d: 2, f: u => {
          hold(); car(-P); crA(lowY); crB(lowY); mats(1); K.boxHome(d); K.toWorld(ctx, nb, [cx, boxY(lowY), 0]); hatch(1 - K.seg(u, 0, .25)); drum.rotation.x = 0;
          const a = K.seg(u, 0, .4), s = DX * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(hs, .125, a) : s + .125); } },
        { t: 'Index', c: 'The drum clicks one chamber round; a charged pack lines up.', d: 1.4, f: u => {
          hold(); car(-P); crA(lowY); crB(lowY); mats(1); K.boxHome(d); K.toWorld(ctx, nb, [cx, boxY(lowY), 0]); H(K.lerp(DX + .125, DX + .2, K.seg(u, 0, .25))); drum.rotation.x = Math.PI / 3 * K.seg(u, .3, 1); inDrum(d.cas, 0); L(.12); } },
        { t: 'Push', c: 'The rod pushes the fresh pack home; the customer opens the front door.', d: 2, f: u => {
          hold(); car(-P); crA(lowY); crB(lowY); mats(1); K.boxHome(d); K.toWorld(ctx, nb, [cx, boxY(lowY), 0]); fd.rotation.x = 1.5 * K.seg(u, .2, .5); drum.rotation.x = Math.PI / 3; inDrum(d.cas, 0); L(.12);
          const s = DX * (1 - K.seg(u, .15, .75));
          H(u < .15 ? K.lerp(DX + .2, DX + .125, K.seg(u, 0, .15)) : u < .75 ? s + .125 : K.lerp(.125, DX + .2, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); inDrum(spare, 0); } else K.toWorld(ctx, spare, [s, CY, 0]); } },
        { t: 'Release', c: 'The customer takes the old box; magnets release and the drone leaves.', d: 2.6, f: u => {
          car(-P); crA(lowY); crB(lowY); mats(1); K.boxHome(d); K.toWorld(ctx, nb, [cx, boxY(lowY), 0]); nb.visible = u < .15; fd.rotation.x = 1.5 * (1 - K.seg(u, .3, .6)); drum.rotation.x = Math.PI / 3; inDrum(spare, 0); H(DX + .2); L(.12 + .25 * u);
          pulse(u < .15 ? 1 : 0, u * 4); K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } },
      ]
    };
  }
});
