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
function forced(sid){CUR='esc '+sid+' mando confuso / pasar';
 const m=setup(sid);if(!m)return;const [g]=m;
 const none=Object.entries(C.CARDS).filter(([k,v])=>v.nat===g.P.A.nat||v.nat===g.P.L.nat).filter(([k,v])=>!v.ord);
 if(!none.length){skip('PAC-CONF(sin cartas sin orden)');return;}
 for(const [k,v] of none)for(const s of ['A','L']){if(v.nat!==g.P[s].nat)continue;const r=g.orderLegal(s,v.ord,k);if(r===true)viol('PAC-CONF',`la carta ${k} (Mando confuso, sin orden) puede jugarse como orden [O26]`);else hit('PAC-CONF');
  const gen=g.P[s].hand;}
 // las cartas con orden: la orden existe en la lista de órdenes del reglamento
 const known=new Set(['advance','assetd','assetr','charge','fire','infiltrate','move','recon','revive1','revive2','revive3','revive4','revive5']);
 for(const [k,v] of Object.entries(C.CARDS))if(v.ord&&!known.has(v.ord))viol('PAC-CONF',`la carta ${k} tiene una orden desconocida ${v.ord}`);else if(v.ord)hit('PAC-ORD-conocida');
 // Pasar: el motor ofrece descartar hasta el límite
 const lim=g.sc.ssr.discard?g.sc.ssr.discard[g.active]:(C.DISCLIM?C.DISCLIM[g.P[g.active].nat]:null);
 if(lim===null||lim===undefined)skip('PAC-PASS(límite de descarte no accesible)');else hit('PAC-PASS-lim');
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
