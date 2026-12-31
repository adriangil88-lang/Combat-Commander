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
function forced(sid){CUR='esc '+sid+' emboscada';
 for(const sd of ['A','L'])for(const ncards of [0,1,2]){const m=setup(sid);if(!m)return;const [g]=m;const s=sd,o=OT(s);
  const cs=cardsOf('ambush',g.P[s].nat);if(!cs.length){skip('PAC-AMBUSH(bando sin cartas Emboscada)');continue;}
  const e=g.onMap(o).filter(u=>u.hex&&!CAT[u.k].tank),u=g.onMap(s).find(x=>x.hex&&!CAT[x.k].tank);if(e.length<1||!u){skip('PAC-AMBUSH(sin unidades)');continue;}
  const hx=e[0].hex;g.place(u,hx);g.P[s].hand=cs.slice(0,ncards);g.P[o].hand=[];const nEn=g.at(hx,o).length;
  const br=[];const ob=g.breakUnit;g.breakUnit=function*(x,why){if(why==='emboscada')br.push([x.side,x.id]);return yield* ob.call(this,x,why);};
  let asked=0;try{driveAns(g,g.melee(hx),{ambush:q=>{asked++;return 'yes';},ambushVictim:q=>{if(q.side!==o)viol('PAC-AMBUSH','la víctima la elige el bando equivocado [A33]');return q.opts[0].v;}});}catch(err){viol('ORACLE-ERR',err.message);}
  g.breakUnit=ob;
  const exp=Math.min(ncards,nEn);
  const amb=br.filter(x=>x[0]===o).length;
  if(br.some(x=>x[0]!==o))viol('PAC-AMBUSH','se daña una unidad del que juega la Emboscada [A33]');
  if(amb<exp&&nEn>=ncards)viol('PAC-AMBUSH',`${ncards} Emboscada(s) y solo ${amb} daños al rival [A33]`);
  if(amb>ncards)viol('PAC-AMBUSH','más daños que Emboscadas jugadas');
  if(ncards===0&&asked)viol('PAC-AMBUSH','se ofrece sin carta');
  if(ncards>0&&!asked)viol('PAC-AMBUSH','no se ofrece con carta en mano');
  if(ncards>0&&asked&&amb>=exp)hit('PAC-AMBUSH-'+ncards);}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
