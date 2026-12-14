# usage: run.sh out.png dockId level frac
J="const DK='$2',LV='$3',FR=$4; const W=ms=>new Promise(r=>setTimeout(r,ms));
if(DK){document.querySelector('[data-slot=dock]').click(); await W(200); document.querySelector('[data-opt='+DK+']').click(); await W(200);}
document.querySelector('.tab[data-tab=mission]').click(); await W(300);
if(LV){document.querySelector('[data-level=\"'+LV+'\"]').click(); await W(300);}
const g=window.__garage, ms=g.missionState(), sv=ms.plan.find(p=>p.id==='service'); const T=FR<0? -FR : sv.t0+sv.d*FR;
g.missionCtl({t:T,playing:false}); await W(400); g.missionAt(T);
const P=document.querySelector('#mPanel'); return 'NR '+P.scrollHeight+'/'+P.clientHeight+' | '+sv.t;"
python3 shot.py $1 "$J" ${5:-1440} ${6:-900} 2>&1 | grep -v "GL Driver\|ERR_FAILED"
