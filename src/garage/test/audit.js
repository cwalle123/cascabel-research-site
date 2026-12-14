const W=ms=>new Promise(r=>setTimeout(r,ms)); const T=window.__THREE, g=window.__garage;
const frames=[...document.querySelectorAll('[data-frame]')].map(b=>b.dataset.frame).filter((v,i,a)=>a.indexOf(v)===i);
document.querySelector('[data-slot=dock]').click(); await W(100);
const docks=window.__gdata.DATA.options.filter(o=>o.slot==='dock'&&o.viz!=='none').map(o=>o.id);
const out=[]; const bb=new T.Box3(), c=new T.Vector3();
for(const f of frames){ document.querySelector('[data-frame="'+f+'"]').click(); await W(150);
 for(const d of docks){ const tile=document.querySelector('[data-opt='+d+']'); if(!tile){document.querySelector('[data-slot=dock]').click(); await W(80);} document.querySelector('[data-opt='+d+']').click(); await W(80);
  const stage=g.scene.getObjectByName('stage'); const ground=stage.children.find(o=>o.name==='ground'); const drone=stage.children.find(o=>o.userData&&o.userData.props);
  const dock=ground.getObjectByName('dock'); const us=[null,.15,.3,.45,.6,.75,.9]; const hits=new Set();
  for(const u of us){ g.dockAt(u===null?0:u); if(u===null){ g.dockAt(0);} stage.updateMatrixWorld(true);
   const props=drone.userData.props.map(p=>{const b=new T.Box3().setFromObject(p); const s=b.getSize(new T.Vector3()); return {c:b.getCenter(new T.Vector3()),R:Math.max(s.x,s.z)/2};});
   dock.traverse(m=>{ if(!m.isMesh||!m.visible) return; let vis=true; m.traverseAncestors(a=>{if(!a.visible) vis=false;}); if(!vis) return; bb.setFromObject(m);
     for(const p of props){ if(bb.min.y>p.c.y+.02||bb.max.y<p.c.y-.02) continue; const dx=Math.max(bb.min.x-p.c.x,0,p.c.x-bb.max.x), dz=Math.max(bb.min.z-p.c.z,0,p.c.z-bb.max.z); if(Math.hypot(dx,dz)<p.R*.97) hits.add((m.name||m.geometry.type)+'@u'+u+' sz'+bb.getSize(new T.Vector3()).toArray().map(v=>v.toFixed(2)).join('x')+' y'+p.c.y.toFixed(2)); } }); }
  if(hits.size) out.push(f+' '+d+': '+[...hits].slice(0,4).join('; ')); } }
return 'NR '+frames.join(',')+' docks '+docks.length+'\n'+out.join('\n');
