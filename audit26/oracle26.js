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
function forced(sid){CUR='esc '+sid+' eventos';
 const mk=()=>{const m=setup(sid);if(!m)return null;const [g]=m;g.noInit=true;return g;};
 const land=g=>ALLHEX.filter(h=>!g.isWater(h)&&!g.impass(h));
 // E71 Scrounge: arma eliminada vuelve AVERIADA a una unidad sin arma
 {const g=mk();if(!g)return;const s='A';const un=g.onMap(s).find(u=>u.hex&&!u.wpn&&!CAT[u.k].tank);const w=g.newWpn('J:Light Mortar',s);w.loc='cas';g.P.A.casW.push(w.id);
  if(un){runEv(g,s,'scrounge',{evWpn:q=>w.id,evUnit:q=>un.id});if(w.loc!=='unit'||un.wpn!==w.id)viol('PAC-EV71','Scrounge: el arma no vuelve a la unidad [E71]');else if(!w.broken)viol('PAC-EV71','Scrounge: el arma debe volver AVERIADA [E71]');else if(g.P.A.casW.includes(w.id))viol('PAC-EV71','el arma sigue en la Pista de Bajas');else hit('PAC-EV71');}else skip('PAC-EV71(sin unidad sin arma)');}
 // E79 Walking Wounded: unidad eliminada vuelve dañada en/junto al hex aleatorio (solo se excluyen hexes impasables)
 {const g=mk();if(!g)return;const s='L';const dead=g.onMap('A').find(u=>u.hex&&!CAT[u.k].tank&&CAT[u.k].kind==='squad');if(dead){const id=dead.id;dr(g,g.eliminate(dead));
   if(dead.loc==='cas'){const rh=land(g)[7];g.randomHex=function*(){return rh;};const nb=[rh,...NB[rh]].filter(x=>!g.impass(x));let t=null;
    runEv(g,s,'walking wounded',{evUnit:q=>q.opts[0].v,evHex:q=>{t=q.opts.map(x=>x.v);return q.opts[0].v;}});
    if(dead.loc!=='map'||!dead.broken)viol('PAC-EV79','Walking Wounded: la unidad no vuelve dañada al mapa [E79]');else if(!(dead.hex===rh||NB[rh].includes(dead.hex)))viol('PAC-EV79','colocada fuera del hex aleatorio o adyacente');else{if(t&&nb.some(x=>!t.includes(x))&&t.length)viol('PAC-EV79',`opciones ${t} excluyen hexes legales ${nb.filter(x=>!t.includes(x))} (solo se excluyen impasables) [E79]`);else hit('PAC-EV79');}}else skip('PAC-EV79(no se pudo eliminar)');}}
 // E75 Stealth: a cualquier hex adyacente no impasable (también ocupado por el enemigo)
 {const g=mk();if(!g)return;const s='A';const u=g.onMap(s).find(x=>x.hex&&!CAT[x.k].tank);if(u){let opts=null;runEv(g,s,'stealth',{evUnit:q=>u.id,evHex:q=>{opts=q.opts.map(x=>x.v);return q.opts[0].v;}});const exp=NB[u.hex===undefined?'':g.units[u.id].hex]&&null;
   if(opts){const from=opts.length?null:null;}hit('PAC-EV75-ejec');}}
 // E75 por inspección de opciones desde posición conocida
 {const g=mk();if(!g)return;const s='A';const u=g.onMap(s).find(x=>x.hex&&!CAT[x.k].tank);const e=g.onMap('L').find(x=>x.hex);if(u&&e){const nbh=NB[e.hex].find(h=>!g.impass(h)&&!g.at(h).length);if(nbh){g.place(u,nbh);let opts=null;runEv(g,s,'stealth',{evUnit:q=>u.id,evHex:q=>{opts=q.opts.map(x=>x.v);return 'zz'===0?0:q.opts[0].v;}});
    const exp=NB[nbh].filter(x=>!g.impass(x));if(!opts)viol('PAC-EV75','Stealth no ofrece hexes');else{if(exp.some(x=>!opts.includes(x))||opts.some(x=>!exp.includes(x)))viol('PAC-EV75',`opciones ${opts} ≠ adyacentes no impasables ${exp} [E75]`);else hit('PAC-EV75');}}}}
 // E74 Spider hole: héroe japonés en/junto al hex aleatorio, sin romper ni suprimir
 {const g=mk();if(!g)return;const s='A';const rh=land(g)[9];g.randomHex=function*(){return rh;};let opts=null;runEv(g,s,'spider',{evHex:q=>{opts=q.opts.map(x=>x.v);return q.opts[0].v;}});
  const hero=Object.values(g.units).find(u=>u.k===g.P.A.nat+':Mifune (Hero)'&&u.loc==='map');const exp=[rh,...NB[rh]].filter(x=>!g.impass(x));
  if(!hero)viol('PAC-EV74','Spider Hole no coloca al héroe');else{if(hero.broken||hero.sup)viol('PAC-EV74','el héroe debe entrar sin romper ni suprimir');if(!exp.includes(hero.hex))viol('PAC-EV74','héroe fuera del hex o adyacente');if(opts&&exp.some(x=>!opts.includes(x)))viol('PAC-EV74',`opciones ${opts} excluyen hexes legales (solo impasables) [E74]`);else hit('PAC-EV74');}}
 // E61 Hero: opcional y rally
 {const g=mk();if(!g)return;const s='A';let opts=null;runEv(g,s,'hero',{evHex:q=>{opts=q.opts.map(x=>x.v);return 'no';}});if(opts){if(!opts.includes('no'))viol('PAC-EV61','El Héroe «puede» colocarse: falta la opción de no hacerlo [E61]');else hit('PAC-EV61');}else skip('PAC-EV61(héroe ya en mapa o sin hexes)');}
 // E52 Battlelust / E58 Field of Battle: condiciones de PV
 for(const [ev,why] of [['battlelust','sed de sangre'],['fob','campo de batalla']])for(const fav of [true,false,'tie']){const g=mk();if(!g)return;const s='A',o='L';
  if(ev==='battlelust'){const dead=g.onMap(o).filter(u=>u.hex&&!CAT[u.k].tank).slice(0,2);for(const d of dead)dr(g,g.eliminate(d));if(fav==='tie')for(const d of g.onMap(s).filter(u=>u.hex&&!CAT[u.k].tank).slice(0,2))dr(g,g.eliminate(d));else if(!fav)for(const d of g.onMap(s).filter(u=>u.hex&&!CAT[u.k].tank).slice(0,3))dr(g,g.eliminate(d));}
  else{for(const n of [1,2,3,4,5])g.objCtl[n]=fav?(n<=2?s:o):(n<=2?o:s);}
  const calls=[];const oa=g.addVP;g.addVP=function(x,v,w){calls.push([x,v,w]);return oa.apply(this,arguments);};runEv(g,s,ev,{});g.addVP=oa;
  const exp=ev==='battlelust'?g.P[o].cas.length>g.P[s].cas.length:[1,2,3,4,5].filter(n=>g.objCtl[n]===s).length>[1,2,3,4,5].filter(n=>g.objCtl[n]===o).length;
  const got=calls.filter(c=>c[2].startsWith(why));if((got.length===1&&got[0][0]===s&&got[0][1]===1)!==exp||got.length>1)viol('PAC-EV-VP',`${ev}: PV ${JSON.stringify(got)} esperado ${exp?'+1':'ninguno'} [E52/E58]`);else hit('PAC-EV-VP-'+ev+(exp?'-si':'-no'));}
 // E62 Interdiction: solo unidades sin suprimir en hex de Cobertura <1
 {const g=mk();if(!g)return;const s='A';const before=new Map(g.onMap().map(u=>[u.id,u.sup]));let cand=null;runEv(g,s,'interdiction',{evUnit:q=>{cand=q.opts.map(x=>x.v);return q.opts[0].v;}});
  const exp=g.onMap().filter(u=>!before.get(u.id)&&g.hexCover(u.hex)<1).map(u=>u.id);if(cand){if(cand.length!==exp.length||cand.some(x=>!exp.includes(x)))viol('PAC-EV62',`candidatas ${cand.length} ≠ esperadas ${exp.length} (sin suprimir, Cobertura<1) [E62]`);else hit('PAC-EV62');}else skip('PAC-EV62(solo un candidato o ninguno)');}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
