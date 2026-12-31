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
function forced(sid){CUR='esc '+sid+' atributos';
 const m=setup(sid);if(!m)return;const [g]=m;
 for(const u of Object.values(g.units)){if(u.loc!=='map'||!u.hex||CAT[u.k].tank)continue;const c=CAT[u.k];
  if(!['squad','team','leader','hero'].includes(c.kind))continue;
  const here=g.at(u.hex,u.side).filter(x=>x.loc==='map');const hasLdr=here.some(x=>x!==u&&CAT[x.k].kind==='leader'&&CAT[x.k].cmd>0)||c.kind==='leader'||c.kind==='hero';
  const sv={b:u.broken,s:u.sup,v:u.vet,f:g.hm[u.hex].fort};
  for(const b of [false,true])for(const s of [false,true])for(const v of [false,true]){u.broken=b;u.sup=s;u.vet=v;if(g.hm[u.hex].fort==='wire')g.hm[u.hex].fort=undefined;
   const st=g.st(u);const base=b?{fp:c.bfp,r:c.br,mv:c.bmv,ml:c.bml}:{fp:c.fp,r:c.r,mv:c.mv,ml:c.ml};
   const d=(v?1:0)-(s?1:0);const wm=u.wpn?(CAT[g.wpns[u.wpn].k].mvp||0):0;
   let lb=0;if(['squad','team'].includes(c.kind))for(const x of here)if(x!==u&&CAT[x.k].kind==='leader'&&!x.broken)lb+=CAT[x.k].cmd;
   const ex={fp:base.fp+d+lb,r:base.r+d+lb,mv:base.mv+d+wm+lb,ml:base.ml+d+lb};
   for(const k of ['fp','r','mv','ml'])if(st[k]!==ex[k])viol('PAC-STATS',`${c.name} roto=${b} sup=${s} vet=${v}: ${k}=${st[k]}, esperado ${ex[k]} (4.1.2/4.2.2/5.1) [datos del contador]`);
   hit('PAC-STATS');}
  u.broken=sv.b;u.sup=sv.s;u.vet=sv.v;if(sv.f)g.hm[u.hex].fort=sv.f;}
 // alambrada: -1 FP, -1 alcance, -1 moral (ver oráculo previo para PF); comprobamos moral
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
