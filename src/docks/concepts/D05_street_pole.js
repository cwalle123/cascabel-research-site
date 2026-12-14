// D05 – Streetlight-pole dock: cantilever landing deck on a lamp post, pack magazine in the lamp head, parcel glass lift to street level.
DL.add({
  id: 'D05', fam: 'D', name: 'Lamp-post dock', tag: 'A streetlight carries the landing deck and battery magazine; parcels ride a glass lift to a street locker.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'multi'], auto: 5, wild: 4, cost: 98000, turn: 70,
  ground: 'pavers', foot: [3.6, 2.6], h: 6.0, person: [-1.8, 1.6], cam: [-8, 4.6, 10.5], look: [.4, 2.7, 0],
  poc: 'Fixed 4 m scaffold pole with a plywood landing deck, ladder access, a hand-swapped cassette and a rope-and-bucket parcel lift.',
  pros: ['Reuses existing street infrastructure and power', 'Tiny ground footprint, parcel pick-up at pavement level', 'Dozens can be rolled out along a street'],
  cons: ['Permits for street furniture', 'Pole sway and wind at deck height', 'Glass lift is a vandalism target'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 4.2, DN = 4.075;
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
    const lamp = K.group(world);
    K.cyl(.14, .2, 5.8, M.steel, world, [1.6, 2.9, 0]); K.cyl(.32, .32, .15, M.dark, world, [1.6, .08, 0]);
    K.cyl(.5, .5, .1, M.white, world, [1.6, 5.95, 0]); K.cyl(.42, .42, .03, M.ledB, world, [1.6, 5.88, 0]);
    K.box(.34, 1.75, 1.3, M.dark, world, [1.62, 4.95, 0]); K.box(.5, .03, .9, M.steel, world, [1.15, 4.53, 0]); K.box(.5, .03, .9, M.steel, world, [1.15, 4.78, 0]);
    K.cassette(world, [1.15, 4.82, -.2]); K.cassette(world, [1.15, 4.82, .2]);
    const bars = [-.4, -.2, 0, .2, .4].map(z => K.chargeBar(world, [1.445, 5.4, z], [0, -Math.PI / 2, 0], .1));
    K.screen(.6, .25, world, [1.445, 5.0 - .1, 0], [0, -Math.PI / 2, 0], M.ledG);
    // cantilever deck with centre pocket
    K.box(1.2, .14, 2.0, M.alu, world, [-.3 - .0, 4.07 - .0, 0]).position.set(-.6 - .0, 4.07, 0);
    K.box(1.2, .14, 2.0, M.alu, world, [.9, 4.07, 0]).scale.set(1, 1, 1);
    [-1, 1].forEach(s => { K.box(.6, .14, .8, M.alu, world, [0, 4.07, s * .6]); K.box(1.5, .06, .1, M.steel, world, [.15, 4.17, s * .25]);
      [-1, 1].forEach(t => K.box(.3, .05, .02, M.accent, world, [.15 + t * .72, 4.17, s * .33], [0, -s * t * .3, 0]));
      K.rod([1.6, 3.2, s * .7], [.2, 4.0, s * .7], .03, M.steel, world); K.rod([1.6, 3.2, s * .7], [-.6, 4.0, s * .7], .03, M.steel, world); K.box(.04, .03, 1.9, M.ledO, world, [-1.18, 4.1, 0]); });
    const jaws = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => jaws.push({ sx, m: K.box(.05, .06, .07, M.accent, world, [sx * .5, DY + .04, sz * .25]) })));
    const clamp = o => jaws.forEach(j => j.m.position.x = j.sx * (.5 - .19 * o));
    // glass parcel lift + base lockers
    K.cyl(.36, .36, 3.8, M.glass, world, [0, 2.1, 0]); K.cyl(.4, .4, .08, M.steel, world, [0, .1, 0]); K.torus(.37, .02, M.accent, world, [0, 4.0, 0], [Math.PI / 2, 0, 0]);
    const car = K.box(.5, .03, .4, M.accent, world, [0, 3, 0]);
    [-1, 1].forEach(s => { K.box(.9, .9, .6, M.white, world, [0, .45, s * 1.05]); K.box(.7, .05, .5, M.steel, world, [0, .3, s * .8]); K.box(.5, .5, .02, M.accent, world, [0, .55, s * (1.05 - .31)]); K.screen(.3, .12, world, [0, .95, s * 1.05 - s * .1 + 0], [0, 0, 0], M.ledB); });
    const arm = mkArm(K.group(world), 1.45);
    const parkY = DY + V.cas.y + .5, oL = [1.15, V.cas.y, -.2], sL = [1.15, V.cas.y, .2];
    const LO = V.box.y - DN, outL = [0, LO, -.8], inL = [0, LO, .8], dk = [0, DY, 0];
    const carTop = c => DY + c - .125;
    const setCar = c => car.position.y = carTop(c) - .015;
    const sync = () => { K.toWorld(ctx, spare, [dk[0] + sL[0], DY + sL[1], sL[2]], 0); K.toWorld(ctx, box2, [0, DY + inL[1], inL[2]], 0); arm.at(1.38, parkY, 0); };
    return {
      reset() { clamp(0); setCar(LO); sync(); K.dronePose(d, [-7, 8, -3], 0, 1); bars.forEach(b => b.set(1)); },
      steps: [
        { t: 'Approach', c: 'Drone descends onto the lamp-post deck.', d: 3.4, f: u => { clamp(0); setCar(LO); K.approach(d, dk, u, [-7, 8, -3]); sync(); } },
        { t: 'Lock', c: 'Guides centre it; jaws grab the skids.', d: 1.2, f: u => { K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); setCar(LO); sync(); } },
        { t: 'Swap pack', c: 'The lamp-head arm swaps the cassette.', d: 3.4, f: u => { K.dronePose(d, dk, 0, 0); clamp(1); setCar(LO); K.toWorld(ctx, box2, [0, DY + inL[1], inL[2]], 0); swapStep(u, arm, oL, sL, parkY); bars[2].set(1 - .8 * K.seg(u, .5, 1)); } },
        { t: 'Parcel lift', c: 'Box rides the glass lift down to the street locker; a new one rises.', d: 4.6, f: u => {
          K.dronePose(d, dk, 0, 0); clamp(1); swap(1, oL, sL); armBack(u, arm, parkY); exch(u, DN, outL, inL);
          setCar(u < .3 ? K.lerp(V.box.y, LO, K.seg(u, 0, .3)) : u < .8 ? LO : K.lerp(LO, V.box.y, K.seg(u, .8, 1))); } },
        { t: 'Release', c: 'Lift drops away, jaws open, props spin up.', d: 1.6, f: u => { setCar(K.lerp(V.box.y, LO, K.seg(u, 0, .6))); K.dronePose(d, dk, 0, K.seg(u, .4, 1)); clamp(1 - K.seg(u, .2, .8)); swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); } },
        { t: 'Depart', c: 'Drone leaves along the street.', d: 2.4, f: u => { setCar(LO); clamp(0); swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); K.depart(d, dk, u, [-6, 7, 3]); } },
      ]
    };
  }
});
