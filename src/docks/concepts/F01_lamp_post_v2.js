// F01 – Lamp-post dock v2: a four-slot revolver of packs sits inside the pole; the parcel rides a rail lift down to a street locker.
DL.add({
  id: 'F01', fam: 'F', name: 'Lamp-post dock v2', tag: 'A revolver of battery packs hides inside the lamp post; the parcel is lowered to a street locker at its foot.',
  func: ['land', 'center', 'lock', 'battery', 'package', 'charge', 'multi'], auto: 5, wild: 3, cost: 62000, turn: 55,
  ground: 'pavers', foot: [3.0, 2.8], h: 5.2, person: [-1.7, 2.4], cam: [-3.6, 2.9, 5.4], look: [.45, 1.6, 0],
  round: 2, from: ['D05', 'B01'],
  poc: 'Fixed 4 m scaffold pole with a plywood deck, a hand-turned 4-slot drum made from a barrel and a rope-and-bucket parcel lift.',
  pros: ['Revolver stores and charges packs inside the pole', 'Reuses street power and a tiny footprint', 'Parcel pick-up at pavement level, dry and locked'],
  cons: ['Street-furniture permit needed', 'Pole sway at deck height', 'Drum slot must align within millimetres'],
  hero: .5,
  build(ctx) {
    const { world, drone: d } = ctx, V = K.V1, M = K.M, DY = 2.6, PX = 1.15, R = .24, Yc = DY + V.cas.y, dk = [0, DY, 0];
    const W = l => K.droneWorld(d, l), YW = () => d.root.rotation.y;
    const spare = K.cassette(world), box2 = K.parcel(world);
    const P = o => o.parent === world ? o.position.clone() : W([o.position.x, o.position.y, o.position.z]);
    const swap = (u, oL, sL) => {
      const sl = [.3, V.cas.y, 0], hm = [0, V.cas.y, 0], yw = YW();
      if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, W(oL), yw); return; }
      if (u < .3) { K.casSlide(d, .3 * K.seg(u, 0, .3)); K.toWorld(ctx, spare, W(sL), yw); }
      else if (u < .55) { K.toWorld(ctx, d.cas, W(K.lerp3(sl, oL, K.seg(u, .3, .55))), yw); K.toWorld(ctx, spare, W(sL), yw); }
      else { K.toWorld(ctx, d.cas, W(oL), yw); K.toWorld(ctx, spare, W(u < .8 ? K.lerp3(sL, sl, K.seg(u, .55, .8)) : K.lerp3(sl, hm, K.seg(u, .8, 1))), yw); }
    };
    const exch = (u, dn, oL, iL) => {
      const hm = [0, V.box.y, 0], lo = [0, V.box.y - dn, 0], yw = YW();
      if (u >= 1) { K.boxHome(d); K.toWorld(ctx, box2, W(oL), yw); return; }
      if (u < .3) { K.toWorld(ctx, d.box, W(K.lerp3(hm, lo, K.seg(u, 0, .3))), yw); K.toWorld(ctx, box2, W(iL), yw); }
      else if (u < .6) { K.toWorld(ctx, d.box, W(K.lerp3(lo, oL, K.seg(u, .3, .6))), yw); K.toWorld(ctx, box2, W(iL), yw); }
      else { K.toWorld(ctx, d.box, W(oL), yw); K.toWorld(ctx, box2, W(u < .8 ? K.lerp3(iL, lo, K.seg(u, .6, .8)) : K.lerp3(lo, hm, K.seg(u, .8, 1))), yw); }
    };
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
    // landing deck with parcel hatch (returns hatch(o) 0..0.2), V-rails under the skids
    const mkDeck = (par, y, Lx, Lz, m) => {
      const t = .08, hx = .26, hz = .2;
      [-1, 1].forEach(s => { K.box(Lx, t, Lz / 2 - hz, m, par, [0, y - t / 2, s * (hz + (Lz / 2 - hz) / 2)]); K.box(Lx / 2 - hx, t, 2 * hz, m, par, [s * (hx + (Lx / 2 - hx) / 2), y - t / 2, 0]); K.box(.7, .012, .05, M.accent, par, [0, y + .006, s * V.skidZ]); [-1, 1].forEach(w => K.box(.5, .05, .015, M.accent, par, [0, y + .03, s * V.skidZ + w * .055], [w * .5, 0, 0])); });
      const l = K.box(.54, .02, .2, M.steel, par, [0, y - .01, -.1]), r = K.box(.54, .02, .2, M.steel, par, [0, y - .01, .1]);
      return o => { l.position.z = -.1 - o; r.position.z = .1 + o; };
    };
    const mkJaws = (par, y) => { const j = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => j.push({ sx, m: K.box(.05, .06, .07, M.accent, par, [sx * .5, y + .04, sz * .25]) }))); return o => j.forEach(q => q.m.position.x = q.sx * (.5 - .19 * o)); };
    // parcel lift: 4 guide rails + carriage; setCar(c) follows a box whose local centre height is c
    const mkCar = (par, y, bot) => {
      [-1, 1].forEach(a => [-1, 1].forEach(b => K.rod([a * .3, bot, b * .27], [a * .3, y - .08, b * .27], .012, M.steel, par)));
      const car = K.group(par, [0, y, 0]); K.box(.5, .03, .4, M.accent, car, [0, 0, 0]); [-1, 1].forEach(s => K.box(.5, .06, .02, M.accent, car, [0, .045, s * .19]));
      return c => { car.position.y = y + Math.min(c, V.box.y - .1) - .125 - .015; };
    };
    const carC = (u, LO) => u < .3 ? K.lerp(V.box.y, LO, K.seg(u, 0, .3)) : u < .8 ? LO : K.lerp(LO, V.box.y, K.seg(u, .8, 1));
    // open-sided pack store on +x of the pad (slots at x=1.15, z=+-.18); returns charge bars
    const mkStore = (par, y) => {
      const Y = y + V.cas.y;
      K.box(.04, .36, .64, M.white, par, [1.47, Y + .04, 0]); K.box(.62, .03, .64, M.white, par, [1.2, Y + .16, 0]); K.box(.5, .03, .62, M.dark, par, [1.15, Y - .065, 0]); K.box(.5, .03, .62, M.dark, par, [1.15, Y - .27, 0]);
      K.cassette(par, [1.15, Y - .2, -.18]); K.cassette(par, [1.15, Y - .2, .18]); [-1, 1].forEach(s => K.box(.5, .3, .012, M.glass, par, [1.18, Y - .06, s * .32]));
      return [K.chargeBar(par, [1.44, Y + .06, -.18], [0, -Math.PI / 2, 0], .12), K.chargeBar(par, [1.44, Y + .06, .18], [0, -Math.PI / 2, 0], .12)];
    };
    // open-toward-shaft locker box: side = +1 sits at +z. floor top at fy.
    const mkLocker = (par, cx, cz, fy, h, w, dp, m) => {
      K.box(w, .05, dp, M.dark, par, [cx, fy - .025, cz]); K.box(w, .04, dp, m, par, [cx, fy + h, cz]);
      [-1, 1].forEach(s => K.box(.04, h, dp, m, par, [cx + s * w / 2, fy + h / 2, cz]));
      const sg = Math.sign(cz); K.box(w, h, .03, M.glass, par, [cx, fy + h / 2, cz + sg * (dp / 2)]);
      return K.group(par, [cx, fy, cz + sg * dp / 2]);
    };
    const hatch = mkDeck(world, DY, 2.4, 1.6, M.alu), clamp = mkJaws(world, DY);
    // pole + lamp head
    K.cyl(.13, .19, 4.8, M.steel, world, [PX, 2.4, 0]); K.cyl(.3, .3, .15, M.dark, world, [PX, .08, 0]);
    K.box(1.0, .07, .3, M.steel, world, [PX - .3, 4.85, 0]); K.cyl(.22, .22, .08, M.white, world, [PX - .75, 4.8, 0]); K.cyl(.2, .2, .03, M.ledB, world, [PX - .75, 4.75, 0]);
    // glass revolver housing
    K.cyl(.47, .47, .7, M.glass, world, [PX, Yc, 0]); [-1, 1].forEach(s => K.cyl(.5, .5, .04, M.white, world, [PX, Yc + s * .36, 0]));
    const gate = K.box(.03, .16, .26, M.accent, world, [PX - .485, Yc, 0]);
    const drum = K.group(world, [PX, Yc, 0]);
    K.cyl(.36, .36, .02, M.dark, drum, [0, -.065, 0]); K.cyl(.36, .36, .015, M.glass, drum, [0, .075, 0]);
    for (let j = 0; j < 4; j++) { const dg = K.group(drum, [0, 0, 0], [0, Math.PI / 4 + j * Math.PI / 2, 0]); K.box(.34, .1, .012, M.white, dg, [-.2, 0, 0]); }
    const slotG = [0, 1, 2, 3].map(k => K.group(drum, [0, 0, 0], [0, -k * Math.PI / 2, 0]));
    K.cassette(slotG[2], [-R, 0, 0]); K.cassette(slotG[3], [-R, 0, 0]);
    K.chargeBar(world, [PX - .5, Yc - .22, .25], [0, Math.PI / 2, 0], .2); K.screen(.22, .1, world, [PX - .3, DY - .1, -.46], [0, 0, 0], M.ledG);
    const slotPos = k => { drum.updateMatrixWorld(true); return slotG[k].localToWorld(new THREE.Vector3(-R, 0, 0)).toArray(); };
    const slotYaw = k => drum.rotation.y - k * Math.PI / 2;
    const ag = K.group(world), arm = mkArm(ag, PX + .05); ag.visible = false;
    // parcel lift and street lockers
    const cy = .62, LO = cy - DY, DN = V.box.y - LO, outL = [0, LO, -.9], inL = [0, LO, .9];
    const setCar = mkCar(world, DY, .5);
    [-1, 1].forEach(s => { K.box(.9, .5, .8, M.dark, world, [0, .25, s * 1.0]); const dr = mkLocker(world, 0, s * 1.0, .5, .62, .9, .8, M.white); K.box(.5, .4, .02, M.accent, dr, [0, .31, 0]); K.screen(.3, .1, world, [0, 1.3, s * 1.42], [0, s > 0 ? 0 : Math.PI, 0], s > 0 ? M.ledO : M.ledG); });
    const hp = [0, 0, 0];
    return {
      reset() { hatch(0); clamp(0); setCar(V.box.y); drum.rotation.y = 0; gate.position.y = Yc; ag.visible = false; K.toWorld(ctx, spare, slotPos(1), slotYaw(1)); K.toWorld(ctx, box2, [0, DY + inL[1], inL[2]], 0); },
      steps: [
        { t: 'Approach', c: 'Drone descends onto the lamp-post deck.', d: 3.2, f: u => K.approach(d, dk, u, [-6, 7, -4]) },
        { t: 'Lock', c: 'V-rails centre it; four jaws grab the skids.', d: 1.2, f: u => { K.dronePose(d, dk, 0, 1 - K.seg(u, 0, .6)); clamp(K.seg(u, .4, 1)); } },
        { t: 'Pull pack', c: 'The pole gate opens; a tray draws the old pack into the empty drum slot.', d: 2.4, f: u => {
          K.dronePose(d, dk, 0, 0); clamp(1); gate.position.y = Yc + .14 * K.seg(u, 0, .15); ag.visible = true;
          const s = (PX - R) * K.seg(u, .4, 1); if (s < .001) K.casHome(d); else K.toWorld(ctx, d.cas, [s, Yc, 0], 0);
          arm.at(u < .4 ? K.lerp(PX - R + .08, .3, K.seg(u, .1, .4)) : Math.max(.3, s), Yc, 0); } },
        { t: 'Index', c: 'The drum clicks a quarter turn: a charged pack lines up.', d: 1.8, f: u => {
          K.dronePose(d, dk, 0, 0); clamp(1); ag.visible = u < .2; arm.at(K.lerp(PX - R, PX - R + .1, K.seg(u, 0, .2)), Yc, 0);
          gate.position.y = Yc + .14 * (1 - K.seg(u, .1, .25)); drum.rotation.y = Math.PI / 2 * K.seg(u, .25, 1);
          K.toWorld(ctx, d.cas, slotPos(0), slotYaw(0)); K.toWorld(ctx, spare, slotPos(1), slotYaw(1)); } },
        { t: 'Push fresh', c: 'The tray pushes the charged pack into the drone; contacts mate.', d: 2.4, f: u => {
          K.dronePose(d, dk, 0, 0); clamp(1); drum.rotation.y = Math.PI / 2; gate.position.y = Yc + .14 * K.seg(u, 0, .12) * (1 - K.seg(u, .88, 1));
          K.toWorld(ctx, d.cas, slotPos(0), slotYaw(0));
          if (u >= 1) { K.casHome(d); K.toWorld(ctx, spare, slotPos(0), slotYaw(0)); ag.visible = false; gate.position.y = Yc; return; }
          const x = (PX - R) * (1 - K.seg(u, .2, .8)); K.toWorld(ctx, spare, [x, Yc, 0], 0); ag.visible = true;
          arm.at(u < .2 ? K.lerp(PX - R + .1, PX - R, K.seg(u, 0, .2)) : u < .8 ? Math.max(.3, x) : K.lerp(.3, PX - R + .1, K.seg(u, .8, 1)), Yc, 0); } },
        { t: 'Parcel down', c: 'Hatch opens; the box rides the rail lift to the street locker and a new one rises.', d: 4.2, f: u => {
          K.dronePose(d, dk, 0, 0); clamp(1); hatch(.2 * K.seg(u, 0, .1) * (1 - K.seg(u, .93, 1)));
          const uu = K.clamp((u - .1) / .83); exch(uu, DN, outL, inL); setCar(carC(uu, LO)); } },
        { t: 'Release', c: 'Jaws open and the props spin up.', d: 1.3, f: u => { K.dronePose(d, dk, 0, K.seg(u, .3, 1)); clamp(1 - K.seg(u, 0, .7)); } },
        { t: 'Depart', c: 'The drone leaves with a fresh pack and a new parcel.', d: 2.6, f: u => K.depart(d, dk, u, [-6, 7, 4]) },
      ]
    };
  }
});
