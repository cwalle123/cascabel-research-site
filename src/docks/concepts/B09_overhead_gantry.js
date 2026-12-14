// B09 – Overhead gantry: props stopped, a slim mast drops between the props at the pack's handle and carries the pack to a rack.
DL.add({
  id: 'B09', fam: 'B', name: 'Overhead gantry', tag: 'A ceiling gantry lowers a slim gripper mast between the stopped props to lift the pack out.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'multi'], auto: 5, wild: 4, cost: 56000, turn: 55,
  foot: [3.1, 1.9], h: 2.0, poc: 'A hand-pushed overhead rail trolley with a hook on a stick; a person does the reaching.',
  pros: ['Gripper comes from above, nothing on the ground near the drone', 'Large rack is easy to extend along the beams'], cons: ['Props must be stopped and slim mast must fit the 4 cm gap', 'Tall frame; slower than a short shuttle'],
  hero: .5, cam: [3.4, 2.4, 3.0], look: [.7, .8, 0],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, DY = .5, CY = DY + V.cas.y, M = K.M;
    const deck = [0, DY, 0], deckOff = [.05, DY, .04];
    const base = K.group(world), spare = K.cassette(world);
    const span = (m, a, b) => { m.scale.x = Math.max(.002, Math.abs(b - a)); m.position.x = (a + b) / 2; };
    const pad = (x0, x1, dz, solid = true) => {
      if (solid) K.box(x1 - x0, DY - .02, dz, M.dark, base, [(x0 + x1) / 2, (DY - .02) / 2, 0]);
      K.box(x1 - x0, .02, dz, M.alu, base, [(x0 + x1) / 2, DY - .01, 0]);
      K.marker(.46, base, [0, DY, 0]);
      [-1, 1].forEach(s => [-1, 1].forEach(w => K.box(.7, .06, .02, M.accent, base, [0, DY + .05, s * V.skidZ + w * .045], [w * .5, 0, 0])));
    };
    const mkHook = (par) => {
      const g = K.group(par || base), h = K.box(.03, .05, .05, M.accent, g, [0, CY, 0]), r = K.box(1, .016, .016, M.accent, g, [0, CY, 0]);
      return (x, x0, z) => { g.visible = x != null; if (x == null) return; g.position.z = z || 0; h.position.x = x; span(r, x0, x); };
    };
    const path = (pts, u) => { const n = pts.length - 1, x = K.clamp(u) * n, i = Math.min(n - 1, Math.floor(x)); return K.lerp3(pts[i], pts[i + 1], K.ease(x - i)); };
    const hold = () => K.dronePose(d, deck, 0, 0);
    const S = {
      appr: c => ({ t: 'Approach', c: c || 'The drone flies in and spots the pad marker.', d: 3, f: u => K.approach(d, deckOff, u) }),
      ctr: c => ({ t: 'Centre', c: c || 'Skids slide down the V-rails and the props stop.', d: 1.2, f: u => K.dronePose(d, K.lerp3(deckOff, deck, K.ease(u)), 0, 1 - K.seg(u, 0, .6)) }),
      lift: c => ({ t: 'Lift off', c: c || 'Props spin up and the drone leaves with a fresh pack.', d: 3, f: u => { K.depart(d, deck, u); d.spin = K.seg(u, 0, .25); } }),
    };

    pad(-.95, 2.2, 1.9);
    const XR = 1.7, zk = k => (k - 2.5) * .2, ZF = zk(1), ZE = zk(4), YH = DY + .9, YT = DY + 1.5;
    [-.9, 2.15].forEach(x => [-.95, .95].forEach(z => K.box(.08, YT - DY, .08, M.dark, base, [x, (YT + DY) / 2, z])));
    [-.95, .95].forEach(z => K.box(3.1, .08, .08, M.steel, base, [.625, YT, z]));
    const br = K.group(base); K.box(.08, .08, 1.9, M.white, br, [0, YT - .08, 0]); const tr = K.box(.16, .1, .14, M.accent, br, [0, YT - .08, 0]);
    const mast = K.box(.03, 1, .03, M.accent, base, [0, 0, 0]), fing = K.box(.14, .03, .03, M.accent, base, [0, 0, 0]), head = K.box(.05, .06, .05, M.accent, base, [0, 0, 0]);
    const gan = (xm, zm, yh) => { br.position.x = xm; tr.position.z = zm; const len = YT - .08 - yh; mast.scale.y = len; mast.position.set(xm, yh + len / 2, zm); fing.position.set(xm - .07, yh, zm); head.position.set(xm, yh, zm); };
    K.box(.26, .01, 1.2, M.steel, base, [XR, CY - .046, 0]); K.box(.02, .2, 1.2, M.dark, base, [1.85, CY, 0]);
    const bars = [];
    for (let k = 0; k < 6; k++) { bars.push(K.chargeBar(base, [1.87, CY, zk(k)], [0, Math.PI / 2, 0], .1)); bars[k].set(k === 4 ? .02 : .9); if (k !== 1 && k !== 4) K.cassette(base, [XR, CY, zk(k)]); }
    const bl = (a, b) => { bars[1].set(a); bars[4].set(b); };
    const rack = (o, z) => K.toWorld(ctx, o, [XR, CY, z]);
    const carry = (o, xm, zm, yh) => K.toWorld(ctx, o, [xm - .26, yh, zm]);
    const sg = (u, a, b) => K.seg(u, a, b), lp = K.lerp;
    return {
      reset() { gan(1.96, 0, YH); rack(spare, ZF); bl(.9, .02); },
      steps: [
        S.appr(), S.ctr('Skids settle and the props are parked stopped.'),
        { t: 'Grip & pull', c: 'A slim mast drops between the props, hooks the handle and draws the pack out.', d: 3, f: u => {
          hold(); rack(spare, ZF); bl(.9, .02);
          const xm = u < .35 ? lp(1.96, .26, sg(u, 0, .35)) : u < .5 ? .26 : lp(.26, 1.2, sg(u, .5, 1));
          const yh = u < .35 ? YH : u < .5 ? lp(YH, CY, sg(u, .35, .5)) : CY;
          gan(xm, 0, yh); K.casSlide(d, Math.max(0, xm - .26)); } },
        { t: 'Park old', c: 'The gantry lifts the pack, carries it over and sets it in an empty rack slot.', d: 2.6, f: u => {
          hold(); rack(spare, ZF);
          const yh = u < .2 ? lp(CY, YH, sg(u, 0, .2)) : u < .6 ? YH : u < .8 ? lp(YH, CY, sg(u, .6, .8)) : lp(CY, YH, sg(u, .8, 1));
          const xm = lp(1.2, 1.96, sg(u, .2, .6)), zm = lp(0, ZE, sg(u, .2, .6)); gan(xm, zm, yh);
          if (u < .8) carry(d.cas, xm, zm, yh); else rack(d.cas, ZE); bl(.9, u > .8 ? .12 : .02); } },
        { t: 'Fetch fresh', c: 'It picks a charged pack from the rack and carries it back to the drone.', d: 2.6, f: u => {
          hold(); rack(d.cas, ZE); bl(u < .45 ? .9 : .02, .12);
          const zm = u < .3 ? lp(ZE, ZF, sg(u, 0, .3)) : u < .6 ? ZF : lp(ZF, 0, sg(u, .6, .85));
          const xm = u < .6 ? 1.96 : lp(1.96, 1.2, sg(u, .6, .85));
          const yh = u < .3 ? YH : u < .45 ? lp(YH, CY, sg(u, .3, .45)) : u < .6 ? lp(CY, YH, sg(u, .45, .6)) : u < .85 ? YH : lp(YH, CY, sg(u, .85, 1));
          gan(xm, zm, yh); if (u < .45) rack(spare, ZF); else carry(spare, xm, zm, yh); } },
        { t: 'Slide in', c: 'The finger pushes the fresh pack home; the mast rises clear.', d: 2.2, f: u => {
          hold(); rack(d.cas, ZE); bl(.02, .12);
          const xm = u < .6 ? lp(1.2, .26, sg(u, 0, .6)) : u < .8 ? .26 : lp(.26, 1.96, sg(u, .8, 1));
          const yh = u < .6 ? CY : u < .8 ? lp(CY, YH, sg(u, .6, .8)) : YH; gan(xm, 0, yh);
          if (u >= .6) { K.casHome(d); rack(spare, ZE); } else carry(spare, xm, 0, CY); } },
        { ...S.lift('The old pack charges in the rack; the drone leaves.'), f: u => { hold(); gan(1.96, 0, YH); rack(spare, ZE); bl(.02, .12 + .2 * u); S.lift().f(u); } },
      ]
    };
  }
});
