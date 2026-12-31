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
function forced(sid){CUR='esc '+sid+' ametrallamiento';
 for(const dir of [1,2,3,4,5,6]){const m=setup(sid);if(!m)return;const [g]=m;g.noInit=true;const s='L',o='A';const land=ALLHEX.filter(h=>!g.isWater(h)&&!g.impass(h));
  // buscamos una línea con al menos un hex ocupado a partir de un hex con LDV
  let ah=null,line=null;for(const h of land){let x=h,ln=[];for(let k=0;k<40;k++){x=C.dirNeighbor(x,dir);if(!x||!ALLHEX.includes(x))break;ln.push(x);}if(ln.some(y=>g.at(y).length)){ah=h;line=ln;break;}}
  if(!ah){skip('PAC-STRAFE(sin línea ocupada)');continue;}
  g.air=g.air||{A:null,L:null};g.air[s]=ah;
  // cueva: colocamos una unidad dentro de una cueva en el primer hex ocupado de la línea para comprobar inmunidad
  const tgtH=line.find(y=>g.at(y).length);const jap=g.at(tgtH,'A')[0];let caveU=null;
  if(jap&&!CAT[jap.k].tank&&!g.isWater(tgtH)&&!g.hm[tgtH].blaze){g.hm[tgtH].fort='cave';jap.cave=true;caveU=jap;}
  const rolls=[];const orr=g.roll;g.roll=function*(side,why,o2){if(why==='ataque de fuego')rolls.push(tgtH);return yield* orr.call(this,side,why,o2);};
  const before=g.log.length;const sup0=caveU&&[caveU.broken,caveU.sup,caveU.loc];
  try{driveAns(g,g.airRun(s,'strafe'),{airDir:q=>String(dir)});}catch(e){viol('ORACLE-ERR',e.message);}g.roll=orr;
  const lg=g.log.slice(before).map(x=>x.t);const att=lg.filter(t=>/^Ametrallamiento sobre /.test(t));
  const art=lg.filter(t=>/^Impacto en /.test(t));
  if(art.length)viol('PAC-STRAFE','El Ametrallamiento se resolvió como Impacto de Artillería (debe ser un Ataque de fuego de 9 PF) [O24.5b]');
  else if(att.some(t=>!/PF 9|PF [0-9]+ \+/.test(t)))viol('PAC-STRAFE','formato de ataque inesperado');
  else{
   const hasLos=line.filter(y=>g.at(y).length&&g.losAir(ah,y).ok);
   if(att.length!==hasLos.length)viol('PAC-STRAFE',`ataques ${att.length} ≠ hexes ocupados con LDV en la línea ${hasLos.length} [O24.5b]`);else hit('PAC-STRAFE-linea');
   if(caveU&&caveU.loc==='map'&&(!!caveU.broken!==!!sup0[0]||!!caveU.sup!==!!sup0[1]))viol('PAC-STRAFE','unidad dentro de cueva afectada por ametrallamiento (cuesta arriba) [F102.2.2/O24.5]');else if(caveU)hit('PAC-STRAFE-cueva-inmune');
   if(g.air[s])viol('PAC-STRAFE','el caza no se retira tras la pasada [O24.5c]');}}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
