// Oráculo nº18 — Pacific: acciones A32–A48 (cobertura de cartas, Cortina de humo A47, Sin cuartel A46, Demoliciones A38, Puntería A45, Emboscada A33, Heridas leves A44, Unidad oculta A43.6)
// Uso: node audit18/oracle18.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');const fs=require('fs');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?2:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const P=C.Game.prototype,CAT=C.CAT,NB=C.NB,ALLHEX=C.ALLHEX;const OT=s=>s==='A'?'L':'A';


function setup(sid,seed){const g=new C.Game(sid,seed||13,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}return d?[g,d]:null;}
const cardsOf=(act,nat)=>Object.entries(C.CARDS).filter(([k,v])=>v.act===act&&(!nat||v.nat===nat)).map(x=>x[0]);
function driveAns(g,it,ans){let r=it.next(),k=0;while(!r.done&&k++<300){const q=r.value;let v;if(ans&&ans[q.kind]!==undefined)v=typeof ans[q.kind]==='function'?ans[q.kind](q):ans[q.kind];else v=C.AI.decide(g,q);r=it.next(v);}}
function forced(sid){CUR='esc '+sid+' posturas';
 const m=setup(sid);if(!m)return;const [g]=m;const HS={attack:6,banzai:3,defend:4,invader:7,recon:5},DL={U:5,C:4,J:3};
 const sc=C.SCEN.find(x=>x.id===sid);
 for(const s of ['A','L']){const P=g.P[s];const po=P.posture;if(!HS[po]){viol('PAC-POSTURE',`postura desconocida ${po}`);continue;}
  const hsExp=(sc.ssr&&sc.ssr.handSize&&sc.ssr.handSize[s])||HS[po];if(P.hs!==hsExp)viol('PAC-POSTURE',`${s} ${po}: mano ${P.hs}, esperada ${hsExp} [17]`);else hit('PAC-POSTURE-mano');
  const dlExp=(sc.ssr&&sc.ssr.discard&&sc.ssr.discard[s])||(sc.ssr&&sc.ssr.nightBP?2:DL[P.nat]);if(P.dl!==undefined&&P.dl!==dlExp)viol('PAC-DISCARD',`${s} (${P.nat}): límite de descarte ${P.dl}, esperado ${dlExp} [12.3]`);else hit('PAC-DISCARD');}
 // PV del defensor en cada avance del tiempo (13.1.2c): solo el Defensor, +1
 for(const po of [['defend','attack'],['attack','defend'],['attack','attack']]){const m2=setup(sid);if(!m2)return;const [h]=m2;h.P.A.posture=po[0];h.P.L.posture=po[1];h.noInit=true;
  const calls=[];const oa=h.addVP;h.addVP=function(x,v,why){calls.push([x,v,why]);return oa.apply(this,arguments);};h.time=Math.min(h.time,5);
  try{driveAns(h,h.timeAdvance('A','oráculo'),{});}catch(e){if(!/GameOver/.test(e.constructor.name))viol('ORACLE-ERR',e.message);}
  h.addVP=oa;const dv=calls.filter(c=>/defensor/.test(c[2]));const exp=['A','L'].filter((x,k)=>po[k]==='defend');
  if(dv.length!==exp.length||dv.some(c=>c[1]!==1||!exp.includes(c[0])))viol('PAC-DEFVP',`posturas ${po}: PV de defensor ${JSON.stringify(dv)} esperado 1 PV a ${exp} [13.1.2c]`);else hit('PAC-DEFVP');}
 // Minas / Alambrada ocultas A43.2 / A43.7 (ejecutado)
 for(const kind of ['hidden mines','hidden wire'])for(const variant of ['normal','agua','fortificado','atacante','ya-presente']){
  const m3=setup(sid);if(!m3)return;const [k]=m3;const mv='A',df='L';const card=cardsOf(kind,k.P[df].nat)[0];if(!card){skip('PAC-HIDDENFORT(bando sin carta)');continue;}
  const us=k.onMap(mv).find(x=>x.hex&&!CAT[x.k].tank);if(!us){continue;}
  let h=ALLHEX.find(x=>!k.isWater(x)&&!k.impass(x)&&!k.at(x).length&&!k.hm[x].fort);if(!h)continue;
  if(variant==='agua'){h=ALLHEX.find(x=>k.isWater(x));if(!h){skip('PAC-HIDDENFORT(sin agua)');continue;}}
  if(variant==='fortificado')k.hm[h].fort='foxholes';
  k.P[df].posture=variant==='atacante'?'attack':'defend';k.P[df].hand=[card];k.noInit=true;
  let present=null;if(variant==='ya-presente'){present=k.onMap(mv).find(x=>x!==us&&x.hex);if(!present){continue;}k.place(present,h);}
  k.place(us,h);const mover=[us];let asked=false,att=null;const om=k.mineAttack;k.mineAttack=function*(units,hx){att=units.map(x=>x.id);return;};
  const grp={us:mover,spent:0,road:false,stop:false};
  try{driveAns(k,k.reactToMove(mv,grp,h,{},false),{hiddenFort:q=>{asked=true;return kind==='hidden mines'?'hm':'hw';}});}catch(e){viol('ORACLE-ERR','react '+e.message);}
  k.mineAttack=om;const legal=variant==='normal'||variant==='ya-presente';
  if(asked!==legal)viol('PAC-HIDDENFORT',`${kind} ${variant}: ofrecida=${asked}, esperada=${legal} [A43.2/A43.7]`);
  else if(legal){const ft=k.hm[h].fort;if(kind==='hidden mines'){if(ft!=='mines')viol('PAC-HIDDENFORT','Minas ocultas no coloca minas [A43.2]');if(!att||att.length!==1||att[0]!==us.id)viol('PAC-HIDDENFORT',`ataque de minas contra ${JSON.stringify(att)}, solo debe atacar a las unidades que entran [A43.2]`);else hit('PAC-HIDDENFORT-minas-'+variant);}else{if(ft!=='wire')viol('PAC-HIDDENFORT','Alambrada oculta no coloca alambrada [A43.7]');if(!grp.stop)viol('PAC-HIDDENFORT','la alambrada no detiene el movimiento [T-wire]');else hit('PAC-HIDDENFORT-alambre-'+variant);}}
  else hit('PAC-HIDDENFORT-NO-'+variant);
 }
 skipf('PAC-T94(el mapa Pacific no trae datos de caminos: ningún hex ni enlace es camino; la regla T94 no puede ejecutarse ni verificarse sin ellos)');
}
function skipf(m){skip(m);}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
