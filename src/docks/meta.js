const DL={list:[],add(c){this.list.push(c)}};const fs=require('fs');
for(const f of fs.readdirSync('concepts').sort()){try{eval(fs.readFileSync('concepts/'+f,'utf8'))}catch(e){}}
const R={};fs.readFileSync('ratings_r1.txt','utf8').trim().split('\n').forEach(l=>{const[k,v]=l.split(': ');v.split(' ').forEach(i=>R[i]=k)});
const g={};for(const c of DL.list){const r=R[c.id]||'?';(g[r]=g[r]||[]).push(c)}
for(const r in g){const L=g[r],avg=k=>(L.reduce((a,c)=>a+c[k],0)/L.length).toFixed(1);const fn={};L.forEach(c=>(c.func||[]).forEach(f=>fn[f]=(fn[f]||0)+1));
console.log(r,L.length,'auto',avg('auto'),'wild',avg('wild'),'cost€k',(avg('cost')/1000).toFixed(0),'turn',avg('turn'),'h',avg('h'),'foot',(L.reduce((a,c)=>a+c.foot[0]*c.foot[1],0)/L.length).toFixed(1),JSON.stringify(fn))}
