// D03 – Delivery-van roof dock: drives to the customer, drone lands on the roof, pack and parcel go through a roof slot.
DL.add({
  id: 'D03', fam: 'D', name: 'Mobile van dock', tag: 'A delivery van carries the whole dock on its roof and swaps pack and parcel through a roof slot.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'mobile', 'multi'], auto: 4, wild: 4, cost: 175000, turn: 70,
  ground: 'asphalt', foot: [5, 2.2], h: 3.4, person: [1.2, 2.9], cam: [-2.6, 4.4, 7.2], look: [-.4, 1.6, 0],
  poc: 'Roof rack plywood deck with two rails on an ordinary van; cassette and parcel swapped by hand from a step ladder.',
  pros: ['Dock goes to the demand, huge range', 'Cargo bay doubles as parcel store', 'Van powers and charges the spare packs'],
  cons: ['Needs a van, driver and licences', 'Roof deck must be level when parked', 'Wind and rolling limit landings'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DKX = -.8, DKY = 2.1;
    const W = l => K.droneWorld(d, l), YW = () => d.root.rotation.y;
    const spare = K.cassette(world), box2 = K.parcel(world);
    const P = o => o.parent === world ? o.position.clone() : W([o.position.x, o.position.y, o.position.z]);
    const swap = (u, oL, sL) => {   // drone-local coords: cassette old->oL, spare from sL
      const sl = [.3, V.cas.y, 0], hm = [0, V.cas.y, 0], yw = YW();
      if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, W(oL), yw); return; }
      if (u < .3) { K.casSlide(d, .3 * K.seg(u, 0, .3)); K.toWorld(ctx, spare, W(sL), yw); }
      else if (u < .55) { K.toWorld(ctx, d.cas, W(K.lerp3(sl, oL, K.seg(u, .3, .55))), yw); K.toWorld(ctx, spare, W(sL), yw); }
      else { K.toWorld(ctx, d.cas, W(oL), yw); K.toWorld(ctx, spare, W(u < .8 ? K.lerp3(sL, sl, K.seg(u, .55, .8)) : K.lerp3(sl, hm, K.seg(u, .8, 1))), yw); }
    };
    const exch = (u, dn, oL, iL) => {   // box drops dn, slides to oL; new box from iL rises into drone
      const hm = [0, V.box.y, 0], lo = [0, V.box.y - dn, 0], yw = YW();
      if (u >= 1) { K.boxHome(d); K.toWorld(ctx, box2, W(oL), yw); return; }
      if (u < .3) { K.toWorld(ctx, d.box, W(K.lerp3(hm, lo, K.seg(u, 0, .3))), yw); K.toWorld(ctx, box2, W(iL), yw); }
      else if (u < .6) { K.toWorld(ctx, d.box, W(K.lerp3(lo, oL, K.seg(u, .3, .6))), yw); K.toWorld(ctx, box2, W(iL), yw); }
      else { K.toWorld(ctx, d.box, W(oL), yw); K.toWorld(ctx, box2, W(u < .8 ? K.lerp3(iL, lo, K.seg(u, .6, .8)) : K.lerp3(lo, hm, K.seg(u, .8, 1))), yw); }
    };
    // swap arm living in group g (origin under drone centre, x axis = drone +x), wall/column at axis distance tx
    const mkArm = (g, tx) => {
      const tray = K.box(.26, .02, .17, M.accent, g), boom = K.box(1, .04, .05, M.steel, g), fin = K.box(.02, .07, .17, M.accent, g);
      return { at(ax, y, z) { tray.position.set(ax, y - .05, z); fin.position.set(ax + .12, y - .02, z); const len = Math.max(.02, tx - ax - .12); boom.scale.x = len; boom.position.set(ax + .12 + len / 2, y - .05, z); }, loc(w) { g.updateMatrixWorld(true); return g.worldToLocal(w.clone()); } };
    };
    const swapStep = (u, arm, oL, sL, parkY) => {
      const Y = arm.loc(W([0, V.cas.y, 0])).y;
      if (u < .12) { swap(0, oL, sL); const s = K.seg(u, 0, .12); arm.at(K.lerp(1.38, .3, s), K.lerp(parkY, Y, s), 0); return; }
      const uu = (u - .12) / .88; swap(uu, oL, sL);
      if (uu >= 1) { arm.at(.3, Y, 0); return; }
      const p = arm.loc(P(uu < .55 ? d.cas : spare)); arm.at(Math.max(.3, p.x), p.y, p.z);
    };
    const armBack = (u, arm, parkY) => { const Y = arm.loc(W([0, V.cas.y, 0])).y, s = K.seg(u, 0, .4); arm.at(K.lerp(.3, 1.38, s), K.lerp(Y, parkY, s), 0); };
    const van = K.group(world, [-8, 0, 0]);
    const wheels = [];
    [[-1.6, -1], [-1.6, 1], [1.7, -1], [1.7, 1]].forEach(([x, z]) => { const wg = K.group(van, [x, .38, z * .98]); K.cyl(.38, .38, .26, M.rubber, wg, [0, 0, 0], [Math.PI / 2, 0, 0]); K.cyl(.2, .2, .27, M.steel, wg, [0, 0, 0], [Math.PI / 2, 0, 0]); K.box(.3, .04, .28, M.accent, wg, [0, 0, 0]); wheels.push(wg); });
    K.box(4.8, .12, 1.9, M.dark, van, [0, .5, 0]);
    K.box(.06, 1.5, 2.0, M.white, van, [-2.3, 1.25, 0]); K.box(3.8, 1.5, .06, M.white, van, [-.4, 1.25, -1.0]); K.box(3.8, 1.5, .02, M.glass, van, [-.4, 1.25, 1.0]);
    [-2.3, -1.3, -.3, .7, 1.5].forEach(x => K.box(.05, 1.5, .05, M.steel, van, [x, 1.25, 1.0]));
    K.box(.06, 1.5, 2.0, M.white, van, [1.5, 1.25, 0]);
    K.box(1.2, .05, 2.0, M.white, van, [-1.7, 1.975, 0]); K.box(2.0, .05, 2.0, M.white, van, [.5, 1.975, 0]);
    [-1, 1].forEach(s => { K.box(.6, .05, .8, M.white, van, [DKX, 1.975, s * .6]); K.box(1.4, .06, .1, M.alu, van, [DKX, 2.07, s * .25]);
      [-1, 1].forEach(t => { K.box(.1, .04, .1, M.steel, van, [DKX + t * .65, 2.02, s * .25]); K.box(.3, .05, .02, M.accent, van, [DKX + t * .72, 2.13, s * .33], [0, -s * t * .3, 0]); }); });
    // cab
    K.box(1.0, .7, 1.9, M.white, van, [2.0, .95, 0]); K.box(.7, .55, 1.8, M.glass, van, [1.8, 1.55, 0]); K.box(.75, .08, 1.9, M.white, van, [1.8, 1.85, 0]);
    K.box(.04, .12, 1.4, M.ledO, van, [2.51, .6, 0]); K.box(.5, .06, 1.2, M.ledB, van, [1.9, 1.93, 0]);
    // cargo content: parcel shelves
    K.box(1.4, .04, .55, M.steel, van, [DKX, 1.5, -.7]); K.box(1.4, .04, .55, M.steel, van, [DKX, 1.5, .7]);
    [-1.9, -1.5, -1.1].forEach((x, i) => K.parcel(van, [x, 1.5 + .145 + (i % 2) * .26, -.7]));
    [.0, .5].forEach(x => K.parcel(van, [DKX + x - .25, 1.5 + .145, .7]));
    K.screen(.3, .15, van, [DKX, 1.0, 1.0], [0, 0, 0], M.ledG);
    // lids and jaws
    const lids = [-1, 1].map(s => ({ s, m: K.box(.62, .03, .2, M.accent, van, [DKX, 2.015, s * .1]) }));
    const setLid = o => lids.forEach(l => l.m.position.z = l.s * (.1 + .36 * o));
    const jaws = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => jaws.push({ sx, m: K.box(.05, .06, .07, M.accent, van, [DKX + sx * .5, 2.14, sz * .25]) })));
    const clamp = o => jaws.forEach(j => j.m.position.x = DKX + j.sx * (.5 - .19 * o));
    // roof swap tower on +x side
    const g = K.group(van, [DKX, 0, 0]);
    K.box(.16, 1.1, 1.1, M.dark, g, [1.2, 2.55, 0]); K.box(.5, .03, .9, M.steel, g, [.95, 2.42, 0]); K.box(.5, .03, .9, M.steel, g, [.95, 2.67, 0]);
    K.cassette(g, [.95, 2.72, -.2]); K.cassette(g, [.95, 2.72, .2]);
    const bars = [-.3, 0, .3].map(z => K.chargeBar(g, [1.115, 2.9, z], [0, -Math.PI / 2, 0], .2));
    const arm = mkArm(g, 1.12);
    const dk = [DKX, DKY, 0], parkY = 3.0, LO = V.box.y - .62;
    const oL = [.95, V.cas.y, -.2], sL = [.95, V.cas.y, .2], outL = [0, LO, -.7], inL = [0, LO, .7];
    const pose = (sp, y = DKY) => K.dronePose(d, [DKX, y, 0], 0, sp);
    const place = (x) => { van.position.x = x; wheels.forEach(w => w.rotation.z = -x / .38); };
    const sync = () => { const vx = van.position.x; K.toWorld(ctx, spare, [vx + DKX + sL[0], DKY + sL[1], sL[2]], 0); K.toWorld(ctx, box2, [vx + DKX + inL[0], DKY + inL[1], inL[2]], 0); arm.at(1.38, parkY, 0); };
    return {
      reset() { place(0); setLid(0); clamp(0); pose(1, 9); sync(); bars.forEach(b => b.set(1)); },
      steps: [
        { t: 'Drive in', c: 'The van pulls up at the pickup spot.', d: 2.2, f: u => { place(K.lerp(-8, 0, K.seg(u, 0, 1))); K.dronePose(d, [-6, 5, -3], 0, 1); } },
        { t: 'Slot opens', c: 'Roof lids slide apart to open the parcel slot.', d: 1.2, f: u => { place(0); setLid(u); } },
        { t: 'Approach', c: 'Drone lands on the roof rails.', d: 3.0, f: u => { place(0); setLid(1); K.approach(d, dk, u); sync(); } },
        { t: 'Lock', c: 'Rails centre it and four jaws clamp the skids.', d: 1.3, f: u => { place(0); setLid(1); pose(1 - K.seg(u, 0, .6), DKY + .02 * (1 - u)); clamp(K.seg(u, .4, 1)); sync(); } },
        { t: 'Swap pack', c: 'Roof arm pulls the old cassette and inserts a charged one.', d: 3.6, f: u => { place(0); setLid(1); clamp(1); pose(0); swapStep(u, arm, oL, sL, parkY); bars[1].set(1 - .8 * K.seg(u, .5, 1)); } },
        { t: 'Swap parcel', c: 'Box sinks into the van; the outgoing parcel rises from the shelf.', d: 3.4, f: u => { place(0); setLid(1); clamp(1); pose(0); swap(1, oL, sL); armBack(u, arm, parkY); exch(u, .62, outL, inL); } },
        { t: 'Release', c: 'Lids close, jaws open, props spin up.', d: 1.3, f: u => { place(0); setLid(1 - K.seg(u, 0, .6)); clamp(1 - K.seg(u, .3, 1)); pose(K.seg(u, .5, 1)); swap(1, oL, sL); exch(1, .62, outL, inL); arm.at(1.38, parkY, 0); } },
        { t: 'Depart', c: 'Drone takes off with the new parcel.', d: 2.2, f: u => { place(0); setLid(0); clamp(0); swap(1, oL, sL); exch(1, .62, outL, inL); arm.at(1.38, parkY, 0); K.depart(d, dk, u, [6, 6, 3]); } },
        { t: 'Drive on', c: 'The van drives to the next customer.', d: 2.0, f: u => { const x = K.lerp(0, 9, K.seg(u, 0, 1)); place(x); setLid(0); clamp(0); K.toWorld(ctx, spare, [x + DKX + oL[0], DKY + oL[1], oL[2]], 0); K.toWorld(ctx, box2, [x + DKX, DKY + outL[1], outL[2]], 0); arm.at(1.38, parkY, 0); K.dronePose(d, [6, 6, 3], 0, 1); } },
      ]
    };
  }
});
