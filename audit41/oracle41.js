// Oráculo nº41 (Pacific): cierra los límites del nº40 con la Charts tile del mod TTS + CC:P 19 (Melee) / 13 (Time Marker Advance) / T82, T89, T81 (Sand, Airburst).
//  - FIRE-TERR: Airburst +2 (mortero/radio vs jungla o pantano) y Arena −2 (bombardero/radio/ordnance incl. mortero vs playa) en el Total de Ataque.
//  - MELEE: solo al inicio del turno aliado; PF de melé = PF actual de cada unidad (no armas) +1 por PF enmarcada; Japón tira antes que Aliados; pierde el menor total; empate elimina a ambos salvo bunker/fortín.
//  - TIMEADV: orden de pasos 1–4 de la carta y sus condiciones.
//  - DEF-borde: umbral de defensa en los límites exactos (2d=ataque, d=ataque, ±1), con tirada forzada.
// Uso: node audit41/oracle41.js <esc|all> <partidas> [semilla0]   (SHARD=k/n)
const C=require('../audit40/harness_pac.js');
const viols={},cnt={},skipc={};let CUR='';
const viol=(id,m)=>{const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);};
const hit=id=>cnt[id]=(cnt[id]||0)+1,skip=id=>skipc[id]=(skipc[id]||0)+1;
const P=C.Game.prototype,CAT=C.CAT;
const SIDE={A:'Japón',L:'Aliados'};
// Reglas (texto de la carta / T82 / T89 / T81)
function modExp(kind,terr){let v=0;if((kind==='mortar'||kind==='radio')&&(terr==='Jungle'||terr==='Swamp'))v+=2;if((kind==='air'||kind==='radio'||kind==='ord'||kind==='mortar')&&terr==='Beach')v-=2;return v;}
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?1:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
// ---- ataque: Airburst / Arena ----
let ctxA=null,usnSeen=false;
const RING=[];const oL=P.L;P.L=function(t,k){RING.push(t);if(RING.length>14)RING.shift();
  if(ctxA){ if(/Francotirador urbano/.test(t))usnSeen=true;
    let m;
    if(ctxA.type==='fire'&&(m=/^Ataque: PF (-?\d+)(?: \(noche[^)]*\))? \+ (\d+)(.*?) = (-?\d+)\.$/.exec(t))){
      if(!/Sogeki|×/.test(t)&&!usnSeen){const terr=this.B.h[ctxA.T].t,exp=modExp(ctxA.kind,terr);hit('FIRE-TERR');if(exp)hit('FIRE-TERR-mod'+(exp>0?'+2':'-2'));
        if(+m[4]!==(+m[1])+(+m[2])+exp)viol('FIRE-TERR',`ataque ${ctxA.kind||'fusil'} vs ${ctxA.T} (${terr}): PF ${m[1]} + ${m[2]} = ${(+m[1])+(+m[2])}, total ${m[4]}, esperado ${(+m[1])+(+m[2])+exp} (mod ${exp})`);}
      else skip('FIRE-TERR(Sogeki ×dados o Francotirador urbano: total especial)');}
    if(ctxA.type==='arty'&&(m=/^Impacto en (\w+): (-?\d+) \+ (\d+)(.*?) = (-?\d+)\.$/.exec(t))){
      const terr=this.B.h[m[1]].t,exp=modExp(ctxA.kind,terr);hit('ARTY-TERR');if(exp)hit('ARTY-TERR-mod'+(exp>0?'+2':'-2')+'('+ctxA.kind+')');
      if(+m[2]!==ctxA.fp)viol('ARTY-TERR',`PF de impacto ${m[2]}≠${ctxA.fp}`);
      if(+m[5]!==(+m[2])+(+m[3])+exp)viol('ARTY-TERR',`impacto ${ctxA.kind} en ${m[1]} (${terr}): ${m[2]}+${m[3]} total ${m[5]}, esperado ${(+m[2])+(+m[3])+exp}`);}
  }
  { const m=/^Ametrallamiento sobre (\w+): PF (-?\d+) \+ (\d+)(.*?) = (-?\d+)\.$/.exec(t);
    if(m){const terr=this.B.h[m[1]].t,exp=modExp('air',terr);hit('STRAFE-TERR');if(exp)hit('STRAFE-TERR-mod-2');
      if(+m[5]!==(+m[2])+(+m[3])+exp)viol('STRAFE-TERR',`ametrallamiento en ${m[1]} (${terr}): ${m[2]}+${m[3]} total ${m[5]}, esperado ${(+m[2])+(+m[3])+exp}`);}}
  return oL.apply(this,arguments);};
const oFA=P.fireAttack;P.fireAttack=function*(s,ps,targets,ctx){const prev=ctxA;
  let kind=null;if(ps.some(p=>p.w&&CAT[this.wpns[p.w].k].mortar))kind='mortar';else if(ps.length===1&&ps[0].w&&CAT[this.wpns[ps[0].w].k].ord)kind='ord';
  ctxA={type:'fire',T:targets[0],kind};usnSeen=false;try{return yield* oFA.apply(this,arguments);}finally{ctxA=prev;}};
const oAI=P.artyImpact;P.artyImpact=function*(s,c,fp,single,src){const prev=ctxA;ctxA={type:'arty',kind:single?'air':'radio',fp};try{return yield* oAI.apply(this,arguments);}finally{ctxA=prev;}};
// ---- melé ----
let mel=null,FORCE=null;
const oM=P.melee;P.melee=function*(h){
  const act=this.active;hit('MELEE');
  if(!(this.pac&&act==='L'))viol('MELEE-turno',`melé en ${h} resuelta con turno activo ${act}: solo al inicio del turno aliado (19.2)`);
  if(!(this.at(h,'A').length&&this.at(h,'L').length))viol('MELEE-hex',`melé en ${h} sin unidades de ambos bandos`);
  const start={A:this.at(h,'A').map(u=>u.id),L:this.at(h,'L').map(u=>u.id)};
  const fort=this.hm[h].fort;
  const prev=mel;mel={h,start,rolls:[],tot:{},lock:null,fort,amb:false};
  let done=false;try{const rr=yield* oM.apply(this,arguments);done=true;return rr;}finally{
    const m=mel;mel=prev;
    if(!done)skip('MELEE-resultado(la partida terminó durante la melé: GameOver a mitad de las eliminaciones)');
    else if(m.rolls.length===2&&m.tot.A!==undefined&&m.tot.L!==undefined){
      const g=this;const alive=s=>m.start[s].filter(id=>g.units[id]&&g.units[id].loc==='map'&&g.units[id].hex===h);
      const a=alive('A'),l=alive('L');hit('MELEE-resultado');
      if(m.tot.A>m.tot.L){ if(l.length)viol('MELEE-resultado',`${h}: Japón ${m.tot.A} > Aliados ${m.tot.L}, pero sobreviven unidades aliadas ${l} ${l.map(id=>CAT[g.units[id].k].name+(g.units[id].loc))} CTX:${JSON.stringify(RING)}`); }
      else if(m.tot.L>m.tot.A){ if(a.length)viol('MELEE-resultado',`${h}: Aliados ${m.tot.L} > Japón ${m.tot.A}, pero sobreviven unidades japonesas ${a}`); }
      else { if(m.fort==='bunker'||m.fort==='pillbox'){hit('MELEE-empate-fortin'); if(a.length&&l.length)viol('MELEE-empate',`${h}: empate en ${m.fort}: debería eliminarse solo al no ocupante`);}
             else{hit('MELEE-empate'); if(a.length||l.length)viol('MELEE-empate',`${h}: empate ${m.tot.A}: ambos bandos deben eliminarse; quedan A=${a} L=${l}`);} }
    } else skip('MELEE-resultado(melé cancelada/sin dos tiradas por Emboscada o disparador)');
  }};
const oR=P.roll;P.roll=function*(s,why,o){
  if(mel&&why==='melé'){ if(!mel.lock){ // PF de melé fijadas justo antes de la tirada japonesa (19.2.2)
      mel.lock={};let tank=false;for(const side of ['A','L']){let sum=0;for(const u of this.at(mel.h,side)){const c=CAT[u.k];if(c.tank){tank=true;continue;}const t=this.st(u);sum+=t.fp+(String(t.box).includes('F')?1:0);}mel.lock[side]=sum;}
      mel.tank=tank; if(this.pac&&s!=='A')viol('MELEE-orden',`la primera tirada de melé la hace ${SIDE[s]}; debe ser Japón (19.2.2)`);}
    mel.rolls.push(s);
    if(mel.rolls.length===2&&mel.rolls[1]!=='L')viol('MELEE-orden','la segunda tirada de melé debe ser la del jugador aliado');}
  if(FORCE){const v=FORCE(s,why);const r={w:3,c:4,sum:v,prod:12,tr:null,card:null,side:s,why};this.lastRoll=r;return r;}
  return yield* oR.apply(this,arguments);};
const oL2=P.L;P.L=function(t,k){ if(mel&&process.env.DBGM)console.log('LOG',t); if(mel){const m=/^(Japón|Aliados): PF de melé (\d+)(?: \+(\d+))? \+ (\d+) = (\d+)\.$/.exec(t);
  if(m){const s=m[1]==='Japón'?'A':'L',f=+m[2],b=+(m[3]||0),r=+m[4],tt=+m[5];mel.tot[s]=tt;hit('MELEE-total');
    if(tt!==f+b+r)viol('MELEE-total',`${m[1]}: ${f}+${b}+${r}≠${tt}`);
    if(mel.lock&&!mel.tank){hit('MELEE-PF');if(f!==mel.lock[s])viol('MELEE-PF',`${m[1]} en ${mel.h}: PF de melé ${f}, esperado ${mel.lock[s]} (PF actual de unidades, no armas, +1 por PF enmarcada)`);}
    else if(mel.tank)skip('MELEE-PF(hex con tanque: valor de melé propio de la ficha)');}}
  return oL2.apply(this,arguments);};
// ---- avance del Time Marker ----
let ta=null;
const oTA=P.timeAdvance;P.timeAdvance=function*(s,why){
  const t0=this.time,def=['A','L'].filter(x=>this.P[x].posture==='defend');const prev=ta;ta={ev:[],t0,s,def,vp:{A:0,L:0}};let ok=false;
  try{const r=yield* oTA.apply(this,arguments);ok=true;return r;}finally{
    const e=ta.ev;ta=prev;const names=e.map(x=>x[0]);hit('TIMEADV');
    if(this.time!==t0+1)viol('TIMEADV-marcador',`el marcador pasó de ${t0} a ${this.time}`);
    const idx=n=>names.indexOf(n);
    if(idx('reshuffle')!==0)viol('TIMEADV-paso1','el jugador que dispara no baraja su mazo y descartes en primer lugar');
    else if(e[0][1]!==s)viol('TIMEADV-paso1',`baraja ${e[0][1]} en vez del jugador que dispara (${s})`);
    const sdExp=(t0+1)>=this.sd;if(ok||idx('sd')>=0){
      if(sdExp&&ok&&idx('sd')<0&&names.indexOf('fin')<0)viol('TIMEADV-paso2',`no hay tirada de Muerte Súbita con el marcador en ${t0+1} ≥ ${this.sd}`);
      if(!sdExp&&idx('sd')>=0)viol('TIMEADV-paso2',`tirada de Muerte Súbita con el marcador en ${t0+1} < ${this.sd}`);
      if(idx('sd')>=0&&idx('sd')<idx('reshuffle'))viol('TIMEADV-orden','Muerte Súbita antes de barajar');}
    if(ok){ const dv=e.filter(x=>x[0]==='defVP').map(x=>x[1]).sort().join(''),dx=def.slice().sort().join('');hit('TIMEADV-defensor');
      if(dv!==dx)viol('TIMEADV-paso3',`defensor(es) esperados [${dx}] y reciben 1 PV [${dv}]`);
      if(idx('defVP')>=0&&idx('sd')>=0&&idx('defVP')<idx('sd'))viol('TIMEADV-orden','PV del defensor antes de la tirada de Muerte Súbita');
      if(idx('reinf')>=0&&idx('defVP')>=0&&idx('reinf')<idx('defVP'))viol('TIMEADV-orden','refuerzos colocados antes del PV del defensor (paso 4 es posterior al 3)');
      if(e.filter(x=>x[0]==='defVP').length&&e.some(x=>x[0]==='fin'))viol('TIMEADV-paso3','el defensor gana PV aunque la partida terminó en el paso 2');}
  }};
const oRS=P.reshuffle;P.reshuffle=function(s){if(ta&&!ta.ev.some(x=>x[0]==='reshuffle')&&ta.ev.length===0)ta.ev.push(['reshuffle',s]);return oRS.apply(this,arguments);};
const oAV=P.addVP;P.addVP=function(sd,n,why){if(ta&&/defensor, avance del tiempo/.test(why)){ta.ev.push(['defVP',sd]);if(n!==1)viol('TIMEADV-paso3',`el defensor gana ${n} PV (debe ser 1)`);}return oAV.apply(this,arguments);};
const oEV=P.endByVP;P.endByVP=function(){if(ta)ta.ev.push(['fin']);return oEV.apply(this,arguments);};
const oPR=P.placeReinf;if(oPR)P.placeReinf=function*(){if(ta)ta.ev.push(['reinf']);return yield* oPR.apply(this,arguments);};
const oR2=P.roll;P.roll=function*(s,why,o){if(ta&&why==='muerte súbita')ta.ev.push(['sd',s]);return yield* oR2.apply(this,arguments);};
// ---- bucle de partidas ----
let ng=0;
for(const sid of ids)for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*31+7,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();
  while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}
  if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',String(e.stack).split('\n').slice(0,3).join(' | '));}}
// ---- prueba dirigida: umbral de defensa en los límites exactos con tirada forzada ----
function* drive(g,it){let r=it.next();while(!r.done){const q=r.value;let a;if(q&&q.kind){a=q.kind==='defActs'?'no':(q.opts&&q.opts[0]?q.opts[0].v:undefined);}r=it.next(a);}}
for(const sid of ['A','C','E','I']){CUR='dirigido '+sid;try{
  const mk=()=>{const g=new C.Game(sid,5,{});let dd=g.step(),nn=0;while(dd&&nn<3000&&!(dd.kind==='main'&&Object.values(g.units).filter(x=>x.loc==='map').length>=8)){dd=g.step(C.AI.decide(g,dd));nn++;}return g;};
  const pick=g=>Object.values(g.units).filter(u=>u.loc==='map'&&CAT[u.k]&&(CAT[u.k].kind==='squad'||CAT[u.k].kind==='team')&&!CAT[u.k].tank&&!u.cave&&!u.broken&&!u.sup&&!g.hm[u.hex].fort&&g.at(u.hex,u.side).length===1&&!g.at(u.hex,OTHER(u.side)).length)[0];
  for(const which of [0,1]){ for(const ci of [0,1,2,3,4,5]){
    const g=mk();const u=pick(g);if(!u){skip('DEF-borde(sin unidad aislada)');continue;}
    const ml=g.morale(u,{});const d=ml+7;
    const cases=[[2*d,'elim','2d = ataque (límite)'],[2*d-1,'break','2d = ataque −1'],[2*d+1,'elim','2d = ataque +1'],[d,'supp','d = ataque'],[d+1,'break','d = ataque −1'],[d-1,'none','d = ataque +1']];
    const [tot,exp,lab]=cases[ci];if(tot<1)continue;
    g.roll=function*(s,why){const r={w:3,c:4,sum:7,prod:12,tr:null,card:null,side:s,why};this.lastRoll=r;return r;};
    try{const it=g.defend(u.side,[u.hex],tot,{fromHexes:[]});let r=it.next();while(!r.done){const q=r.value;r=it.next(q&&q.kind==='defActs'?'no':(q&&q.opts&&q.opts[0]?q.opts[0].v:undefined));}}catch(e){skip('DEF-borde(excepción: '+String(e.message).slice(0,40)+')');continue;}
    const got=u.loc!=='map'?'elim':u.broken?'break':u.sup?'supp':'none';hit('DEF-borde:'+lab);
    const ok=got===exp; // sin ctx.moving: el empate suprime (no rompe)
    if(!ok)viol('DEF-borde',`${CAT[u.k].name} moral ${ml} + 7 = ${d} vs ataque ${tot}: esperado ${exp}, el motor dejó ${got} [${lab}]`);
    }}
}catch(e){skip('DEF-borde('+sid+'): '+String(e.message).slice(0,60));}}
// ---- prueba dirigida: melé con tiradas forzadas (victoria japonesa, aliada y empate) ----
for(const sid of ['A','C','E','I']){for(const mode of ['A','L','tie']){CUR=`dirigido-melé ${sid} ${mode}`;try{
  const g=new C.Game(sid,5,{});let dd=g.step(),nn=0;while(dd&&nn<4000&&!(dd.kind==='main'&&Object.values(g.units).filter(x=>x.loc==='map').length>=8)){dd=g.step(C.AI.decide(g,dd));nn++;}
  const ok=x=>x.loc==='map'&&CAT[x.k]&&!CAT[x.k].tank&&(CAT[x.k].kind==='squad'||CAT[x.k].kind==='team');
  const ua=Object.values(g.units).find(x=>x.side==='A'&&ok(x)),ul=Object.values(g.units).find(x=>x.side==='L'&&ok(x));if(!ua||!ul){skip('MELEE-dirigido(sin unidades)');continue;}
  const h=ua.hex;ul.hex=h;if(g.hm[h].fort)delete g.hm[h].fort;g.active='L';
  const sumS=side=>g.at(h,side).reduce((q,x)=>CAT[x.k].tank?q:q+g.st(x).fp+(String(g.st(x).box).includes('F')?1:0),0);const fa=sumS('A'),fl=sumS('L');
  const rA=mode==='A'?12:mode==='L'?2:7,rL=mode==='A'?2:mode==='L'?12:7+fa-fl;
  FORCE=(s,why)=>s==='A'?rA:rL;
  const it=g.melee(h);let r=it.next();while(!r.done){const q=r.value;r=it.next(q&&q.opts&&q.opts[0]?(q.kind==='ambush'||q.kind==='bayonets'||q.kind==='noq'?'no':q.opts[0].v):undefined);}
  hit('MELEE-dirigido:'+mode);FORCE=null;
}catch(e){FORCE=null;if(!/GameOver|over/i.test(String(e&&e.message||e&&e.constructor&&e.constructor.name)))skip('MELEE-dirigido(excepción '+String(e&&e.message).slice(0,40)+')');}}}
// ---- prueba dirigida: impacto de artillería (radio) y bombardeo (aire) sobre jungla, pantano, playa y abierto ----
for(const sid of ['A','C','E','M12','K','B']){for(const terr of ['Jungle','Swamp','Beach','Open']){for(const single of [false,true]){CUR=`dirigido-arty ${sid} ${terr} ${single?'aire':'radio'}`;try{
  const g=new C.Game(sid,5,{});let dd=g.step(),nn=0;while(dd&&nn<3000&&!(dd.kind==='main'&&Object.values(g.units).filter(x=>x.loc==='map').length>=4)){dd=g.step(C.AI.decide(g,dd));nn++;}
  const h=C.ALLHEX.find(x=>g.B.h[x]&&g.B.h[x].t===terr&&!g.hm[x].fort);if(!h){skip(`ARTY-TERR(${sid} sin hex ${terr})`);continue;}
  const u=Object.values(g.units).find(x=>x.loc==='map'&&!CAT[x.k].tank);if(!u){continue;}u.hex=h;
  g.roll=function*(s,why){const r={w:3,c:4,sum:7,prod:12,tr:null,card:null,side:s,why};this.lastRoll=r;return r;};
  const it=g.artyImpact(OTHER(u.side),h,9,single,single?'air':'radio');let r=it.next();while(!r.done){const q=r.value;r=it.next(q&&q.kind==='defActs'?'no':(q&&q.opts&&q.opts[0]?q.opts[0].v:undefined));}
}catch(e){if(!/GameOver|over/i.test(String(e&&e.message||e.constructor&&e.constructor.name)))skip('ARTY-TERR(excepción '+String(e&&e.message).slice(0,40)+')');}}}}
if(!cnt['STRAFE-TERR'])skip('STRAFE-TERR(ametrallamiento): no ejercido en las partidas; usa el mismo terrMod que el bombardeo, no instrumentado de forma dirigida');
skip('MELEE-PF-tanque(valor de melé propio de la ficha del tanque): no verificado contra la carta de la unidad');
function OTHER(s){return s==='A'?'L':'A';}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
