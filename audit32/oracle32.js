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
function forced(sid){CUR='esc '+sid+' radio';
 for(const sd of ['A','L'])for(let roll=2;roll<=12;roll++){const m=setup(sid);if(!m)return;const [g]=m;g.noInit=true;const s=sd,o=OT(s),P=g.P[s];
  if(P.radio||P.denied||g.isNight()){skip('PAC-RADIO(ya hay radio/denegada/noche)');continue;}
  const card=Object.entries(C.CARDS).find(([k,v])=>v.nat===P.nat&&v.w+v.c===roll&&!v.tr);if(!card){skip('PAC-RADIO(sin carta para el resultado)');continue;}
  const yr=g.sc.year?g.sc.year%100:null;const tab=(C.RADIO&&C.RADIO[P.nat]&&C.RADIO[P.nat][roll])||null;
  const av=tab?tab.filter(([k,y])=>yr===null||y.split(',').some(seg=>{const [a,b]=seg.split('-').map(Number);return yr>=a&&yr<=(b===undefined?a:b);})):null;
  if(!av){skip('PAC-RADIO(tabla no exportada por el arnés)');continue;}
  P.deck.push(card[0]);const vp0=g.P[o].vp===undefined?null:g.P[o].vp;const addv=[];const ov=g.addVP;g.addVP=function(x,v,w){addv.push([x,v,w]);return ov.apply(this,arguments);};
  let picks=null;try{driveAns(g,g.orderAsset(s,false),{assetOpt:q=>q.opts.find(x=>x.v==='comm')?'comm':q.opts[0].v,radioPick:q=>{picks=q.opts.length;return q.opts[q.opts.length-1].v;}});}catch(e){viol('ORACLE-ERR',e.message);}g.addVP=ov;
  if(!av.length){hit('PAC-RADIO-nada');continue;}
  if(av.length>1&&picks!==av.length)viol('PAC-RADIO',`resultado ${roll}: ${av.length} opciones válidas y se ofrecieron ${picks} (el jugador SELECCIONA) [O24.1b]`);
  else{const chosen=av[av.length-1];const cost=chosen[2]||0;
   if(chosen[0]==='Radio:Denied'){if(!P.denied)viol('PAC-RADIO','debía colocarse el marcador de Artillería denegada [O24.1d]');else hit('PAC-RADIO-denegada');}
   else{if(!P.radio||P.radio.k!==P.nat+':'+chosen[0])viol('PAC-RADIO',`radio esperada ${chosen[0]}, hay ${P.radio&&P.radio.k} [O24.1c]`);
    else{const paid=addv.filter(a=>a[0]===o).reduce((q,a)=>q+a[1],0);if(paid!==cost)viol('PAC-RADIO',`coste pagado ${paid}, esperado ${cost} (el rival gana PV) [O24.1c]`);else hit('PAC-RADIO-compra'+(av.length>1?'-eleccion':''));}}}}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
