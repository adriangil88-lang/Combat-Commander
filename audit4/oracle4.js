// Oráculo independiente nº4 — Combat Commander: Europe. Cubre lo que nº2/nº3 dejaron como límite:
// dirección del desvío de artillería por la brújula (2.2.2, O18.2.2), avance del tiempo y barajado (1.4, 6.1.2),
// llegada de refuerzos, puentes principales (T80.1/O16.3), cadena de Grupo de Fuego (O20.3.1), fin de partida (6.3).
// Uso: node audit4/oracle4.js <escenario|all> <partidas> [semilla0] ; ONLY=n ; SHARD=k/n
const C=require('/home/claude/cce/tools/harness.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<3)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}
function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||3,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',').map(x=>/^\d+$/.test(x)?+x:x);
// Brújula (2.2.2): 1 = «arriba» del mapa, 4 = abajo; 2 y 3 a la derecha (2 arriba, 3 abajo); 5 y 6 a la izquierda (5 abajo, 6 arriba).
const COMP={1:[0,-1],2:[1,-1],3:[1,1],4:[0,1],5:[-1,1],6:[-1,-1]};
const sgn=x=>Math.abs(x)<1e-6?0:Math.sign(x);
function compassOK(from,to,k){const [x0,y0]=C.hexPx(from),[x1,y1]=C.hexPx(to);const dx=sgn(x1-x0),dy=sgn(y1-y0);const e=COMP[k];return dx===e[0]&&dy===e[1];}
function install(g){
 const o=g._o={dev:[],adj:0,reinfSeen:0};
 g.audit=(t,d)=>{try{
  if(t==='devstep'){hit('DEV-STEP');
   if(d.k<1||d.k>6)viol('DEV-DIE','dado de dirección fuera de 1..6: '+d.k);
   if(d.to){if(!C.NB[d.from].includes(d.to))viol('DEV-ADJ',`paso ${d.from}→${d.to} no adyacente`);
    if(!compassOK(d.from,d.to,d.k))viol('DEV-DIR',`dirección ${d.k}: ${d.from}→${d.to} no coincide con la brújula (1 arriba, 2/3 derecha, 4 abajo, 5/6 izquierda) [2.2.2]`);}
   else{ // fuera del mapa: ningún vecino en esa dirección
    const e=COMP[d.k];const cand=C.NB[d.from].filter(n=>compassOK(d.from,n,d.k));if(cand.length)viol('DEV-OFF',`desvío ${d.k} desde ${d.from} sale del mapa pero existe vecino ${cand[0]} en esa dirección [O18.2.2.3]`);else hit('DEV-OFFMAP');}
   o.dev.push(d);}
  else if(t==='deviate'){hit('DEV-SEQ');const st=d.steps;
   if(!d.r1){const exp=d.hit?[d.w,d.c]:Array(d.c).fill(d.w);if(JSON.stringify(exp)!==JSON.stringify(st))viol('DEV-SEQ',`secuencia ${JSON.stringify(st)} ≠ esperada ${JSON.stringify(exp)} (${d.hit?'impacto: blanco luego color':'fallo: dado blanco dirección, color distancia'}) [O18.2.2]`);}
   else skip('DEV-SEQ-r1');o.dev=[];}
  else if(t==='timepre'){hit('TIME-PRE');o.tpre=d;}
  else if(t==='timepost'){hit('TIME-POST');
   if(d.t!==d.t0+1)viol('TIME-INC',`el marcador de tiempo sube ${d.t-d.t0} [6.1.2]`);
   if(d.t>13)viol('TIME-MAX','tiempo '+d.t+'>13');
   for(const x of ['A','L']){const P=g.P[x];const n=P.hand.length+P.deck.length+P.disc.length;if(n!==d.pre[x]&&!g.sc.ssr.cardsChange)viol('TIME-CARDS',`el avance cambia el nº de cartas de ${x}: ${d.pre[x]}→${n}`);}
   // barajado 1.4: el bando indicado mezcla descartes y mazo; tras el avance lo único en su descarte son cartas reveladas durante el propio avance
   if(d.discS>6)viol('TIME-RESHUF',`tras el avance quedan ${d.discS} cartas en el descarte de ${d.s} (¿no se barajó?) [1.4]`);else hit('TIME-RESHUF-OK');
   // refuerzos
   const late=Object.values(g.units).filter(u=>u.loc==='time'&&u.slot<=g.time);
   if(late.length){if(g.sc.ssr.reinfHold||g.sc.ssr.noReinf)skip('REINF-hold');else viol('REINF',`${late.length} unidad(es) con casilla ≤ ${g.time} siguen sin entrar (${late[0].k}, casilla ${late[0].slot}) [6.1.2]`);}else hit('REINF-OK');
   if(g.time>=13&&!g.over)viol('TIME-END','tiempo 13 sin fin de partida [6.1.1]');}
  else if(t==='step'){hit('STEP4');
   const bf=g.B.h[d.from].bridge,bt=g.B.h[d.to].bridge;
   if((bf==='major'||bt==='major')){hit('BRIDGE-MAJ');const tf=g.hm[d.from].fort,tt=g.hm[d.to].fort;const fm=(tf==='trench'&&['trench','bunker','pillbox'].includes(tt))||(tt==='trench'&&['bunker','pillbox'].includes(tf));if(fm)skip('BRIDGE-fortmove(trinchera↔casamata, coste 1 independiente del terreno: ayuda Devir)');else if(!g.B.link(d.from,d.to)&&!g.sc.ssr.bridgeAny)viol('BRIDGE',`movimiento ${d.from}→${d.to} por puente principal sin carretera [T80.1]`);}
   if(!C.NB[d.from].includes(d.to))viol('MOV-ADJ',`paso ${d.from}→${d.to} no adyacente`);}
  else if(t==='attack'){hit('ATK4');
   const hs=[...new Set(d.ps.map(p=>g.units[p.u]).filter(u=>u&&u.loc==='map').map(u=>u.hex))];
   if(hs.length>1&&!d.ctx.smoke){const seen=new Set([hs[0]]);let ch=true;while(ch){ch=false;for(const h of hs)if(!seen.has(h)&&[...seen].some(x=>C.NB[x].includes(h))){seen.add(h);ch=true;}}
    if(seen.size!==hs.length)viol('FG-CHAIN','Grupo de Fuego en hexágonos sin cadena de adyacencia '+hs.join(',')+' [O20.3.1]');else hit('FG-CHAIN-OK');}
   const keys=d.ps.map(p=>p.u+'|'+(p.w||''));if(new Set(keys).size!==keys.length)viol('FG-DUP','pieza repetida en el Grupo de Fuego');
   for(const p of d.ps)if(p.w){const w=g.wpns[p.w];if(w&&w.unit&&w.unit!==p.u)viol('FG-WPN','arma de otra unidad en el grupo '+p.w);}}
 }catch(e){viol('ORACLE-ERR',t+': '+e.message);}};
}
if(process.env.SHARD){const [k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
let ng=0,tms=0;
for(const sid of ids){for(let s=S0;s<S0+N;s++){if(process.env.ONLY&&+process.env.ONLY!==s)continue;
 CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*13+5,{});install(g);C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();
  while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}
  if(!g.over)viol('END-NONE','la partida no termina');
  else if(g.time<13&&/Fin del marcador/.test(g.over.reason||''))viol('END-TIME','fin por marcador antes de 13');
  ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,2).join(' | '));}
 tms+=Date.now()-t0;if(Date.now()-t0>20000)viol('SLOW',CUR+' '+(Date.now()-t0)+'ms');}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
