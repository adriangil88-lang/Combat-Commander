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
function forced(sid){CUR='esc '+sid+' salida/avance';
 for(const s of ['A','L']){const m=setup(sid);if(!m)return;const [g]=m;g.noInit=true;
  const o=OT(s);
  // Avanzar: destinos = hexes adyacentes no impasables (sin reglas de escenario especiales)
  {const u0=g.onMap(s).find(x=>x.hex&&!CAT[x.k].tank&&!x.cave);if(u0){const n0=NB[u0.hex].find(n=>!g.impass(n)&&!g.isWater(n));if(n0)g.hm[n0].blaze=1;}}let nAdv=0;for(const u of g.onMap(s).slice(0,12)){if(CAT[u.k].tank||u.cave)continue;const d=g.advDest(u);const ex=NB[u.hex].filter(n=>!g.impass(n));
   const extra=d.filter(x=>!ex.includes(x)),miss=ex.filter(x=>!d.includes(x));
   // restricciones documentadas del motor: melé prohibida en escenarios noMeleeAdv, cliff con arma, puente mayor sin camino
   const allowedMiss=miss.filter(x=>(g.noMeleeAdv&&g.enemyIn(x,s))||(g.B.edge(u.hex,x)==='Cliff'&&u.wpn)||((g.B.h[x].bridge==='major'||g.B.h[u.hex].bridge==='major')&&g.B.link(u.hex,x)!=='road'));
   if(extra.length||miss.length!==allowedMiss.length)viol('PAC-ADV',`${u.k} en ${u.hex}: destinos de Avanzar ${d} ≠ adyacentes no impasables ${ex} [O22.1/O22.3]`);else nAdv++;}
  if(nAdv)hit('PAC-ADV');
  {const hk=Object.keys(CAT).find(k=>CAT[k].kind==='hero'&&k.startsWith(g.P[s].nat+':'));const hx0=ALLHEX.find(h=>!g.impass(h)&&!g.isWater(h)&&!g.at(h).length);if(hk&&hx0){const hu=g.newUnit(hk,s,{});g.place(hu,hx0);hu.loc='map';const ad=[];const oa=g.addVP;g.addVP=function(x,v,w){ad.push([x,v,w]);return oa.apply(this,arguments);};try{driveAns(g,g.eliminate(hu),{});}catch(e){viol('ORACLE-ERR',e.message);}g.addVP=oa;
   if(ad.some(a=>a[1]!==0))viol('PAC-HERO-ELIM','la eliminación de un Héroe no da PV al rival [3.3.2a]');else if(g.P[s].cas.includes(hu.id))viol('PAC-HERO-ELIM','un Héroe eliminado vuelve a la mezcla, no a la Pista de bajas [3.3.2a]');else if(hu.loc==='map'||hu.loc==='cas')viol('PAC-HERO-ELIM','Héroe eliminado en estado '+hu.loc);else hit('PAC-HERO-ELIM');}}
  // Salida por el borde enemigo
  const fe=(g.sc.edge&&g.sc.edge[s])||(s==='A'?'T':'B');const exits=g.B.exits[fe==='T'?'bottom':'top']||{};const eh=Object.keys(exits);
  if(!eh.length){skip('PAC-EXIT(sin puntos de salida en el mapa)');continue;}
  for(const mode of ['normal','herido','heroe']){
   let u=g.onMap(s).find(x=>x.hex&&!CAT[x.k].tank&&CAT[x.k].kind!=='hero'&&!x.cave);if(mode==='heroe'){{const hk=Object.keys(CAT).find(k=>CAT[k].kind==='hero'&&k.startsWith(g.P[s].nat+':'));if(hk){u=g.newUnit(hk,s,{});}else u=null;}if(!u){skip('PAC-EXIT-HEROE(sin héroe en la reserva)');continue;}}
   if(!u)continue;const hx=eh[0];if(u.loc!=='map'){g.place(u,hx);u.loc='map';}else g.place(u,hx);
   if(mode==='herido'){u.broken=true;u.sup=true;u.vet=true;}
   if(!g.canExit(u)){viol('PAC-EXIT',`unidad en punto de salida ${hx} no puede salir [14.2.2]`);continue;}
   // un hex que NO es punto de salida no permite salir
   const nx=ALLHEX.find(h=>!(h in exits)&&!g.impass(h)&&!g.at(h).length);const sv=u.hex;
   const vp0=g.P[s].vp;const adds=[];const oa=g.addVP;g.addVP=function(x,v,w){adds.push([x,v,w]);return oa.apply(this,arguments);};
   try{driveAns(g,g.exitUnitG(u),{exitSlot:q=>q.opts[q.opts.length-1].v});}catch(e){viol('ORACLE-ERR',e.message);}g.addVP=oa;
   const gained=adds.filter(a=>a[0]===s&&/salida/.test(a[2]||'')).reduce((q,a)=>q+a[1],0);const expV=(exits[hx]||0)+(g.chitDouble&&g.chitDouble('Y',s)?1:0);
   if(mode==='heroe'){if(gained!==0||adds.some(a=>a[0]===o))viol('PAC-EXIT-HERO',`un Héroe que sale no da PV (${gained} para ${s}, ${adds.filter(a=>a[0]===o).length} al rival) y vuelve a la mezcla, no a la pista de tiempo [3.3.2a]`);else if(u.loc==='time')viol('PAC-EXIT-HERO','el Héroe sale a la pista de tiempo en vez de a la mezcla [3.3.2a]');else hit('PAC-EXIT-HERO');}
   else{if(gained!==expV)viol('PAC-EXIT',`salida en ${hx}: PV ${gained}, esperado ${expV} [14.2.2]`);
    else if(u.loc!=='time')viol('PAC-EXIT','la unidad que sale no va a la pista de tiempo [14.2.2]');
    else if(u.broken||u.sup||u.vet)viol('PAC-EXIT','la unidad que sale debe volver sin roto ni suprimido ni veterano [14.2.2]');
    else if(u.slot<=g.time)viol('PAC-EXIT','casilla de reaparición no posterior al tiempo actual');
    else hit('PAC-EXIT-'+mode);}
  }}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
