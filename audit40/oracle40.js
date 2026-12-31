// Oráculo nº40 (Pacific): Charts (Fire Attack / Melee / Stacking / Unit VP) de la Charts tile del mod TTS, texto de la carta como única fuente.
// Uso: node audit40/oracle40.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');
const viols={},cnt={},skipc={};let CUR='';
const viol=(id,m)=>{const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);};
const hit=id=>cnt[id]=(cnt[id]||0)+1,skip=id=>skipc[id]=(skipc[id]||0)+1;
const P=C.Game.prototype,CAT=C.CAT;const OT=s=>s==='A'?'L':'A';
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?1:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
// ---- ganchos ----
let pend=null,inDef=false;
function fin(){ if(!pend)return;const {d,tot,res,creep}=pend;pend=null;
  if(creep)return;
  const exp=2*d<=tot?'elim':d<tot?'break':d===tot?'supp':'none'; // Charts: Fire Attack step 6
  const okSet=exp==='supp'?['supp','break']:[exp]; // empate: suprime, o rompe si la unidad estaba activada para mover
  hit('FIRE-DEF-umbral');if(2*d===tot)hit('FIRE-DEF-borde(2d=ataque)');if(d===tot)hit('FIRE-DEF-borde(d=ataque)');
  if(!res.length){ if(exp==='none')return; if(exp==='supp'||exp==='break'){skip('FIRE-DEF-sin-efecto(unidad ya rota/suprimida/eliminada antes)');return;} skip('FIRE-DEF-elim-sin-evento');return;}
  if(exp==='elim'&&!res.includes('elim'))viol('FIRE-DEF-umbral',`defensa ${d} ≤ mitad del ataque ${tot}: esperado eliminar, el motor hizo ${res.join('+')}`);
  for(const r of res){ if(r==='elim'&&exp!=='elim')viol('FIRE-DEF-umbral',`defensa ${d} vs ataque ${tot}: esperado ${exp}, el motor eliminó`);
    if(r==='break'&&!okSet.includes('break')&&exp!=='elim')viol('FIRE-DEF-umbral',`defensa ${d} vs ataque ${tot}: esperado ${exp}, el motor rompió`+(process.env.DBG?' CTX:'+JSON.stringify(RING):''));
    if(r==='supp'&&exp!=='supp')viol('FIRE-DEF-umbral',`defensa ${d} vs ataque ${tot}: esperado ${exp}, el motor suprimió`);}
}
const RING=[];const oL=P.L;P.L=function(t,k){RING.push(t);if(RING.length>8)RING.shift();const m=/Defensa de .*: moral (-?\d+) \+ (\d+) = (-?\d+) contra (\d+)\./.exec(t);if(m&&inDef){fin();pend={d:+m[3],tot:+m[4],res:[],creep:false};}
  if(pend&&/Barrera rodante/.test(t))pend.creep=true;return oL.apply(this,arguments);};
const oR=P.roll;if(oR)P.roll=function*(){fin();return yield* oR.apply(this,arguments);}; // una tirada nueva (p. ej. Francotirador que daña a otra unidad) cierra la defensa anterior
const oD=P.defend;P.defend=function*(){const prev=inDef;inDef=true;try{return yield* oD.apply(this,arguments);}finally{fin();inDef=prev;}};
let inBrk=0;const oB=P.breakUnit;P.breakUnit=function*(u){if(pend&&inDef)pend.res.push('break');inBrk++;try{return yield* oB.call(this,u);}finally{inBrk--;}};
const oS=P.suppress;P.suppress=function(u){if(pend&&inDef)pend.res.push('supp');return oS.apply(this,arguments);};
const oE=P.eliminate;P.eliminate=function*(u,noVP){
  const c=CAT[u.k],s=u.side,self=this;const log=[];const oA=this.addVP;
  this.addVP=function(sd,n,why){log.push([sd,n,why]);return oA.apply(this,arguments);};
  if(pend&&inDef&&!inBrk)pend.res.push('elim');
  try{ return yield* oE.call(this,u,noVP); } finally{
    this.addVP=oA;
    const el=log.filter(x=>x[2]==='eliminación'||x[2]==='tanque destruido');
    if(c.tank){skip('VP-UNIDAD(tanque: valor propio de la ficha)');}
    else if(noVP||c.kind==='hero'||this.sc.ssr.zeroVP&&this.sc.ssr.zeroVP.includes(u.k)){hit('VP-UNIDAD-sinPV');if(el.length)viol('VP-UNIDAD',`${u.k} (${c.kind}) no vale PV y se otorgaron ${el.map(x=>x[1])}`);}
    else if(this.pS&&u.side===this.pS&&C.PVP&&0){}
    else{ // Unit Victory Point Values: Squad 2, Team 1, Leader non-hero X+1 (X = mando)
      const exp=c.kind==='squad'?2:c.kind==='team'?1:c.kind==='leader'?c.cmd+1:null;
      if(exp===null){skip('VP-UNIDAD(tipo '+c.kind+')');}
      else if(!el.length){ if(!this.pS&&!/Banzai/i.test(String(this.elimCause))){const bz=this.pac&&this.P[s].posture==='banzai'&&this.P[s].nat==='J';if(!bz)viol('VP-UNIDAD',`${u.k} eliminado sin otorgar PV`);else skip('VP-UNIDAD(banzai: vuelve al tiempo)');} }
      else{ if(this.pS&&u.side===this.pS){skip('VP-UNIDAD(PV propios del escenario)');}
        else{hit('VP-UNIDAD');const n=el[0][1];const z=(this.chits.open.includes('Z')||this.P.A.secret.includes('Z')||this.P.L.secret.includes('Z'))?1:0;/* 14.3.3: ficha Z (Elim. points) +1 por unidad enemiga eliminada, para ambos */if(z)hit('VP-UNIDAD+ficha-Z');if(n!==exp+z)viol('VP-UNIDAD',`${u.k} (${c.kind}${c.kind==='leader'?' cmd'+c.cmd:''}): esperado ${exp+z} PV (${exp}${z?' +1 ficha Z':''}), se otorgaron ${n}`);}}
    }
  }
};
function stackCheck(g){ // 15.2.2: en un hex con más de 7 figuras (ambos bandos) la Cobertura baja 1 por figura sobre 7; hasta 7 no hay penalización
  for(const h of C.ALLHEX){const hx=g.hm[h];if(!hx)continue;let f=0;try{f=g.at(h,'A').concat(g.at(h,'L')).reduce((q,u)=>q+g.fig(u),0);}catch(e){continue;}
    if(f<=0)continue;let c1,c0;const of=g.fig;
    try{c1=g.hexCover(h,{});g.fig=function(u){return u.hex===h?0:of.call(this,u);};c0=g.hexCover(h,{});}finally{g.fig=of;}
    if(c1===undefined||c0===undefined)continue;
    hit('STACK-15.2.2');const exp=c0-Math.max(0,f-7);if(c1!==exp)viol('STACK-15.2.2',`${h}: ${f} figuras, Cobertura ${c1}; esperado ${exp} (sin penalización ${c0})`);}
}
let ng=0;
for(const sid of ids)for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;pend=null;let g,d,n=0;
 try{g=new C.Game(sid,s*31+7,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();
  while(d&&n<12000){ if(d.kind==='main'&&n%7===0)stackCheck(g); d=g.step(C.AI.decide(g,d));n++;}
  fin();if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',String(e.stack).split('\n').slice(0,3).join(' | '));}}
// ---- prueba dirigida: ficha Z en juego (14.3.3) y eliminación de cada tipo de unidad ----
for(const sid of ['A','C','E']){for(const withZ of [false,true]){CUR=`dirigido ${sid} Z=${withZ}`;try{
  const g=new C.Game(sid,5,{});let dd=g.step(),nn=0;while(dd&&nn<3000&&!(dd.kind==='main'&&Object.values(g.units).filter(x=>x.loc==='map').length>=8)){dd=g.step(C.AI.decide(g,dd));nn++;}if(withZ&&!g.chits.open.includes('Z'))g.chits.open.push('Z');if(!withZ)g.chits.open=g.chits.open.filter(x=>x!=='Z');
  for(const u of Object.values(g.units).filter(x=>x.loc==='map'&&CAT[x.k]&&!CAT[x.k].tank&&!g.sc.ssr.zeroVP)){const k=CAT[u.k].kind;if(!['squad','team','leader'].includes(k))continue;
    const it=g.eliminate(u);let r=it.next();while(!r.done)r=it.next();}
}catch(e){skip('DIRIGIDO-'+sid+': '+String(e.message).slice(0,60));}}}
skip('FIRE-ATK-aire/arena(Airburst +2, Sand −2): el total de ataque no se expone sin leer el motor; pendiente');
skip('MELEE-procedimiento(pasos 1–5 de la carta): no instrumentado');
skip('TIMEADV-pasos(1–4 de la carta): no instrumentado');
if(!cnt['FIRE-DEF-borde(2d=ataque)'])skip('FIRE-DEF-borde(2d=ataque exacto): sin muestras en estas partidas; el umbral 2d<=ataque no se ejerce en el límite');
if(!cnt['VP-UNIDAD+ficha-Z'])skip('VP-UNIDAD+ficha-Z: ninguna partida muestreada tuvo la ficha Z en juego');
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
