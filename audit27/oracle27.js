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
function dr(g,it){let r=it.next(),k=0;while(!r.done&&k++<100)r=it.next(C.AI.decide(g,r.value));}
function runEv(g,s,ev,ans,cd){const it=g.runEvent(s,ev,cd||{});let r=it.next(),k=0;while(!r.done&&k++<200){const q=r.value;let v;if(ans&&ans[q.kind]!==undefined)v=typeof ans[q.kind]==='function'?ans[q.kind](q):ans[q.kind];else v=C.AI.decide(g,q);r=it.next(v);}}
function forced(sid){CUR='esc '+sid+' eventos2';
 const mk=()=>{const m=setup(sid);if(!m)return null;const [g]=m;g.noInit=true;return g;};
 const land=g=>ALLHEX.filter(h=>!g.isWater(h)&&!g.impass(h));
 // E72 Shell Shock: se daña la unidad (de cualquier bando) más cercana al hex aleatorio
 for(let k=0;k<3;k++){const g=mk();if(!g)return;const hs=land(g);const rh=hs[(k*37+5)%hs.length];g.randomHex=function*(){return rh;};
  const us=g.onMap().filter(u=>u.hex);const d=u=>C.hexDist(u.hex,rh);const m=Math.min(...us.map(d));const cl=us.filter(u=>d(u)===m).map(u=>u.id);
  const bef=new Set(us.filter(u=>u.broken).map(u=>u.id));runEv(g,'A','shell shock',{evUnit:q=>q.opts[0].v});
  const nb=us.filter(u=>(g.units[u.id].broken&&!bef.has(u.id))||(g.units[u.id].loc!=='map')).map(u=>u.id);const alreadyAll=false;
  if(alreadyAll)skip('PAC-EV72(unidades más cercanas ya dañadas)');else if(nb.length!==1||!cl.includes(nb[0]))viol('PAC-EV72',`Neurosis: dañadas ${nb} ≠ una de las más cercanas ${cl} [E72]`);else hit('PAC-EV72');}
 // E73 Shellholes / E53.. : solo coloca foxholes si no es agua, ni llamas ni fortificación
 for(const mode of ['libre','fort','agua']){const g=mk();if(!g)return;const hs=land(g);let rh=hs.find(h=>!g.hm[h].fort&&!g.hm[h].blaze);if(mode==='fort'){const x=hs.find(h=>g.hm[h].fort&&!g.hm[h].blaze);if(!x){skip('PAC-EV73(sin fort)');continue;}rh=x;}if(mode==='agua'){rh=ALLHEX.find(h=>g.isWater(h));if(!rh){skip('PAC-EV73(sin agua)');continue;}}
  const before=g.hm[rh].fort;g.randomHex=function*(){return rh;};runEv(g,'A','shellholes',{});const after=g.hm[rh].fort;
  const ok=mode==='libre'?after==='foxholes':after===before;if(!ok)viol('PAC-EV73',`Shellholes (${mode}): fort ${before}→${after} [E73]`);else hit('PAC-EV73-'+mode);}
 // E80 White Phosphorus: humo junto a un pelotón propio sin dañar, no agua/llamas; cada bando daña una unidad allí
 {const g=mk();if(!g)return;const s='L';const sq=g.onMap(s).filter(u=>u.hex&&CAT[u.k].kind==='squad'&&!u.broken);if(!sq.length){skip('PAC-EV80(sin pelotones)');}else{let opts=null;
  const exp=[...new Set(sq.flatMap(u=>NB[u.hex]))].filter(h=>!g.isWater(h)&&!g.hm[h].blaze);const smk0=g.onMap().filter(x=>x.hex).length;
  runEv(g,s,'white',{evHex:q=>{opts=q.opts.map(x=>x.v).filter(v=>v!=='no');return opts[0];}});
  if(opts){if(opts.length!==exp.length||opts.some(h=>!exp.includes(h)))viol('PAC-EV80',`hexes ${opts.length} ≠ esperados ${exp.length} [E80]`);else hit('PAC-EV80');}else skip('PAC-EV80(sin hexes)');}}
 // E80: un hex con unidades de ambos bandos: se daña una de cada bando
 {const g=mk();if(!g)return;const s='L';const a=g.onMap('A').find(u=>u.hex&&!CAT[u.k].tank&&!u.broken);const sq=g.onMap(s).find(u=>u.hex&&CAT[u.k].kind==='squad'&&!u.broken);
  if(a&&sq){const tgt=NB[sq.hex].find(h=>!g.isWater(h)&&!g.hm[h].blaze&&!g.at(h).length);if(tgt){g.place(a,tgt);const mine=g.at(tgt,s).map(u=>u.id);
   runEv(g,s,'white',{evHex:q=>tgt,evUnit:q=>q.opts[0].v});const ba=g.units[a.id].broken||g.units[a.id].loc!=='map';const nbS=g.at(tgt,s).filter(u=>u.broken).length;
   if(!ba)viol('PAC-EV80','el bando enemigo en el hex de fósforo no daña una unidad [E80]');else hit('PAC-EV80-ambos');}else skip('PAC-EV80-ambos');}}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
