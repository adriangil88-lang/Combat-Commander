// Auditoría de mapas y reglas: (A) coherencia estática de cada mapa; (B) partidas IA vs IA con invariantes.
// uso: node tools/audit.js [semillas por escenario=6] [mapas|partidas|todo]
const C=require('./harness.js');
const NSEED=+(process.argv[2]||6);const MODE=process.argv[3]||'todo';
const issues={};const add=(k,m)=>{(issues[k]=issues[k]||new Set()).add(m);};
const {SCEN,Game,AI,ALLHEX,NB,TER,CARDS,CAT}=C;
const KNOWN_EDGE=new Set(['Wall','Hedge','Fence','Cliff','Road','Railway','Trail','Rail']);
const maps={};for(const sc of SCEN){(maps[sc.map]=maps[sc.map]||[]).push(sc.id);}
// ---------------------------------------------------------------- A) mapas
function auditMaps(){
 for(const mid in maps){const sid=maps[mid][0];const g=new Game(sid,1,{});const B=g.B;const T=m=>`mapa ${mid}: ${m}`;
  // terrenos
  const terrCount={};
  for(const h of ALLHEX){const t=B.h[h].t;terrCount[t]=(terrCount[t]||0)+1;if(!TER[t])add('mapa',T(`terreno desconocido ${t} en ${h}`));
   if(B.h[h].lv<0||B.h[h].lv>4)add('mapa',T(`nivel absurdo en ${h}`));}
  // objetivos
  const objs={};for(const h of ALLHEX)if(B.h[h].obj){(objs[B.h[h].obj]=objs[B.h[h].obj]||[]).push(h);}
  for(let n=1;n<=5;n++){if(!objs[n])add('mapa',T(`falta el objetivo ${n}`));else if(objs[n].length>1)add('mapa',T(`objetivo ${n} repetido en ${objs[n]}`));else if(TER[B.h[objs[n][0]].t].imp||TER[B.h[objs[n][0]].t].water)add('mapa',T(`objetivo ${n} en terreno de agua`));}
  // edificios: cada grupo bg contiguo y todo Building
  const groups={};for(const h of ALLHEX)if(B.h[h].bg)(groups[B.h[h].bg]=groups[B.h[h].bg]||[]).push(h);
  for(const k in groups){const gs=groups[k];if(gs.some(h=>B.h[h].t!=='Building'))add('mapa',T(`grupo de edificio ${k} con casillas que no son Building`));
   const seen=new Set([gs[0]]);const q=[gs[0]];while(q.length){const x=q.pop();for(const n of NB[x])if(gs.includes(n)&&!seen.has(n)){seen.add(n);q.push(n);}}
   if(seen.size!==gs.length)add('mapa',T(`grupo de edificio ${k} no contiguo (${gs})`));
   const o=gs.filter(h=>B.h[h].obj);if(o.length>1&&new Set(o.map(h=>B.h[h].obj)).size>1)add('mapa',T(`edificio ${k} con dos objetivos distintos`));}
  // bordes
  for(const k in B.edges){const [a,b]=k.split('|');if(!NB[a]||!NB[a].includes(b))add('mapa',T(`lado ${k} entre hexágonos no adyacentes`));if(!KNOWN_EDGE.has(B.edges[k]))add('mapa',T(`tipo de lado desconocido ${B.edges[k]}`));}
  for(const k in B.links){const [a,b]=k.split('|');if(!NB[a].includes(b))add('mapa',T(`enlace ${k} no adyacente`));}
  // alturas: saltos de nivel mayores de 1 entre vecinos
  for(const h of ALLHEX)for(const n of NB[h])if(Math.abs(B.lv(h)-B.lv(n))>2&&B.edge(h,n)!=='Cliff')add('mapa',T(`salto de nivel ${B.lv(h)}→${B.lv(n)} en ${h}-${n}`));
  // LOS: simetría y vecinos
  let asym=0,adjBlock=0;
  for(let i=0;i<ALLHEX.length;i++)for(let j=i+1;j<ALLHEX.length;j++){const a=ALLHEX[i],b=ALLHEX[j];
   const x=g.los(a,b),y=g.los(b,a);if(x.ok!==y.ok||(x.ok&&x.hind!==y.hind)){asym++;if(asym<=3)add('línea de visión',T(`asimetría ${a}-${b}: ${JSON.stringify(x)} vs ${JSON.stringify(y)}`));}
   if(C.hexDist(a,b)===1&&!x.ok&&!(B.edge(a,b)==='Cliff')){adjBlock++;if(adjBlock<=3)add('línea de visión',T(`vecinos sin visión ${a}-${b}`));}}
  if(asym>3)add('línea de visión',T(`... ${asym} pares asimétricos en total`));
  // movimiento: coste finito y consistente; al menos un camino de cada borde a cada objetivo
  const inf=[];for(const h of ALLHEX)for(const n of NB[h]){const us=[{side:'A'}];const c=g.moveCost(us,h,n);const c2=g.moveCost(us,n,h);
   if(c===Infinity!==(c2===Infinity)&&!(B.edge(h,n)==='Cliff')&&!g.impass(h)&&!g.impass(n))inf.push(h+'-'+n);
   if(c!==Infinity&&(c<=0||c>8))add('mapa',T(`coste de movimiento raro ${c} en ${h}->${n}`));
   // coste esperado independiente: terreno destino + lado + cuesta arriba (o 1 por carretera/sendero/vía)
   if(c!==Infinity){let e=TER[B.h[n].t].mv;if(B.link(h,n))e=1;const ed=B.edge(h,n);if(ed==='Fence')e+=1;if(ed==='Wall')e+=g.sc.ssr.wallBocage?2:1;if(ed==='Hedge')e+=g.sc.ssr.bocage?2:1;if(g.sc.ssr.snow&&(B.h[n].t==='Open'||(g.sc.ssr.snowField&&B.h[n].t==='Field')))e=(B.link(h,n)?1:1.5)+(ed==='Fence'?1:0)+(ed==='Wall'?(g.sc.ssr.wallBocage?2:1):0)+(ed==='Hedge'?(g.sc.ssr.bocage?2:1):0)+(B.lv(n)>B.lv(h)?1:0);if(B.lv(n)>B.lv(h))e+=1;if(Math.abs(c-e)>0.01)add('mapa',T(`coste ${h}->${n}=${c}, esperado ${e}`));}}
  if(inf.length)add('mapa',T(`infranqueable en un solo sentido: ${inf.slice(0,4)}`));
  for(let n=1;n<=5;n++){if(!objs[n])continue;const o=objs[n][0];const reach=new Set([o]);const q=[o];while(q.length){const x=q.shift();for(const y of NB[x])if(!reach.has(y)&&g.moveCost([{side:'A'}],y,x)!==Infinity&&!g.impass(y))reach.add(y),q.push(y);}
   const edges={T:h=>h.slice(1)==='1',B:h=>h.slice(1)==='10',L:h=>h[0]==='A',R:h=>h[0]==='O'};
   for(const e in edges){if(!ALLHEX.some(h=>edges[e](h)&&reach.has(h)))add('mapa',T(`objetivo ${n} inaccesible desde el borde ${e}`));}}
  // bordes de despliegue: hexes del borde no impasables
  for(const sd of ['T','B','L','R']){const hs=ALLHEX.filter(h=>({T:h.slice(1)==='1',B:h.slice(1)==='10',L:h[0]==='A',R:h[0]==='O'})[sd]);const ok=hs.filter(h=>!g.impass(h));if(ok.length<4)add('mapa',T(`borde ${sd} con sólo ${ok.length} hexágonos transitables`));}
  console.log(`mapa ${mid}: ${Object.entries(terrCount).map(([k,v])=>k+v).join(' ')}  (escenarios ${maps[mid].join(',')})`);}
}
// ---------------------------------------------------------------- B) partidas
function checkState(g,d,tag){
 const E=m=>add('partida',`${tag}: ${m}`);
 const us=Object.values(g.units),ws=Object.values(g.wpns);
 const fig=u=>g.fig(u);
 for(const u of us){
  if(u.loc==='map'){if(!u.hex||!g.B.h[u.hex])E(`unidad ${u.k} en mapa sin hexágono válido`);else{
   if(d&&d.kind==='main'){if(TER[g.B.h[u.hex].t].imp)E(`unidad ${u.k} en agua infranqueable ${u.hex}`);
   if(g.hm[u.hex].blaze)E(`unidad ${u.k} en hexágono con llamas ${u.hex} (al comenzar una orden)`);}}}
  else if(u.hex&&u.loc!=='map'&&u.loc!=='pool'&&u.loc!=='time'&&u.loc!=='elim'&&u.loc!=='exit'&&u.loc!=='cas'&&u.loc!=='dead')E(`unidad ${u.k} loc=${u.loc} con hexágono ${u.hex}`);
  if(u.wpn){const w=g.wpns[u.wpn];if(!w)E(`unidad ${u.k} con arma inexistente`);else if(w.unit!==u.id)E(`arma ${w.k} y unidad ${u.k} no se apuntan mutuamente`);}
 }
 for(const w of ws){if(w.loc==='unit'){const u=g.units[w.unit];if(!u||!['map','pool','time'].includes(u.loc))E(`arma ${w.k} 'en unidad' con portador ${u&&u.loc}`);else if(u.wpn!==w.id)E(`arma ${w.k} no figura en su portador ${u.k}`);else if(w.side!==u.side&&!g.sc.ssr.captured)E(`arma ${w.k} de ${w.side} en unidad de ${u.side}`);}}
 const perHex={};for(const u of us)if(u.loc==='map'){(perHex[u.hex]=perHex[u.hex]||[]).push(u);}
 const atMain=d&&d.kind==='main';
 for(const h in perHex){const A=perHex[h].filter(u=>u.side==='A'),L=perHex[h].filter(u=>u.side==='L');
  if(A.length&&L.length&&atMain)E(`ambos bandos en ${h} al comenzar una orden (melé sin resolver)`);
  if(atMain&&g.P[g.active]&&g.P[g.active].ordersUsed===0){for(const [s,l] of [['A',A],['L',L]]){const f=l.reduce((a,u)=>a+fig(u),0);if(f>7)E(`apilamiento ${f}>7 de ${s} en ${h}`);}}
  const wpn=perHex[h].filter(u=>u.wpn).length;
  const t=g.B.h[h].t;const f=g.hm[h];if(TER[t].water&&(f.fort||f.smoke||f.blaze))E(`marcador en hexágono de agua ${h} (${t})`);
  if(f.smoke&&f.blaze)E(`humo y llamas juntos en ${h}`);
 }
 for(const h of ALLHEX){const f=g.hm[h];if(TER[g.B.h[h].t].imp&&(f.fort||f.smoke||f.blaze))E(`marcador en agua infranqueable ${h}`);}
 // cartas
 for(const s of ['A','L']){const P=g.P[s];const n=P.deck.length+P.hand.length+P.disc.length;const n0=P.n0;
  if(n0===undefined)P.n0=n;else if(n!==n0)E(`cartas de ${s}: ${n} en lugar de ${n0}`);
  if(atMain&&g.active===s&&P.hand.length>P.hs)E(`mano de ${s} con ${P.hand.length}>${P.hs}`);
  if(new Set([...P.deck,...P.hand,...P.disc]).size!==n)E(`cartas repetidas en ${s}`);}
 if(g.time>13)E(`tiempo ${g.time}>13`);
 // humo
 const sm=ALLHEX.filter(h=>g.hm[h].smoke).length;if(sm+g.smokePool.length!==50)E(`fichas de humo: ${sm}+${g.smokePool.length}≠50`);
 // control de objetivos coherente
 if(atMain){for(let n=1;n<=5;n++){const h=g.B.objHex[n];if(!h)continue;const hs=g.B.h[h].t==='Building'?g.B.bldHexes(h):[h];
   const a=hs.some(x=>g.at(x,'A').length),l=hs.some(x=>g.at(x,'L').length);
   if(a&&!l&&g.objCtl[n]!=='A')E(`objetivo ${n} ocupado sólo por el Eje pero controla ${g.objCtl[n]}`);
   if(l&&!a&&g.objCtl[n]!=='L')E(`objetivo ${n} ocupado sólo por los Aliados pero controla ${g.objCtl[n]}`);}}
 // bajas e inactividad
 for(const s of ['A','L']){const P=g.P[s];if(P.cas.some(id=>g.units[id].loc==='map'))E(`unidad de ${s} muerta pero en el mapa`);}
 // mina/búnker en hexágono con ambos bandos
}
function playOne(id,seed,stats){
 const g=new Game(id,seed,{});let d=g.step(),n=0;const tag=`esc ${id} sem ${seed}`;
 try{while(d&&n<20000){
   if(n%7===0||d.kind==='main')checkState(g,d,tag);
   d=g.step(AI.decide(g,d));n++;}
  checkState(g,null,tag);
  if(!g.over){add('partida',`${tag}: no termina tras ${n} pasos (tiempo ${g.time})`);stats.noend++;}
  else{stats.done++;stats.sum[g.over.winner]=(stats.sum[g.over.winner]||0)+1;stats.steps+=n;
   // coherencia de final
   const surrA=g.P.A.surr,surrL=g.P.L.surr;
   const cv=s=>g.P[s].cas.reduce((a,u)=>a+g.vpVal(g.units[u]),0);
   if(/rendici/i.test(g.over.reason||'')&&cv('A')<surrA&&cv('L')<surrL)add('partida',`${tag}: final por rendición sin alcanzar el nivel`);}}
 catch(e){stats.err++;add('excepción',`${tag}: ${e.stack.split('\n').slice(0,3).join(' | ')} (paso ${n})`);}
}
function auditGames(){
 const tot={};
 for(const sc of SCEN){const stats={done:0,noend:0,err:0,steps:0,sum:{}};
  for(let s=1;s<=NSEED;s++)playOne(sc.id,s*131+sc.map.length,stats);
  tot[sc.id]=stats;console.log(`esc ${String(sc.id).padEnd(4)} mapa ${String(sc.map).padEnd(4)} partidas ${stats.done}/${NSEED} fin ${JSON.stringify(stats.sum)} errores ${stats.err} sin fin ${stats.noend} pasos/partida ${stats.done?Math.round(stats.steps/stats.done):'-'}`);}
}
if(MODE==='mapas'||MODE==='todo')auditMaps();
if(MODE==='partidas'||MODE==='todo')auditGames();
console.log('\n=== INCIDENCIAS ===');let any=0;for(const k in issues){for(const m of issues[k]){any++;console.log(`[${k}] ${m}`);}}
console.log(any?`${any} incidencias`:'sin incidencias');
