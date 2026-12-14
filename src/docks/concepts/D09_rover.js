// D09 – Autonomous ground rover drives under the landed drone, swaps the pack and exchanges the parcel, then leaves.
DL.add({
  id: 'D09', fam: 'D', name: 'Swap rover (AMR)', tag: 'A ground robot drives to the landed drone, swaps pack and parcel with its own arm and carries them away.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'mobile', 'multi'], auto: 5, wild: 4, cost: 86000, turn: 75,
  ground: 'pavers', foot: [3.8, 1.8], h: 1.6, person: [2.6, -2.2], cam: [-3.4, 2.4, 5.0], look: [.7, .5, 0],
  poc: 'A hand-pushed trolley with a pack shelf and parcel shelf rolled to a drone on a raised plywood pad; one person swaps by hand.',
  pros: ['One rover serves many cheap raised pads', 'No dock hardware at the landing site', 'Rover can also carry parcels to the door'],
  cons: ['Needs flat clear ground and navigation', 'Pad is raised so the rover can slip under', 'Rover can be blocked or stolen'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, PY = .45, DN = .15;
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
    // raised landing pad on legs: rails at z=+-.25, rover fits between
    const jaws = [];
    [-1, 1].forEach(s => { K.box(1.5, .06, .1, M.steel, world, [0, PY - .03, s * .25]); [-1, 1].forEach(t => { K.box(.1, .39, .1, M.steel, world, [t * .7, .2, s * .25]); K.box(.3, .05, .02, M.accent, world, [t * .72, PY - .02, s * .33], [0, -s * t * .3, 0]); jaws.push({ sx: t, m: K.box(.05, .06, .07, M.accent, world, [t * .5, PY + .01, s * .25]) }); }); });
    K.marker(.5, world, [0, .004, 0]).rotation.y = 0; K.box(.04, .005, 1.8, M.ledO, world, [0, .005, 1.0]).rotation.y = Math.PI / 2;
    const clamp = o => jaws.forEach(j => j.m.position.x = j.sx * (.5 - .19 * o));
    // rover (local x = drone x when docked at rx=0)
    const rv = K.group(world, [5, 0, 0]);
    K.box(.9, .2, .32, M.dark, rv, [0, .2, 0]); K.box(1.3, .28, 1.0, M.white, rv, [1.1, .26, 0]); K.box(1.3, .04, 1.02, M.accent, rv, [1.1, .1, 0]);
    const wheels = [];
    [[-.3, -.2], [-.3, .2], [.7, -.55], [.7, .55], [1.5, -.55], [1.5, .55]].forEach(([x, z]) => { const w = K.group(rv, [x, .1, z * (Math.abs(z) < .3 ? .9 : 1)]); K.cyl(.1, .1, .08, M.rubber, w, [0, 0, 0], [Math.PI / 2, 0, 0]); K.box(.1, .02, .09, M.accent, w, [0, 0, 0]); wheels.push(w); });
    K.box(.2, .02, .34, M.accent, rv, [-.3, .31, 0]).visible = false;
    const tray = K.box(.46, .03, .36, M.accent, rv, [0, .3, 0]), sci = K.box(.03, .2, .3, M.steel, rv, [0, .2, 0]);
    K.box(.1, 1.2, 1.0, M.dark, rv, [1.72, .9, 0]); K.box(.5, .03, .9, M.steel, rv, [1.45, PY + .33, 0]); K.box(.5, .03, .9, M.steel, rv, [1.45, PY + .58, 0]);
    K.cassette(rv, [1.45, PY + .63, -.2]); K.cassette(rv, [1.45, PY + .63, .2]);
    const bars = [-.3, 0, .3].map(z => K.chargeBar(rv, [1.665, 1.2, z], [0, -Math.PI / 2, 0], .2)); K.screen(.4, .18, rv, [1.665, 1.45, 0], [0, -Math.PI / 2, 0], M.ledG);
    K.cyl(.06, .06, .12, M.dark, rv, [1.72, 1.56, 0]); const lid = K.sphere(.07, M.ledB, rv, [1.72, 1.65, 0]);
    K.box(.04, .02, .9, M.ledG, rv, [1.1, .42, 0]);
    const g = K.group(rv, [0, 0, 0]); const arm = mkArm(g, 1.65);
    const parkY = PY + V.cas.y + .5, oL = [1.3, V.cas.y, -.2], sL = [1.3, V.cas.y, .2];
    const LO = .35 + .125 - PY, outL = [1.15, LO + .0, -.3], inL = [1.15, LO, .3], DNB = V.box.y - LO - .0;
    const dk = [0, PY, 0], rxp = () => rv.position.x;
    const place = x => { rv.position.x = x; wheels.forEach(w => w.rotation.z = -x / .1); };
    const setTray = c => { tray.position.y = c - .125 - .015 + PY; sci.scale.y = Math.max(.2, (tray.position.y - .15) / .2); sci.position.y = (tray.position.y + .1) / 2; };
    const sync = () => { const x = rxp(); K.toWorld(ctx, spare, [x + sL[0], PY + sL[1], sL[2]], 0); K.toWorld(ctx, box2, [x + inL[0], PY + inL[1], inL[2]], 0); arm.at(1.38 + 0, parkY, 0); };
    const exchT = u => { exch(u, DNB, outL, inL); setTray(u < .3 ? K.lerp(V.box.y, LO, K.seg(u, 0, .3)) : u < .8 ? LO : K.lerp(LO, V.box.y, K.seg(u, .8, 1))); };
    return {
      reset() { place(5); clamp(0); K.dronePose(d, [-6, 5, -3], 0, 1); setTray(LO); sync(); bars.forEach(b => b.set(1)); },
      steps: [
        { t: 'Approach', c: 'Drone lands on a plain raised pad; the rover waits nearby.', d: 3.0, f: u => { place(5); clamp(0); K.approach(d, dk, u); setTray(LO); sync(); } },
        { t: 'Lock', c: 'Rails centre it and jaws clamp the skids.', d: 1.2, f: u => { place(5); K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); setTray(LO); sync(); } },
        { t: 'Rover drives in', c: 'The rover slides in under the drone between the skids.', d: 2.6, f: u => { place(K.lerp(5, 0, K.seg(u, 0, 1))); K.dronePose(d, dk, 0, 0); clamp(1); setTray(LO); sync(); } },
        { t: 'Swap pack', c: 'Rover arm pulls the old cassette and inserts a fresh one.', d: 3.4, f: u => { place(0); K.dronePose(d, dk, 0, 0); clamp(1); setTray(LO); K.toWorld(ctx, box2, [inL[0], PY + inL[1], inL[2]], 0); swapStep(u, arm, oL, sL, parkY); bars[1].set(1 - .8 * K.seg(u, .5, 1)); } },
        { t: 'Swap parcel', c: 'Tray lifts the box, slides it onto the rover and loads the new one.', d: 3.4, f: u => { place(0); K.dronePose(d, dk, 0, 0); clamp(1); swap(1, oL, sL); armBack(u, arm, parkY); exchT(u); } },
        { t: 'Release', c: 'Jaws open and the props spin up.', d: 1.2, f: u => { place(0); setTray(V.box.y); K.dronePose(d, dk, 0, K.seg(u, .4, 1)); clamp(1 - K.seg(u, 0, .6)); swap(1, oL, sL); exch(1, DNB, outL, inL); arm.at(1.38, parkY, 0); } },
        { t: 'Depart', c: 'Drone takes off with the new parcel.', d: 2.0, f: u => { place(0); setTray(LO); clamp(0); swap(1, oL, sL); exch(1, DNB, outL, inL); arm.at(1.38, parkY, 0); K.depart(d, dk, u, [-6, 6, 3]); } },
        { t: 'Rover leaves', c: 'The rover drives away with the old pack and parcel.', d: 2.4, f: u => { const x = K.lerp(0, 5, K.seg(u, 0, 1)); place(x); setTray(LO); clamp(0); K.toWorld(ctx, spare, [x + oL[0], PY + oL[1], oL[2]], 0); K.toWorld(ctx, box2, [x + outL[0], PY + outL[1], outL[2]], 0); arm.at(1.38, parkY, 0); K.dronePose(d, [-6, 6, 3], 0, 1); } },
      ]
    };
  }
});
