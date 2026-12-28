// Oráculo nº18 — Pacific: acciones A32–A48 (cobertura de cartas, Cortina de humo A47, Sin cuartel A46, Demoliciones A38, Puntería A45, Emboscada A33, Heridas leves A44, Unidad oculta A43.6)
// Uso: node audit18/oracle18.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');const fs=require('fs');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?2:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const P=C.Game.prototype,CAT=C.CAT,NB=C.NB,ALLHEX=C.ALLHEX;const OT=s=>s==='A'?'L':'A';

const P0=C.Game.prototype;const NBr=NB;
function setup(sid,seed){const g=new C.Game(sid,seed||13,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}return d?[g,d]:null;}
const cardOf=(act,nat)=>Object.entries(C.CARDS).filter(([k,v])=>v.act===act&&(!nat||v.nat===nat)).map(x=>x[0]);
const ACTS=['marksman','sustain fire','hand grenades','crossfire','boresight','enfilade'];
function forced(sid){CUR='esc '+sid+' opciones de fuego';
 for(const sd of ['A','L']){const m=setup(sid);if(!m)return;const [g]=m;const s=sd,o=OT(s);const nat=g.P[s].nat;
  const units=g.onMap(s).filter(u=>u.hex&&!CAT[u.k].tank);const sq=units.find(u=>['squad','team'].includes(CAT[u.k].kind));if(!sq){skip('PAC-FIREOPT(sin pelotón)');continue;}
  const en=g.onMap(o).find(u=>u.hex);if(!en){skip('PAC-FIREOPT(sin enemigo)');continue;}
  const mgW=Object.values(g.wpns).find(w=>w.unit&&g.units[w.unit]&&g.units[w.unit].side===s&&g.units[w.unit].loc==='map'&&(CAT[w.k].mg||CAT[w.k].mortar));
  const bigW=Object.values(g.wpns).find(w=>w.unit&&g.units[w.unit]&&g.units[w.unit].side===s&&g.units[w.unit].loc==='map'&&CAT[w.k].fp>=5);
  const sets=[{n:'pelotón solo',ps:[{u:sq.id}]},{n:'pelotón+pelotón',ps:[{u:sq.id},{u:(units.find(x=>x!==sq&&['squad','team'].includes(CAT[x.k].kind))||sq).id}]}];
  const otW=Object.values(g.wpns).find(w=>w.unit&&g.units[w.unit]&&g.units[w.unit].side===s&&g.units[w.unit].loc==='map'&&!CAT[w.k].mg&&!CAT[w.k].mortar);if(otW)sets.push({n:'otra arma',ps:[{u:otW.unit,w:otW.id}]});else skip('PAC-FIREOPT-otra arma(escenario sin armas no MG/mortero)');
  if(mgW)sets.push({n:'arma MG/mortero',ps:[{u:mgW.unit,w:mgW.id}]});
  for(const tmode of ['enemy','adj'])for(const posture of ['defend','attack'])for(const set of sets){
   for(const act of ACTS){for(const cnat of ['J','C','U']){const cards=cardOf(act,cnat);if(!cards.length)continue;
    g.P[s].hand=[cards[0]];g.P[s].posture=posture;g.moveCtx=null;
    const tg=tmode==='enemy'?en.hex:NB[g.units[set.ps[0].u].hex][0];let adjH=false;for(const p of set.ps){const u=g.units[p.u];if(NB[u.hex].includes(tg)||u.hex===tg)adjH=true;}
    const ctx={};const opts=g.fireActionOpts(s,set.ps,[tg],{played:new Set()},ctx);const got=opts.some(x=>x.act===act);
    // esperado (de texto A35–A48)
    let exp;
    const kinds=set.ps.map(p=>p.w?'w':CAT[g.units[p.u].k].kind);
    const adjAny=set.ps.some(p=>{const u=g.units[p.u];return NB[u.hex].includes(tg);});
    if(act==='marksman')exp=set.ps.some(p=>!p.w&&['squad','team'].includes(CAT[g.units[p.u].k].kind)&&CAT[g.units[p.u].k].nat===C.CARDS[cards[0]].nat);
    else if(act==='sustain fire')exp=set.ps.some(p=>p.w&&(CAT[g.wpns[p.w].k].mg||CAT[g.wpns[p.w].k].mortar));
    else if(act==='hand grenades')exp=adjAny;
    else if(act==='crossfire')exp=false; // sin movimiento en curso
    else if(act==='boresight')exp=posture==='defend'&&set.ps.some(p=>p.w&&CAT[g.wpns[p.w].k].fp>=5);
    else if(act==='enfilade')exp=set.ps.length>=2;
    if(got!==exp)viol('PAC-FIREOPT-'+act,`${set.n}, postura ${posture}, carta ${cnat}: ofrecida=${got}, esperada=${exp}`);else hit('PAC-FIREOPT-'+act+(exp?'-SI':'-NO'));
    if(got){const op=opts.find(x=>x.act===act);const eb=act==='enfilade'?set.ps.length-1:2;if(op.bonus!==eb)viol('PAC-FIREOPT-BONUS',`${act}: bonus ${op.bonus}, esperado ${eb}`);}
   }}}}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
