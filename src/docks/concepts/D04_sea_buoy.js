// D04 – Floating twin-hull sea dock for an Aruba–Curacao parcel hub; gentle heave, swap arm tower, under-deck parcel conveyor.
DL.add({
  id: 'D04', fam: 'D', name: 'Sea hub buoy', tag: 'Moored catamaran platform mid-channel: lands, swaps pack and parcel, relays drones between islands.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'weather', 'multi'], auto: 5, wild: 5, cost: 520000, turn: 90,
  ground: 'none', person: false, foot: [3.8, 3.4], h: 3.6, cam: [-3.8, 3.9, 6.2], look: [.2, 1.5, 0],
  poc: 'A floating dock (pallet raft with barrels) at a quay: plywood deck, two rails, hand-swapped cassette and parcel; test the heave first.',
  pros: ['Extends range across open water (Aruba–Curacao)', 'Solar-powered relay with spare packs', 'Heave-tolerant lock grabs the skids'],
  cons: ['Salt, corrosion and waves are brutal', 'Mooring, permits and shipping risk', 'Landing on a moving deck is hard'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 1.43, DN = .55, DUR = [1.5, 3.4, 1.3, 3.6, 3.4, 1.3, 2.6];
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
    const T0 = []; DUR.reduce((a, x, i) => (T0[i] = a, a + x), 0);
    // sea
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M.water); sea.rotation.x = -Math.PI / 2; sea.position.y = -.02; sea.receiveShadow = true; world.add(sea);
    const sea2 = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), K.mat(0x14507a, { roughness: .9 })); sea2.rotation.x = -Math.PI / 2; sea2.position.y = -3; world.add(sea2);
    const plat = K.group(world);
    const rings = []; [-1, 1].forEach(s => { const r = K.torus(.7, .02, M.white, world, [0, .0, s * 1.25], [Math.PI / 2, 0, 0]); r.scale.set(2.6, 1, 1); rings.push(r); });
    [-1, 1].forEach(s => {
      K.cyl(.34, .34, 3.6, M.white, plat, [0, .1, s * 1.25], [0, 0, Math.PI / 2]); K.sphere(.34, M.white, plat, [1.8, .1, s * 1.25]); K.sphere(.34, M.white, plat, [-1.8, .1, s * 1.25]);
      K.cyl(.345, .345, .2, M.accent, plat, [1.2, .1, s * 1.25], [0, 0, Math.PI / 2]); K.cyl(.345, .345, .2, M.accent, plat, [-1.2, .1, s * 1.25], [0, 0, Math.PI / 2]);
      [-1, 1].forEach(t => { K.box(.12, .86, .12, M.steel, plat, [t * 1.4, .83, s * 1.25]); K.rod([t * 1.8, .1, s * 1.25], [t * 2.4, -2.9, s * 2.2], .02, M.dark, world); });
    });
    [-1, 1].forEach(t => K.box(.12, .1, 2.8, M.steel, plat, [t * 1.4, 1.2, 0]));
    // deck with centre pocket
    K.box(1.5, .14, 3.0, M.alu, plat, [-1.05, 1.30, 0]); K.box(1.5, .14, 3.0, M.alu, plat, [1.05, 1.30, 0]);
    [-1, 1].forEach(s => { K.box(.6, .14, 1.3, M.alu, plat, [0, 1.30, s * .85]);
      K.box(1.5, .06, .1, M.steel, plat, [0, 1.40, s * .25]);
      [-1, 1].forEach(t => K.box(.3, .05, .02, M.accent, plat, [t * .72, 1.4, s * .33], [0, -s * t * .3, 0])); K.box(1.7, .02, .02, M.ledO, plat, [0, 1.38, s * 1.5]); });
    const jaws = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => jaws.push({ sx, m: K.box(.05, .06, .07, M.accent, plat, [sx * .5, DY + .04, sz * .25]) })));
    const clamp = o => jaws.forEach(j => j.m.position.x = j.sx * (.5 - .19 * o));
    // under-deck conveyor + lockers
    K.box(.5, .05, 3.0, M.dark, plat, [0, .905, 0]); for (let i = -6; i <= 6; i++) K.box(.46, .01, .03, M.accent, plat, [0, .935, i * .2]);
    [-.4, .4].forEach(x => K.box(.08, .4, .08, M.steel, plat, [x * .6, .68, 0]));
    [-1, 1].forEach(s => { K.box(.7, .04, .5, M.steel, plat, [0, .9, s * 1.3]); K.box(.8, .7, .05, M.white, plat, [0, 1.2, s * 1.58]); K.screen(.3, .12, plat, [0, 1.35, s * 1.6 + (s > 0 ? .03 : -.03)], [0, s > 0 ? 0 : Math.PI, 0], M.ledB); });
    // tower with arm, solar, mast
    const g = K.group(plat);
    K.box(.14, 1.5, 1.3, M.dark, g, [1.52, 2.15, 0]); K.box(.5, .03, .9, M.steel, g, [1.15, 1.75, 0]); K.box(.5, .03, .9, M.steel, g, [1.15, 2.0, 0]);
    K.cassette(g, [1.15, 2.05, -.2]); K.cassette(g, [1.15, 2.05, .2]);
    const bars = [-.4, -.2, 0, .2, .4].map(z => K.chargeBar(g, [1.445, 2.6, z], [0, -Math.PI / 2, 0], .1));
    K.box(1.2, .04, 1.5, M.solar, plat, [1.5, 3.0, 0], [0, 0, .25]);
    K.cyl(.04, .05, 2.2, M.steel, plat, [-1.65, 2.5, -1.3]); const beacon = K.sphere(.1, M.ledO, plat, [-1.65, 3.65, -1.3]); K.box(.5, .02, .1, M.accent, plat, [-1.65, 3.4, -1.3]);
    K.screen(.7, .3, plat, [-1.65, 2.8, -1.25], [0, 0, 0], M.ledG);
    const arm = mkArm(g, 1.45);
    const parkY = DY + V.cas.y + .5, oL = [1.15, V.cas.y, -.2], sL = [1.15, V.cas.y, .2], LO = V.box.y - DN, outL = [0, LO, -1.3], inL = [0, LO, 1.3];
    let by = 0;
    const bob = t => { by = .05 * Math.sin(t * 1.7) + .02 * Math.sin(t * 2.9); plat.position.y = by; rings.forEach((r, i) => { const k = 1 + .05 * Math.sin(t * 1.7 + i); r.scale.set(2.6 * k, k, 1); }); K.glow(beacon, 1.3 + Math.sin(t * 6)); return [0, DY + by, 0]; };
    const SW = l => [l[0], by + DY + l[1], l[2]];
    const sync = () => { K.toWorld(ctx, spare, SW(sL), 0); K.toWorld(ctx, box2, SW(inL), 0); };
    const S = (i, u) => bob(T0[i] + u * DUR[i]);
    return {
      reset() { S(0, 0); clamp(0); K.dronePose(d, [-6, 5, -3], 0, 1); sync(); arm.at(1.38, parkY, 0); bars.forEach(b => b.set(1)); },
      steps: [
        { t: 'Beacon', c: 'The sea hub wakes up and signals the incoming drone.', d: DUR[0], f: u => { S(0, u); clamp(0); sync(); arm.at(1.38, parkY, 0); } },
        { t: 'Approach', c: 'Drone crosses the channel and settles on the heaving deck.', d: DUR[1], f: u => { const dk = S(1, u); clamp(0); K.approach(d, dk, u); sync(); arm.at(1.38, parkY, 0); } },
        { t: 'Lock', c: 'Guides centre the skids and jaws clamp them to the deck.', d: DUR[2], f: u => { const dk = S(2, u); K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); sync(); arm.at(1.38, parkY, 0); } },
        { t: 'Swap pack', c: 'The tower arm swaps the cassette; spare packs charge on solar.', d: DUR[3], f: u => { const dk = S(3, u); K.dronePose(d, dk, 0, 0); clamp(1); K.toWorld(ctx, box2, SW(inL), 0); swapStep(u, arm, oL, sL, parkY); bars[2].set(1 - .8 * K.seg(u, .5, 1)); } },
        { t: 'Swap parcel', c: 'Parcel drops under the deck and rides to the locker.', d: DUR[4], f: u => { const dk = S(4, u); K.dronePose(d, dk, 0, 0); clamp(1); swap(1, oL, sL); armBack(u, arm, parkY); exch(u, DN, outL, inL); } },
        { t: 'Release', c: 'Jaws let go and the props spin up.', d: DUR[5], f: u => { const dk = S(5, u); K.dronePose(d, dk, 0, K.seg(u, .4, 1)); clamp(1 - K.seg(u, 0, .6)); swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); } },
        { t: 'Depart', c: 'Drone lifts off for the next island.', d: DUR[6], f: u => { const dk = S(6, u); clamp(0); swap(1, oL, sL); exch(1, DN, outL, inL); arm.at(1.38, parkY, 0); K.depart(d, dk, u, [-7, 6, -2]); } },
      ]
    };
  }
});
