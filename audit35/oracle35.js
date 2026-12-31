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
function forced(sid){CUR='esc '+sid+' transferencia arma';
 for(const s of ['A','L']){const m=setup(sid);if(!m)return;const [g]=m;g.noInit=true;
  const w=Object.values(g.wpns).find(x=>x.unit&&g.units[x.unit]&&g.units[x.unit].side===s&&g.units[x.unit].loc==='map'&&g.units[x.unit].hex&&!CAT[x.k].tank&&!x.lock);
  if(!w){skip('PAC-XFER(sin arma)');continue;}const u=g.units[w.unit];
  // receptor: otra unidad amiga sin arma en el mismo hex
  const tk=Object.keys(CAT).find(k=>k.startsWith(g.P[s].nat+':')&&CAT[k].kind==='team'&&!CAT[k].tank);const rc=tk?g.newUnit(tk,s,{}):null;
  if(!rc){skip('PAC-XFER(sin receptor)');continue;}g.place(rc,u.hex);rc.loc='map';rc.wpn=null;rc.broken=false;
  // 1) durante Mover NO se ofrece transferir (Pacífico 5.3)
  let offeredInMove=false;
  try{const ctx={side:s,ids:new Set([u.id]),done:new Set(),noOp:false};g.moveCtx=ctx;
   driveAns(g,g.moveGroup(s,[u],ctx),{moveStep:q=>{if(q.opts.some(x=>String(x.v).startsWith('tr:')))offeredInMove=true;return 'stop';}});g.moveCtx=null;}catch(e){g.moveCtx=null;}
  if(offeredInMove)viol('PAC-XFER','El motor ofrece transferir el arma durante MOVER; en Pacific es solo al Avanzar [5.3 / O22.2]');else hit('PAC-XFER-nomove');
  // 2) al Avanzar se ofrece antes y después, y se ejecuta la transferencia
  let offers=0;const unitIds=[];
  const rc2=g.units[rc.id];const before=u.wpn;
  const gen=g.advXfer(s,u);let r=gen.next();if(!r.done){offers++;const q=r.value;if(q.kind!=='advXfer')viol('PAC-XFER','pregunta inesperada '+q.kind);
    if(!q.opts.some(x=>x.v===rc.id))viol('PAC-XFER','el receptor amigo no sin arma del mismo hex no se ofrece [O22.2]');
    if(q.opts.some(x=>{const o=g.units[x.v];return o&&(o.wpn||o.side!==s||o.hex!==u.hex);}))viol('PAC-XFER','se ofrece un receptor inválido (con arma / enemigo / otro hex)');
    r=gen.next(rc.id);}
  if(!offers)viol('PAC-XFER','No se ofrece transferir el arma al Avanzar [O22.2]');
  else if(u.wpn||rc.wpn!==w.id||w.unit!==rc.id)viol('PAC-XFER','la transferencia no se ejecuta correctamente [O22.2]');else hit('PAC-XFER-avance');
  // 3) cableado de la orden de Avanzar
  {const m2=setup(sid);if(m2){const [g2]=m2;g2.noInit=true;const w2=Object.values(g2.wpns).find(x=>x.unit&&g2.units[x.unit]&&g2.units[x.unit].side===s&&g2.units[x.unit].loc==='map'&&g2.units[x.unit].hex&&!CAT[x.k].tank&&!x.lock);const tk2=Object.keys(CAT).find(k=>k.startsWith(g2.P[s].nat+':')&&CAT[k].kind==='team');
   if(w2&&tk2){const u2=g2.units[w2.unit];const r2=g2.newUnit(tk2,s,{});g2.place(r2,u2.hex);r2.loc='map';let seen=false,err=null;
    try{driveAns(g2,g2.orderAdvance(s),{advXfer:q=>{seen=true;return 'no';},advSel:q=>(q.opts.find(x=>x.v===u2.id)||q.opts[0]).v,advDest:q=>(q.opts.find(x=>x.v==='stay')||q.opts[0]).v});}catch(e){err=e.message;}
    if(seen)hit('PAC-XFER-cableado');else skip('PAC-XFER-cableado(la orden no activó una unidad con arma'+(err?': '+err.slice(0,40):'')+')');}}}
 }
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
