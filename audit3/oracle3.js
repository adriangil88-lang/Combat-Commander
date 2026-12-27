// Oráculo independiente nº3 — Combat Commander: Europe. Cubre lo que el nº2 dejó fuera:
// artillería (O17/O18), Targeting Roll (O20.2.3), fuego de oportunidad (A33), Mando (3.3.1.1),
// secuencia de juego/mano/descartes (5.x), conservación de cartas, apilamiento (8.2).
// Uso: node audit3/oracle3.js <escenario|all> <partidas> [semilla0] ; ONLY=n ; SHARD=k/n
const C=require('/home/claude/cce/tools/harness.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<3)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}
function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||3,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',').map(x=>/^\d+$/.test(x)?+x:x);
// Tabla de Vulnerabilidad de la fortificación (Devir ES, ayuda de jugador): PF de radio -> tirada exacta que destruye
const VUL={8:12,9:11,10:10,11:9,12:8,13:7};
function dist(a,b){if(a===b)return 0;const seen=new Set([a]);let fr=[a],d=0;while(fr.length){d++;const nx=[];for(const h of fr)for(const n of C.NB[h]){if(seen.has(n))continue;if(n===b)return d;seen.add(n);nx.push(n);}fr=nx;if(!fr.length)return 99;}return 99;}
const fig=u=>C.CAT[u.k].fig||1;
function install(g){
 const o=g._o={arty:null,opN:0,opAct:new Set(),moveKey:null,imp:new Set(),pend:[],cards0:null,pass:false};
 g.audit=(t,d)=>{try{
  if(t==='artyreq'){hit('ARTY-REQ');o.arty=d;o.imp=new Set();
   const L=d.leader&&g.units[d.leader];
   if(d.leader){if(!L||L.loc!=='map')viol('ARTY-LDR','observador fuera del mapa');else{if(L.side!==d.s)viol('ARTY-LDR','observador enemigo');if(L.broken)viol('ARTY-LDR','observador roto [O18.2]');if(!['leader','hero'].includes(C.CAT[L.k].kind))viol('ARTY-LDR','observador no es líder '+L.k);if(L.hex!==d.lhex)viol('ARTY-LDR','hex observador cambia');}}else skip('ARTY-selfSpot');
   if(!d.star){if(!d.radio)viol('ARTY-RADIO','Fuego de Efecto sin radio');else{if(d.rbroken)viol('ARTY-RADIO','Fuego de Efecto con radio rota [O18]');const c=C.CAT[d.radio];if(!c||c.kind!=='radio')viol('ARTY-RADIO','radio inválida '+d.radio);else if(d.smoke&&!c.smoke)viol('ARTY-SMK','ronda de humo con radio sin «Smoke» [O18.3]');
     o.arty.fp=c&&c.fp;}}else skip('ARTY-star');
   if(d.lhex&&dist(d.lhex,d.sr)>99)viol('ARTY-SR','SR inalcanzable');}
  else if(t==='target'){hit(d.kind==='arty'?'TGT-ARTY':'TGT-ORD');
   if(d.w<1||d.w>6||d.c<1||d.c>6)viol('TGT-DICE','dado fuera de 1..6 '+d.w+','+d.c);
   if(d.prod!==d.w*d.c&&!d.prf)viol('TGT-PROD',`producto ${d.prod} ≠ ${d.w}×${d.c} [O20.2.3]`);
   if(d.kind==='ord'){const p=d.piece,u=p&&p.u&&g.units[p.u];const r2=u?dist(g.wpns[p.w]?g.wpns[p.w].hex||u.hex:u.hex,d.T):null;
     if(u&&u.loc==='map'){const rr=dist(u.hex,d.T);if(rr!==99&&d.rng!==rr)viol('TGT-RNG',`alcance ${d.rng} ≠ distancia propia ${rr} [O20.2.3]`);}
     if(d.hind<0)viol('TGT-HIND','estorbo negativo '+d.hind);}
   else{const a=o.arty;if(a&&a.lhex){const rr=dist(a.lhex,a.sr);if(d.rng!==rr&&!d.prf)viol('TGT-RNG',`artillería: alcance ${d.rng} ≠ ${rr} (observador→SR) [O18.4]`);}
     const exp=!d.prf&&(d.prod-d.hind-d.am>d.rng);if(!d.prf&&exp!==d.hit)viol('TGT-HIT',`precisión ${d.prod}-${d.hind}-${d.am} vs ${d.rng}: esperado ${exp?'impacto':'fallo'} motor ${d.hit?'impacto':'fallo'}`);if(d.prf)skip('TGT-PRF');}}
  else if(t==='deviate'){hit('DEV');const a=o.arty;
   if(a&&a.sr&&a.sr!==d.sr)viol('DEV-SR','SR cambia');
   if(d.r1)skip('DEV-r1');
   const dd=dist(d.sr,d.to);
   if(d.hit){if(dd>2)viol('DEV-HIT',`impacto: desvío ${dd}>2 hexes [O18.5]`);}
   else{if(!d.r1&&dd!==99&&dd>d.c)viol('DEV-MISS',`fallo: ${dd} hexes > dado de distancia ${d.c} [O18.6]`);
        if(!d.r1&&dd!==d.c&&C.ALLHEX.includes(d.to)&&dd<d.c)viol('DEV-MISS2',`fallo: línea recta debe dar ${d.c} hexes, da ${dd}`);}
   if(!C.ALLHEX.includes(d.to))viol('DEV-OFF','destino fuera del mapa en evento de impacto '+d.to);}
  else if(t==='impact'){hit('IMP');
   if(d.area.length>7||!d.area.includes(d.center))viol('IMP-AREA','área≠7 hexes con centro '+d.area.join(','));
   for(const x of d.area)if(dist(d.center,x)>1)viol('IMP-AREA',`hex ${x} a ${dist(d.center,x)} del centro`);
   if(!d.units.length&&!d.fortPre)viol('IMP-EMPTY','Tirada de Impacto en hex vacío sin fortificación [O18.7]');
   if(o.imp.has(d.x))viol('IMP-DUP','dos Tiradas de Impacto en '+d.x+' en la misma barrera [O18.7]');o.imp.add(d.x);
   if(d.roll<2||d.roll>12)viol('IMP-DICE','tirada '+d.roll);
   const fpx=o.arty&&o.arty.fp;if(fpx&&!g.sc.ssr.prf&&!g.sc.ssr.p47){const w=(g.B.h[d.x].t==='Woods'?2:0)-(g.sc.ssr.beachhead&&d.beach?2:0);if(g.sc.ssr.beachhead&&d.beach)skip('IMP-beachhead(-2 escenario)');if(d.fp!==fpx&&!/beachhead|artyFP/.test(Object.keys(g.sc.ssr).join()))viol('IMP-FP',`PF impacto ${d.fp} ≠ PF radio ${fpx}`);if(d.tot!==d.fp+d.roll+w)viol('IMP-TOT',`total ${d.tot} ≠ ${d.fp}+${d.roll}+${w} [T99]`);}
   if(VUL[d.fp]!==undefined&&d.vul!==VUL[d.fp])viol('IMP-VUL',`tabla vulnerabilidad motor ${d.vul[d.fp]} ≠ ${VUL[d.fp]} para PF ${d.fp}`);
   if(d.fortPre&&['foxholes','trench','bunker','pillbox'].includes(d.fortPre)&&VUL[d.fp]!==undefined){hit('IMP-FORT');if(d.roll===VUL[d.fp])o.pend.push({x:d.x,fort:d.fortPre});}}
  else if(t==='activate'){hit('ACT');
   const mc=g.moveCtx;
   if(d.kind==='opfire'||d.op){hit('OPF-ACT');
    if(!mc||mc.side===d.s)viol('OPF-WHEN','fuego de oportunidad fuera de la Orden de Movimiento enemiga');
    for(const id of d.ids){const u=g.units[id];if(u&&!g.isHero(u)){if(o.opAct.has(id)&&!g.heroOnly)viol('OPF-REACT','unidad ya activa vuelve a activarse en la misma Orden de Movimiento '+id+' [A33.3]');}}
    for(const id of d.ids)o.opAct.add(id);}
   else{ // Mando 3.3.1.1
    if(d.ids.length>1){const L=g.units[d.ids[0]];if(!['leader'].includes(C.CAT[L.k].kind)&&!g.isHero(L))viol('CMD-LDR','activación múltiple sin líder '+L.k);else{const cmd=C.CAT[L.k].cmd||0;
      for(const id of d.ids.slice(1)){const u=g.units[id];if(C.CAT[u.k].kind==='leader')viol('CMD-LDR2','líder activado por otro líder');if(g.pS&&L.side===g.pS){hit('CMD-PARTISAN-R3.1');if(!(L.hex===u.hex||g.los(L.hex,u.hex).ok))viol('CMD-PART',`partisano ${u.k} fuera de línea de visión del líder [R3.1]`);continue;}const dd=dist(L.hex,u.hex);if(dd>cmd&&!g.sc.ssr.chatelain)viol('CMD-RAD',`${u.k} a ${dd} hexes de ${L.k} (mando ${cmd}) [3.3.1.1]`);if(u.side!==L.side)viol('CMD-SIDE','activa unidad enemiga');}hit('CMD-MULTI');}}}
  }
  else if(t==='step'){o.opN=0;}
  else if(t==='attack'){hit('ATK3');
   if(d.ctx&&d.ctx.op){hit('OPF-ATK');o.opN++;
    if(g.active===d.s)viol('OPF-WHEN2','Op Fire disparado por el jugador activo');
    if(o.opN>1)viol('OPF-MAX','más de un ataque de oportunidad por gasto de PM [A33.4]');
    if(d.ps.some(p=>p.w&&C.CAT[g.wpns[p.w].k].ord))viol('OPF-ORD','arma de Ordnance en fuego de oportunidad [A33.2]');}}
  else if(t==='pass'){hit('PASS');if(d.ordersUsed!==0)viol('PASS-ORD','descarte tras jugar órdenes [5.3]');if(d.n>d.dl)viol('PASS-CAP',`descarta ${d.n} > capacidad ${d.dl} [5.3]`);}
  else if(t==='turnend'){hit('TURNEND');
   if(d.ordersUsed>d.orders&&!g.sc.ssr.ordersByLeaders&&!g.chitOrders)viol('ORD-CAP',`órdenes usadas ${d.ordersUsed} > capacidad ${d.orders} [5.1]`);
   if(d.hand!==d.hs&&!g.over&&g.P[d.s].deck.length>0)viol('HAND',`mano ${d.hand} ≠ Tamaño de Mano ${d.hs} al terminar el turno [5.4]`);
   for(const s of ['A','L']){const m={};for(const u of g.onMap(s))m[u.hex]=(m[u.hex]||0)+fig(u);for(const h in m){let lim=g.sc.ssr.stal?99:7;if(g.sc.ssr.stal)skip('STK-stalingrad-ilimitado');const sl=g.sc.ssr.stackLim&&g.sc.ssr.stackLim[h];if(sl)lim=Math.min(lim,sl.n);if(g.sc.ssr.sherman)lim=Math.min(lim,7);if(m[h]>lim&&!g.sc.ssr.sherman&&!g.pS){if(Object.values(g.units).some(u=>u.loc==='map'&&u.hex===h&&u.side===s&&g.inMelee&&g.inMelee(h)))skip('STK-melee');else viol('STK',`${s} tiene ${m[h]} figuras en ${h} al final del turno [8.2]`);}else hit('STK-OK');}}}
  else if(t==='turnstart'){}
 }catch(e){viol('ORACLE-ERR',t+': '+e.message);}};
}
function total(g){const r={};for(const s of ['A','L']){const P=g.P[s];r[s]=P.hand.length+P.deck.length+P.disc.length;}return r;}
function postStep(g){const o=g._o;
 if(o.pend.length){for(const p of o.pend){if(g.hm[p.x]&&g.hm[p.x].fort===p.fort&&g.units&&!g.over&&!g.sc.ssr.noDestroy)viol('IMP-DESTROY',`tirada = vulnerabilidad y la fortificación ${p.fort} en ${p.x} no se destruye [O18.7]`);else hit('IMP-DESTROYED');}o.pend=[];}
 // conservación de cartas por bando
 const t=total(g);if(!o.cards0)o.cards0=t;else for(const s of ['A','L'])if(t[s]!==o.cards0[s]&&!g.sc.ssr.cardsChange){viol('CARDS',`baraja ${s}: ${t[s]} cartas ≠ ${o.cards0[s]} (conservación)`);o.cards0[s]=t[s];}
 // cartas duplicadas entre mazo/mano/descarte
 if(g.rc%50===0||!o.dupT){o.dupT=1;for(const s of ['A','L']){const P=g.P[s];const all=[...P.hand,...P.deck,...P.disc];if(new Set(all).size!==all.length&&!g.sc.ssr.dupCards)viol('CARD-DUP','carta duplicada en '+s);}}
 const mk=g.moveCtx&&g.moveCtx.ids?[...g.moveCtx.ids].sort().join():null;if(mk!==o.moveKey){o.moveKey=mk;o.opAct=new Set();o.opN=0;}
 if(g.P.A.hand.length>g.P.A.hs+2||g.P.L.hand.length>g.P.L.hs+2)viol('HAND-MAX','mano mayor que Tamaño de Mano+2');
}
if(process.env.SHARD){const [k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
let ng=0,tms=0;
for(const sid of ids){for(let s=S0;s<S0+N;s++){if(process.env.ONLY&&+process.env.ONLY!==s)continue;
 CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*13+5,{});install(g);C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();
  while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;postStep(g);}
  if(!g.over)viol('END-NONE','la partida no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,2).join(' | '));}
 tms+=Date.now()-t0;if(Date.now()-t0>20000)viol('SLOW',CUR+' '+(Date.now()-t0)+'ms');}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
