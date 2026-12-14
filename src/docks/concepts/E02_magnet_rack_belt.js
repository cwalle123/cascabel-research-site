// E02 – magnet rails (A03) + rack shuttle (B02) + through-wall conveyor (C03), one tidy machine against a shop wall.
DL.add({
  id: 'E02', fam: 'E', round: 2, from: ['A03', 'B02', 'C03'], name: 'Magnets, rack & belt',
  tag: 'Magnet rails lock the drone, a rack shuttle swaps the pack, and a belt carries the parcel through the shop wall.',
  func: ['land', 'center', 'lock', 'charge', 'battery', 'package', 'multi'], auto: 5, wild: 3, cost: 54000, turn: 48,
  foot: [2.4, 1.6], h: 1.6, poc: 'Plywood deck with two steel strips and switchable magnets, a hand-pushed trolley on a shelf rail, and a roller ramp into the shop window.',
  pros: ['Lock holds with no power', 'Staff never go outside', 'Eight pack bays, easy to extend'], cons: ['Needs a shop wall at deck height', 'Magnets correct yaw poorly', 'Shuttle must align with every bay'],
  hero: .5, cam: [.9, 2.5, 4.2], look: [-.1, 1.0, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DK = 1.0, RH = .07, RY = DK + RH, CY = RY + V.cas.y, deck = [0, RY, 0];
    const base = K.group(world), spare = K.cassette(world);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const hold = () => K.dronePose(d, deck, 0, 0);
    // ---- plinths, deck strips, belt slot ----
    K.box(1.28, DK - .05, 1.5, M.dark, base, [-.36, (DK - .05) / 2, 0]);
    K.box(1.22, RY - .02, 1.5, M.dark, base, [.89, (RY - .02) / 2, 0]); K.box(1.22, .02, 1.5, M.alu, base, [.89, RY - .01, 0]);
    [-1, 1].forEach(s => K.box(1.28, .05, .58, M.alu, base, [-.36, DK - .025, s * .46]));
    K.box(1.28, .03, .34, M.dark, base, [-.36, DK - .075, 0]);
    K.marker(.34, base, [-.55, DK + .0, .6]);
    // ---- magnet rails (A03) ----
    const rings = [], blue = K.mat(0x58b6ff, { emissive: 0x3f9fff, emissiveIntensity: .2, transparent: true, opacity: .8 });
    [-1, 1].forEach(s => {
      K.box(.76, RH, .16, M.steel, base, [-.1, DK + RH / 2, s * .27]);
      K.box(.72, .004, .02, M.yellow, base, [-.1, RY + .002, s * .27]);
      for (let i = -2; i <= 2; i++) {
        K.cyl(.036, .036, .006, M.dark, base, [-.1 + i * .17, RY + .003, s * .27], [0, 0, 0], 20);
        const r = K.torus(.04, .005, blue.clone(), base, [-.1 + i * .17, RY + .008, s * .27], [Math.PI / 2, 0, 0]); r.castShadow = false; rings.push(r);
      }
    });
    const pulse = (k, ph) => rings.forEach((r, i) => { const w = k ? 1 + .7 * ((ph * 3 + i * .15) % 1) : 1; r.scale.set(w, w, w); r.material.emissiveIntensity = k * 1.5 + .1; r.material.opacity = k ? .85 - .5 * ((ph * 3 + i * .15) % 1) : .2; });
    // ---- conveyor through the wall (C03) ----
    const BX0 = -1.7, BL = 2.04, slats = [];
    K.box(2.05, .05, .36, M.dark, base, [-.69, DK - .045, 0]);
    for (let i = 0; i < 17; i++) slats.push(K.box(.06, .02, .32, i % 4 ? M.carbon : M.accent, base, [0, DK - .015, 0]));
    const belt = x => slats.forEach((s, i) => { s.position.x = BX0 + (((i * .12 + x) % BL) + BL) % BL; });
    [-1, 1].forEach(s => K.box(2.05, .04, .02, M.accent, base, [-.69, DK + .0, s * .18]));
    const WX = -1.0, WH = DK + .75;
    K.box(.15, WH, .78, M.concrete, base, [WX, WH / 2, -.6]); K.box(.15, WH, .78, M.concrete, base, [WX, WH / 2, .6]);
    K.box(.15, .25, .44, M.concrete, base, [WX, DK + .5 + .125, 0]); K.box(.15, DK - .06, .44, M.concrete, base, [WX, (DK - .06) / 2, 0]);
    K.box(.17, .5, .03, M.accent, base, [WX, DK + .25, .235]); K.box(.17, .5, .03, M.accent, base, [WX, DK + .25, -.235]);
    const shut = K.box(.03, .48, .42, M.accent, base, [WX + .1, DK + .25, 0]);
    K.box(1.0, .05, 1.8, M.concrete, base, [-1.6, 0, 0]);
    K.box(.6, DK - .08, 1.0, M.wood, base, [-1.5, (DK - .08) / 2, 0]); K.box(.64, .05, 1.04, M.white, base, [-1.5, DK - .055, 0]);
    K.screen(.36, .22, base, [-1.75, DK + .35, -.3], [0, Math.PI / 2, 0], M.ledB.clone());
    const led = K.sphere(.035, M.ledO.clone(), base, [-1.7, DK + .15, .4]);
    // ---- rack & shuttle (B02) ----
    const XC = .84, XR = 1.2, zk = k => (k - 3.5) * .125, ZE = zk(6), ZF = zk(1), YR = CY - .012;
    K.box(.16, .04, 1.3, M.steel, base, [XC, RY + .02, 0]);
    K.box(.26, .01, 1.08, M.steel, base, [XR, CY - .0585, 0]); K.box(.26, .012, 1.08, M.steel, base, [XR, CY + .07, 0]); K.box(.02, .2, 1.08, M.dark, base, [1.33, CY, 0]);
    for (let k = 0; k <= 8; k++) K.box(.22, .1, .006, M.steel, base, [XR, CY, (k - 4) * .125]);
    const bars = [], lev = [1, 1, .8, 1, .95, 1, .1, .9];
    for (let k = 0; k < 8; k++) { bars.push(K.chargeBar(base, [1.345, CY, zk(k)], [0, Math.PI / 2, 0], .09)); if (k !== 1 && k !== 6) K.cassette(base, [XR, YR, zk(k)]); }
    const bl = (a, b) => bars.forEach((x, i) => x.set(i === 1 ? a : i === 6 ? b : lev[i]));
    const sh = K.group(base), tg = K.box(.2, .008, .1, M.accent, sh, [XC, CY - .0455, 0]);
    K.box(.24, .02, .14, M.steel, sh, [XC, CY - .06, 0]); K.box(.14, CY - .07 - RY, .12, M.white, sh, [XC, (RY + CY - .07) / 2, 0]); K.box(.05, .07, .1, M.white, sh, [1.05, CY, 0]);
    const hg = K.group(sh), hh = K.box(.03, .05, .05, M.accent, hg, [0, CY, 0]), hr = K.box(1, .016, .016, M.accent, hg, [0, CY, 0]);
    const H = x => { hh.position.x = x; span(hr, x, 1.03); };
    const tongue = (tx, dip) => { tg.position.x = tx; tg.position.y = CY - .0455 - .014 * dip; };
    const rest = () => { sh.position.z = 0; tongue(XC, 0); H(1); };
    const P0 = { x: .16, z: .06, ry: .07 };
    // box on belt
    const bx = x => K.toWorld(ctx, d.box, [x, DK - .005 + V.box.h / 2, 0]);
    return {
      reset() { rest(); pulse(0, 0); belt(0); shut.position.z = 0; led.material = M.ledO.clone(); K.toWorld(ctx, spare, [XR, YR, ZF]); bl(1, .02); },
      steps: [
        { t: 'Approach', c: 'Drone touches down on the steel rails, a little off centre.', d: 3, f: u => K.approach(d, [P0.x, RY, P0.z], u, undefined, P0.ry) },
        { t: 'Magnet lock', c: 'Magnets switch on, drag the skids to centre and hold with no power.', d: 1.6, f: u => { const m = K.seg(u, .1, 1); K.dronePose(d, [P0.x * (1 - m), RY, P0.z * (1 - m)], P0.ry * (1 - m), 1 - K.seg(u, 0, .3)); pulse(u < .8 ? 1 : 0, u); } },
        { t: 'Drop box', c: 'The drone lets go and the box drops onto the belt between the rails.', d: 1.3, f: u => { hold(); pulse(0, 0); K.toWorld(ctx, d.box, [0, K.lerp(RY + V.box.y, DK - .005 + V.box.h / 2, K.seg(u, .15, .7)), 0]); } },
        { t: 'Convey + pull', c: 'The belt runs the box through the wall flap while the shuttle hooks the old pack.', d: 2.6, f: u => {
          hold(); const x = -1.6 * K.seg(u, 0, .85); belt(x); bx(x); shut.position.z = .45 * K.seg(u, .1, .3) * (1 - K.seg(u, .75, .95));
          const s = .84 * K.seg(u, .4, 1); K.casSlide(d, s); H(u < .4 ? K.lerp(1, .125, K.seg(u, 0, .4)) : s + .125); led.material = u > .9 ? M.ledG : M.ledO; } },
        { t: 'Park old', c: 'The shuttle drives to the empty bay and slides the old pack in to charge.', d: 2.5, f: u => {
          hold(); belt(-1.6); bx(-1.6); shut.position.z = 0; led.material = M.ledG; H(1); K.toWorld(ctx, spare, [XR, YR, ZF]);
          const z = ZE * K.seg(u, 0, .4), e = K.seg(u, .4, .65), dp = K.seg(u, .65, .8), r = K.seg(u, .8, 1);
          sh.position.z = z; tongue(XC + .36 * (e - r), dp); K.toWorld(ctx, d.cas, [XC + .36 * e, CY - .012 * dp, z]); bl(1, u > .8 ? .12 : .02); } },
        { t: 'Fetch fresh', c: 'It runs to a full bay and lifts a charged pack onto the tray.', d: 2.5, f: u => {
          hold(); belt(-1.6); bx(-1.6); led.material = M.ledG; H(1); K.toWorld(ctx, d.cas, [XR, YR, ZE]);
          const zz = u < .78 ? K.lerp(ZE, ZF, K.seg(u, 0, .35)) : K.lerp(ZF, 0, K.seg(u, .78, 1));
          const e = K.seg(u, .35, .5), lf = K.seg(u, .5, .6), r = K.seg(u, .6, .78);
          sh.position.z = zz; tongue(XC + .36 * (e - r), K.seg(u, .3, .35) * (1 - lf));
          K.toWorld(ctx, spare, [XR - .36 * r, CY - .012 * (1 - lf), u < .6 ? ZF : zz]); bl(u > .6 ? .02 : 1, .12); } },
        { t: 'Insert', c: 'The hook pushes the fresh pack into the drone; contacts mate.', d: 2.2, f: u => {
          hold(); belt(-1.6); bx(-1.6); led.material = M.ledG; sh.position.z = 0; tongue(XC, 0); bl(.02, .12);
          const s = .84 * (1 - K.seg(u, .12, .75));
          H(u < .12 ? K.lerp(1, .965, K.seg(u, 0, .12)) : u < .75 ? s + .125 : K.lerp(.125, 1, K.seg(u, .75, 1)));
          if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, [XR, YR, ZE]); } else K.toWorld(ctx, spare, [s, CY, 0]); } },
        { t: 'Release', c: 'Reverse pulse frees the skids; the old pack charges and the drone leaves.', d: 3, f: u => {
          belt(-1.6); bx(-1.6); led.material = M.ledG; rest(); bl(.02, .12 + .2 * u); K.toWorld(ctx, spare, [XR, YR, ZE]); pulse(u < .15 ? 1 : 0, u * 4); K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } },
      ]
    };
  }
});
