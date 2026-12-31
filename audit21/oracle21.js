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
function forced(sid){CUR='esc '+sid+' fuego sostenido';
 for(const sd of ['A','L'])for(const dbl of [true,false])for(const N of [1,2]){const m=setup(sid);if(!m)return;const [g]=m;const s=sd,o=OT(s);
  const cs=cardsOf('sustain fire',g.P[s].nat);if(cs.length<N){skip('PAC-SUSTAIN(sin cartas)');continue;}
  const w=Object.values(g.wpns).find(x=>x.unit&&g.units[x.unit]&&g.units[x.unit].side===s&&g.units[x.unit].loc==='map'&&g.units[x.unit].hex&&CAT[x.k].mg&&!CAT[x.k].mortar&&!x.broken);
  const en=g.onMap(o).find(x=>x.hex);if(!w||!en){skip('PAC-SUSTAIN(sin MG/mortero o enemigo)');continue;}
  g.noInit=true;g.P[s].hand=cs.slice(0,N);g.P[o].hand=[];
  const dcard=Object.entries(C.CARDS).find(([k,v])=>v.nat===g.P[s].nat&&v.w===v.c&&!v.tr),ncard=Object.entries(C.CARDS).find(([k,v])=>v.nat===g.P[s].nat&&v.w!==v.c&&!v.tr&&v.w+v.c>=7);
  g.P[s].deck.push((dbl?dcard:ncard)[0]);
  let played=0;let gfp=null;const ogf=g.groupFP;g.groupFP=function(){const r=ogf.apply(this,arguments);gfp=r;return r;};
  const ob=g.breakWpn;const evs=[];g.breakWpn=function(x,why){if(/sostenido/.test(why||''))evs.push(x.id);return ob.apply(this,arguments);};
  try{driveAns(g,g.fireAttack(s,[{u:w.unit,w:w.id}],[en.hex],{}),{fireActs:q=>{const op=q.opts.find(x=>x.act==='sustain fire');if(op&&played<N){played++;return op.v;}return 'no';},init:q=>'no'});}catch(e){viol('ORACLE-ERR',e.message);}
  g.breakWpn=ob;g.groupFP=ogf;
  if(played<N){skip('PAC-SUSTAIN(fuego no ofrecido: objetivo/arma no válidos en este escenario)');continue;}
  {const lg=g.log.filter(x=>/^Ataque: PF /.test(x.t)).pop();if(lg&&gfp){const pf=+lg.t.match(/PF (-?\d+)/)[1];const ex=gfp.fp+2*N-(gfp.night||0);if(pf!==ex)viol('PAC-SUSTAIN-FP',`PF final ${pf}, esperada ${ex} (base ${gfp.fp} +2 por Fuego sostenido) [A48]`);else hit('PAC-SUSTAIN-FP-ok');}else skip('PAC-SUSTAIN-FP(sin línea de ataque)');}
  const exp=dbl?N:0;
  if(evs.length!==exp)viol('PAC-SUSTAIN',`${N} Fuego(s) sostenido(s), dobles=${dbl}: ${evs.length} averías, esperadas ${exp} (acumulable: se avería y se elimina) [A48]`);
  else{const eliminated=w.loc==='cas'||!w.unit;if(dbl&&N===2&&!eliminated&&!/Fire|jam/.test(''))viol('PAC-SUSTAIN','con 2 Fuegos sostenidos y dobles el arma debe eliminarse [A48]');if(dbl&&N===1&&!w.broken&&w.loc==='unit')viol('PAC-SUSTAIN','con dobles el arma no se avería [A48]');if(!dbl&&(w.broken||w.loc!=='unit'))viol('PAC-SUSTAIN','sin dobles el arma sufre daño [A48]');hit('PAC-SUSTAIN-'+(dbl?'dobles':'normal')+N);}
 }
}

function forcedHidden(sid){CUR='esc '+sid+' unidad oculta';
 for(const sd of ['A','L']){for(let col=2;col<=12;col++){const m=setup(sid);if(!m)return;const [g]=m;const s=sd;
  const opts=g.supportOpts(s,col,'hidden');
  for(const [k] of opts){if(k.startsWith('Radio')||k.startsWith('Sighting'))viol('PAC-HIDDENUNIT',`columna ${col}: la tabla ofrece «${k}», que no es una unidad [A43.6b]`);}
  hit('PAC-HIDDENUNIT-opts');}
  // colocación
  const m=setup(sid);if(!m)return;const [g]=m;const s=sd;const dh=new Set(g.deployHexes(s,{}));
  const n0=Object.values(g.units).filter(u=>u.side===s&&u.loc==='map').length;let placed=null;const op=g.place;g.place=function(u,h){if(u.side===s&&!placed)placed=h;return op.apply(this,arguments);};
  const dcard=Object.entries(C.CARDS).find(([k,v])=>v.nat===g.P[s].nat&&v.w+v.c===7&&!v.tr);g.P[s].deck.push(dcard[0]);g.noInit=true;
  try{driveAns(g,g.supportItem(s,'hidden'),{support:q=>q.opts[0].v,supportHex:q=>q.opts[q.opts.length-1].v});}catch(e){viol('ORACLE-ERR',e.message);}g.place=op;
  const n1=Object.values(g.units).filter(u=>u.side===s&&u.loc==='map').length;
  if(n1>n0){if(!dh.has(placed))viol('PAC-HIDDENUNIT',`colocada en ${placed}, fuera del área de despliegue original [A43.6c]`);if(g.hexCover&&g.hexCover(placed)<1)viol('PAC-HIDDENUNIT',`colocada en ${placed} con Cobertura <1 [A43.6c]`);if(g.at(placed).filter(u=>u.side!==s||true).length>1)viol('PAC-HIDDENUNIT',`colocada en hex con otras unidades ${placed} [A43.6c]`);else hit('PAC-HIDDENUNIT-colocada');}
  else skip('PAC-HIDDENUNIT(sin colocación: columna/hex no disponible en este escenario)');
 }}
for(const sid of ids.slice(0,10)){try{forcedHidden(sid);}catch(e){viol('ORACLE-ERR','hidden '+e.stack.split('\n').slice(0,3).join(' | '));}}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
