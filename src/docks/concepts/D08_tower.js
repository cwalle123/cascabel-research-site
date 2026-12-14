// D08 – Four-level drone tower: roof pad on an internal elevator, swap level, parcel level, battery vault.
DL.add({
  id: 'D08', fam: 'D', name: 'Drone tower', tag: 'Four-storey glass tower: roof landing pad, elevator to a swap floor and a parcel floor, battery vault below.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'shelter', 'weather', 'multi'], auto: 5, wild: 5, cost: 680000, turn: 100,
  ground: 'pavers', foot: [4.4, 4.4], h: 6.6, person: [-3, 2.5], cam: [-8.5, 6.5, 12], look: [0, 3.0, 0],
  poc: 'A two-storey scaffold tower with a hand-hauled platform and ladders; swap pack and parcel by hand at each level.',
  pros: ['Four floors of function in a 4 m footprint', 'Vault stocks many packs, all charging', 'Lets one site serve a whole neighbourhood'],
  cons: ['Very expensive and tall', 'Elevator and levels add many failure points', 'Slowest cycle of all concepts'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, TOP = 6.0, L2 = 4.4, L3 = 2.8, DNB = .15 + .0;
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
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => K.box(.14, 6.4, .14, M.steel, world, [sx * 2.1, 3.2, sz * 2.1])));
    [0, 1.2, 2.5, 3.8, 5.0].forEach(y => { K.box(4.3, .05, .05, M.steel, world, [0, y + .1, 2.1]); K.box(4.3, .05, .05, M.steel, world, [0, y + .1, -2.1]); });
    K.box(4.2, 5.8, .03, M.glass, world, [0, 3.0, 2.1]); K.box(.03, 5.8, 4.2, M.glass, world, [-2.1, 3.0, 0]); K.box(4.2, 5.8, .03, M.glass, world, [0, 3.0, -2.1]);
    [1.2, 2.45, 3.7, 5.0].forEach(y => K.box(.03, .03, 4.2, M.ledB, world, [-2.1, y, 0]));
    // floors with shaft hole (shaft x +-0.9, z +-0.9)
    [1.2, 2.3, 3.6, 5.9].forEach(y => { [-1, 1].forEach(s => { K.box(4.2, .1, 1.5, M.concrete, world, [0, y, s * 1.45]); K.box(1.5, .1, 1.8, M.concrete, world, [s * 1.45, y, 0]); }); });
    K.box(4.2, .1, 4.2, M.concrete, world, [0, .05, 0]);
    // battery vault (L4) on -x wall
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) K.cassette(world, [-1.55, 1.45 + r * .22 - .0, -1.0 + c * .4]).rotation.y = 0;
    K.box(.04, 1.0, 2.6, M.dark, world, [-1.9, 1.65, 0]);
    const vb = K.chargeBar(world, [-1.35, 2.05, 0], [0, Math.PI / 2, 0], .8); vb.set(.8);
    // swap-level magazine and arm (fixed at L2)
    K.box(.2, 1.6, 1.3, M.dark, world, [1.65, L2 + .7, 0]); K.box(.5, .03, .9, M.steel, world, [1.15, L2 + .33, 0]); K.box(.5, .03, .9, M.steel, world, [1.15, L2 + .58, 0]);
    K.cassette(world, [1.15, L2 + .63, -.2]); K.cassette(world, [1.15, L2 + .63, .2]);
    const bars = [-.4, -.2, 0, .2, .4].map(z => K.chargeBar(world, [1.545, L2 + 1.2, z], [0, -Math.PI / 2, 0], .1));
    const arm = mkArm(K.group(world), 1.55);
    // parcel level conveyor (L3), fixed
    K.box(.5, .05, 3.6, M.dark, world, [0, L3 - .5 + .0 - .025, 0]); for (let i = -7; i <= 7; i++) K.box(.46, .01, .03, M.accent, world, [0, L3 - .49, i * .24]);
    [-1, 1].forEach(s => { K.box(.8, .5, .05, M.white, world, [0, L3 - .25, s * 1.9]); K.screen(.3, .12, world, [0, L3 - .1, s * 1.85], [0, s > 0 ? Math.PI : 0, 0], M.ledB); });
    // roof doors
    const doors = [-1, 1].map(s => ({ s, m: K.box(2.0, .06, .95, M.alu, world, [0, TOP - .03, s * .475]) }));
    const hatch = o => doors.forEach(x => x.m.position.z = x.s * (.475 + .9 * o));
    // elevator pad
    const pad = K.group(world);
    K.box(.5, .1, 1.8, M.steel, pad, [-.8, -.11, 0]); K.box(.5, .1, 1.8, M.steel, pad, [.8, -.11, 0]);
    const jaws = [];
    [-1, 1].forEach(s => { K.box(1.5, .06, .1, M.steel, pad, [0, -.03, s * .25]); [-1, 1].forEach(t => { K.box(.3, .05, .02, M.accent, pad, [t * .72, -.03, s * .33], [0, -s * t * .3, 0]); jaws.push({ sx: t, m: K.box(.05, .06, .07, M.accent, pad, [t * .5, .01, s * .25]) }); }); });
    const clamp = o => jaws.forEach(j => j.m.position.x = j.sx * (.5 - .19 * o));
    const post = K.box(.1, 6, .1, M.accent, world, [-.95, 3, -.95]);
    const setPad = p => { pad.position.y = p; };
    const parkY = L2 + V.cas.y + .5, oL = [1.15, V.cas.y, -.2], sL = [1.15, V.cas.y, .2];
    const outL = [0, V.box.y - .55, -1.4], inL = [0, V.box.y - .55, 1.4], DN = .55;
    const at = (p, sp) => { setPad(p); K.dronePose(d, [0, p, 0], 0, sp); };
    const sync = () => { K.toWorld(ctx, spare, [1.15, L2 + sL[1], .2], 0); K.toWorld(ctx, box2, [0, L3 + inL[1], inL[2]], 0); arm.at(1.38, parkY, 0); };
    const ln = (a, b, u) => K.lerp(a, b, K.seg(u, 0, 1));
    return {
      reset() { at(TOP, 1); hatch(0); clamp(0); sync(); K.dronePose(d, [-6, 9, -3], 0, 1); bars.forEach(b => b.set(1)); },
      steps: [
        { t: 'Approach', c: 'Roof doors part and the drone lands on the elevator pad.', d: 3.4, f: u => { setPad(TOP); hatch(K.seg(u, 0, .35)); clamp(0); K.approach(d, [0, TOP, 0], u, [-6, 9, -3]); sync(); } },
        { t: 'Lock', c: 'Guides centre it and jaws clamp the skids.', d: 1.2, f: u => { hatch(1); at(TOP, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); sync(); } },
        { t: 'To swap floor', c: 'The pad rides down to the battery-swap floor.', d: 1.8, f: u => { hatch(u < .6 ? 1 : 1 - K.seg(u, .6, 1)); clamp(1); at(ln(TOP, L2, u), 0); sync(); } },
        { t: 'Swap pack', c: 'Arm swaps the cassette from the vault feed.', d: 3.2, f: u => { hatch(0); clamp(1); at(L2, 0); K.toWorld(ctx, box2, [0, L3 + inL[1], inL[2]], 0); swapStep(u, arm, oL, sL, parkY); bars[2].set(1 - .8 * K.seg(u, .5, 1)); } },
        { t: 'To parcel floor', c: 'Pad drops one more floor.', d: 1.4, f: u => { hatch(0); clamp(1); at(ln(L2, L3, u), 0); swap(1, oL, sL); arm.at(1.38, parkY, 0); K.toWorld(ctx, box2, [0, L3 + inL[1], inL[2]], 0); } },
        { t: 'Swap parcel', c: 'Parcel drops to the conveyor; the next one comes up.', d: 3.2, f: u => { hatch(0); clamp(1); at(L3, 0); swap(1, oL, sL); arm.at(1.38, parkY, 0); exch(u, DN, outL, inL); } },
        { t: 'Back to roof', c: 'Pad rises and the roof doors open.', d: 2.4, f: u => { hatch(K.seg(u, .5, 1)); clamp(1); at(ln(L3, TOP, u), 0); swap(1, oL, sL); arm.at(1.38, parkY, 0); exch(1, DN, outL, inL); } },
        { t: 'Depart', c: 'Jaws open and the drone flies off.', d: 2.6, f: u => { hatch(1); setPad(TOP); clamp(1 - K.seg(u, 0, .2)); swap(1, oL, sL); arm.at(1.38, parkY, 0); exch(1, DN, outL, inL); K.depart(d, [0, TOP, 0], u, [-6, 9, 3]); } },
      ]
    };
  }
});
