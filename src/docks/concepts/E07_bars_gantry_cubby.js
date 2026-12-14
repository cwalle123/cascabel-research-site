// E07 – push-bars (A02) + overhead gantry with parked props (B09) + gantry cubby rack (C09): one gantry head serves packs and parcels.
DL.add({
  id: 'E07', fam: 'E', round: 2, from: ['A02', 'B09', 'C09'], name: 'Bars, gantry & cubbies',
  tag: 'Push-bars square the drone, props park along the arms, and one overhead gantry swaps the pack and files the parcel in a cubby.',
  func: ['land', 'center', 'lock', 'battery', 'charge', 'package', 'multi', 'shelter'], auto: 5, wild: 4, cost: 60000, turn: 52,
  foot: [2.6, 2.4], h: 2.1, poc: 'Plywood pad with hand-cranked bars, a hand-pushed overhead rail trolley with a hook on a stick, and a wooden cubby wall.',
  pros: ['One gantry head does pack and parcel', 'Nothing on the ground near the drone', 'Six customer cubbies on the same frame'], cons: ['Props must be parked clear of the 4 cm mast gap', 'Parcel must slide out sideways along its rails', 'Tall frame, slower than a short shuttle'],
  hero: .55, cam: [3.8, 2.8, 4.4], look: [.4, .9, -.3],
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .55, CY = DY + V.cas.y, Yb = DY + .175, YH = DY + .9, YT = DY + 1.5, deck = [0, DY, 0];
    const base = K.group(world), spare = K.cassette(world);
    const sg = K.seg, lp = K.lerp, hold = () => K.dronePose(d, deck, 0, 0);
    // ---- pad ----
    const X0 = -.85, X1 = 1.7, Z0 = -1.55, Z1 = .85;
    K.box(X1 - X0, DY - .02, Z1 - Z0, M.dark, base, [(X0 + X1) / 2, (DY - .02) / 2, (Z0 + Z1) / 2]); K.box(X1 - X0, .02, Z1 - Z0, M.alu, base, [(X0 + X1) / 2, DY - .01, (Z0 + Z1) / 2]);
    K.marker(.3, base, [-.55, DY, -.55]);
    // ---- push bars (A02), low profile so the parcel slides over ----
    const zb = [1, -1].map(s => { const g = K.group(base, [0, DY, s * .64]); K.box(.9, .04, .04, M.accent, g, [0, .02, 0]); K.box(.5, .04, .14, M.dark, g, [0, 0, s * .09]); K.sphere(.013, M.ledO.clone(), g, [.4, .046, 0], 8); return g; });
    const xb = [1, -1].map(s => { const g = K.group(base, [s * .62, DY, 0]); K.box(.04, .04, .7, M.accent, g, [0, .02, 0]); K.box(.14, .03, .4, M.dark, g, [s * .09, 0, 0]); K.sphere(.013, M.ledO.clone(), g, [0, .046, .3], 8); return g; });
    const P0 = { x: .15, z: -.15, ry: .12 };
    const bars = c => {
      const bz = lp(.64, .282, c), bx = lp(.62, .30, c), gz = bz - .282, gx = bx - .30;
      zb[0].position.z = bz; zb[1].position.z = -bz; xb[0].position.x = bx; xb[1].position.x = -bx;
      const k = c > .98 ? 0x2fff8a : 0xff7a1a; zb.concat(xb).forEach(g => g.children[g.children.length - 1].material.emissive.setHex(k));
      return [K.clamp(P0.x, -gx, gx), K.clamp(P0.z, -gz, gz), P0.ry * (1 - sg(c, .2, 1))];
    };
    // props parked / indexed along the arms (visible when scrubbing; app spinProps may override during playback)
    const park = k => d.props.forEach((p, i) => { if (k) p.rotation.y = -V.arms[i] * Math.PI / 180; });
    // ---- gantry frame + head (B09) ----
    [-.8, 1.7].forEach(x => [Z0 + .05, Z1 + .05].forEach(z => K.box(.08, YT - DY, .08, M.dark, base, [x, (YT + DY) / 2, z])));
    [Z0 + .05, Z1 + .05].forEach(z => K.box(2.6, .08, .08, M.steel, base, [.45, YT, z]));
    const br = K.group(base), ZC = (Z0 + Z1) / 2 + .05; K.box(.08, .08, Z1 - Z0, M.white, br, [0, YT - .08, ZC]); const tr = K.box(.16, .1, .14, M.accent, br, [0, YT - .08, 0]);
    const mast = K.box(.03, 1, .03, M.accent, base), fing = K.box(.14, .03, .03, M.accent, base), head = K.box(.05, .06, .05, M.accent, base), ext = K.box(.03, .03, 1, M.accent, base);
    const gan = (xm, zm, yh, e = 0) => { br.position.x = xm; tr.position.z = zm; const len = YT - .08 - yh; mast.scale.y = len; mast.position.set(xm, yh + len / 2, zm); head.position.set(xm, yh, zm);
      ext.visible = e > .01; ext.scale.z = Math.max(.001, e); ext.position.set(xm - .07, yh, zm - e / 2); fing.position.set(xm - .07, yh, zm - e); };
    // ---- pack rack (B09) ----
    const XR = 1.3, zk = k => (k - 2.5) * .2, ZF = zk(1), ZE = zk(4), PKX = 1.5;
    K.box(.26, .01, 1.2, M.steel, base, [XR, CY - .046, 0]); K.box(.02, .2, 1.2, M.dark, base, [XR + .15, CY, 0]);
    const rb = []; for (let k = 0; k < 6; k++) { rb.push(K.chargeBar(base, [XR + .16, CY, zk(k)], [0, Math.PI / 2, 0], .1)); rb[k].set(k === 4 ? .02 : .9); if (k !== 1 && k !== 4) K.cassette(base, [XR, CY, zk(k)]); }
    const bl = (a, b) => { rb[1].set(a); rb[4].set(b); };
    const rack = (o, z) => K.toWorld(ctx, o, [XR, CY, z]), carry = (o, xm, zm, yh) => K.toWorld(ctx, o, [xm - .26, yh, zm]);
    // ---- cubby rack (C09) on the -z side ----
    const CZ = -1.2, cy0 = DY + .17, cell = [], dg = [];
    [-.6, 0, .6].forEach(cx => [0, 1].forEach(r => {
      const cg = K.group(base, [cx, cy0 + r * .32, CZ]); K.box(.6, .02, .5, M.steel, cg, [0, -.145, 0]); K.box(.6, .02, .5, M.steel, cg, [0, .145, 0]);
      [-1, 1].forEach(s => K.box(.012, .27, .5, M.glass, cg, [s * .3, 0, 0]));
      const dd = K.group(cg, [0, .135, -.25]); K.box(.58, .27, .012, M.white, dd, [0, -.135, 0]); const led = K.sphere(.022, M.ledO.clone(), dd, [.2, -.05, -.012], 10);
      if (cx === 0 && r === 0) { dg.push(dd, led); } else if ((cx * 5 + r) % 2 === 0 || cx > 0) K.parcel(cg, [0, -.01, 0], (cx < 0) ? M.cardboard : M.white);
    }));
    const door = o => { dg[0].rotation.x = 1.4 * o; }, cellBox = () => K.toWorld(ctx, d.box, [0, DY + .16, CZ]);
    const bx0 = .27, boxCarry = (xm, zm, yh, e) => K.toWorld(ctx, d.box, [xm - .27, yh, zm - e]);
    return {
      reset() { bars(0); gan(PKX, 0, YH); rack(spare, ZF); bl(.9, .02); door(0); dg[1].material = M.ledO.clone(); park(0); },
      steps: [
        { t: 'Approach', c: 'The drone lands on the deck, a little off centre and crooked.', d: 2.8, f: u => { bars(0); K.approach(d, [P0.x, DY, P0.z], u, undefined, P0.ry); } },
        { t: 'Squeeze', c: 'Four push-bars close on the skids; props stop and park along the arms.', d: 1.6, f: u => { const p = bars(u); K.dronePose(d, [p[0], DY, p[1]], p[2], 1 - K.seg(u, 0, .25)); park(u > .5); } },
        { t: 'Take parcel', c: 'A slim mast drops between the props, hooks the parcel and draws it out sideways.', d: 2.4, f: u => {
          bars(1); hold(); park(1); const xm = u < .3 ? lp(PKX, bx0, sg(u, 0, .3)) : u < .5 ? bx0 : lp(bx0, bx0 + .5, sg(u, .5, 1));
          const yh = u < .3 ? YH : u < .5 ? lp(YH, Yb, sg(u, .3, .5)) : Yb; gan(xm, 0, yh); K.boxHome(d); d.box.position.x = Math.max(0, xm - bx0); } },
        { t: 'File parcel', c: 'The gantry carries it to a free cubby and slides it in; the customer is told.', d: 2.6, f: u => {
          bars(1); hold(); park(1); const a = sg(u, 0, .15), b = sg(u, .15, .4), c = sg(u, .4, .55), e = .5 * sg(u, .55, .75);
          const xm = lp(bx0 + .5, bx0, c), zm = lp(0, -.7, b), yh = u < .55 ? lp(Yb, Yb + .1, a) : u < .75 ? lp(Yb + .1, DY + .17, sg(u, .55, .75)) : lp(DY + .17, DY + .27, sg(u, .75, .88));
          const ee = u < .75 ? e : .5 * (1 - sg(u, .88, 1)); gan(xm, zm, yh, ee); if (u < .75) boxCarry(xm, zm, yh, ee); else cellBox();
          dg[1].material = u > .8 ? M.ledG : M.ledO; door(sg(u, .85, 1)); } },
        { t: 'Pull pack', c: 'The mast returns, drops to the pack handle and draws the old pack out.', d: 1.8, f: u => {
          bars(1); hold(); park(1); cellBox(); dg[1].material = M.ledG; door(1);
          const zm = lp(-.7, 0, sg(u, 0, .3)), xm = u < .5 ? bx0 - .01 : lp(bx0 - .01, .76, sg(u, .5, 1)), yh = u < .3 ? lp(Yb + .1, YH, sg(u, 0, .3)) : u < .5 ? lp(YH, CY, sg(u, .3, .5)) : CY;
          gan(xm, zm, yh); K.casSlide(d, Math.max(0, xm - .26)); } },
        { t: 'Swap pack', c: 'It parks the old pack in the rack and brings back a charged one.', d: 3.4, f: u => {
          bars(1); hold(); park(1); cellBox(); dg[1].material = M.ledG; door(1); const LP = lp;
          if (u < .5) { const v = u / .5; rack(spare, ZF); const yh = v < .2 ? LP(CY, YH, sg(v, 0, .2)) : v < .6 ? YH : v < .8 ? LP(YH, CY, sg(v, .6, .8)) : LP(CY, YH, sg(v, .8, 1)); const xm = LP(.76, PKX + .06, sg(v, .2, .6)), zm = LP(0, ZE, sg(v, .2, .6)); gan(xm, zm, yh); if (v < .8) carry(d.cas, xm, zm, yh); else rack(d.cas, ZE); bl(.9, v > .8 ? .12 : .02); }
          else { const v = (u - .5) / .5; rack(d.cas, ZE); bl(v < .45 ? .9 : .02, .12);
            const zm = v < .3 ? LP(ZE, ZF, sg(v, 0, .3)) : v < .6 ? ZF : LP(ZF, 0, sg(v, .6, .85)), xm = v < .6 ? PKX + .06 : LP(PKX + .06, .76, sg(v, .6, .85));
            const yh = v < .3 ? YH : v < .45 ? LP(YH, CY, sg(v, .3, .45)) : v < .6 ? LP(CY, YH, sg(v, .45, .6)) : v < .85 ? YH : LP(YH, CY, sg(v, .85, 1)); gan(xm, zm, yh); if (v < .45) rack(spare, ZF); else carry(spare, xm, zm, yh); } } },
        { t: 'Slide in', c: 'The finger pushes the fresh pack home; the mast rises and parks.', d: 1.8, f: u => {
          bars(1); hold(); park(1); cellBox(); dg[1].material = M.ledG; door(1); rack(d.cas, ZE); bl(.02, .12);
          const xm = u < .6 ? lp(.76, .26, sg(u, 0, .6)) : u < .8 ? .26 : lp(.26, PKX, sg(u, .8, 1)), yh = u < .6 ? CY : u < .8 ? lp(CY, YH, sg(u, .6, .8)) : YH; gan(xm, 0, yh);
          if (u >= .6) { K.casHome(d); rack(spare, ZE); } else carry(spare, xm, 0, CY); } },
        { t: 'Release', c: 'Bars open and the drone leaves; the old pack charges in the rack.', d: 2.6, f: u => {
          gan(PKX, 0, YH); rack(spare, ZE); bl(.02, .12 + .2 * u); cellBox(); dg[1].material = M.ledG; door(1); park(u < .3); const c = 1 - sg(u, 0, .35); bars(c); K.depart(d, deck, u); d.spin = sg(u, 0, .25); } },
      ]
    };
  }
});
