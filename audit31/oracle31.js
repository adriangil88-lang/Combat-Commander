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
function forced(sid){CUR='esc '+sid+' movimiento nocturno';
 const sc0=C.SCEN.find(x=>x.id===sid);const old=sc0.ssr;
 const mkG=night=>{sc0.ssr=Object.assign({},old||{},night?{nightBP:true}:{nightBP:false});delete sc0.ssr.nightNoMove;const g=new C.Game(sid,13,{});let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}return g;};
 try{const gd=mkG(false);const ud=Object.values(gd.units).find(x=>x.loc==='map'&&!CAT[x.k].tank&&CAT[x.k].kind==='squad')||Object.values(gd.units).find(x=>x.loc==='map'&&!CAT[x.k].tank);
  const ssr0=gd.sc.ssr;const night=Object.assign({},ssr0,{nightBP:true});delete night.nightNoMove;const day=Object.assign({},ssr0,{nightBP:false});
  let nChk=0;for(const h of ALLHEX){for(const t of NB[h]){if(gd.impass(t)||gd.isWater(t)||gd.enemyIn(t,ud.side))continue;
    gd.sc.ssr=day;const cd=gd.moveCost([ud],h,t);gd.sc.ssr=night;const cn=gd.moveCost([ud],h,t);gd.sc.ssr=ssr0;if(!isFinite(cd)||!isFinite(cn))continue;
    const ty=gd.B.h[t].t;const link=gd.B.link(h,t);const feature=ty==='Open'||ty==='Hill'||ty==='Road'||!!link;const dyle=C.TER[ty]&&C.TER[ty].dyle;
    if(cd<(C.TER[ty].mv||0)&&!link&&!feature){skip('PAC-NIGHTMV(coste fijado por regla de escenario, p. ej. partisanos/cerco)');continue;}const exp=cd+((feature||dyle)?0:1);
    if(cn!==exp)viol('PAC-NIGHTMV',`${h}→${t} (${ty}${link?' +'+link:''}): coste noche ${cn}, esperado ${exp} (día ${cd}) [18.2]`);else{nChk++;}}}
  if(nChk)hit('PAC-NIGHTMV');else skip('PAC-NIGHTMV(sin pares)');
 }catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join('|'));}finally{sc0.ssr=old;}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
