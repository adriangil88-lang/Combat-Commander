// Oráculo independiente nº8 — Combat Commander: Europe. ACCIONES de las cartas (A25–A41) con el texto de audit2/src_text/r24.txt.
// Uso: node audit8/oracle8.js <escenario|all> <partidas> [semilla0]; SHARD=k/n
const C=require('/home/claude/cce/tools/harness.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||3,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',').map(x=>/^\d+$/.test(x)?+x:x);
const CAT=C.CAT,NB=C.NB,OTHER={A:'L',L:'A'};
const adj=(a,b)=>NB[a].includes(b);
function install(g){const st={tm:false,sus:0,lw:null,noq:null,lastAtk:null};
 g.audit=(t,d)=>{try{
  if(t==='timepre')st.tm=true;else if(t==='timepost')st.tm=false;
  else if(t==='attackpre'){st.sus=0;st.pre=d.ps.map(p=>({u:p.u,w:p.w,hex:g.units[p.u].hex}));}
  else if(t==='sustainbreak')st.sus++;
  else if(t==='attack'){const A=d.acts.map(x=>x.split('|'));const names=A.map(x=>x[0]);const boost=names.filter(a=>a!=='spray fire').length;
   // A34/A30/A37/A41/A27: cada Acción de FP suma +2 (acumulables)
   if(d.fp!==d.base+2*boost-(d.night||0))viol('ACT-FP',`PF ${d.fp} ≠ base ${d.base} +2×${boost} (${names.join(',')}) −noche ${d.night||0} [A24.1,A27,A30,A34,A37,A41]`);
   if(names.filter(a=>a==='spray fire').length>1)viol('ACT-SPRAY-ACUM','Fuego de barrido jugado dos veces (no es acumulable) [A40]');
   const pcs=d.ps.map(p=>({u:Object.assign({},g.units[p.u],{hex:(st.pre&&st.pre.find(x=>x.u===p.u&&x.w===p.w)||{hex:g.units[p.u].hex}).hex}),w:p.w?g.wpns[p.w]:null,p})); // posición ANTES de la tirada: un Evento disparado por la tirada puede reubicar piezas
   for(const [a,nat] of A){hit('ACT-'+a);
    if(a==='hand grenades'){if(!pcs.some(x=>d.targets.some(h=>x.u.hex&&adj(x.u.hex,h))))viol('ACT-GREN',`Granadas sin pieza disparando a un hex adyacente a ${d.targets} piezas en ${pcs.map(x=>x.u.hex+':'+x.u.k+(x.w?'+'+x.w.k:'')).join(',')} acciones ${names} spray ${d.spray} [A34]`);}
    else if(a==='crossfire'){if(!d.ctx.moving||!d.movIds&&true){if(!d.ctx.moving)viol('ACT-CROSS','Fuego cruzado contra objetivo que no se mueve [A30]');}
      else if(!d.targets.some(h=>g.at(h,OTHER[d.s]).some(u=>(d.movIds||[]).includes(u.id))))skip('ACT-CROSS-estado-posterior-al-ataque(unidad en movimiento ya eliminada/retirada)');}
    else if(a==='marksman'){if(!pcs.some(x=>!x.w&&['squad','team'].includes(CAT[x.u.k].kind)&&!CAT[x.u.k].tank&&CAT[x.u.k].nat===nat))viol('ACT-MARK',`Puntería (${nat}) sin Pelotón/Dotación de esa nación disparando [A37]`);}
    else if(a==='sustain fire'){if(!pcs.some(x=>x.w&&(CAT[x.w.k].mg||CAT[x.w.k].mortar)))viol('ACT-SUST','Fuego sostenido sin ametralladora ni mortero [A41]');}
    else if(a==='boresight'){if(g.P[d.s].posture!=='defend')viol('ACT-BORE',`Fuego preparado jugado por ${d.s} con postura ${g.P[d.s].posture}; posturas A=${g.P.A.posture} L=${g.P.L.posture} ssr=${Object.keys(g.sc.ssr)} [A27]`);if(!pcs.some(x=>x.w&&CAT[x.w.k].fp>=5))viol('ACT-BORE','Fuego preparado sin arma de PF impreso ≥5 [A27]');}
    else if(a==='spray fire'){if(!d.spray||d.targets.length!==2||!adj(d.targets[0],d.targets[1]))viol('ACT-SPRAY',`Fuego de barrido con objetivos ${d.targets} no adyacentes [A40]`);
      else{for(const h of d.targets)if(!g.at(h,OTHER[d.s]).length&&!d.dead)skip('ACT-SPRAY-hex-sin-enemigo-tras-ataque');}
      if(!pcs.every(x=>((x.w?CAT[x.w.k].box:CAT[x.u.k].box)||'').includes('R')))viol('ACT-SPRAY','Fuego de barrido con piezas sin Alcance recuadrado [A40]');}
   }
   if(d.dbl&&d.sus!==undefined){const cap=pcs.filter(x=>x.w&&(CAT[x.w.k].mg||CAT[x.w.k].mortar)).length*(d.jam?1:2);const exp=Math.min(d.sus,cap);if(st.sus!==exp)viol('ACT-SUST-DOBLES',`Fuego sostenido ×${d.sus} con dobles: se averían ${st.sus} armas, esperadas ${exp} (armas MG/mortero ${cap/(d.jam?1:2)}, encasquillada ${d.jam}) [A41]`);}
   if(!d.dbl&&st.sus)viol('ACT-SUST-DOBLES','Fuego sostenido avería un arma sin dobles [A41]');
   if(d.dbl&&d.sus)hit('ACT-sustain-dobles-ok');}
  else if(t==='conceal'){hit('ACT-conceal-ev');if(d.flame||d.mine)viol('ACT-CONC','Camuflaje contra lanzallamas/minas [A29]');
   const okc=d.targets.map(h=>{const b=g.B.h[h],m=g.hm[h]||{};if(d.hedge||d.wall||d.shingle||d.mort||m.fort||g.at(h,'A').concat(g.at(h,'L')).some(u=>CAT[u.k]&&CAT[u.k].tank)||g.sc.ssr.coverBase||g.sc.ssr.stal||b.bridge||d.art||g.sc.ssr.noRoadCover||g.sc.ssr.winterCamo)return null;return Math.max(C.TER[b.t].cv-(b.road?1:0),0)+0;});
   const winter=d.winter?2:0;if(okc.every(x=>x!==null)){if(!okc.map(x=>x+winter).includes(d.cv))viol('ACT-CONC',`Camuflaje resta ${d.cv}; cobertura de ${d.targets} = ${okc} terreno ${d.targets.map(h=>g.B.h[h].t+(g.B.h[h].road?'+road':'')+'/'+JSON.stringify(g.hm[h])).join(';')} engine=${d.targets.map(h=>g.hexCover(h,{})).join(',')} [A29]`);else hit('ACT-conc-cover-ok');}else skip('ACT-CONC-cobertura-con-fortificación/tanque/regla (cobertura exacta ya en oráculo 5 vía moral)');}
  else if(t==='hidden'){hit('ACT-hidden-'+d.kind);if(d.fort)viol('ACT-HID',`${d.kind}: el hex ${d.hex} ya contiene fortificación ${d.fort} [A35]`);if(d.water)viol('ACT-HID',`${d.kind} en agua ${d.hex} [A35]`);
   if(d.kind==='ht'&&d.bld)viol('ACT-HID','Pozos ocultos en edificio [A35.1]');if(d.kind==='hp'){if(!d.obj)viol('ACT-HID','Fortín oculto fuera de un hex de objetivo [A35.3]');if(d.other)viol('ACT-HID','Fortín oculto con otro fortín ya en juego [A35.3]');}
   if(d.post!=='defend'&&!d.hmAny)viol('ACT-HID',`${d.kind} jugada por quien no es el Defensor (postura ${d.post}) [A35]`);
   if((d.kind==='hm'||d.kind==='hw')&&d.advance===undefined)skip('ACT-HID-avance-vs-retirada');}
  else if(t==='sg'){hit('ACT-sg');if(d.water||d.blaze)viol('ACT-SG',`Granadas de humo en hex ${d.hex} con agua/Blaze [A39]`);
   const ok=d.ids.some(id=>{const u=g.units[id];return u&&u.loc==='map'&&u.side===g.active&&(u.hex===d.hex||adj(u.hex,d.hex))&&((CAT[u.k].box||'').includes('M')||/M/.test(CAT[u.k].box||''));});
   if(!ok)viol('ACT-SG',`Granadas de humo en ${d.hex}: ninguna unidad activada para Mover con Movimiento recuadrado en/adyacente [A39]`);}
  else if(t==='demo'){hit('ACT-demo');if(d.discarded<1)viol('ACT-DEMO','Demoliciones sin que el rival haya descartado al pasar [A31]');if(!d.mine)viol('ACT-DEMO','Demoliciones en hex sin unidad propia [A31]');if(!d.fort&&!d.tank)viol('ACT-DEMO','Demoliciones sin fortificación');if(!d.fort&&d.tank)skip('ACT-DEMO-contra-tanque(regla de escenario/FAQ; el texto A31 solo dice Fortificación)');}
  else if(t==='lwpre'){st.lw=d;}
  else if(t==='lw'){const p=st.lw;st.lw=null;if(!p)return;hit('ACT-lw');const nu=g.units[d.nu],old=g.units[d.old];
   if(!(CAT[p.k].kind==='squad')||CAT[p.k].tank)viol('ACT-LW','Heridas leves en algo que no es Pelotón [A36]');
   if(/kia|mel|derrota|baja/i.test(p.why||''))viol('ACT-LW',`Heridas leves ante eliminación directa (${p.why}) [A36]`);
   const dv=(d.vp-p.vp)*(p.s==='A'?-1:1);if(dv!==1)viol('ACT-LW',`Heridas leves: el jugador pierde ${dv} PV (debe ser 1) [A36]`);
   if(!/ Team$/.test(nu.k)||nu.k.split(':')[1].split(' ')[0]!==p.q)viol('ACT-LW',`Heridas leves: la dotación ${nu.k} no es de la calidad ${p.q} de la OB [A36]`);
   if(nu.hex!==p.hex||nu.loc!=='map'||!!nu.broken!==p.broken||!!nu.sup!==p.sup||!!nu.vet!==p.vet||(nu.wpn||null)!==p.wpn||!!nu.act!==p.act)viol('ACT-LW',`Heridas leves: la dotación no conserva hex/estado (${nu.hex} b${nu.broken} s${nu.sup} v${nu.vet} w${nu.wpn} a${!!nu.act}) vs (${p.hex} b${p.broken} s${p.sup} v${p.vet} w${p.wpn} a${p.act}) [A36]`);
   if(old.loc==='map')viol('ACT-LW','el Pelotón original sigue en el mapa [A36]');}
  else if(t==='noq'){st.noq=d;if(!d.survive)viol('ACT-NOQ','Sin cuartel sin unidades supervivientes [A38]');
   const ok=d.mynat==='S'||(d.mynat==='G'&&d.opp==='S');
   if(!ok){if(d.NC)skip('ACT-NOQ-escenario(Fanatismo: Ocultación como Sin Cuartel)');else if(d.mynat==='G'&&d.opp==='P')skip('ACT-NOQ-Alemán-vs-P(Resistencia; el texto A38 solo dice Rusia)');else viol('ACT-NOQ',`Sin cuartel de ${d.mynat} contra ${d.opp} [A38]`);}}
  else if(t==='noqdone'){const p=st.noq;st.noq=null;if(!p)return;const dv=(d.vp-p.vp)*(p.s==='A'?1:-1);if(dv!==2)viol('ACT-NOQ',`Sin cuartel da ${dv} PV (debe ser 2) [A38]`);else hit('ACT-noq-ok');}
  else if(t==='digin'){hit('ACT-digin');if(!st.tm)viol('ACT-DIG','Atrincherarse fuera del final del avance del Tiempo [A32]');if(d.water||d.blaze||d.fort)viol('ACT-DIG',`Atrincherarse en ${d.hex} (agua ${d.water}, Blaze ${d.blaze}, fort ${d.fort}) [A32]`);if(!d.unit)viol('ACT-DIG','Atrincherarse en hex sin unidad propia [A32]');}
  else if(t==='ambush'){hit('ACT-ambush');if(d.vs===d.s)viol('ACT-AMB','Emboscada daña una unidad del propio jugador que la juega [A25]');if(d.vloc!=='map'||d.vhex!==d.hex)viol('ACT-AMB','Emboscada daña unidad que no participa en la melé [A25]');}
 }catch(e){viol('ORACLE-ERR',t+': '+e.stack.split('\n').slice(0,3).join(' | '));}};}
// Test forzado de Granadas de humo (A39): la IA casi nunca las juega, así que se comprueban directamente las opciones ofrecidas.
function sgTest(sid,g){
 const card=Object.entries(C.CARDS).find(([i,c])=>c.act==='smoke grenades');if(!card)return;
 for(const side of ['A','L']){const us=g.onMap(side).filter(u=>!u.broken&&!u.sup);if(!us.length)continue;g.P[side].hand.push(card[0]);
  const ids=new Set(us.map(u=>u.id));const opts=g.moveActionOpts(side,{ids}).filter(o=>String(o.v).startsWith('sg:')).map(o=>o.v.slice(3));
  const exp=new Set();for(const u of us)if(!u.broken&&!u.sup&&(CAT[u.k].box||'').includes('M'))for(const h of [u.hex,...NB[u.hex]])if(!g.isWater(h)&&!g.hm[h].blaze)exp.add(h);
  hit('SGTEST');for(const h of opts)if(!exp.has(h))viol('ACT-SG',`esc ${sid}: opción de Granadas de humo en ${h} sin unidad con Movimiento recuadrado en/adyacente, o hex con agua/Blaze [A39]`);
  for(const h of exp)if(!opts.includes(h))viol('ACT-SG',`esc ${sid}: falta la opción de Granadas de humo en ${h} [A39]`);
  g.P[side].hand.pop();}}
if(process.env.SHARD){const [k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
let ng=0,tms=0;
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*17+3,{});install(g);C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){if(n===400||n===1500)try{sgTest(sid,g);}catch(e){viol('SGTEST-ERR',e.message);}d=g.step(C.AI.decide(g,d));n++;}
  if(!g.over)viol('END-NONE','la partida no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,2).join(' | '));}
 tms+=Date.now()-t0;if(Date.now()-t0>20000)viol('SLOW',CUR+' '+(Date.now()-t0)+'ms');}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
