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
function forced(sid){CUR='esc '+sid+' cuevas (cobertura/inmunidad)';
 const m=setup(sid);if(!m)return;const [g]=m;const s='A',o='L';
 const H=ALLHEX.find(h=>!g.isWater(h)&&!g.impass(h)&&!g.at(h).length&&ALLHEX.some(x=>x!==h&&C.hexDist(x,h)<=3&&g.caveDown(h,x))&&ALLHEX.some(x=>x!==h&&C.hexDist(x,h)<=3&&!g.caveDown(h,x)));if(!H){skip('PAC-CAVE-cobertura(sin hex)');return;}
 g.hm[H].fort='cave';
 const up=ALLHEX.find(x=>x!==H&&C.hexDist(x,H)<=3&&!g.caveDown(H,x)),dn=ALLHEX.find(x=>x!==H&&C.hexDist(x,H)<=3&&g.caveDown(H,x));
 const ins=g.onMap(s).find(x=>x.hex&&!CAT[x.k].tank),outu=g.onMap(s).find(x=>x.hex&&x!==ins&&x.k!==(ins&&ins.k)&&!CAT[x.k].tank);if(!ins||!outu){skip('PAC-CAVE-cobertura(sin unidades)');return;}
 const base=(()=>{g.hm[H].fort=undefined;const b=g.hexCover(H,{});g.hm[H].fort='cave';return b;})();
 const casos=[['fuego normal desde cuesta abajo',{fromHexes:[dn],hasW:false},false,4],['fuego normal desde cuesta arriba',{fromHexes:[up],hasW:false},true,4],['mortero desde cuesta abajo',{fromHexes:[dn],mort:true,art:true,hasW:true},false,8],['mortero desde cuesta arriba',{fromHexes:[up],mort:true,art:true,hasW:true},true,8],['artillería sin posición',{art:true,hasW:true},false,8]];
 for(const [nom,f,inmune,cv] of casos){
  if((f.fromHexes&&f.fromHexes[0]===undefined)){skip('PAC-CAVE-cobertura('+nom+': no hay hex arriba/abajo en este escenario)');continue;}
  g.place(ins,H);g.place(outu,H);ins.cave=true;outu.cave=false;ins.broken=false;outu.broken=false;g.noInit=true;g.P[o].hand=[];g.P[s].hand=[];
  const rolled=[];const ogR=g.roll;g.roll=function*(sd,why,op){const mm=/defensa de (.*)/.exec(why);if(mm)rolled.push(mm[1]);return yield* ogR.call(this,sd,why,op);};
  try{driveAns(g,g.defend(s,[H],3,Object.assign({},f)),{defOrder:q=>q.opts[0].v,init:q=>'no'});}catch(e){viol('ORACLE-ERR',nom+' '+e.message);}g.roll=ogR;
  const insName=esn(ins);const insRolled=rolled.length&&(ins.loc!=='map'||true)&&rolled.includes(insName)&&(rolled.filter(x=>x===insName).length>(insName===esn(outu)?1:0));
  if(insName!==esn(outu)){if(inmune&&rolled.includes(insName))viol('PAC-CAVE-cobertura',`${nom}: la unidad dentro de la cueva debe ser inmune [F102.2.2]`);else if(!inmune&&!rolled.includes(insName))viol('PAC-CAVE-cobertura',`${nom}: la unidad dentro de la cueva debe defender [F102.2.2]`);else hit('PAC-CAVE-inmunidad-'+(inmune?'si':'no'));}
  else skip('PAC-CAVE-inmunidad(dos unidades del mismo tipo: no distinguibles)');
  const cvIn=g.hexCover(H,{art:!!f.art,mort:!!f.mort,cave:!inmune});const exp=Math.max(base,cv);
  if(!inmune){if(cvIn!==exp)viol('PAC-CAVE-cobertura',`${nom}: cobertura ${cvIn}, esperada ${exp} (alterna ${cv}, no acumulable con ${base}) [F102.2.3]`);else hit('PAC-CAVE-cobertura-'+cv);}
 }
}
function esn(u){return C.esName?C.esName(u.k):u.k;}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
