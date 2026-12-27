// Oráculo LOS de colinas (T88.2–T88.4), independiente: aserciones NEGATIVAS (la línea debe estar bloqueada) sobre rectas exactas en todos los mapas.
// Límite codificado: no se verifica visibilidad positiva en hexes Cresta (geometría de «Crest Line» no está en los datos): contador crestPositiveSkipped.
const C=require('/home/claude/cce/tools/harness.js');
const OBS=new Set(['Woods','Building']);
const viols={};function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<5)k.ex.push(m);}
const seen=new Set();const cov={};const hitc=id=>cov[id]=(cov[id]||0)+1;let straight=0,crestPositiveSkipped=0;
const ids=process.argv[2]?process.argv[2].split(',').map(x=>/^\d+$/.test(x)?+x:x):C.SCEN.map(x=>x.id);
for(const sid of ids){const g=new C.Game(sid,1,{});const key=String(g.sc.map||sid);const sx=g.sc.ssr||{};if(sx.dusk||sx.mist||sx.blizzard||sx.sunken||sx.codLos||sx.stal||g.fog)continue;if(seen.has(key))continue;seen.add(key);
 const px=h=>C.hexPx(h);const lv=h=>g.B.lv(h);
 for(const a of C.ALLHEX){const [ax,ay]=px(a);for(const n of C.NB[a]){const [nx,ny]=px(n);const vx=nx-ax,vy=ny-ay;let cur=n,path=[a,n];
  for(let k=0;k<9;k++){const [cx,cy]=px(cur);const tx=cx+vx,ty=cy+vy;let nxt=null;for(const m of C.NB[cur]){const [mx,my]=px(m);if(Math.hypot(mx-tx,my-ty)<2){nxt=m;break;}}if(!nxt)break;path.push(nxt);cur=nxt;
   if(path.length<3)continue;const b=cur,mids=path.slice(1,-1);
   if(mids.some(h=>g.hm[h].smoke||g.hm[h].blaze||g.B.h[h].road||g.B.h[h].rail||g.B.h[h].bridge))continue;
   let edgeObs=false;for(let q=0;q<path.length-1;q++){const e=g.B.edge(path[q],path[q+1]);if(e&&['Wall','Hedge','Fence','Cliff'].includes(e))edgeObs=true;}if(edgeObs)continue;
   if([a,b,...mids].some(h=>['Gully','Cemetery'].includes(g.B.h[h].t)))continue;
   if(lv(a)===0&&lv(b)===0&&mids.every(h=>lv(h)===0))continue; // nivel 0: cubierto por audit2/los_oracle.js
   straight++;const ok=g.los(a,b).ok;const must=[];
   const la=lv(a),lb=lv(b);
   for(let i=0;i<mids.length;i++){const m=mids[i],lm=lv(m);
    if(lm>Math.max(la,lb))must.push('T88.3.3 colina '+m+' (nivel '+lm+') bloquea entre dos hexes más bajos');
    if(lm>=1&&lm===la&&lb<lm)must.push('T88.3.2 colina '+m+' a la misma altura que el observador bloquea la vista hacia abajo');
    if(lm>la&&lb<=lm&&lm>=1)must.push('T88.3.2/3.3 colina intermedia '+m+' más alta que el observador, objetivo no más alto');
    if(la===lb&&OBS.has(g.B.h[m].t)&&lm>=la)must.push('T88.4 obstáculo '+m+' a la misma altura o más alto bloquea LOS de mismo nivel');
    if(la>lm&&OBS.has(g.B.h[m].t)&&i===mids.length-1&&lb<=lm&&la>lb)must.push('T88.4.1 hex ciego tras '+m);
   }
   if(must.length){hitc('NEG-CHECKS');if(ok)viol('CREST',`${key}: ${a}(n${la})->${b}(n${lb}) por ${mids.join(',')} (niveles ${mids.map(lv).join(',')}) debería estar bloqueada: ${must[0]} [${must.length}]`);}
   else if(ok&&(la!==lb||mids.some(h=>lv(h)!==la)))crestPositiveSkipped++;
  }}}
}
console.log(JSON.stringify({mapas:[...seen].length,rectas_con_colinas:straight,coverage:cov,crestPositiveSkipped,viol:viols},null,1));
