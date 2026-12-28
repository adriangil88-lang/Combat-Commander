// Oráculo independiente nº12 — Combat Commander: PACIFIC (reglamento CC:P, audit2/src_text/pac_raw.txt).
// Sin hooks en el motor: se envuelven métodos del prototipo desde fuera.  Uso: node audit12/oracle12.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||2,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const CAT=C.CAT,P=C.Game.prototype;
const HAND={attack:6,banzai:3,defend:4,invader:7,recon:5}; // 17: tamaños de mano por postura
// ---- envolturas (no cambian el comportamiento) ----
const oElim=P.eliminate;
P.eliminate=function*(u,noVP){const g=this;let pre=null;
 try{const c=CAT[u.k];pre={s:u.side,kind:c.kind,cmd:c.cmd||0,tank:!!c.tank,vpx:g.vpx,cas:g.P[u.side].cas.length,hex:u.hex,wpn:u.wpn,time:g.time,
  nat:g.P[u.side].nat,posture:g.P[u.side].posture,k:u.k,double:g.chitDouble('X',u.side==='A'?'L':'A'),pS:g.pS,hl:!!(g.sc.ssr.heroPool),brk:u.broken};}catch(e){}
 yield* oElim.call(this,u,noVP);
 try{if(!pre||noVP)return;const c=CAT[u.k];const sgn=pre.s==='A'?-1:1; // PV al rival: A suma +, L suma −
  const got=(g.vpx-pre.vpx)*sgn;
  if(pre.tank||pre.pS||pre.double||g.sc.ssr.zeroVP){skip('PAC-VP(tanque / chit X / partisanos / regla de escenario)');}
  else{let exp=pre.kind==='squad'?2:pre.kind==='team'?1:pre.kind==='hero'?0:pre.kind==='leader'?1+pre.cmd:null;
   if(exp===null)skip('PAC-VP(tipo '+pre.kind+')');
   else{if(got!==exp)viol('PAC-VP',`eliminar ${pre.k} (${pre.kind}, mando ${pre.cmd}) da ${got} PV; la regla 14.1 da ${exp}`);else hit('PAC-VP-'+pre.kind);}}
  // 11.2 / 17.2c: Banzai → la unidad va a la siguiente casilla del marcador de tiempo, no a la pista de bajas
  if(pre.kind!=='hero'&&!pre.tank){
   if(pre.posture==='banzai'&&pre.nat==='J'){hit('PAC-BANZAI-ELIM');
    if(u.loc!=='time'||u.slot!==Math.min(12,pre.time+1))viol('PAC-BANZAI-ELIM',`${pre.k} eliminada en Banzai: loc=${u.loc} slot=${u.slot}; debe ir a la casilla ${pre.time+1} del Tiempo [17.2c]`);
    if(g.P[pre.s].cas.length>pre.cas)viol('PAC-BANZAI-ELIM',`${pre.k} eliminada en Banzai fue a la pista de bajas [17.2c]`);}
   else{if(g.P[pre.s].cas.length!==pre.cas+1&&!g.sc.ssr.heroPool)viol('PAC-CAS',`${pre.k} no entra en la pista de bajas [11.2]`);else hit('PAC-CAS');}}
 }catch(e){viol('ORACLE-ERR','eliminate: '+e.stack.split('\n').slice(0,2).join(' | '));}};
const oAdd=P.addVP;let DEFC=null;
P.addVP=function(sd,n,why){if(DEFC&&why==='defensor, avance del tiempo'&&n===1)DEFC.push(sd);return oAdd.call(this,sd,n,why);};
const oTA=P.timeAdvance;
P.timeAdvance=function*(s,why){const g=this;const post={A:g.P.A.posture,L:g.P.L.posture};const saved=DEFC;DEFC=[];
 let ended=false;try{yield* oTA.call(this,s,why);}catch(e){ended=true;throw e;}finally{
  try{if(ended){skip('PAC-DEFVP(la partida termina durante el avance: muerte súbita o fin del marcador)');}else{const exp=['A','L'].filter(x=>post[x]==='defend').sort().join(''),got=DEFC.slice().sort().join('');
   if(exp!==got&&!g.over)viol('PAC-DEFVP',`avance del tiempo: PV de defensor a «${got}» ≠ «${exp}» (Defensor +1 en cada avance [17.3c])`);else hit('PAC-DEFVP');}}catch(e){}DEFC=saved;}};
// 19: la melé solo se resuelve al inicio del turno del jugador aliado
const oMel=P.melee;
P.melee=function*(...a){const g=this;try{const act=g.active;const nat=g.P[act]&&g.P[act].nat;
  if(!g.meleeNow)viol('PAC-MELEE',`melé resuelta fuera del inicio del turno aliado (meleeNow=${g.meleeNow}) [19.2]`);
  else if(nat==='J')viol('PAC-MELEE','melé resuelta durante el turno japonés [19.2]');else hit('PAC-MELEE');}catch(e){}
 return yield* oMel.apply(this,a);};
// ---- estáticos ----
function statics(g){
 for(const k in CAT){const c=CAT[k];if(!/^[JUCDB]:/.test(k)&&!c.kind)continue;
  const exp=c.kind==='squad'?4:c.kind==='team'?2:c.kind==='leader'?1:null;
  if(exp!==null&&c.fig!==exp&&!c.tank)viol('PAC-FIG',`${k}: ${c.kind} con ${c.fig} figuras (la regla 15.2.1 dice ${exp})`);else if(exp!==null)hit('PAC-FIG');}
 for(const x of ['A','L']){const po=g.P[x].posture;if(!HAND[po])viol('PAC-POST','postura desconocida '+po);else if(g.P[x].hs!==HAND[po]&&!g.sc.ssr.handSize)viol('PAC-HAND',`mano ${g.P[x].hs} ≠ ${HAND[po]} para postura ${po} [17]`);else hit('PAC-HAND');}
 if(g.P.A.nat==='J'&&g.P.A.surr!==Infinity)viol('PAC-SURR','Japón tiene nivel de rendición '+g.P.A.surr+' [11.2]');
}
// T81.2/T89.1/T94/T98/T99: coste de movimiento por hex (infantería, sin enemigos ni fortificaciones ni reglas de escenario)
function moveStatic(g){const ss=g.sc.ssr;if(Object.keys(ss).length>6){skip('PAC-MOVE(escenario con muchas reglas especiales)');return;}
 const nk=Object.keys(CAT).find(k=>CAT[k].kind==='squad'&&/^J:/.test(k));const u={id:'dummy',k:nk,side:'A',loc:'map',hex:'A1',broken:false,sup:false};
 const lv=h=>g.B.lv(h);
 for(const a of C.ALLHEX){if(g.impass(a))continue;for(const b of C.NB[a]){if(g.impass(b))continue;const tb=g.B.h[b];if(tb.bridge||g.B.h[a].bridge||g.hm[b].fort||g.hm[a].fort)continue;
   const T=C.TER[tb.t];if(!T||T.barrier)continue;
   const lk=g.B.link(a,b);let exp=lk?1:T.mv;const dl=lv(b)-lv(a);if(dl>0&&!g.isWater(b))exp+=dl;
   let got;try{got=g.moveCost([u],a,b);}catch(e){continue;}
   if(!isFinite(got))continue;
   if(lk)hit('PAC-MOVE-LINK');if(dl>0)hit('PAC-MOVE-UPHILL');
   if(got!==exp)viol('PAC-MOVE',`${a}→${b} (${tb.t}${lk?'+'+lk:''}, nivel ${lv(a)}→${lv(b)}): coste ${got} ≠ ${exp} [T81.2, T89.1: +1 por nivel]`);else hit('PAC-MOVE');}}}
// ---- por decisión ----
function perDecision(g,d){
 // 15.2: apilamiento por hex (amigo + enemigo); penalización de Cobertura = −1 por figura sobre 7
 const hexes=new Set();for(const s of ['A','L'])for(const u of g.onMap(s))hexes.add(u.hex);
 for(const h of hexes){const f=g.figIn(h,'A')+g.figIn(h,'L');
  const real=[...g.at(h,'A'),...g.at(h,'L')].reduce((a,u)=>a+(CAT[u.k].fig||1),0);if(real!==f)viol('PAC-STACK-FIG','figIn '+f+' ≠ suma '+real);
  if(f>7){hit('PAC-STACK-OVER');const t=g.B.h[h];if(g.hm[h].fort||g.hm[h].cave||[...g.at(h,'A'),...g.at(h,'L')].some(u=>CAT[u.k].tank||u.cave)||g.sc.ssr.coverBase){skip('PAC-STACK-COVER(hex con fortificación/cueva/carro/regla de escenario)');continue;}
   const base=g.B.h[h].bridge?1:C.TER[t.t].cv;const exp=base-(f-7);const got=g.hexCover(h);
   if(got!==exp)viol('PAC-STACK-COVER',`hex ${h} con ${f} figuras: Cobertura ${got} ≠ ${exp} (base ${base} − ${f-7}) [15.2.2, T81.3.2]`);else hit('PAC-STACK-COVER');}}
 if(d.kind==='overDeploy'||d.kind==='overstack'||/Apilamiento/.test(d.prompt||''))viol('PAC-STACK-ENF','el motor obliga a eliminar/desdoblar por apilamiento durante la partida (en CC:P solo hay penalización de Cobertura) [15.2]');
 if(d.kind==='main'){const s=d.side,po=g.P[s].posture,nat=g.P[s].nat;
  for(const o of d.opts){if(!/^o:/.test(o.v))continue;const lab=o.label;
   if(/^Carga/.test(lab)&&!o.disabled){hit('PAC-CHARGE-OFR');if(po!=='banzai'||nat!=='J')viol('PAC-CHARGE',`Carga ofrecida con postura ${po} / nación ${nat} [O25, 17.2b]`);}
   if(/^Infiltrar/.test(lab)&&!o.disabled){hit('PAC-INFIL-OFR');if(nat!=='J')viol('PAC-INFIL','Infiltrar ofrecido a '+nat+' [O28]');}
   if(/^Reconocer/.test(lab)&&!o.disabled){hit('PAC-RECON-OFR');const L=g.reconLeaders?g.reconLeaders(s):[];
    const ok=g.onMap(s).some(u=>g.isLeader(u)&&!u.broken&&!u.sup&&g.onMap(s==='A'?'L':'A').some(e=>g.los(u.hex,e.hex).ok));if(!ok)viol('PAC-RECON','Reconocer ofrecido sin líder sin romper/suprimir con LDV a un enemigo [O30]');}
   if(/Recuperar|Retirada|Rout|Recover/i.test(lab))viol('PAC-DELETED','orden eliminada en CC:P ofrecida: '+lab+' [Recover/Rout no existen]');
   if(o.disabled)hit('PAC-ORD-OFF');}
  if(g.P[s].hand.length>g.P[s].hs)viol('PAC-HAND',`mano ${g.P[s].hand.length} > ${g.P[s].hs} [17]`);}
 if(d.kind==='revive'){const m=/te quedan (\d+)/.exec(d.prompt||'');if(m&&(+m[1]<1||+m[1]>5))viol('PAC-REVIVE','puntos de reanimación '+m[1]+' fuera de 1–5 [O31]');else hit('PAC-REVIVE');}
}
function stackTest(sid){CUR='esc '+sid+' stackTest';const g=new C.Game(sid,7,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;
 while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}if(!d)return;
 const sq=g.onMap(d.side).filter(u=>CAT[u.k].kind==='squad');if(sq.length<3){skip('PAC-STACK-TEST(menos de 3 escuadras)');return;}
 const h=sq[0].hex;for(const u of sq.slice(0,3))g.place(u,h);const f=g.figIn(h,d.side);
 const it=g.stacking();const r=it.next();
 if(r.done===false&&r.value&&r.value.kind)viol('PAC-STACK-ENF',`con ${f} figuras en ${h} el motor pide eliminar/desdoblar (${r.value.kind}) [15.2: solo penalización de Cobertura]`);else hit('PAC-STACK-ENF-OK');
 const alive=sq.slice(0,3).every(u=>u.loc==='map');if(!alive)viol('PAC-STACK-ENF','unidades eliminadas por apilamiento');}
let ng=0,tms=0;if(process.env.STACKT||true){for(const sid of ids.slice(0,6)){try{stackTest(sid);}catch(e){viol('ORACLE-ERR','stackTest '+e.message);}}}if(process.env.STATIC){for(const sid of ids){CUR='esc '+sid;const g=new C.Game(sid,5,{});statics(g);moveStatic(g);}console.log(JSON.stringify({coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));process.exit(0);}
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*17+3,{});statics(g);moveStatic(g);C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();
  while(d&&n<12000){perDecision(g,d);d=g.step(C.AI.decide(g,d));n++;}
  if(d){const k={};for(let i=0;i<80&&d;i++){const kk=d.kind+':'+d.side+':'+(d.prompt||'').slice(0,60);k[kk]=(k[kk]||0)+1;d=g.step(C.AI.decide(g,d));}viol('END-NONE','la partida no termina (turno '+g.turnNo+', tiempo '+g.time+'); últimas decisiones '+JSON.stringify(k));}ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}
 tms+=Date.now()-t0;console.error(CUR,n,Date.now()-t0,"ms");}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
