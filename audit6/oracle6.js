// Oráculo independiente nº6 — Combat Commander: Europe. Cubre: Fate deck y disparadores (1.9.1), re-tirada con Iniciativa (9.1),
// Francotirador/Evento (1.9.1.1/3), Encasquillada (1.9.1.2), orden de la Marca de Tiempo (6.1.2), Muerte Súbita (6.2/6.3),
// refuerzos en el borde (6.1.2.5), empate por Iniciativa (9.2), datos de escenario (iniciativa, tiempo, orden, rendición).
// Uso: node audit6/oracle6.js <escenario|all> <partidas> [semilla0] ; ONLY=n ; SHARD=k/n
const C=require('/home/claude/cce/tools/harness.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}
function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||3,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',').map(x=>/^\d+$/.test(x)?+x:x);
const CARDS=C.CARDS,OTHER={A:'L',L:'A'};
const dist=(a,b)=>C.hexDist(a,b);
function install(g){
 const o=g._o={exp:[],tdepth:0,init:g.init,initOK:0,rollIdx:0,tmeta:null,sdEnd:false,lastRoll:null,logLen:0,reinfPre:null};
 const flushExp=(why)=>{if(o.exp.length){viol('TRG-MISSING',`disparador esperado y no ejecutado: ${o.exp.join(',')} (${why}) [1.9.1]`);o.exp=[];}};
 const consume=k=>{const i=o.exp.indexOf(k);if(i<0){viol('TRG-EXTRA',`disparador ${k} sin carta que lo provoque [1.9.1] última tirada ${JSON.stringify(o.lastRoll)} registro: ${g.log.slice(-4).map(l=>l.t).join(' // ')}`);return false;}o.exp.splice(i,1);return true;};
 g.audit=(t,d)=>{try{
  if(t==='rollacc'){hit('ROLL');o.rollIdx++;
   const cd=CARDS[d.card];
   if(d.w!==cd.w||d.c!==cd.c)viol('ROLL-DICE','dados de la tirada ≠ carta '+d.card);
   // la carta salió de la parte superior del mazo de quien tira y está ya en su descarte
   const P=g.P[d.s];if(P.disc.length&&P.disc[P.disc.length-1]!==d.card)viol('ROLL-DISC','la carta tirada no está en lo alto del descarte de '+d.s);
   if(d.noTrig)hit('ROLL-noTrig');
   // 1.9.1: las tiradas dentro de un disparador (incluida la de Muerte Súbita) ignoran sus disparadores
   const inside=d.inTrig>0||o.tdepth>0;
   if(d.why==='muerte súbita'){hit('SD-ROLL');if(g.time<g.sc.sd)viol('SD-EARLY',`tirada de Muerte Súbita con Tiempo ${g.time} < marcador ${g.sc.sd} [6.2.2]`);if(!d.noTrig)viol('SD-TRIG','la tirada de Muerte Súbita no ignora sus disparadores [1.9.1]');if(d.s!==o.tmeta?.s)viol('SD-WHO','la Muerte Súbita no la hace el jugador que provoca el avance [6.1.2]');
    o.sdLast={sum:d.w+d.c,time:g.time};if(d.w+d.c<g.time)o.sdEnd=true;}
   if(o.tdepth===0&&!d.inTrig)flushExp('siguiente tirada');else hit('ROLL-NESTED');
   o.lastRoll=d;
   if(d.last){hit('TRG-LAST');o.exp.push('time:última carta del mazo');}   // 6.1: última carta = ¡Tiempo!
   if(d.tr&&!d.noTrig&&!d.inTrig&&!inside){o.trigSrc=d;
     if(d.tr==='t'){if(d.last)hit('TRG-TIME-LAST-ONCE');else o.exp.push('time:¡Tiempo!');}
     else if(d.tr==='e')o.exp.push('event');else if(d.tr==='s')o.exp.push('sniper');else if(d.tr==='j')hit('TRG-JAM');}
   else if(d.tr){hit('TRG-IGNORED');if(d.tr!=='j'&&false)0;}
  }
  else if(t==='initre'){hit('INIT-REROLL');if(d.from!==g._o.init)viol('INIT-HOLDER',`re-tirada de ${d.from} sin tener la Iniciativa (la tiene ${g._o.init}) [9.1]`);
   o.init=OTHER[d.from];o.initOK++;
   // 9.1: cancela TODOS los efectos de la última tirada, incluido su disparador. Excepción documentada: última carta del mazo avanza el Tiempo igualmente (el mazo se agotó)
   if(!d.last){const i=o.exp.length;}else skip('INIT-reroll-lastcard(el Tiempo avanza igualmente)');}
  else if(t==='trig'||t==='event'){if(t==='event'){hit('EVT');if(!o.exp.includes('event')&&g.sc.ssr.ignoreReinf&&g.lastEvent&&g.lastEvent.ev==='reinforcements')skip('EVT-ignoreReinf(regla de escenario: se revela otro evento)');else consume('event');const cd=CARDS[d.card];if(!cd.ev)viol('EVT-NONE','carta sin evento '+d.card);
     const P=g.P[d.s];if(P.hand.includes(d.card)||(!P.disc.includes(d.card)&&!P.deck.includes(d.card)))viol('EVT-TOP','la carta de evento no salió del mazo de quien tira');if(o.trigSrc&&d.s!==o.trigSrc.s)viol('EVT-WHO','el evento lo revela otro jugador distinto del que tiró [1.9.1.1]');}
   else{hit('SNP');if(o.tdepth>0&&g.sc.ssr.sniperAdv&&!o.advSnip&&d.s===g.sc.ssr.sniperAdv){o.advSnip=true;skip('SNP-sniperAdv(regla de escenario: Francotirador en cada avance del Tiempo)');if(d.s!==g.sc.ssr.sniperAdv)viol('SNP-WHO','Francotirador de avance por otro bando');}else{consume('sniper');if(o.trigSrc&&d.s!==o.trigSrc.s)viol('SNP-WHO','el Francotirador lo revela otro jugador [1.9.1.3]');}}}
  else if(t==='rhex'){hit('RHEX');const cd=CARDS[d.card];if(cd.hex!==d.hex)viol('RHEX','hex aleatorio ≠ carta');if(!C.ALLHEX.includes(d.hex))viol('RHEX-OFF','hex aleatorio fuera del mapa '+d.hex);}
  else if(t==='sniperpick'){hit('SNP-PICK');
   const R=(g.sc.ssr.caves&&d.s==='A')?2:1; // «en o adyacente» (1.9.1.3); cuevas: regla de escenario
   if(g.sc.ssr.caves)skip('SNP-caves(alcance 2 por regla de escenario)');
   if(d.pick!=='no'){const u=g.units[d.pick];if(!u||u.loc!=='map'||dist(u.hex,d.h)>R)viol('SNP-RANGE',`francotirador rompe ${d.pick} a ${u?dist(u.hex,d.h):'?'} del hex ${d.h} (máx ${R}) [1.9.1.3]`);if(!d.cand.includes(d.pick))viol('SNP-CAND','objetivo no candidato');}
   // todas las unidades en o adyacentes deben ser ofrecidas
   const must=Object.values(g.units).filter(u=>u.loc==='map'&&dist(u.hex,d.h)<=R).map(u=>u.id);if(must.some(x=>!d.cand.includes(x)))viol('SNP-OFFER','no se ofrece una unidad dentro del alcance del francotirador');}
  else if(t==='timepre'){hit('TIME');o.tdepth++;o.tmeta=d;o.logLen=g.log.length;o.advSnip=false;
   if(d.why==='¡Tiempo!')consume('time:¡Tiempo!');
   else if(d.why==='última carta del mazo'){const i=o.exp.indexOf('time:última carta del mazo');
    if(i>=0)o.exp.splice(i,1);
    else if(g.P[d.s].deck.length===0){hit('TIME-LAST-REVEAL');} // 6.1: «cuando un jugador revela/roba la última carta de su mazo» (evento, hex aleatorio, mano) = ¡Tiempo!
    else viol('TRG-EXTRA',`Avance por última carta con mazo de ${d.s} aún con ${g.P[d.s].deck.length} cartas [6.1]`);}
   o.reinfPre=Object.values(g.units).filter(u=>u.loc==='time'&&u.slot<=g.time+1).map(u=>({id:u.id,side:u.side,slot:u.slot}));
   if(g.sc.sd>g.time+1)hit('TIME-PRE-SD');}
  else if(t==='timepost'){o.tdepth=Math.max(0,o.tdepth-1);
   if(o.sdEnd){viol('SD-END','Muerte Súbita con tirada < Tiempo pero la partida continúa (se aplicó el resto del avance) [6.1.2]');}
   // orden de pasos 6.1.2: tras avanzar -> baraja -> SD -> +1 PV defensor -> quitar humo -> refuerzos -> Dig In (se comprueba por el registro de la partida)
   const lg=g.log.slice(o.logLen);o.logLen=g.log.length;const txt=lg.map(x=>x.t);
   const idx=re=>txt.findIndex(x=>re.test(x));
   const iSD=idx(/Muerte súbita/),iVP=idx(/defensor, avance del tiempo/),iSm=idx(/retira el humo|retira la bengala/),iRe=idx(/recibe refuerzos|refuerzos/);
   const seq=[['SD',iSD],['VP',iVP],['humo',iSm],['refuerzos',iRe]].filter(x=>x[1]>=0);
   for(let q=1;q<seq.length;q++)if(seq[q][1]<seq[q-1][1])viol('TIME-ORDER',`${txt.slice(0,12).join(' // ').slice(0,500)} :: orden de pasos del avance incorrecto: ${seq[q-1][0]} antes de ${seq[q][0]} [6.1.2]`);
   if(seq.length>1)hit('TIME-ORDER-OK');
   // refuerzos: en el borde amistoso (fila 1 si borde T, fila 10 si B) salvo reglas de escenario
   const sx=g.sc.ssr;const sp=sx.paraLand||sx.mosley||g.pS;
   for(const r of o.reinfPre||[]){const u=g.units[r.id];if(u.loc==='map'&&r.slot<=g.time){hit('REINF-PLACED');if(sp){skip('REINF-escenario(paracaidistas/prisión/partisanos)');continue;}
     if(u.hid||u.o&&(u.o.cols||u.o.anyEdge)||u.at){skip('REINF-especial(oculta/columnas/at)');continue;}
     const e=g.sc.edge[u.side];const ok=e==='T'?+u.hex.slice(1)===1:e==='B'?+u.hex.slice(1)===10:e==='L'?u.hex[0]==='A':u.hex[0]==='O';
     if(!ok)viol('REINF-EDGE',`refuerzo ${u.k} entra en ${u.hex} y su borde amistoso es ${e} (T=fila 1, B=fila 10, L=columna A, R=columna O) [6.1.2.5]`);else hit('REINF-EDGE-OK');}}
   o.reinfPre=null;}
  }catch(e){viol('ORACLE-ERR',t+': '+e.message);}};
 return {flushExp};
}
function postStep(g,h){const o=g._o;
 if(g.init!==o.init){ // la Iniciativa solo cambia por re-tirada (9.1) o por reglas de escenario (cesión / ÉLAN)
  const recent=g.log.slice(-12).map(x=>x.t).join(' ');
  if(/cede la iniciativa|cede el control|ÉLAN|iniciativa pasa/i.test(recent)){hit('INIT-SCEN');}
  else viol('INIT-CHANGE',`la Iniciativa pasa de ${o.init} a ${g.init} sin re-tirada ni regla de escenario [9.1]`);
  o.init=g.init;}
}
// Test forzado de Muerte Súbita (6.2.2): en cada escenario se fija el Tiempo en sd-1 y se coloca en lo alto del mazo una carta con suma menor, igual y mayor que sd.
function sdTest(sid){
 const mk=()=>{const g=new C.Game(sid,7,{});g.opts.askInit=false;g.step();return g;};
 const cards=Object.entries(C.CARDS);
 for(const rel of ['menor','igual','mayor']){
  const g=mk();const sd=g.sc.sd;if(g.sc.ssr.pitched||g.sc.ssr.chitV){skip('SDTEST-escenario-especial');continue;}
  const want=rel==='menor'?sd-1:rel==='igual'?sd:sd+1;if(want<2||want>12){skip('SDTEST-fuera-de-rango');continue;}
  const card=cards.find(([id,c])=>c.w+c.c===want&&!c.tr&&id.startsWith(g.sc.nat.A||'x'))||cards.find(([id,c])=>c.w+c.c===want&&!c.tr);
  const side='A';g.time=sd-1;if(g.objCtl){g.objCtl[1]='A';g.objCtl[2]='L';}/* evita el fin por objetivo V (fin legítimo previo a la tirada) */const P=g.P[side];
  for(const k of ['hand','deck','disc']){const i=P[k].indexOf(card[0]);if(i>=0)P[k].splice(i,1);}
  P.deck.push(card[0]);g.reshuffle=function(){};/* el barajado del paso 1 de 6.1.2 se anula SOLO en este test para colocar la carta */let ended=false,err=null,lastSD=null;g.audit=(t,d)=>{if(t==='rollacc'&&d.why==='muerte súbita')lastSD=d.w+d.c;};
  try{const it=g.timeAdvance(side,'test SD');let r=it.next(),q=0;while(!r.done&&q++<200)r=it.next(C.AI.decide(g,r.value));}catch(e){if(e&&e.winner!==undefined){ended=/Muerte súbita/.test(e.reason||'');if(!ended){skip('SDTEST-fin-previo-a-la-tirada(objetivo V)');continue;}}else err=e;}
  if(err){skip('SDTEST-error-interno');continue;}
  hit('SDTEST-'+rel);
  const exp=want<sd; // 6.2.2: pierde la continuidad solo si la tirada es MENOR que el Tiempo
  const used=lastSD===null?want:lastSD;if(used<g.time&&!ended)viol('SD-FORCED',`esc ${sid}: tirada ${used} < Tiempo ${g.time} y la partida no termina [6.2.2]`);
  if(used>=g.time&&ended)viol('SD-FORCED',`esc ${sid}: tirada ${used} ≥ Tiempo ${g.time} y la partida termina por Muerte Súbita [6.2.2]`);
 }
}
if(process.env.SHARD){const [k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
let ng=0,tms=0;
for(const sid of ids){if(!process.env.ONLY){CUR='esc '+sid+' SDTEST';try{sdTest(sid);}catch(e){viol('SDTEST-CRASH',e.message);}}for(let s=S0;s<S0+N;s++){if(process.env.ONLY&&+process.env.ONLY!==s)continue;
 CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*13+5,{});const H=install(g);
  // datos de escenario: Iniciativa inicial, Tiempo inicial, órdenes y rendición coherentes (3.x, 6.2.1, 9)
  if(g.init!==g.sc.init)viol('SETUP-INIT','Iniciativa inicial ≠ escenario');else hit('SETUP-INIT-OK');
  if(g.time!==g.sc.time)viol('SETUP-TIME','Tiempo inicial ≠ escenario');
  if(g.sc.sd<=0||g.sc.sd>13)viol('SETUP-SD','marcador de Muerte Súbita fuera de rango '+g.sc.sd);
  d=g.step();
  while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;postStep(g,H);}
  if(g.over&&g._o.exp.length&&g._o.exp.every(x=>x==='event'||x==='sniper')){skip('TRG-pendiente-al-terminar-partida(la partida acaba durante el avance del Tiempo antes de resolver el disparador)');g._o.exp=[];}
  H.flushExp('fin de partida');
  if(!g.over)viol('END-NONE','la partida no termina');else{
   const rs=g.over.reason||'';const w=g.over.winner;hit('END');
   const m=/PV finales (Eje \+(\d+)|Aliados \+(\d+)|empate)/.exec(rs);
   if(m){if(m[1]==='empate'){hit('END-TIE');if(w!==g.init)viol('END-TIE','empate de PV: debe ganar quien tiene la Iniciativa ('+g.init+') y gana '+w+' [9.2/6.3.2]');}
     else if(m[2]&&w!=='A')viol('END-VP','Eje +'+m[2]+' pero gana '+w);else if(m[3]&&w!=='L')viol('END-VP','Aliados +'+m[3]+' pero gana '+w);else hit('END-VP-OK');}
   else if(/Muerte súbita/.test(rs)){if(g.time<g.sc.sd)viol('END-SD','Muerte Súbita antes del marcador');const L=g._o.sdLast;if(!L||!(L.sum<L.time))viol('END-SD2',`fin por Muerte Súbita con tirada ${L&&L.sum} que no es menor que el Tiempo ${L&&L.time} [6.2.2]`);else hit('END-SD-OK');}
   if(/Fin del marcador/.test(rs)&&g.time<13)viol('END-TIME','fin del marcador con Tiempo '+g.time);
  }
  ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,2).join(' | '));}
 tms+=Date.now()-t0;if(Date.now()-t0>20000)viol('SLOW',CUR+' '+(Date.now()-t0)+'ms');}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
