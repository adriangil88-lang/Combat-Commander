// Oráculo nº15 — Pacific: Apoyo denegado (O23) y Petición de apoyo (O24): encasquillar, radio, fuego de efecto, bombardeo/ametrallamiento, reparar, iluminar.
// Uso: node audit15/oracle15.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');const fs=require('fs');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?2:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const P=C.Game.prototype,CAT=C.CAT,NB=C.NB,ALLHEX=C.ALLHEX,hexDist=C.hexDist;
const RADIO=JSON.parse(fs.readFileSync('/home/claude/cce/CombatCommanderPacifico.html','utf8').match(/const RADIO = (\{.*\});/)[1]);
const OT=s=>s==='A'?'L':'A';
let FORCE=null,JAMW=null; // {opt, ...} respuestas forzadas
// ---- trazas ----
let SPOT=null,IMP=null,ROLLS=[],REVEALS=[];
const oRoll=P.roll;P.roll=function*(s,why,o){const r=yield* oRoll.call(this,s,why,o);ROLLS.push({s,why,r});return r;};
const oRev=P.reveal;P.reveal=function*(s){const c=yield* oRev.call(this,s);REVEALS.push(c);return c;};
// ---- opciones de activo: legalidad independiente ----
const oOpts=P.assetOpts;
P.assetOpts=function(s,den){const res=oOpts.call(this,s,den);const g=this,o=OT(s),Pl=g.P[s];const got=new Set(res.map(x=>x.v));const exp=new Set();
 const air=g.air||{};const night=!!g.sc.ssr.nightBP;
 const leaders=g.onMap(s).filter(u=>g.isLeader(u)&&!u.broken&&!u.sup&&!u.act);
 if(den){
  const seen=Object.values(g.wpns).some(w=>w.loc==='unit'&&g.units[w.unit]&&g.units[w.unit].loc==='map'&&g.units[w.unit].side===o&&g.onMap(s).some(u=>g.los(u.hex,g.units[w.unit].hex).ok));
  if(seen)exp.add('jam');if(g.P[o].radio)exp.add('disrupt');if(air[o])exp.add('abort');
 }else{
  if(!Pl.radio&&!Pl.denied&&!night&&leaders.length)exp.add('comm');
  if(Pl.radio&&Pl.radio.broken&&leaders.length)exp.add('restore');
  if(Pl.radio&&!Pl.radio.broken&&leaders.length)exp.add('ffe');
  if(air[s]){exp.add('bomb');exp.add('strafe');}
  if(g.onMap(s).some(u=>!u.broken&&!u.sup&&!u.act&&u.wpn&&g.wpns[u.wpn]&&g.wpns[u.wpn].broken))exp.add('repair');
  if(night&&leaders.length)exp.add('illum');
 }
 const id=den?'PAC-ASSET-DENIED-OPTS':'PAC-ASSET-OPTS';
 for(const v of exp)if(!got.has(v))viol(id,`opción legal «${v}» no ofrecida [O${den?'23':'24'}]`);
 for(const v of got)if(!exp.has(v))viol(id,`opción ilegal «${v}» ofrecida [O${den?'23':'24'}]`);
 hit(id);return res;};
// ---- Fuego de efecto / Iluminación: colocar SR + deriva ----
const oSpot=P.spotAndDrift;
P.spotAndDrift=function*(s,L){const g=this;const nR=ROLLS.length,nC=REVEALS.length;const it=oSpot.call(this,s,L);let r=it.next(),sr0=null,ret=null;
 while(!r.done){const q=r.value;let v;if(FORCE&&FORCE.ans&&FORCE.ans[q.kind]!==undefined&&FORCE.ans[q.kind]!==null)v=FORCE.ans[q.kind];else v=yield q;
  if(q.kind==='srHex'){sr0=v;
   // legalidad de las opciones del SR
   const opts=new Set(q.opts.map(x=>x.v));const melee=h=>g.inMelee&&g.inMelee(h);
   for(const h of ALLHEX){const ok=g.los(L.hex,h).ok&&!(g.irr&&(melee(h)||NB[h].some(n=>melee(n))));if(ok&&!opts.has(h))viol('PAC-SR','hex legal '+h+' no ofrecido para el SR [O24.3.1]');if(!ok&&opts.has(h))viol('PAC-SR',`hex ${h} ilegal ofrecido para el SR (LDV o melé) [O24.3.1]`);}
   hit('PAC-SR');}
  r=it.next(v);}
 ret=r.value;
 try{ // precisión + deriva
  const rr=ROLLS.slice(nR).find(x=>/precisi/.test(x.why));const cd=REVEALS[REVEALS.length-1];
  if(rr&&cd!==undefined&&REVEALS.length>nC&&sr0){
   const rng=hexDist(L.hex,sr0),hind=g.los(L.hex,sr0).hind||0;const hitq=rr.r.prod-hind>rng;const C0=C.CARDS[cd];let h=sr0,off=false;
   const steps=hitq?[C0.w,C0.c]:Array(C0.c).fill(C0.w);
   for(const d of steps){h=C.dirNeighbor(h,d);if(!h||!ALLHEX.includes(h)){off=true;break;}}
   if(off){if(ret!==null)viol('PAC-DRIFT',`SR fuera del mapa pero el motor devuelve ${ret} [O24.3.2.3]`);else hit('PAC-DRIFT-OFF');}
   else if(ret!==h)viol('PAC-DRIFT',`${hitq?'preciso':'impreciso'} (prod ${rr.r.prod} hind ${hind} rng ${rng}) dado ${C0.w}/${C0.c} desde ${sr0}: esperado ${h}, motor ${ret} [O24.3.2]`);
   else hit(hitq?'PAC-DRIFT-MINOR':'PAC-DRIFT-MAJOR');
  }else skip('PAC-DRIFT(sin tirada/carta capturada)');
 }catch(e){viol('ORACLE-ERR','drift '+e.message);}
 return ret;};
// ---- Impacto de artillería ----
const oImp=P.artyImpact;
P.artyImpact=function*(s,c,fp,single){const g=this;const area=(single?[c]:[c,...NB[c]]).filter(h=>ALLHEX.includes(h));
 const occ=area.filter(h=>g.at(h).length||g.hm[h].fort);const fort0={};for(const h of area)fort0[h]=g.hm[h].fort;const n0=ROLLS.length;
 yield* oImp.call(this,s,c,fp,single);
 try{const rs=ROLLS.slice(n0).filter(x=>/^impacto en /.test(x.why)&&x.s===s);const hexes=rs.map(x=>x.why.slice(11));
  if(new Set(hexes).size!==hexes.length)viol('PAC-IMPACT',`hex atacado dos veces: ${hexes} [O24.3.3]`);
  for(const h of hexes)if(!area.includes(h))viol('PAC-IMPACT',`impacto fuera del área (${h}) [O24.3.3]`);
  for(const h of occ)if(!hexes.includes(h))viol('PAC-IMPACT',`hex con unidades/fortificación ${h} sin tirada de impacto [O24.3.3]`);
  for(const h of hexes)if(!occ.includes(h))viol('PAC-IMPACT',`impacto en hex vacío ${h} [O24.3.3]`);
  const vul=fp<=8?11:fp===9?10:fp===10?9:fp===11?8:7; // tabla de vulnerabilidad (Track Display, imagen): límite
  for(const x of rs){const h=x.why.slice(11);const f0=fort0[h];if(f0){const gone=!g.hm[h].fort;if(x.r.sum===vul&&!gone)viol('PAC-IMPACT-FORT',`fortificación en ${h} no destruida con ${x.r.sum}=vulnerabilidad ${vul} (FP ${fp}) [O24.3.4]`);if(x.r.sum!==vul&&gone)viol('PAC-IMPACT-FORT',`fortificación en ${h} destruida con ${x.r.sum}≠${vul} [O24.3.4]`);hit('PAC-IMPACT-FORT'+(x.r.sum===vul?'-DESTR':''));}}
  const L=g.log?g.log.slice(-60):[];hit('PAC-IMPACT'+(single?'-1':'-7'));
 }catch(e){viol('ORACLE-ERR','impact '+e.message);}
 };
// ---- orden de activo ----
const oAsset=P.orderAsset;
P.orderAsset=function*(s,den){const g=this,o=OT(s),Pl=g.P[s];g.air=g.air||{A:null,L:null};
 const pre={units:Object.fromEntries(Object.values(g.units).map(u=>[u.id,{act:!!u.act,broken:!!u.broken,sup:!!u.sup,loc:u.loc,hex:u.hex}])),
  wpns:Object.fromEntries(Object.values(g.wpns).map(w=>[w.id,{broken:!!w.broken,loc:w.loc,unit:w.unit}])),
  radio:{s:Pl.radio?{id:Pl.radio.id,br:!!Pl.radio.broken,k:Pl.radio.k}:null,o:g.P[o].radio?{id:g.P[o].radio.id,br:!!g.P[o].radio.broken}:null},denied:!!Pl.denied,air:{A:g.air.A,L:g.air.L},vpx:g.vpx,stars:(g.stars||[]).length,
  opts:oOpts.call(g,s,den).map(x=>x.v),ws:den?g.enemyWeaponsSeen(s).map(w=>w.id):[]};
 let choice=null,wsel=null,rrIdx=ROLLS.length,nStar=(g.stars||[]).length,srRet;
 const it=oAsset.call(this,s,den);let r=it.next();
 while(!r.done){const q=r.value;let v;if(FORCE&&FORCE.ans&&FORCE.ans[q.kind]!==undefined&&FORCE.ans[q.kind]!==null)v=FORCE.ans[q.kind];else v=yield q;
  if(q.kind==='assetOpt')choice=v;if(q.kind==='evWpn')wsel=v;r=it.next(v);}
 try{
  if(!pre.opts.length)return;
  if(choice===null)choice=pre.opts[0];
  const actNew=Object.values(g.units).filter(u=>u.act&&!pre.units[u.id].act);
  const leaderOnly=()=>{if(actNew.length!==1||!g.isLeader(actNew[0])||pre.units[actNew[0].id].broken||pre.units[actNew[0].id].sup)viol('PAC-ASSET-ACT',`«${choice}» debe activar exactamente un líder sin romper ni suprimir; se activaron ${actNew.map(u=>u.k)} [O24]`);};
  const noAct=()=>{if(actNew.length)viol('PAC-ASSET-ACT',`«${choice}» no activa unidades; se activaron ${actNew.map(u=>u.k)} [O23/O24]`);};
  switch(choice){
   case 'jam':{noAct();const id=wsel||pre.ws[0];const w=g.wpns[id],p=pre.wpns[id];if(!pre.ws.includes(id))viol('PAC-JAM','arma elegida fuera de la vista de unidades propias [O23.1]');
    if(p.broken){if(w.loc!=='cas'||w.unit)viol('PAC-JAM','arma ya averiada no eliminada [O23.1]');else hit('PAC-JAM-ELIM');}else{if(!w.broken)viol('PAC-JAM','arma no averiada [O23.1]');else hit('PAC-JAM-BREAK');}
    for(const x of Object.values(g.wpns))if(x.id!==id&&pre.wpns[x.id]&&(!!x.broken!==pre.wpns[x.id].broken||x.loc!==pre.wpns[x.id].loc))viol('PAC-JAM','otra arma cambia: '+x.k);break;}
   case 'disrupt':{noAct();const R=g.P[o].radio,p=pre.radio.o;if(p.br){if(R){viol('PAC-DISRUPT','radio ya averiada no eliminada [O23.2]');}else if(g.wpns[p.id].loc!=='pool')viol('PAC-DISRUPT','radio eliminada no vuelve a la reserva [O23.2]');else hit('PAC-DISRUPT-ELIM');}
    else{if(!R||!R.broken)viol('PAC-DISRUPT','radio no averiada [O23.2]');else hit('PAC-DISRUPT-BREAK');}break;}
   case 'abort':{noAct();if(g.air[o]!==null)viol('PAC-ABORT','avión enemigo sigue en mapa [O23.3]');else hit('PAC-ABORT');if(g.air[s]!==pre.air[s])viol('PAC-ABORT','cambia el avión propio');break;}
   case 'restore':{leaderOnly();if(!Pl.radio||Pl.radio.broken)viol('PAC-RESTORE','radio sigue averiada [O24.2]');else hit('PAC-RESTORE');break;}
   case 'comm':{leaderOnly();const rr=ROLLS.slice(rrIdx).find(x=>/tabla de radio/.test(x.why));if(!rr){viol('PAC-COMM','no hay tirada en la tabla de radio [O24.1a]');break;}
    const yr=g.sc.year?g.sc.year%100:null;const tab=((RADIO[Pl.nat]||{})[rr.r.sum])||[];const av=tab.filter(([k,y])=>yr===null||y.split(',').some(sg=>{const [a,b]=sg.split('-').map(Number);return yr>=a&&yr<=(b===undefined?a:b);}));
    if(!av.length){viol('PAC-COMM',`tabla de radio ${Pl.nat} ${rr.r.sum} año ${yr}: sin entrada (debe elegirse algo) [O24.1b]`);break;}
    const dv=g.vpx-pre.vpx;
    const cur=Pl.radio;
    if(av.some(([k])=>k==='Radio:Denied')&&av.length===1){if(!Pl.denied||cur)viol('PAC-COMM','la tabla da Artillería denegada y el motor no la pone [O24.1d]');else if(dv!==0)viol('PAC-COMM','denegada cuesta PV');else hit('PAC-COMM-DENIED');}
    else if(av.length===1){const [k,,cost]=av[0];if(!cur||cur.k!==Pl.nat+':'+k)viol('PAC-COMM',`radio esperada ${k}, motor ${cur&&cur.k} [O24.1c]`);else if(cur.broken||cur.side!==s||cur.loc!=='radio')viol('PAC-COMM','radio mal colocada (rota/lado/caja)');
     const want=(o==='A'?1:-1)*cost;if(dv!==want)viol('PAC-COMM',`coste de radio ${cost}: ΔPV esperado ${want}, motor ${dv} [O24.1c]`);else hit('PAC-COMM-RADIO');}
    else skip('PAC-COMM(varias entradas posibles: elección del jugador)');
    break;}
   case 'ffe':case 'illum':{leaderOnly();const dv=g.vpx-pre.vpx;if(choice==='illum'){const ns=(g.stars||[]).length;if(ns!==nStar+1&&ns!==nStar)viol('PAC-ILLUM','bengala no registrada');else hit('PAC-ILLUM');}else hit('PAC-FFE');
    if(Pl.radio&&!pre.radio.s||Pl.radio&&Pl.radio.broken!==pre.radio.s.br)viol('PAC-FFE','la radio cambia con Fuego de efecto');break;}
   case 'repair':{const n=actNew.length;if(n!==1||pre.units[actNew[0].id].broken||pre.units[actNew[0].id].sup)viol('PAC-REPAIR','debe activar una unidad sin romper/suprimir [O24.6]');
    if(n===1){const wid=pre.units[actNew[0].id]&&actNew[0].wpn;if(!wid||!pre.wpns[wid]||!pre.wpns[wid].broken)viol('PAC-REPAIR','la unidad activada no tenía arma averiada [O24.6]');else if(g.wpns[wid].broken)viol('PAC-REPAIR','arma sigue averiada [O24.6]');else hit('PAC-REPAIR');}
    let fixed=0;for(const w of Object.values(g.wpns))if(pre.wpns[w.id]&&pre.wpns[w.id].broken&&!w.broken&&w.loc===pre.wpns[w.id].loc)fixed++;if(fixed>1)viol('PAC-REPAIR','se reparan '+fixed+' armas [O24.6: una]');break;}
   case 'bomb':case 'strafe':{if(actNew.length)viol('PAC-ASSET-ACT','aviones no activan unidades [O24.4/5]');hit('PAC-AIR-'+choice);break;}
  }
  if(!['comm','ffe','bomb','strafe'].includes(choice)&&g.vpx!==pre.vpx)viol('PAC-ASSET-VP',`«${choice}» cambia los PV (${pre.vpx}→${g.vpx})`);
 }catch(e){viol('ORACLE-ERR','asset '+e.stack.split('\n').slice(0,2).join('|'));}};
// ---- Aviones: opciones y líneas con LDV de nivel 5 ----
const oAir=P.airRun;
function los5(g,a,b){const H=g.B.h[a],sv={lv:H.lv,t:H.t},sc=g.losCache;try{H.lv=5;if(H.t==='Gully')H.t='Open';g.losCache={};return g.los(a,b);}finally{H.lv=sv.lv;H.t=sv.t;g.losCache=sc;}}
P.airRun=function*(s,kind){const g=this,o=OT(s),ah=g.air[s];if(!ah){yield* oAir.call(this,s,kind);return;}const n0=ROLLS.length;
 const it=oAir.call(this,s,kind);let r=it.next(),dir=null,tgt=null,optsOk=true,expS=null;
 while(!r.done){const q=r.value;let v;if(FORCE&&FORCE.ans&&FORCE.ans[q.kind]!==undefined&&FORCE.ans[q.kind]!==null)v=FORCE.ans[q.kind];else v=yield q;
  if(q.kind==='airHex'&&kind==='bomb'){tgt=v;const exp=ALLHEX.filter(h=>h!==ah&&g.at(h,o).length&&los5(g,ah,h).ok);const got=q.opts.map(x=>x.v);
   for(const h of exp)if(!got.includes(h))viol('PAC-BOMB',`objetivo legal ${h} no ofrecido (LDV como colina nivel 5) [O24.4a]`);for(const h of got)if(!exp.includes(h))viol('PAC-BOMB',`objetivo ilegal ${h} ofrecido [O24.4a]`);hit('PAC-BOMB-OPTS');
   tgt={h:v,rng:hexDist(ah,v),hind:los5(g,ah,v).hind||0};}
  if(q.kind==='airDir'){dir=+v;expS=[];{let h=ah;for(let i=0;i<40;i++){h=C.dirNeighbor(h,dir);if(!h||!ALLHEX.includes(h))break;if((g.at(h,'A').length||g.at(h,'L').length)&&los5(g,ah,h).ok)expS.push(h);}}}r=it.next(v);}
 try{
  const rs=ROLLS.slice(n0);const imp=rs.filter(x=>/^impacto en /.test(x.why)).map(x=>x.why.slice(11));
  if(kind==='bomb'){const tr=rs.find(x=>/puntería/.test(x.why));
   if(!tgt){if(imp.length)viol('PAC-BOMB','impacto sin objetivo');}
   else if(tr){const hitq=tr.r.prod-tgt.hind>tgt.rng;if(g.air[s]===null||g.air[s]!==ah){if(hitq&&!imp.length&&g.air[s]===null)viol('PAC-BOMB',`tirada ${tr.r.prod} −${tgt.hind} > ${tgt.rng} acierta pero no hay impacto [O24.4b]`);if(!hitq&&imp.length)viol('PAC-BOMB','falla pero hay impacto');if(hitq===(imp.length>0))hit('PAC-BOMB-'+(hitq?'HIT':'MISS'));}}
   if(g.air[s]===ah)viol('PAC-BOMB','el bombardero sigue en el mapa [O24.4d]');
  }else if(dir!==null){const exp=expS;
   if(g.air[s]===null){if(JSON.stringify(imp)!==JSON.stringify(exp))viol('PAC-STRAFE',`dirección ${dir}: hexes atacados ${imp} ≠ esperados ${exp} (de cerca a lejos, LDV nivel 5) [O24.5b]`);else hit('PAC-STRAFE');}
   if(g.air[s]===ah)viol('PAC-STRAFE','el caza sigue en el mapa [O24.5c]');}
 }catch(e){viol('ORACLE-ERR','air '+e.stack.split('\n').slice(0,2).join('|'));}};
// ---- tests forzados ----
function drive(g,it){let r=it.next(),k=0;while(!r.done&&k++<80)r=it.next(FORCE&&FORCE.ans&&FORCE.ans[r.value.kind]!==undefined&&FORCE.ans[r.value.kind]!==null?FORCE.ans[r.value.kind]:C.AI.decide(g,r.value));}
function mk(sid,seed){const g=new C.Game(sid,seed,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}return d?[g,d]:null;}
function forced(sid){CUR='esc '+sid+' forzado';
 const runOpt=(opt,den,setup,ans)=>{const m=mk(sid,13);if(!m)return;const [g,d]=m;const s=d.side,o=OT(s);g.air=g.air||{A:null,L:null};const ok=setup(g,s,o);if(!ok){skip('PAC-forzado-'+opt+'(sin preparación)');return;}FORCE={opt,ans:Object.assign({assetOpt:opt},ans||{})};if(opt==='jam')FORCE.ans.evWpn=JAMW;try{drive(g,g.orderAsset(s,den));}finally{FORCE=null;}};
 const rad=(g,s,fpk,br)=>{const nat=g.P[s].nat;const k=Object.keys(CAT).find(x=>x.startsWith(nat+':Radio:')&&CAT[x].kind==='radio');if(!k)return false;const w=g.newWpn(k,s);w.loc='radio';w.broken=!!br;g.P[s].radio=w;return true;};
 const leader=(g,s)=>g.onMap(s).find(u=>g.isLeader(u)&&!u.broken&&!u.sup&&!u.act);
 // Encasquillar: arma enemiga a la vista, sana y averiada
 for(const brk of [false,true])runOpt('jam',true,(g,s,o)=>{const e=g.onMap(o).find(u=>u.wpn);const me=g.onMap(s)[0];if(!e||!me)return false;g.place(me,C.NB[e.hex].find(h=>!g.impass(h)&&!g.enemyIn(h,s))||e.hex);g.wpns[e.wpn].broken=brk;JAMW=e.wpn;return g.enemyWeaponsSeen(s).length>0;});
 for(const brk of [false,true])runOpt('disrupt',true,(g,s,o)=>rad(g,o,0,brk));
 runOpt('abort',true,(g,s,o)=>{g.air[o]=C.ALLHEX[10];return true;});
 // Comunicación establecida con varias tiradas
 for(let sd=1;sd<=6;sd++)runOptSeed('comm',false,sd,(g,s)=>{g.P[s].radio=null;g.P[s].denied=false;g.sc.ssr.nightBP=false;return !!leader(g,s);});
 function runOptSeed(opt,den,seed,setup){const m=mk(sid,seed);if(!m)return;const [g,d]=m;const s=d.side;g.air=g.air||{A:null,L:null};if(!setup(g,s,OT(s)))return;FORCE={opt,ans:{assetOpt:opt}};try{drive(g,g.orderAsset(s,den));}finally{FORCE=null;}}
 runOpt('restore',false,(g,s)=>rad(g,s,0,true)&&!!leader(g,s));
 for(let sd=1;sd<=12;sd++)runOptSeed('ffe',false,sd,(g,s)=>rad(g,s,0,false)&&!!leader(g,s));
 for(let sd=1;sd<=3;sd++)runOptSeed('illum',false,sd,(g,s)=>{g.sc.ssr.nightBP=true;return !!leader(g,s);});
 runOpt('repair',false,(g,s)=>{const u=g.onMap(s).find(x=>x.wpn&&!x.broken&&!x.sup&&!x.act);if(!u)return false;g.wpns[u.wpn].broken=true;return true;});
 for(const kind of ['bomb','strafe'])for(let sd=1;sd<=12;sd++)runOptSeed(kind,false,sd,(g,s)=>{const o=OT(s);const e=g.onMap(o)[0];if(!e)return false;g.air[s]=C.NB[e.hex].find(h=>C.ALLHEX.includes(h))||e.hex;FORCE_AIR=true;return true;});
 // Opciones con estados límite (llamada directa)
 {const m=mk(sid,13);if(m){const [g,d]=m;const s=d.side;g.air=g.air||{A:null,L:null};const k=Object.keys(CAT).find(x=>x.startsWith(g.P[s].nat+':Radio:')&&CAT[x].kind==='radio');
  const w=g.newWpn(k,s);w.loc='radio';g.P[s].radio=null;g.P[s].denied=true;g.sc.ssr.nightBP=false;g.assetOpts(s,false);g.P[s].denied=false;g.assetOpts(s,false);
  g.sc.ssr.nightBP=true;g.assetOpts(s,false);g.sc.ssr.nightBP=false;g.P[s].radio=w;w.broken=false;g.assetOpts(s,false);w.broken=true;g.assetOpts(s,false);
  for(const u of g.onMap(s))if(g.isLeader(u))u.act=true;g.assetOpts(s,false);g.P[s].radio=null;g.assetOpts(s,false);g.air[s]=C.ALLHEX[3];g.assetOpts(s,false);g.assetOpts(s,true);g.air[OT(s)]=C.ALLHEX[4];g.assetOpts(s,true);}}
 // Ametrallamiento con objetivo lejano en cada dirección; impacto con fortificación sola / vulnerabilidad exacta
 for(let dir=1;dir<=6;dir++){const m=mk(sid,13);if(!m)break;const [g,d]=m;const s=d.side,o=OT(s);g.air=g.air||{A:null,L:null};
  const lineEnd=(h,n)=>{let x=h;for(let i=0;i<n;i++){x=C.dirNeighbor(x,dir);if(!x||!C.ALLHEX.includes(x))return null;}return x;};
  const e=g.onMap(o)[0];const ah=C.ALLHEX.find(h=>{const x=lineEnd(h,5);return x&&!g.impass(x)&&!g.at(x).length&&los5(g,h,x).ok;});if(!ah||!e){skip('PAC-STRAFE-forzado(sin línea de 5 con LDV)');continue;}const x=lineEnd(ah,5);
  g.place(e,x);g.air[s]=ah;FORCE={opt:'strafe',ans:{assetOpt:'strafe',airDir:String(dir)}};try{drive(g,g.orderAsset(s,false));}finally{FORCE=null;}}
 for(const [fpT,sumWant] of [[8,10],[8,11],[9,9],[9,10],[9,11],[10,8],[10,9],[10,10]]){for(const side of ['A','L']){const m=mk(sid,13);if(!m)break;const [g]=m;const o=OT(side);const e=g.onMap(o)[0];if(!e)continue;const x=e.hex;g.hm[x].fort=Object.keys(C.FORTES)[0];
   // vecino vacío con fortificación sola
   const nb=C.NB[x].find(h=>C.ALLHEX.includes(h)&&!g.at(h).length&&!g.impass(h));if(nb)g.hm[nb].fort=Object.keys(C.FORTES)[0];
   const c=Object.entries(C.CARDS).find(([k,v])=>v.w+v.c===sumWant&&!v.tr);if(!c)continue;
   for(let i=0;i<8;i++)g.P[side].deck.push(c[0]);
   try{drive(g,g.artyImpact(side,x,fpT,false));}catch(err){viol('ORACLE-ERR','impacto forzado '+err.message);}}}
}
let FORCE_AIR=false;
let ng=0;for(const sid of ids.slice(0,6)){try{forced(sid);}catch(e){viol('ORACLE-ERR','forzado '+e.stack.split('\n').slice(0,3).join(' | '));}}
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}
 console.error(CUR,n);}}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
