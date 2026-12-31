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
function forced(sid){CUR='esc '+sid+' cuevas';
 // A: Unidad oculta (Japón defensor) colocada en hex con cueva -> debe preguntarse dentro/fuera [F102.1.1]
 {const m=setup(sid);if(!m)return;const [g]=m;const s='A';
  const dh=g.deployHexes(s,{}).filter(h=>!g.hm[h].fort&&!g.isWater(h));for(const h of dh)g.hm[h].fort='cave';
  const dcard=Object.entries(C.CARDS).find(([k,v])=>v.nat===g.P[s].nat&&v.w+v.c===7&&!v.tr);g.P[s].deck.push(dcard[0]);g.noInit=true;let asks=0,pl=null;const op=g.place;let pu=null;g.place=function(u,h){if(u.side===s&&!pl){pl=h;pu=u;}return op.apply(this,arguments);};
  try{driveAns(g,g.supportItem(s,'hidden'),{support:q=>q.opts[0].v,supportHex:q=>q.opts[0].v,caveIn:q=>{asks++;return 'in';}});}catch(e){viol('ORACLE-ERR',e.message);}g.place=op;
  if(pl&&(CAT[pu.k].tank||g.hm[pl].fort!=='cave'))skip('PAC-CAVE-colocacion(unidad colocada es un tanque)');else if(pl){if(!asks&&process.env.DBG)console.error('DBG',pu.k,pu.hex,g.hm[pl].fort,pl);if(!asks)viol('PAC-CAVE','unidad colocada en hex con cueva sin preguntar dentro/fuera [F102.1.1]');else hit('PAC-CAVE-colocacion');}else skip('PAC-CAVE-colocacion(sin colocación)');}

 // Sogeki Hei 3.3.4 y Scout 3.3.3 / O27.1.3 / O27.2.5
 for(const dd of [true,false]){const m=setup(sid);if(!m)return;const [g]=m;const s='A',o='L';
  const en=g.onMap(o).find(x=>x.hex&&!CAT[x.k].tank);if(!en)continue;const nb=NB[en.hex].find(h=>!g.isWater(h)&&!g.impass(h)&&!g.at(h).length&&g.los(h,en.hex).ok);if(!nb){skip('PAC-SOGEKI(sin hex adyacente libre)');continue;}
  // dos enemigos en el hex objetivo
  const e2=g.onMap(o).find(x=>x.hex&&x!==en&&!CAT[x.k].tank&&x.hex!==en.hex);if(e2)g.place(e2,en.hex);const nEn=g.at(en.hex,o).length;
  const sg=g.newUnit('J:Sogeki Hei',s);g.place(sg,nb);sg.act=true;g.noInit=true;
  if(!g.indep(sg))viol('PAC-SOGEKI','Sogeki Hei no es independiente [3.3.4a]');
  if(g.pieces(sg,true).length)viol('PAC-SOGEKI','Sogeki Hei puede hacer Op Fire [3.3.4b]');
  const st=g.pStat({u:sg.id,w:null});if(!st.ord)viol('PAC-SOGEKI','Sogeki Hei no es Ordnance [3.3.4b]');
  // tiradas: puntería multiplicada (hit) y ataque con producto
  const mk=(w,c)=>Object.entries(C.CARDS).find(([k,v])=>v.nat===g.P.A.nat&&v.w===w&&v.c===c&&!v.tr);
  const hitC=mk(3,3),atkC=mk(4,3)||mk(3,4);if(!hitC||!atkC){skip('PAC-SOGEKI(sin cartas de dados concretas)');continue;}
  g.P.A.deck.push(atkC[0]);g.P.A.deck.push(hitC[0]);
  const defRolls=[];const ogR=g.roll;g.roll=function*(side,why,op){if(/defensa/.test(why))defRolls.push(why);return yield* ogR.call(this,side,why,op);};
  let asked=0;const L0=g.log.length;
  try{driveAns(g,g.fireAttack(s,[{u:sg.id,w:null}],[en.hex],{}),{sogekiTarget:q=>{asked++;return q.opts[0].v;},fireActs:q=>'no',init:q=>'no'});}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,2).join('|'));}
  g.roll=ogR;
  const lg=g.log.slice(L0).find(x=>/^Ataque: PF/.test(x.t));
  if(lg){const tot=+lg.t.match(/= (-?\d+)\.$/)[1];const base=+lg.t.match(/PF (-?\d+)/)[1];const exp=base+atkC[1].w*atkC[1].c;if(tot!==exp)viol('PAC-SOGEKI',`total ${tot}, esperado ${exp} (PF ${base} + dados multiplicados) [3.3.4c]`);else hit('PAC-SOGEKI-producto');}
  else skip('PAC-SOGEKI(sin ataque: objetivo no impactado)');
  if(nEn>1){if(defRolls.length>1)viol('PAC-SOGEKI',`${defRolls.length} tiradas de defensa; solo una unidad debe verse afectada [3.3.4c]`);else if(defRolls.length===1)hit('PAC-SOGEKI-unidad-unica');}
  break;}
 {const m=setup(sid);if(!m)return;const [g]=m;const s='A';
  const sc=g.newUnit('J:Scout',s);let mortU=g.onMap(s).find(u=>u.hex&&u.wpn&&CAT[g.wpns[u.wpn].k].mortar&&!u.broken&&!u.sup);
  if(!mortU){const far=ALLHEX.filter(h=>!g.isWater(h)&&!g.impass(h)&&!g.at(h).length);const sq=g.newUnit('J:A Division Squad',s);const w=g.newWpn('J:Light Mortar',s);sq.wpn=w.id;w.unit=sq.id;w.loc='unit';g.place(sq,far[far.length-1]);mortU=sq;}
  if(!mortU){skip('PAC-SCOUT(sin mortero japonés en el escenario)');}
  else{const en=g.onMap('L').find(x=>x.hex);const nb=NB[en.hex].find(h=>!g.isWater(h)&&!g.impass(h)&&!g.at(h).length&&g.los(h,en.hex).ok);
   if(nb){g.place(sc,nb);const cand=g.scoutMortars(sc);const exp=g.onMap(s).filter(u=>u!==sc&&u.wpn&&CAT[g.wpns[u.wpn].k].mortar&&!u.broken&&!u.sup&&!u.act&&!g.inMelee(u.hex)&&!g.wpns[u.wpn].broken&&g.onMap('L').some(e=>e.hex&&g.los(nb,e.hex).ok&&C.hexDist(u.hex,e.hex)<=CAT[g.wpns[u.wpn].k].r&&C.hexDist(u.hex,e.hex)>=(CAT[g.wpns[u.wpn].k].minr||0)&&!g.inMelee(e.hex)));
    if(cand.length!==exp.length||exp.some(u=>!cand.includes(u)))viol('PAC-SCOUT',`morteros activables ${cand.map(u=>u.hex)} ≠ esperados ${exp.map(u=>u.hex)} [O27.1.3]`);else hit('PAC-SCOUT-candidatos');
    if(!g.indep(sc))viol('PAC-SCOUT','Scout no es independiente [3.3.3a]');
    // muestreo de posiciones del Scout (con y sin LOS / alcance)
    const hs=ALLHEX.filter(h=>!g.isWater(h)&&!g.impass(h)&&!g.at(h).length);for(let k=0;k<hs.length;k+=Math.max(1,Math.floor(hs.length/25))){g.place(sc,hs[k]);
     const cd=g.scoutMortars(sc);const ex=g.onMap(s).filter(u=>u!==sc&&u.wpn&&CAT[g.wpns[u.wpn].k].mortar&&!u.broken&&!u.sup&&!u.act&&!g.inMelee(u.hex)&&!g.wpns[u.wpn].broken&&g.onMap('L').some(e=>e.hex&&!g.inMelee(e.hex)&&g.los(hs[k],e.hex).ok&&C.hexDist(u.hex,e.hex)<=CAT[g.wpns[u.wpn].k].r&&C.hexDist(u.hex,e.hex)>=(CAT[g.wpns[u.wpn].k].minr||0)));
     if(cd.length!==ex.length||ex.some(u=>!cd.includes(u)))viol('PAC-SCOUT',`Scout en ${hs[k]}: morteros ${cd.map(u=>u.hex)} ≠ esperados ${ex.map(u=>u.hex)} [O27.1.3]`);else hit('PAC-SCOUT-muestreo'+(ex.length?'-SI':'-NO'));if(g.fireActivatable(sc)!==(ex.length>0))viol('PAC-SCOUT',`Scout en ${hs[k]}: activable=${g.fireActivatable(sc)} pero morteros candidatos=${ex.length} [O27.1.3]`);}
    // mortero en hex de melé (enemigo en su hex) no es activable
    g.place(sc,nb);{const e3=g.onMap('L').find(x=>x.hex&&x.hex!==mortU.hex);if(e3){const eh=e3.hex;g.place(e3,mortU.hex);if(g.inMelee(mortU.hex)&&g.scoutMortars(sc).includes(mortU))viol('PAC-SCOUT','Scout activa un mortero en hex de melé [O27.1.3]');else if(g.inMelee(mortU.hex))hit('PAC-SCOUT-melee');g.place(e3,eh);}}
    // spotting: mortero sin LOS propia pero con LOS del Scout
    const rr=CAT[g.wpns[mortU.wpn].k].r,mn=CAT[g.wpns[mortU.wpn].k].minr||0;const sp=hs.find(h=>!g.at(h).length&&C.hexDist(h,en.hex)<=rr&&C.hexDist(h,en.hex)>=Math.max(mn,2)&&!g.los(h,en.hex).ok);
    if(sp&&g.los(nb,en.hex).ok){g.place(mortU,sp);g.place(sc,nb);const hasSp=g.scoutMortars(sc).includes(mortU);g.noInit=true;g.P.A.deck.push(...Object.entries(C.CARDS).filter(([k,v])=>v.nat===g.P.A.nat&&v.w*v.c>12&&!v.tr).slice(0,2).map(x=>x[0]));const L1=g.log.length;
     try{driveAns(g,g.orderFire(s),{activate:q=>sc.id,scoutMortars:q=>[mortU.id],fireTarget:q=>{const o=q.opts.find(x=>x.v===en.hex);return o?o.v:'end';},fireActs:q=>'no',init:q=>'no',firePieces:q=>[q.opts.find(x=>x.unit===mortU.id).v]});}catch(e){viol('ORACLE-ERR','scout orderFire '+e.stack.split('\n').slice(0,2).join('|'));}
     const lg2=g.log.slice(L1).map(x=>x.t).join('\n');if(hasSp){if(!/observa para ellos/.test(lg2)||!/dispara/.test(lg2))viol('PAC-SCOUT-SPOT','el mortero sin LOS propia no puede disparar con la LOS del Scout activado [O27.2.5]');else hit('PAC-SCOUT-SPOT');if(!mortU.act)viol('PAC-SCOUT','el mortero no queda activado [O27.1.3]');}else skip('PAC-SCOUT-SPOT(mortero no candidato)');}
    else skip('PAC-SCOUT-SPOT(sin hex de mortero sin LOS propia)');
   }else skip('PAC-SCOUT(sin hex)');}}

}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
