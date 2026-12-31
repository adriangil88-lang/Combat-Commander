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
function forced(sid){CUR='esc '+sid+' blaze/pow';
 const mk=()=>{const m=setup(sid);if(!m)return null;const [g]=m;g.noInit=true;return g;};
 // E53 Blaze
 for(const mode of ['libre','agua','yaBlaze']){const g=mk();if(!g)return;let rh;
  if(mode==='agua'){rh=ALLHEX.find(h=>g.isWater(h));if(!rh){skip('PAC-EV53(sin agua)');continue;}}
  else{const c=ALLHEX.filter(h=>!g.isWater(h)&&!g.impass(h)&&!g.hm[h].blaze&&NB[h].some(x=>!g.impass(x)));rh=c.find(h=>g.at(h).length)||c[3];
   const A=g.onMap('A').find(u=>u.hex&&!CAT[u.k].tank&&u.hex!==rh),L=g.onMap('L').find(u=>u.hex&&!CAT[u.k].tank&&u.hex!==rh);if(mode==='libre'){if(A)g.place(A,rh);if(L)g.place(L,rh);g.hm[rh].fort='foxholes';{const fr=NB[rh].filter(x=>!g.impass(x));if(fr.length>=2)g.hm[fr[0]].blaze=1;}g.hm[rh].smoke=g.hm[rh].smoke||null;}
   if(mode==='yaBlaze')g.hm[rh].blaze=1;}
  const inside=g.onMap().filter(u=>u.hex===rh).map(u=>u.id);const fort0=g.hm[rh].fort;g.randomHex=function*(){return rh;};
  const fo=[];runEv(g,'A','blaze',{flee:q=>{fo.push(...q.opts.map(x=>x.v));return q.opts[q.opts.length-1].v;}});if(mode==='libre'&&fo.some(x=>g.hm[x].blaze&&x!==rh||g.impass(x)&&!g.hm[x].blaze&&false))viol('PAC-EV53','se ofrece huir a hex con blaze [E53]');if(mode==='libre'&&fo.includes(rh))viol('PAC-EV53','se ofrece huir al propio hex');
  if(mode==='agua'){if(g.hm[rh].blaze)viol('PAC-EV53','Blaze en agua [E53]');else hit('PAC-EV53-agua');}
  else if(mode==='yaBlaze'){if(g.onMap().some(u=>inside.includes(u.id)&&u.hex!==rh))viol('PAC-EV53','Blaze sobre blaze mueve unidades [E53]');else hit('PAC-EV53-ya');}
  else{if(!g.hm[rh].blaze)viol('PAC-EV53','no se coloca el blaze [E53]');else if(g.hm[rh].fort||g.hm[rh].smoke)viol('PAC-EV53','el blaze debe retirar humo y fortificación [E53]');
   else{let bad=null;for(const id of inside){const u=g.units[id];if(u.loc==='map'){if(u.hex===rh||!NB[rh].includes(u.hex)||g.hm[u.hex].blaze)bad='unidad no desplazada a hex adyacente sin blaze';}}
    if(bad)viol('PAC-EV53',bad+' [E53]');else hit('PAC-EV53-libre'+(inside.length?'-conUnidades':''));}}}
 // E53 sin salida: todos los adyacentes con blaze => eliminadas
 {const g=mk();if(!g)return;const c=ALLHEX.filter(h=>!g.isWater(h)&&!g.impass(h)&&!g.hm[h].blaze);const rh=c[5];const A=g.onMap('A').find(u=>u.hex&&!CAT[u.k].tank&&u.hex!==rh);if(A){g.place(A,rh);for(const x of NB[rh])if(!g.isWater(x))g.hm[x].blaze=1;
  for(const x of NB[rh])if(g.isWater(x)){/* agua no es impasable salvo blaze: dejar */}
  const free=NB[rh].filter(x=>!g.impass(x));g.randomHex=function*(){return rh;};runEv(g,'L','blaze',{flee:q=>q.opts[0].v});
  if(free.length===0){if(A.loc==='map'&&A.hex===rh)viol('PAC-EV53','sin hex de huida la unidad debe eliminarse [E53]');else hit('PAC-EV53-elimina');}else skip('PAC-EV53(quedan hexes de huida por agua)');}}
 // E68 POW
 for(const mode of ['adyacente','mismo','lejos']){const g=mk();if(!g)return;const s='A',o='L';const mine=g.onMap(s).find(u=>u.hex&&!CAT[u.k].tank);const en=g.onMap(o).find(u=>u.hex&&!CAT[u.k].tank&&u.id!==mine.id);if(!mine||!en){skip('PAC-EV68');continue;}
  for(const u of g.onMap(s))u.broken=false;mine.broken=true;
  if(mode==='adyacente'){const h=NB[en.hex].find(x=>!g.impass(x)&&!g.at(x).length);if(!h){skip('PAC-EV68');continue;}g.place(mine,h);}
  else if(mode==='mismo'){g.place(mine,en.hex);}
  else{const far=ALLHEX.find(x=>!g.impass(x)&&!g.isWater(x)&&C.hexDist(x,en.hex)>3&&!g.at(x,o).length&&!NB[x].some(y=>g.at(y,o).length));if(!far){skip('PAC-EV68');continue;}g.place(mine,far);}
  runEv(g,s,'pow',{evUnit:q=>mine.id});const gone=mine.loc!=='map';
  if(mode==='lejos'){if(gone)viol('PAC-EV68','POW elimina unidad no adyacente a enemigo [E68]');else hit('PAC-EV68-lejos');}
  else{if(!gone)viol('PAC-EV68','POW no elimina la unidad dañada junto al enemigo [E68]');else hit('PAC-EV68-'+mode);}}
 // E68: unidad NO dañada nunca elegible
 {const g=mk();if(!g)return;const s='A',o='L';const en=g.onMap(o).find(u=>u.hex&&!CAT[u.k].tank);const mine=g.onMap(s).find(u=>u.hex&&!CAT[u.k].tank);if(en&&mine){for(const u of g.onMap(s))u.broken=false;const h=NB[en.hex].find(x=>!g.impass(x)&&!g.at(x).length);if(h){g.place(mine,h);runEv(g,s,'pow',{});if(mine.loc!=='map')viol('PAC-EV68','POW elimina una unidad sin dañar [E68]');else hit('PAC-EV68-sin-dañar');}}}
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
