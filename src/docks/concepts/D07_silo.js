// D07 – Underground silo: flush pavement, sliding hatch, elevator pad carries the drone down to a swap bay.
DL.add({
  id: 'D07', fam: 'D', name: 'Underground silo', tag: 'Pavement hatch slides open, an elevator pad takes the drone four metres down for swap and parcel exchange.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'shelter', 'weather'], auto: 5, wild: 5, cost: 310000, turn: 85,
  ground: 'none', person: false, foot: [3.4, 2.4], h: 1.5, cam: [-3.5, 2.2, 11.5], look: [0, -2.9, 0],
  poc: 'A shallow pit with a hand-cranked platform lift and a plywood hatch; swap by hand while it is down. Or just a lockable box beside the pad.',
  pros: ['Invisible, vandal-proof and weather-proof', 'Swap bay sits in calm, climate-controlled air', 'No visual impact in a street or garden'],
  cons: ['Excavation, drainage and flooding risk', 'Hatch and lift are the failure points', 'Slow cycle: down and up again'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DN = .15, PD = -3.6;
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
    const soil = K.mat(0x7a6048, { roughness: 1 }), pav = K.mat(0xcfccc4, { roughness: .95 });
    const blk = (x0, x1, z0, z1) => { const w = x1 - x0, dd = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; K.box(w, 6, dd, soil, world, [cx, -3.1, cz]); K.box(w, .1, dd, pav, world, [cx, -.05, cz]); };
    blk(-15, -1.7, -15, 1.3); blk(1.7, 15, -15, 1.3); blk(-1.7, 1.7, -15, -1.3);
    K.box(3.4, 1.4, .1, soil, world, [0, -5.4, 0]).position.set(0, -5.4, -.0);
    K.box(3.4, .3, 2.6, M.concrete, world, [0, -6.15 + 1.0, 0]).position.set(0, -4.35, 0);
    K.box(3.4, .02, .02, M.ledB, world, [0, -4.2, 1.28]);
    K.box(3.38, 4.2, .05, M.glass, world, [0, -2.1, 1.3]);
    K.box(.2, 4.2, 2.6, M.dark, world, [1.65, -2.1, 0]);
    // magazine at depth
    const SY = PD; K.box(.5, .03, .9, M.steel, world, [1.15, SY + .33, 0]); K.box(.5, .03, .9, M.steel, world, [1.15, SY + .58, 0]);
    K.cassette(world, [1.15, SY + .63, -.2]); K.cassette(world, [1.15, SY + .63, .2]);
    const bars = [-.4, -.2, 0, .2, .4].map(z => K.chargeBar(world, [1.545, SY + 1.2, z], [0, -Math.PI / 2, 0], .1)); K.screen(.6, .25, world, [1.545, SY + 1.7, 0], [0, -Math.PI / 2, 0], M.ledG);
    const arm = mkArm(K.group(world), 1.55);
    // hatch doors
    const doors = [-1, 1].map(s => ({ s, m: K.box(3.4, .08, 1.3, M.alu, world, [0, -.04, s * .65]) }));
    doors.forEach(o => K.box(3.0, .01, .05, M.accent, o.m, [0, .045, -o.s * .5]));
    const hatch = o => doors.forEach(x => x.m.position.z = x.s * (.65 + 1.0 * o));
    // pad group (rails, pocket, tray)
    const pad = K.group(world);
    K.box(.5, .1, 2.2, M.steel, pad, [-1.0, -.11, 0]); K.box(.5, .1, 2.2, M.steel, pad, [1.0, -.11, 0]); K.box(.5, .06, .06, M.steel, pad, [0, -.2, 0]);
    K.box(2.0, .05, 2.4, M.dark, pad, [0, -.55, 0]); for (let i = -5; i <= 5; i++) K.box(.46, .01, .03, M.accent, pad, [0, -.52, i * .2]);
    const jaws = [];
    [-1, 1].forEach(s => { K.box(1.5, .06, .1, M.steel, pad, [0, -.03, s * .25]); [-1, 1].forEach(t => { K.box(.3, .05, .02, M.accent, pad, [t * .72, -.03, s * .33], [0, -s * t * .3, 0]); jaws.push({ sx: t, m: K.box(.05, .06, .07, M.accent, pad, [t * .5, .01, s * .25]) }); }); K.box(.9, .6, .05, M.white, pad, [0, -.3, s * 1.2]); });
    const clamp = o => jaws.forEach(j => j.m.position.x = j.sx * (.5 - .19 * o));
    const piston = K.cyl(.12, .12, 1, M.steel, world, [0, -4, 0]);
    const setPad = p => { pad.position.y = p; piston.scale.y = Math.max(.01, p + 4.2 - .0); piston.position.y = (p - .6 - 4.2) / 2 + .0; piston.scale.y = Math.max(.01, p - .6 + 4.2); };
    const parkY = PD + V.cas.y + .5, oL = [1.15, V.cas.y, -.2], sL = [1.15, V.cas.y, .2], LO = V.box.y - DN - .5 + .5, outL = [0, V.box.y - .15 - .0, -1.3], inL = [0, V.box.y - .15, 1.3], DNB = .55;
    const lo2 = [0, V.box.y - DNB, -1.0], li2 = [0, V.box.y - DNB, 1.0];
    const at = (p, sp) => { setPad(p); K.dronePose(d, [0, p, 0], 0, sp); };
    const sync = p => { K.toWorld(ctx, spare, [1.15, p + sL[1], .2], 0); K.toWorld(ctx, box2, [0, p + li2[1], li2[2]], 0); arm.at(1.38, parkY, 0); };
    return {
      reset() { at(0, 1); setPad(0); hatch(0); clamp(0); sync(PD); K.dronePose(d, [-6, 5, -3], 0, 1); bars.forEach(b => b.set(1)); },
      steps: [
        { t: 'Hatch opens', c: 'Pavement hatch slides apart.', d: 1.4, f: u => { setPad(0); hatch(u); clamp(0); sync(PD); } },
        { t: 'Approach', c: 'Drone lands on the elevator pad, flush with the street.', d: 3.0, f: u => { setPad(0); hatch(1); K.approach(d, [0, 0, 0], u); sync(PD); } },
        { t: 'Lock', c: 'Guides centre it and jaws clamp the skids.', d: 1.2, f: u => { hatch(1); at(0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); sync(PD); } },
        { t: 'Descend', c: 'The pad rides down; the hatch closes overhead.', d: 2.2, f: u => { hatch(u < .6 ? 1 : 1 - K.seg(u, .6, 1)); clamp(1); at(PD * K.seg(u, 0, 1), 0); sync(PD); } },
        { t: 'Swap pack', c: 'Bay arm pulls the old cassette and slots in a charged one.', d: 3.2, f: u => { hatch(0); clamp(1); at(PD, 0); K.toWorld(ctx, box2, [0, PD + li2[1], li2[2]], 0); swapStep(u, arm, oL, sL, parkY); bars[2].set(1 - .8 * K.seg(u, .5, 1)); } },
        { t: 'Swap parcel', c: 'Box drops into the pad tray and swaps with the next parcel.', d: 3.2, f: u => { hatch(0); clamp(1); at(PD, 0); swap(1, oL, sL); armBack(u, arm, parkY); exch(u, DNB, lo2, li2); } },
        { t: 'Ascend', c: 'Hatch opens and the pad lifts the drone back up.', d: 2.4, f: u => { hatch(K.seg(u, 0, .3)); clamp(1); at(PD * (1 - K.seg(u, .25, 1)), 0); swap(1, oL, sL); exch(1, DNB, lo2, li2); arm.at(1.38, parkY, 0); } },
        { t: 'Depart', c: 'Jaws open and the drone flies off.', d: 2.6, f: u => { hatch(1); setPad(0); clamp(1 - K.seg(u, 0, .2)); swap(1, oL, sL); exch(1, DNB, lo2, li2); arm.at(1.38, parkY, 0); K.depart(d, [0, 0, 0], u, [-6, 6, 3]); } },
      ]
    };
  }
});
