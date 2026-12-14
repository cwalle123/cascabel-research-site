// D06 – Wall/balcony dock: a landing arm folds down out of the facade; pack magazine in the wall, parcel tray under the deck.
DL.add({
  id: 'D06', fam: 'D', name: 'Fold-out wall arm', tag: 'A landing arm folds out of a facade like a drawbridge; swap tower and parcel tray live in the wall.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'shelter', 'weather'], auto: 4, wild: 3, cost: 64000, turn: 65,
  ground: 'pavers', foot: [3.4, 3.2], h: 5.2, person: [-2.2, 1.8], cam: [-5.2, 4.2, 6.8], look: [.6, 2.9, 0],
  poc: 'Wooden shelf bracket bolted to a wall with a hinged plywood deck propped by hand; cassette and parcel swapped by hand from a window.',
  pros: ['Zero ground footprint, flush when folded', 'Weather-sealed when stowed', 'Fits apartment blocks and offices'],
  cons: ['Hinge load needs structural wall', 'Landing needs a wind-free facade side', 'One drone at a time'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 3.0, DN = .55;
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
    K.box(.3, 6.2, 6, M.white, world, [1.95, 3.1, 0]);
    [1.2, 3.2, 5.0].forEach(y => [-1.8, 0, 1.8].forEach(z => { if (Math.abs(y - 3.2) > 1 || z !== 0) K.box(.04, .8, .9, M.glass, world, [1.78, y + .4, z]); }));
    K.box(.2, 1.8, 1.3, M.dark, world, [1.65, DY + 1.0, 0]); K.box(.5, .03, .9, M.steel, world, [1.15 + .0, DY + .33, 0]); K.box(.5, .03, .9, M.steel, world, [1.15, DY + .58, 0]);
    K.cassette(world, [1.15, DY + .63, -.2]); K.cassette(world, [1.15, DY + .63, .2]);
    const bars = [-.4, -.2, 0, .2, .4].map(z => K.chargeBar(world, [1.545, DY + 1.4, z], [0, -Math.PI / 2, 0], .1));
    K.screen(.6, .25, world, [1.545, DY + 1.05, 0], [0, -Math.PI / 2, 0], M.ledG);
    const arm = mkArm(K.group(world), 1.55);
    // parcel tray under deck, brackets to wall
    K.box(1.0, .05, 2.8, M.dark, world, [0, DY - .52, 0]); for (let i = -5; i <= 5; i++) K.box(.46, .01, .03, M.accent, world, [0, DY - .49, i * .24]);
    [-1, 1].forEach(s => { K.rod([1.8, DY - 1.4, s * 1.2], [.35, DY - .55, s * 1.2], .03, M.steel, world); K.box(1.0, .05, .5, M.steel, world, [0, DY - .52, s * 1.3]); K.box(.9, .6, .05, M.white, world, [0, DY - .25, s * 1.6]); });
    // folding deck (pivot at wall)
    const fold = K.group(world, [1.5, DY - .07, 0]);
    const F = (x, y, z) => [x - 1.5, y - (DY - .07), z];
    K.box(.5, .14, 2.0, M.alu, fold, F(-.5, DY - .07, 0)); K.box(1.2, .14, 2.0, M.alu, fold, F(.9, DY - .07, 0));
    const jaws = [];
    [-1, 1].forEach(s => { K.box(.6, .14, .8, M.alu, fold, F(0, DY - .07, s * .6)); K.box(1.5, .06, .1, M.steel, fold, F(.15, DY + .03, s * .25)); [-1, 1].forEach(t => { K.box(.3, .05, .02, M.accent, fold, F(.15 + t * .72, DY + .03, s * .33), [0, -s * t * .3, 0]); jaws.push({ sx: t, m: K.box(.05, .06, .07, M.accent, fold, F(t * .5, DY + .04, s * .25)) }); }); K.box(.04, .03, 1.9, M.ledO, fold, F(-.75, DY - .07, 0)); });
    const clamp = o => jaws.forEach(j => j.m.position.x = j.sx * (.5 - .19 * o) - 1.5);
    const setFold = o => fold.rotation.z = -Math.PI / 2 * (1 - K.ease(o));
    const parkY = DY + V.cas.y + .5, oL = [1.15, V.cas.y, -.2], sL = [1.15, V.cas.y, .2], LO = V.box.y - DN, outL = [0, LO, -1.3], inL = [0, LO, 1.3], dk = [0, DY, 0];
    const sync = () => { K.toWorld(ctx, spare, [1.15, DY + sL[1], .2], 0); K.toWorld(ctx, box2, [0, DY + inL[1], inL[2]], 0); arm.at(1.38, parkY, 0); };
    return {
      reset() { setFold(0); clamp(0); sync(); K.dronePose(d, [-7, 6, -3], 0, 1); bars.forEach(b => b.set(1)); },
      steps: [
        { t: 'Fold out', c: 'The landing arm swings down out of the facade.', d: 1.8, f: u => { setFold(u); clamp(0); sync(); } },
        { t: 'Approach', c: 'Drone settles onto the arm.', d: 3.0, f: u => { setFold(1); clamp(0); K.approach(d, dk, u, [-7, 6, -3]); sync(); } },
        { t: 'Lock', c: 'Guides centre it; jaws lock the skids.', d: 1.2, f: u => { setFold(1); K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); sync(); } },
        { t: 'Swap pack', c: 'Wall arm pulls the old cassette and inserts a fresh one.', d: 3.4, f: u => { setFold(1); clamp(1); K.dronePose(d, dk, 0, 0); K.toWorld(ctx, box2, [0, DY + inL[1], inL[2]], 0); swapStep(u, arm, oL, sL, parkY); bars[2].set(1 - .8 * K.seg(u, .5, 1)); } },
        { t: 'Swap parcel', c: 'Box drops to the tray under the deck; the next parcel slides in.', d: 3.4, f: u => { setFold(1); clamp(1); K.dronePose(d, dk, 0, 0); swap(1, oL, sL); armBack(u, arm, parkY); exch(u, DN, outL, inL); } },
        { t: 'Release', c: 'Jaws open and the props spin up.', d: 1.3, f: u => { setFold(1); clamp(1 - K.seg(u, 0, .6)); K.dronePose(d, dk, 0, K.seg(u, .4, 1)); swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); } },
        { t: 'Depart', c: 'Drone flies off with the new parcel.', d: 2.2, f: u => { setFold(1); clamp(0); swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); K.depart(d, dk, u, [-6, 7, 3]); } },
        { t: 'Fold in', c: 'The arm folds flat against the wall.', d: 1.6, f: u => { setFold(1 - u); clamp(0); swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); K.dronePose(d, [-6, 7, 3], 0, 1); } },
      ]
    };
  }
});
