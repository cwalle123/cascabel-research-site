// D10 – Off-grid solar relay dock: solar canopy, weather mast, cooled pack cabinet, side-entry landing.
DL.add({
  id: 'D10', fam: 'D', name: 'Solar relay station', tag: 'Off-grid dock under a solar canopy with weather mast and actively cooled pack cabinet.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'shelter', 'weather', 'multi'], auto: 4, wild: 4, cost: 135000, turn: 80,
  ground: 'sand', foot: [3.6, 3.2], h: 3.6, person: [-2.6, 2.0], cam: [-4.2, 3.4, 6.4], look: [.2, 1.5, 0],
  poc: 'A solar panel on a pole with a car battery and a plywood deck; the cassette is swapped by hand and parcels go in a lockable box.',
  pros: ['Runs fully off-grid in remote spots', 'Cooling and wind data keep packs and flights safe', 'Canopy shades the drone and the packs'],
  cons: ['Side-entry landing needs a long clear approach', 'Panels and batteries cost a lot', 'Dust and salt dirty the panels'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = .7, DN = .45;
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
    // deck + legs
    K.box(1.5, .14, 3.0, M.alu, world, [-1.05, .55, 0]); K.box(1.5, .14, 3.0, M.alu, world, [1.05, .55, 0]);
    const jaws = [];
    [-1, 1].forEach(s => { K.box(.6, .14, 1.3, M.alu, world, [0, .55, s * .85]); K.box(1.5, .06, .1, M.steel, world, [0, DY - .03, s * .25]);
      [-1, 1].forEach(t => { K.box(.12, .48, .12, M.steel, world, [t * 1.5, .24, s * 1.3]); K.box(.3, .05, .02, M.accent, world, [t * .72, DY - .02, s * .33], [0, -s * t * .3, 0]); jaws.push({ sx: t, m: K.box(.05, .06, .07, M.accent, world, [t * .5, DY + .01, s * .25]) }); }); K.box(.8, .5, .05, M.white, world, [0, .25, s * 1.5]); K.box(.7, .04, .5, M.steel, world, [0, .27 + .0, s * 1.2]); });
    const clamp = o => jaws.forEach(j => j.m.position.x = j.sx * (.5 - .19 * o));
    K.box(.5, .05, 3.0, M.dark, world, [0, .25, 0]); for (let i = -6; i <= 6; i++) K.box(.46, .01, .03, M.accent, world, [0, .28, i * .2]);
    // canopy over the rear half + tower
    const cab = K.group(world);
    K.box(.2, 2.3, 1.5, M.white, cab, [1.65, 1.55, 0]);
    K.box(.5, .03, .9, M.steel, cab, [1.15, DY + .33, 0]); K.box(.5, .03, .9, M.steel, cab, [1.15, DY + .58, 0]);
    K.cassette(cab, [1.15, DY + .63, -.2]); K.cassette(cab, [1.15, DY + .63, .2]);
    const bars = [-.4, -.2, 0, .2, .4].map(z => K.chargeBar(cab, [1.545, DY + 1.35, z], [0, -Math.PI / 2, 0], .1));
    const fans = [-.3, .3].map(z => { const f = K.group(cab, [1.545, DY + 1.85, z]); K.torus(.14, .015, M.steel, f, [0, 0, 0], [0, Math.PI / 2, 0]); K.box(.01, .24, .035, M.ledB, f, [0, 0, 0]); K.box(.01, .035, .24, M.ledB, f, [0, 0, 0]); return f; });
    K.box(.02, .1, 1.3, M.ledB, cab, [1.54, DY + 1.1, 0]);
    const arm = mkArm(K.group(world), 1.55);
    const can = K.group(world, [1.2, 2.55, 0]);
    K.box(2.6, .06, 3.0, M.solar, can, [-.3, 0, 0], [0, 0, -.12]); for (let i = -2; i <= 2; i++) K.box(2.6, .008, .02, M.steel, can, [-.3, .035, i * .6], [0, 0, -.12]);
    [-1, 1].forEach(s => K.box(.1, 2.5, .1, M.steel, world, [1.5, 1.25, s * 1.5]));
    // weather mast
    K.cyl(.04, .05, 2.6, M.steel, world, [-1.7, 1.3, -1.4]); const cups = K.group(world, [-1.7, 2.7, -1.4]);
    [0, 1, 2].forEach(i => { const a = i * 2.094; K.rod([0, 0, 0], [Math.cos(a) * .2, 0, Math.sin(a) * .2], .01, M.steel, cups); K.sphere(.05, M.accent, cups, [Math.cos(a) * .2, 0, Math.sin(a) * .2], 10); });
    const vane = K.box(.35, .1, .02, M.accent, world, [-1.7, 2.35, -1.4]); K.screen(.5, .25, world, [-1.7, 1.7, -1.35], [0, 0, 0], M.ledG);
    const parkY = DY + V.cas.y + .5, oL = [1.15, V.cas.y, -.2], sL = [1.15, V.cas.y, .2], LO = V.box.y - DN, outL = [0, LO, -1.2], inL = [0, LO, 1.2], dk = [0, DY, 0];
    const sync = () => { K.toWorld(ctx, spare, [1.15, DY + sL[1], .2], 0); K.toWorld(ctx, box2, [0, DY + inL[1], inL[2]], 0); arm.at(1.38, parkY, 0); };
    const life = t => { cups.rotation.y = t * 5; vane.rotation.y = .5 * Math.sin(t); fans.forEach(f => f.rotation.x = t * 12); can.rotation.z = .1 * Math.sin(t * .5); };
    const sideIn = (u) => { const p = u < .55 ? K.lerp3([-6, 3.6, -3], [-2.2, DY + 1.1, 0], K.seg(u, 0, .55)) : u < .8 ? K.lerp3([-2.2, DY + 1.1, 0], [0, DY + 1.1, 0], K.seg(u, .55, .8)) : K.lerp3([0, DY + 1.1, 0], dk, K.seg(u, .8, 1)); K.dronePose(d, p, 0, 1, u < .55 ? [0, -.1 * Math.sin(K.seg(u, 0, .55) * Math.PI)] : undefined); };
    const sideOut = u => { const p = u < .3 ? K.lerp3(dk, [0, DY + 1.1, 0], K.seg(u, 0, .3)) : K.lerp3([0, DY + 1.1, 0], [-7, 3.6, 3], K.seg(u, .3, 1)); K.dronePose(d, p, 0, 1); };
    return {
      reset() { clamp(0); sync(); K.dronePose(d, [-6, 3.6, -3], 0, 1); bars.forEach(b => b.set(1)); life(0); },
      steps: [
        { t: 'Weather check', c: 'Mast reads wind; canopy tilts to the sun.', d: 1.6, f: u => { life(u * 1.6); clamp(0); sync(); } },
        { t: 'Approach', c: 'Drone slips in under the canopy from the side, then descends.', d: 3.4, f: u => { life(1.6 + u * 3.4); clamp(0); sideIn(u); sync(); } },
        { t: 'Lock', c: 'Guides centre it and jaws clamp the skids.', d: 1.2, f: u => { life(5 + u); K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); sync(); } },
        { t: 'Swap pack', c: 'Arm swaps the cassette; the cabinet fans cool the packs.', d: 3.4, f: u => { life(6.2 + u * 3.4); K.dronePose(d, dk, 0, 0); clamp(1); K.toWorld(ctx, box2, [0, DY + inL[1], inL[2]], 0); swapStep(u, arm, oL, sL, parkY); bars[2].set(1 - .8 * K.seg(u, .5, 1)); } },
        { t: 'Swap parcel', c: 'Parcel drops under the deck into the locker feed.', d: 3.2, f: u => { life(9.6 + u * 3.2); K.dronePose(d, dk, 0, 0); clamp(1); swap(1, oL, sL); armBack(u, arm, parkY); exch(u, DN, outL, inL); } },
        { t: 'Release', c: 'Jaws open and props spin up.', d: 1.2, f: u => { life(12.8 + u); K.dronePose(d, dk, 0, K.seg(u, .4, 1)); clamp(1 - K.seg(u, 0, .6)); swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); } },
        { t: 'Depart', c: 'Drone lifts and leaves sideways with the new parcel.', d: 2.4, f: u => { life(14 + u * 2.4); clamp(0); swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); sideOut(u); } },
      ]
    };
  }
});
