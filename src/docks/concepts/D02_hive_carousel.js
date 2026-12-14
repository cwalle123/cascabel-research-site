// D02 – Hive: rotating 6-bay carousel serves a fleet; the landed drone is rotated to a fixed service tower.
DL.add({
  id: 'D02', fam: 'D', name: 'Hive carousel', tag: 'Six-bay turntable parks a whole fleet and rotates each drone to one robot service tower.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'multi'], auto: 5, wild: 5, cost: 395000, turn: 95,
  foot: [6.6, 5.4], h: 2.4, person: [3.6, 2.9], cam: [3.6, 4.2, 5.6], look: [-.4, .8, 0],
  poc: 'A hand-turned lazy-Susan plywood disc with 2-3 bays; swap pack and parcel by hand at one marked spot.',
  pros: ['One service robot for six drones', 'Compact per drone, parks a fleet', 'Fleet stays sheltered and charged'],
  cons: ['Heavy slewing bearing and big motor', 'Single service point is a bottleneck', 'Neighbour props limit bay spacing'],
  hero: .45,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, R = 1.55, DY = .9;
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
    // pedestal + turntable
    K.cyl(.55, .65, .8, M.steel, world, [0, .4, 0]); K.cyl(1.05, 1.05, .04, M.dark, world, [0, .02, 0]);
    const car = K.group(world);
    K.cyl(.95, .95, .08, M.dark, car, [0, .84, 0]); K.torus(.95, .025, M.ledB, car, [0, .885, 0], [Math.PI / 2, 0, 0]);
    K.cyl(.13, .13, .9, M.alu, car, [0, 1.35, 0]); K.sphere(.09, M.ledO, car, [0, 1.85, 0]);
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3, g = K.group(car, [0, 0, 0], [0, -a, 0]);
      [-1, 1].forEach(s => { K.box(1.2, .07, .12, M.alu, g, [R, .865, s * .25]); [-1, 1].forEach(t => K.box(.05, .06, .05, M.accent, g, [R + t * .34, .93, s * .32])); });
      K.box(.1, .07, .62, M.steel, g, [R + .6, .865, 0]); K.box(.1, .07, .62, M.steel, g, [R - .56, .865, 0]);
      K.box(.5, .05, .05, M.steel, g, [R - .8, .83, 0]);
      K.box(.3, .02, .02, k === 3 ? M.ledR : M.ledG, g, [R - .5, .91, .3]);
      if (k && k !== 3) { const s = K.makeDrone(); car.add(s.root); K.dronePose(s, [R * Math.cos(a), DY, R * Math.sin(a)], -a, 0); }
    }
    // service tower (fixed, world -x)
    const g = K.group(world, [-R, 0, 0], [0, Math.PI, 0]);
    K.box(.2, 2.0, 1.6, M.dark, g, [1.55, 1.0, 0]); K.box(.5, .03, .9, M.steel, g, [1.15, 1.2, 0]); K.box(.5, .03, .9, M.steel, g, [1.15, 1.45, 0]);
    K.cassette(g, [1.15, 1.5, -.2]); K.cassette(g, [1.15, 1.5, .2]);
    const bars = [-.5, -.25, 0, .25, .5].map(z => K.chargeBar(g, [1.445, 1.85, z], [0, -Math.PI / 2, 0], .14));
    K.screen(.5, .25, g, [1.445, 1.55 + .55, 0], [0, -Math.PI / 2, 0], M.ledG);
    const arm = mkArm(g, 1.45);
    // parcel conveyor + lockers + lift
    K.box(.55, .06, 2.7, M.dark, world, [-R, .1, 0]);
    for (let i = -6; i <= 6; i++) K.box(.5, .01, .03, M.accent, world, [-R, .135, i * .2]);
    [-1, 1].forEach(s => { K.box(.7, .6, .05, M.white, world, [-R, .4, s * 1.55]); K.box(.7, .04, .4, M.steel, world, [-R, .11, s * 1.3]); K.screen(.3, .12, world, [-R, .6, s * 1.5 - s * .0], [0, s > 0 ? Math.PI : 0, 0], M.ledB); });
    const lift = K.box(.5, .03, .4, M.accent, world, [-R, .2, 0]), pis = K.cyl(.05, .05, 1, M.steel, world, [-R, .3, 0]);
    const bot = () => d.root.position.y + V.box.y - .125, lo = .13 + .015, DN = .82;
    const setLift = top => { lift.position.y = top - .015; pis.scale.y = Math.max(.01, top - .13); pis.position.y = .13 + (top - .13) / 2; };
    const carAt = (th, sp) => { car.rotation.y = th; K.dronePose(d, [R * Math.cos(th), DY, -R * Math.sin(th)], th, sp); };
    const parkY = 1.9, outL = [0, V.box.y - DN, -1.3], inL = [0, V.box.y - DN, 1.3], oL = [1.15, V.cas.y, -.2], sL = [1.15, V.cas.y, .2];
    const SW = l => [-R - l[0], DY + l[1], -l[2]];
    const sync = () => { arm.at(1.38, parkY, 0); K.toWorld(ctx, spare, SW(sL), Math.PI); K.toWorld(ctx, box2, SW(inL), Math.PI); };
    return {
      reset() { carAt(0, 1); sync(); setLift(.14); bars.forEach(b => b.set(1)); },
      steps: [
        { t: 'Approach', c: 'Drone descends to the free bay at the front.', d: 3.2, f: u => { car.rotation.y = 0; K.approach(d, [R, DY, 0], u, [7, 5, 4]); sync(); setLift(.14); } },
        { t: 'Lock', c: 'The bay hooks catch the skids and the props stop.', d: 1.4, f: u => { carAt(0, 1 - K.seg(u, 0, .7)); sync(); setLift(.14); } },
        { t: 'Rotate', c: 'The whole hive turns half a circle to the service tower.', d: 3.0, f: u => { carAt(Math.PI * K.seg(u, 0, 1), 0); sync(); setLift(.14); } },
        { t: 'Swap pack', c: 'The tower arm pulls the old cassette and slots in a fresh one.', d: 3.6, f: u => { carAt(Math.PI, 0); K.toWorld(ctx, box2, W(inL), YW()); swapStep(u, arm, oL, sL, parkY); setLift(.14); bars[2].set(1 - .8 * K.seg(u, .5, 1)); } },
        { t: 'Swap parcel', c: 'A lift lowers the parcel to the conveyor; a new one rises in.', d: 3.6, f: u => {
          carAt(Math.PI, 0); swap(1, oL, sL); armBack(u, arm, parkY);
          if (u < .15) { exch(0, DN, outL, inL); setLift(K.lerp(lo, bot(), K.seg(u, 0, .15))); return; }
          const uu = (u - .15) / .85; exch(uu, DN, outL, inL);
          setLift(uu < .3 ? K.lerp(bot(), lo, K.seg(uu, 0, .3)) : uu < .8 ? lo : K.lerp(lo, bot(), K.seg(uu, .8, 1)));
        } },
        { t: 'Rotate back', c: 'Lift retracts and the hive carries the drone back out.', d: 2.4, f: u => { swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); setLift(K.lerp(bot(), lo, K.seg(u, 0, .3))); carAt(Math.PI * (1 - K.seg(u, .3, 1)), 0); } },
        { t: 'Depart', c: 'Props spin up and the drone leaves with the new parcel.', d: 2.6, f: u => { car.rotation.y = 0; swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); setLift(lo); K.depart(d, [R, DY, 0], u, [7, 6, 4]); } },
      ]
    };
  }
});
