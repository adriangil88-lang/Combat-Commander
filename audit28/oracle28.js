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
function forced(sid){CUR='esc '+sid+' deploy';
 const mk=()=>{const m=setup(sid);if(!m)return null;const [g]=m;g.noInit=true;return g;};
 for(const combo of [[],['sup'],['vet'],['wpn'],['sup','vet'],['sup','vet','wpn']]){for(const split of [false,true]){if(combo.length<2&&split)continue;
  const g=mk();if(!g)return;const s='L';const q=g.onMap(s).find(u=>u.hex&&CAT[u.k].kind==='squad'&&!CAT[u.k].tank&&!u.wpn);if(!q){skip('PAC-EV56(sin pelotón)');continue;}
  const hx=q.hex;q.broken=combo.length%2===1;if(combo.includes('sup'))q.sup=true;if(combo.includes('vet'))q.vet=true;let w=null;if(combo.includes('wpn')){const k=Object.keys(CAT).find(x=>x.startsWith(g.P[s].nat+':')&&CAT[x].kind==='weapon');w=g.newWpn(k,s);w.unit=q.id;q.wpn=w.id;w.loc='unit';}
  const was=q.broken;runEv(g,s,'deploy',{evUnit:x=>q.id,deployMk:x=>split?'other':'same'});
  const ts=Object.values(g.units).filter(u=>u.loc==='map'&&u.hex===hx&&u.deployedFrom===undefined&&q.deployedInto&&q.deployedInto.includes(u.id));
  if(!q.deployedInto){viol('PAC-EV56','Desdoblar no se ejecutó');continue;}
  const T=q.deployedInto.map(id=>g.units[id]);
  if(T.length!==2||T.some(u=>CAT[u.k].kind!=='team'||u.hex!==hx||u.loc!=='map'))viol('PAC-EV56','el pelotón no se sustituye por dos dotaciones en su hex [E56]');
  else if(T.some(u=>u.broken!==was))viol('PAC-EV56','las dotaciones deben entrar dañadas solo si el pelotón lo estaba [E56]');
  else{const cnt=(f)=>T.filter(f).length;let bad=null;
   if(combo.includes('sup')&&cnt(u=>u.sup)!==1)bad='supresión en una sola dotación';
   if(combo.includes('vet')&&cnt(u=>u.vet)!==1)bad='veterano en una sola dotación';
   if(combo.includes('wpn')&&cnt(u=>u.wpn)!==1)bad='arma en una sola dotación';
   if(combo.length>=2){const holders=combo.map(m=>T.findIndex(u=>m==='sup'?u.sup:m==='vet'?u.vet:u.wpn));const together=holders.every(x=>x===holders[0]);if(together===split)bad='reparto de marcadores no respeta la elección del dueño';}
   if(q.loc==='map')bad='el pelotón original sigue en el mapa';
   if(bad)viol('PAC-EV56',bad+' [E56/4.2.1]');else hit('PAC-EV56-'+combo.join('+')+(split?'-reparto':''));}}}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
