// Prop vs dock clearance: every frame × dock × dock-animation step. Run: J=$(cat audit.js); python3 shot.py /tmp/a.png "$J"
// Prop disc = hub + farthest blade vertex (blade-angle independent), ±2 cm thick, 1 cm margin.
// A dock mesh is a clash only if its real surface (triangles, sampled every ~1.5 cm) enters a disc, so hollow hangar shells are tested properly.
const W=ms=>new Promise(r=>setTimeout(r,ms)); const T=window.__THREE, g=window.__garage;
const frames=[...document.querySelectorAll('[data-frame]')].map(b=>b.dataset.frame).filter((v,i,a)=>a.indexOf(v)===i);
document.querySelector('[data-slot=dock]').click(); await W(100);
const docks=window.__gdata.DATA.options.filter(o=>o.slot==='dock'&&o.viz!=='none').map(o=>o.id);
const out=[]; const bb=new T.Box3(), v=new T.Vector3(), A=new T.Vector3(), B=new T.Vector3(), C=new T.Vector3(), Pt=new T.Vector3(); let checks=0;
const discs=drone=>drone.userData.props.map(p=>{const c=p.getWorldPosition(new T.Vector3()); let r=0, y0=9, y1=-9; p.traverse(m=>{ if(!m.isMesh) return; const P=m.geometry.attributes.position; for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld); r=Math.max(r,Math.hypot(v.x-c.x,v.z-c.z)); y0=Math.min(y0,v.y); y1=Math.max(y1,v.y);} }); return {c,R:r+.01,y0:y0-.02,y1:y1+.02};});
const inDisc=(p,d)=>p.y>=d.y0&&p.y<=d.y1&&Math.hypot(p.x-d.c.x,p.z-d.c.z)<d.R;
function meshHits(m,d){ const P=m.geometry.attributes.position, I=m.geometry.index, n=I?I.count:P.count; const at=(k,o)=>o.fromBufferAttribute(P,I?I.getX(k):k).applyMatrix4(m.matrixWorld);
  for(let k=0;k<n;k+=3){ at(k,A); at(k+1,B); at(k+2,C);
    if(Math.max(A.y,B.y,C.y)<d.y0||Math.min(A.y,B.y,C.y)>d.y1) continue;
    const L=Math.max(A.distanceTo(B),B.distanceTo(C),C.distanceTo(A)), s=Math.max(1,Math.ceil(L/.015));
    for(let i=0;i<=s;i++) for(let j=0;j<=s-i;j++){ const a=i/s,b=j/s; Pt.set(0,0,0).addScaledVector(A,1-a-b).addScaledVector(B,a).addScaledVector(C,b); if(inDisc(Pt,d)) return true; } }
  return false; }
for(const f of frames){ document.querySelector('[data-frame="'+f+'"]').click(); await W(150);
 for(const d of docks){ if(!document.querySelector('[data-opt='+d+']')){document.querySelector('[data-slot=dock]').click(); await W(80);} document.querySelector('[data-opt='+d+']').click(); await W(80);
  const stage=g.scene.getObjectByName('stage'); const ground=stage.children.find(o=>o.name==='ground'); const drone=stage.children.find(o=>o.userData&&o.userData.props);
  const dock=ground.getObjectByName('dock'); const hits=new Set();
  for(const u of [null,.05,.1,.15,.2,.25,.3,.35,.4,.45,.5,.55,.6,.65,.7,.75,.8,.85,.9,.95]){ g.dockAt(u===null?0:u); stage.updateMatrixWorld(true); const D=discs(drone);
   dock.traverse(m=>{ if(!m.isMesh||!m.visible) return; let vis=true; m.traverseAncestors(a=>{if(!a.visible) vis=false;}); if(!vis) return; bb.setFromObject(m);
     for(const p of D){ checks++; if(bb.min.y>p.y1||bb.max.y<p.y0) continue; const dx=Math.max(bb.min.x-p.c.x,0,p.c.x-bb.max.x), dz=Math.max(bb.min.z-p.c.z,0,p.c.z-bb.max.z); if(Math.hypot(dx,dz)>=p.R) continue;
       if(meshHits(m,p)) hits.add((m.name||m.geometry.type)+'@u'+u+' sz'+bb.getSize(new T.Vector3()).toArray().map(v=>v.toFixed(2)).join('x')+' y'+p.c.y.toFixed(2)); } }); }
  if(hits.size) out.push(f+' '+d+': '+[...hits].slice(0,4).join('; ')); } }
return 'NR '+frames.join(',')+' × '+docks.length+' docks × 20 steps, '+checks+' mesh-prop checks, '+out.length+' clashing pairs\n'+out.join('\n');
