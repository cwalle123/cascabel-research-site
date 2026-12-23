/* Santanero Uno, capsule version (POC since 23 Dec 2026) + its landing table, drawn from the CAD (window.POC_MESH, made by cascabel-engineering-team cheap/poc_mesh.py).
   Same file in the research-site garage (src/garage/pocdock.js) and the Site Planner (source/web/sim/pocdock.js): edit cheap/pocdock.js in the team repo and copy it to both.
   Plain script, global THREE-like T. Metres, y up. Nose and person's side = +x. Table origin = ground centre; drone origin = its feet.
   buildDrone(T): pose({door, floor, bat:[forward mm, up mm] or null, plug 0..1 (0 = in), goods:[forward mm, up mm] or null}), setProps(0..1), setWarn(0..1).
   build(T): the table; setDoors(battery door 0..1, tool door 0..1), setSpare(visible), anchors pad / stand / bay. */
(function () {
  var J = window.POC_MESH, MM = 0.001;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function bytes(b) { var s = atob(b), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
  function geo(T, p) {
    if (!p._d) p._d = [new Int16Array(bytes(p.v)), p.b ? new Uint32Array(bytes(p.i)) : new Uint16Array(bytes(p.i))];
    var q = p._d[0], a = new Float32Array(q.length); for (var i = 0; i < q.length; i++) a[i] = q[i] / 20;
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setIndex(new T.BufferAttribute(p._d[1], 1)); g.computeVertexNormals(); return g;
  }
  var LOOK = { metal: [0.75, 0.38], ply: [0, 0.8], plastic: [0.05, 0.5], rubber: [0, 0.75], pcb: [0.1, 0.5], card: [0, 0.9] };
  function mat(T, c, look) { var L = LOOK[look] || LOOK.plastic; if ((T.REVISION | 0) < 150) return new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }); return new T.MeshStandardMaterial({ color: c, metalness: L[0], roughness: L[1], side: T.DoubleSide }); }
  function frame(T, g) { var r = new T.Group(); r.rotation.x = -Math.PI / 2; r.scale.setScalar(MM); g.add(r); return r; }   // CAD mm (x forward, y left, z up) -> metres, y up

  function buildDrone(T) {
    var g = new T.Group(); g.name = 'POCDRONE'; var root = frame(T, g), G = {}, slots = {}, props = [], t = J.track;
    function grp(n) { if (!G[n]) { G[n] = new T.Group(); G[n].matrixAutoUpdate = false; root.add(G[n]); } return G[n]; }
    var SLOT = { battery: /^battery|main plug|fixed plug|plug holder/, fc: /^flight|^power|standoff|chips/, compute: /^small computer|^4G/, camera: /^down camera/, sensors: /^height|^GPS/, comms: /^radio|^receiver/, safety: /^siren|^warning/, payload: /^crank|^lift|^servo|^rod|^track/, gear: /^corner|^rubber/, props: /^propeller|^motor bell|^motor ring|^drive/ };
    var warnM = null, parts = [];
    J.drone.forEach(function (p) {
      var ge = geo(T, p), m = mat(T, p.c, p.mt), names = p.g === 'rod' ? [] : [p.g];
      if (p.g === 'rod') ['L', 'R'].forEach(function (s) { for (var i = 0; i < t.NR; i++) names.push('rod' + s + i); });
      if (p.id === 'warning lamp') { m.emissive = new T.Color(0xff2a00); m.emissiveIntensity = 0; warnM = m; }
      names.forEach(function (n) {
        var o = new T.Mesh(ge, m); o.castShadow = o.receiveShadow = true; o.name = p.id; o.userData.label = p.l; parts.push(o);
        if (/^prop/.test(n)) { var at = new T.Group(); at.position.set(p.o[0], p.o[1], p.o[2]); grp(n).add(at); at.add(o);
          var d = new T.Mesh(new T.RingGeometry(20, J.pd / 2, 60), new T.MeshBasicMaterial({ color: 0x7d848c, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); d.position.z = 4; at.add(d); props.push({ g: at, b: o, d: d, dir: p.o[0] * p.o[1] > 0 ? 1 : -1 }); }
        else { if (/^rod.0$/.test(n)) o.scale.y = 0.55; grp(n).add(o); }
        for (var k in SLOT) if (SLOT[k].test(p.id)) { (slots[k] = slots[k] || []).push(o); break; }
      });
    });
    if (window.POC_LOGO && T.TextureLoader) {                                   // the cloud, printed on all four walls
      var im = new Image(), tx = new T.Texture(im); im.onload = function () { tx.needsUpdate = true; if (window.SIM && SIM.need) SIM.need(); }; im.src = window.POC_LOGO;
      var lm = new T.MeshLambertMaterial({ map: tx, alphaTest: 0.5, side: T.FrontSide });
      [['drone', 0, 151, Math.PI], ['drone', 0, -151, 0], ['drone', -201, 0, -Math.PI / 2], ['door', 201, 0, Math.PI / 2]].forEach(function (q) { var m = new T.Mesh(new T.PlaneGeometry(175, 175 * window.POC_LOGO_K), lm), o = new T.Group(); m.rotation.x = Math.PI / 2; o.add(m); o.rotation.z = q[3]; o.position.set(q[1], q[2], 142); grp(q[0]).add(o); });
    }
    function T4(x, y, z) { return new T.Matrix4().makeTranslation(x, y, z); }
    function path(s) { var L = t.YW - t.RB, q = Math.PI * t.RB / 2, a; if (s <= L) return [s, t.ZF, 0]; if (s <= L + q) { a = (s - L) / t.RB; return [L + t.RB * Math.sin(a), t.ZF + t.RB * (1 - Math.cos(a)), a]; } return [t.YW, t.ZF + t.RB + s - L - q, Math.PI / 2]; }
    function put(n, m) { var q = G[n]; if (q) { q.matrix.copy(m); q.matrixWorldNeedsUpdate = true; } }
    function pose(s) {
      s = s || {}; var door = clamp(s.door || 0), fl = clamp(s.floor || 0), bat = s.bat === undefined ? [0, 0] : s.bat, plug = s.plug || 0, goods = s.goods === undefined ? null : s.goods, I = new T.Matrix4();
      put('drone', I); put('door', T4(J.hinge[0], 0, J.hinge[1]).multiply(new T.Matrix4().makeRotationY(door * 1.64)).multiply(T4(-J.hinge[0], 0, -J.hinge[1])));
      ['battery', 'plug'].forEach(function (n) { if (G[n]) G[n].visible = !!bat; }); if (bat) { put('battery', T4(bat[0], 0, bat[1])); put('plug', T4(bat[0] - 4 * plug, 26 * plug, bat[1] + 34 * plug)); }
      G.goods.visible = !!goods; if (goods) put('goods', T4(goods[0], 0, goods[1]));
      var d = fl * 2 * t.R, th = Math.acos(1 - 2 * fl), cy = J.crank[0], cz = J.crank[1];
      [['L', 1], ['R', -1]].forEach(function (q) {
        put('leaf' + q[0], T4(0, 0, d)); put('crank' + q[0], T4(0, q[1] * cy, cz).multiply(new T.Matrix4().makeRotationX(-q[1] * th)).multiply(T4(0, -q[1] * cy, -cz)));
        for (var i = 0; i < t.NR; i++) { var r = path(t.S0 + i * t.PITCH + d); put('rod' + q[0] + i, T4(0, q[1] * r[0], r[1]).multiply(new T.Matrix4().makeRotationX(q[1] * r[2]))); }
      });
    }
    var ang = 0, last = 0;
    function setProps(s) { var now = (window.performance ? performance.now() : Date.now()) / 1000, dt = last ? Math.min(0.1, now - last) : 0.016; last = now; s = clamp(s || 0); ang += s * 60 * dt;
      props.forEach(function (p) { p.g.rotation.z = ang * p.dir; p.d.material.opacity = 0.22 * s; p.b.visible = s < 0.8; }); }
    var beep = 0; function setWarn(k) { if (warnM) { beep = (window.performance ? performance.now() : Date.now()) / 1000; warnM.emissiveIntensity = k ? (Math.sin(beep * 12) > 0 ? 1.6 : 0.2) : 0; } }
    pose({}); setProps(0);
    return { group: g, pose: pose, setProps: setProps, setWarn: setWarn, slots: slots, parts: parts, props: props, groups: G, propY: J.zp * MM, boxDrop: 0, setBox: function (b) { G.goods.visible = !!b; }, setLatch: function () { }, batteries: [] };
  }

  function marker(T) {   // ArUco 4x4, id 0 (first of the DICT_4X4 set), white border
    var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#111'; x.fillRect(32, 32, 192, 192); x.fillStyle = '#fff';
    ['1011', '0101', '0011', '0010'].forEach(function (r, i) { for (var j = 0; j < 4; j++) if (r[j] === '1') x.fillRect(64 + j * 32, 64 + i * 32, 32, 32); });
    var t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; return t;
  }
  function build(T) {
    var K = J.table, g = new T.Group(); g.name = 'POCDOCK'; var root = frame(T, g), G = {}, parts = [];
    function grp(n) { if (!G[n]) { G[n] = new T.Group(); root.add(G[n]); } return G[n]; }
    var hy = K.dw + 3, hx = K.BODY / 2;
    J.dock.forEach(function (p) {
      var o = new T.Mesh(geo(T, p), mat(T, p.c, /door|side|back|bottom|wall|top/.test(p.id) ? 'ply' : 'plastic')); o.castShadow = o.receiveShadow = true; o.name = p.id; o.userData.label = p.l; parts.push(o);
      if (/^dockdoor/.test(p.g)) { var s = /L$/.test(p.g) ? 1 : -1; o.position.set(-hx, -s * hy, 0); grp(p.g).position.set(hx, s * hy, 0); }
      grp(p.g).add(o);
    });
    var mk = new T.Mesh(new T.PlaneGeometry(K.mark, K.mark), new T.MeshLambertMaterial({ map: marker(T) })); mk.position.z = K.H + 1; mk.receiveShadow = true; root.add(mk);
    function setDoors(a, b) { G.dockdoorL.rotation.z = 1.85 * clamp(a || 0); G.dockdoorR.rotation.z = -1.85 * clamp(b || 0); }
    setDoors(0, 0);
    var V = function (x, y, z) { return new T.Vector3(x, y, z); };
    return { group: g, set: function () { }, setDoors: setDoors, setSpare: function (v) { G.spare.visible = !!v; }, parts: parts, state: { hideDroneBatteries: false, hideDroneBox: false, latch: 1, pull: 0 },
      anchors: { pad: V(0, K.H * MM, 0), courier: V(0.8, 0, 0), stand: V(0.8, 0, 0), boxIn: V(0.4, K.H * MM + 0.13, 0), bay: V(K.spare[0] * MM, K.spare[2] * MM, -K.spare[1] * MM) } };
  }
  window.POCDOCK = { dims: { L: 1.22, W: 1.22, H: 0.5 }, build: build, buildDrone: buildDrone, capsule: true };
})();
