// Oráculo LOS (reglas 10.1–10.3, T88): comprueba, en TODOS los mapas, las líneas rectas exactas (cuerda por centros) y la reciprocidad.
// Uso: node audit2/los_oracle.js [escenarios]
const C=require('/home/claude/cce/tools/harness.js');
const OBS=new Set(['Woods','Building']);const HIND={Field:1,Orchard:2,Brush:3,Marsh:1,Rubble:3};
const viols={};function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(m);}
const seen=new Set();const skipped=[];let pairs=0,straight=0;
const ids=process.argv[2]?process.argv[2].split(',').map(x=>/^\d+$/.test(x)?+x:x):C.SCEN.map(x=>x.id);
for(const sid of ids){const g=new C.Game(sid,1,{});const key=String(g.sc.map||sid);const sx=g.sc.ssr||{};if(sx.dusk||sx.mist||sx.blizzard||sx.sunken||sx.codLos||sx.stal||g.fog){skipped.push(sid);continue;}if(seen.has(key))continue;seen.add(key);
 const px=h=>C.hexPx(h);const all=C.ALLHEX;
 // reciprocidad + adyacencia
 for(let i=0;i<all.length;i++){for(let j=i+1;j<all.length;j+=(i%3)+1){const a=all[i],b=all[j];const x=g.los(a,b),y=g.los(b,a);pairs++;
   if(x.ok!==y.ok||(x.ok&&x.hind!==y.hind))viol('LOS-RECIP',`${key}: ${a}<->${b} ${JSON.stringify(x)} vs ${JSON.stringify(y)} [10.1]`);}}
 for(const a of all)for(const n of C.NB[a]){const r=g.los(a,n);if(!r.ok&&!g.hm[n].blaze&&!g.hm[a].blaze)viol('LOS-ADJ',`${key}: ${a}->${n} adyacentes sin LDV [10.1]`);}
 // rectas exactas
 for(const a of all){const [ax,ay]=px(a);for(const n of C.NB[a]){const [nx,ny]=px(n);const vx=nx-ax,vy=ny-ay;let cur=n,path=[a,n];
   for(let k=0;k<9;k++){const [cx,cy]=px(cur);const tx=cx+vx,ty=cy+vy;let nxt=null;for(const m of C.NB[cur]){const [mx,my]=px(m);if(Math.hypot(mx-tx,my-ty)<2){nxt=m;break;}}if(!nxt)break;path.push(nxt);cur=nxt;
    if(path.length<3)continue;const b=path[path.length-1];const mids=path.slice(1,-1);
    const lv=h=>g.B.lv(h);if(lv(a)!==0||lv(b)!==0||mids.some(h=>lv(h)!==0))continue;
    if(mids.some(h=>g.B.h[h].road||g.B.h[h].rail||g.B.h[h].bridge||g.hm[h].smoke||g.hm[h].blaze))continue;
    if([a,b,...mids].some(h=>['Gully','Cemetery'].includes(g.B.h[h].t)))continue;
    // setos/muros/vallas: se ignoran las líneas con hexsides de esos tipos en el recorrido
    let edgeObs=false;for(let q=0;q<path.length-1;q++){const e=g.B.edge(path[q],path[q+1]);if(e&&['Wall','Hedge','Fence','Cliff'].includes(e))edgeObs=true;}if(edgeObs)continue;
    straight++;const r=g.los(a,b);const blocked=mids.some(h=>OBS.has(g.B.h[h].t));const hind=Math.max(0,...mids.map(h=>HIND[g.B.h[h].t]||0));
    if(r.ok===blocked)viol('LOS-OBS',`${key}: ${a}->${b} línea recta ${blocked?'bloqueada por obstáculo':'despejada'} esperado, motor ok=${r.ok} [10.2]`);
    else if(r.ok&&r.hind!==hind)viol('LOS-HIND',`${key}: ${a}->${b} estorbo esperado ${hind}, motor ${r.hind} [10.3.3]`);}}}
}
console.log(JSON.stringify({escenas_omitidas_por_regla_especial_LOS:skipped,mapas:[...seen].length,pares:pairs,rectas:straight,viol:viols},null,1));
