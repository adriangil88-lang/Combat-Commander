// Oráculo nº17 — Pacific: orden Carga O25 (Banzai). Uso: node audit17/oracle17.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?2:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const P=C.Game.prototype,CAT=C.CAT;const OT=s=>s==='A'?'L':'A';
let CH=null;
const oLegal=P.orderLegal;
P.orderLegal=function(s,o,c){const r=oLegal.call(this,s,o,c);
 if(o==='charge'){const ok=this.P[s].posture==='banzai'&&this.onMap(s).some(u=>!u.act);if((r===true)!==ok)viol('PAC-CHARGE-LEGAL',`Carga legal=${r===true} pero esperado ${ok} (postura ${this.P[s].posture}) [O25]`);else hit('PAC-CHARGE-LEGAL'+(ok?'-SI':'-NO'));}
 return r;};
const oAsk=P.ask;P.ask=function(side,kind,msg,opts,extra){if(CH&&kind==='opfire'){const c=(opts||[]).find(x=>x.v==='card');if(c){if(c.card)viol('PAC-CHARGE-OPFIRE','Op Fire de la Carga ofrece gastar una carta: la activación es automática [O25.2]');else hit('PAC-CHARGE-OPFIRE-FREE');}}return oAsk.call(this,side,kind,msg,opts,extra);};
const oCh=P.orderCharge;
P.orderCharge=function*(s){const g=this;const us=g.onMap(s).filter(u=>!u.act).map(u=>u.id);
 if(g.P[s].posture!=='banzai'||g.P[s].nat!=='J')viol('PAC-CHARGE','Carga sin postura Banzai japonesa [O25]');if(!us.length)viol('PAC-CHARGE','Carga con todas las unidades activadas [O25]');
 const before=Object.fromEntries(g.onMap(s).map(u=>[u.id,{sup:!!u.sup,br:!!u.broken,act:!!u.act}]));
 CH={s,us,before,checked:false};
 const oMove=g.orderMove;g.orderMove=function*(side,list){ // comprobación al empezar el movimiento
  try{const ids2=(list||[]).map(u=>u.id);
   if(JSON.stringify(ids2.slice().sort())!==JSON.stringify(us.slice().sort()))viol('PAC-CHARGE','activadas '+ids2.length+' unidades, esperadas '+us.length+' (todas las no activadas) [O25.1c]');
   for(const id of us){const u=g.units[id];if(u.loc==='map'&&(u.sup||u.broken||!u.act))viol('PAC-CHARGE',`${u.k}: antes de mover debe estar sin supresión (a), reagrupada (b) y activada (c) [O25.1]`);}
   for(const u of g.onMap(s))if(!us.includes(u.id)&&(u.sup!==before[u.id].sup||u.broken!==before[u.id].br||u.act!==before[u.id].act))viol('PAC-CHARGE',`${u.k} ya activada cambia de estado [O25.1]`);
   CH.checked=true;hit('PAC-CHARGE-SETUP');}catch(e){viol('ORACLE-ERR','charge '+e.message);}
  yield* oMove.call(this,side,list);};
 try{yield* oCh.call(this,s);}finally{delete g.orderMove;CH=null;}};
// ---- forzado ----
function drive(g,it){let r=it.next(),k=0;while(!r.done&&k++<400)r=it.next(C.AI.decide(g,r.value));}
function forced(sid){CUR='esc '+sid+' forzado';
 for(const mode of ['normal','algunas-activadas','rotas-supr','sin-banzai']){const g=new C.Game(sid,13,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}if(!d)return;
  const s='A';if(g.P.A.nat!=='J'){skip('PAC-CHARGE-forzado(A no es Japón)');return;}
  const us=g.onMap('A');if(us.length<2){skip('PAC-CHARGE-forzado(pocas unidades)');return;}
  g.P.A.posture=mode==='sin-banzai'?'defend':'banzai';
  if(mode==='algunas-activadas')us[0].act=true;if(mode==='rotas-supr'){us[0].broken=true;us[0].sup=true;us[1].sup=true;}
  g.orderLegal('A','charge');{const fcd=Object.entries(C.CARDS).find(([k,v])=>v.ord==='fire'&&v.nat===g.P.L.nat);if(fcd)g.P.L.hand.push(fcd[0]);}
  if(mode==='sin-banzai')continue;
  g.active='A';try{drive(g,g.orderCharge('A'));}catch(e){viol('ORACLE-ERR','forzado '+e.stack.split('\n').slice(0,2).join('|'));}}}

// ---- nº17b: acciones de Pacific: Enfilada A39, Carga explosiva A40, Bayonetas A34, Ocultas A43 ----
const cardOf=act=>Object.entries(C.CARDS).filter(([k,v])=>v.act===act).map(x=>x[0]);
function setup(sid,seed){const g=new C.Game(sid,seed||13,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}return d?[g,d]:null;}
function driveAns(g,it,ans){let r=it.next(),k=0;while(!r.done&&k++<300){const q=r.value;let v;if(ans&&ans[q.kind]!==undefined)v=typeof ans[q.kind]==='function'?ans[q.kind](q):ans[q.kind];else v=C.AI.decide(g,q);r=it.next(v);}}
const lastLog=(g,re)=>{for(let i=g.log.length-1;i>=0;i--){const m=g.log[i].t.match(re);if(m)return m;}return null;};
function forcedActs(sid){CUR='esc '+sid+' acciones';
 // Enfilada: 2+ piezas vs 1 pieza
 for(const npieces of [1,2,3]){const m=setup(sid);if(!m)return;const [g,d]=m;const s=d.side,o=OT(s);const e=g.onMap(o)[0];if(!e)continue;
  const us=g.onMap(s).filter(u=>!CAT[u.k].tank&&g.pieces(u).length);let ps=[];
  for(const u of us){const nb=C.NB[e.hex].find(x=>C.ALLHEX.includes(x)&&!g.impass(x)&&!g.enemyIn(x,s));if(!nb)continue;g.place(u,nb);const q=g.pieces(u).filter(p=>g.canHit(p,e.hex));ps=ps.concat(q);if(ps.length>=npieces)break;}
  ps=ps.slice(0,npieces);if(ps.length<npieces){skip('PAC-ENFILADE-forzado(faltan piezas)');continue;}
  const c=cardOf('enfilade')[0];g.P[s].hand=[c];
  const st={fp:0,mods:[],sus:0,spray:null,played:new Set()};const ctx={};
  const opts=g.fireActionOpts(s,ps,[e.hex],st,ctx);const en=opts.find(x=>x.act==='enfilade');
  if(npieces<2){if(en)viol('PAC-ENFILADE','Enfilada ofrecida con una sola pieza [A39]');else hit('PAC-ENFILADE-NO1');}
  else{if(!en)viol('PAC-ENFILADE',`Enfilada no ofrecida con ${npieces} piezas [A39]`);else if(en.bonus!==npieces-1)viol('PAC-ENFILADE',`bonus ${en.bonus}, esperado ${npieces-1} [A39: +1 por pieza tras la primera]`);else{hit('PAC-ENFILADE-OFR'+npieces);
    const base=g.groupFP(ps,[e.hex]).fp;g.P[s].hand=[c];const n0=g.log.length;
    driveAns(g,g.fireAttack(s,ps,[e.hex],{}),{fireActs:q=>q.opts.find(x=>x.act==='enfilade')?q.opts.find(x=>x.act==='enfilade').v:'no'});
    const m2=lastLog(g,/Ataque: PF (-?\d+)/);if(m2){const fpf=+m2[1];if(fpf!==base+npieces-1)viol('PAC-ENFILADE',`PF final ${fpf}, esperado ${base}+${npieces-1} [A39]`);else hit('PAC-ENFILADE-FP');}else skip('PAC-ENFILADE(sin línea de ataque)');}}}
 // Carga explosiva: dobles vs hex adyacente con fortificación
 for(const mode of ['dobles','sin-dobles','sin-fort','no-adyacente']){const m=setup(sid);if(!m)return;const [g,d]=m;const s=d.side,o=OT(s);const e=g.onMap(o)[0];if(!e)continue;
  const u=g.onMap(s).find(x=>!CAT[x.k].tank&&g.pieces(x).length);if(!u)continue;const nb=C.NB[e.hex].find(x=>C.ALLHEX.includes(x)&&!g.impass(x)&&!g.enemyIn(x,s));if(!nb)continue;
  if(mode!=='no-adyacente')g.place(u,nb);
  if(mode!=='sin-fort')g.hm[e.hex].fort='pillbox';else delete g.hm[e.hex].fort;
  const ps=g.pieces(u).filter(p=>g.canHit(p,e.hex));if(!ps.length){skip('PAC-EXPLO-forzado(sin pieza que alcance)');continue;}
  const card=Object.entries(C.CARDS).find(([k,v])=>!v.tr&&(mode==='sin-dobles'?v.w!==v.c:v.w===v.c));g.P[s].deck.push(card[0]);g.P[s].hand=[cardOf('explosive charge')[0]];g.noInit=true;
  let asked=false;driveAns(g,g.fireAttack(s,ps,[e.hex],{}),{explosive:q=>{asked=true;return 'yes';}});
  const expAsk=mode==='dobles'&&adjOK(g,ps,e.hex);
  if(expAsk&&!asked)viol('PAC-EXPLO','con dobles contra hex adyacente con fortificación no se ofrece Carga explosiva [A40]');
  else if(!expAsk&&asked)viol('PAC-EXPLO',`Carga explosiva ofrecida en modo ${mode} [A40]`);
  else if(expAsk){if(g.hm[e.hex].fort)viol('PAC-EXPLO','la fortificación no se elimina [A40]');else hit('PAC-EXPLO-ELIM');}else hit('PAC-EXPLO-NO-'+mode);}
 // Bayonetas en melé
 {const m=setup(sid);if(!m)return;const [g,d]=m;const s=d.side,o=OT(s);const e=g.onMap(o)[0],u=g.onMap(s)[0];if(e&&u){g.place(u,e.hex);g.noInit=true;g.active=s;
  g.P[s].hand=[cardOf('bayonets')[0]];g.P[o].hand=[];let asked=0;
  try{driveAns(g,g.melee(e.hex),{bayonets:q=>{asked++;return 'yes';}});}catch(err){viol('ORACLE-ERR','melé '+err.message);}
  const ml=lastLog(g,new RegExp(SIDEN(s)+': PF de melé (\\d+)(?: \\+(\\d+))? \\+ (\\d+) = (\\d+)'));
  if(!asked)viol('PAC-BAYONET','Bayonetas no ofrecida antes de la tirada de melé [A34]');else hit('PAC-BAYONET-OFR');
  if(ml&&asked){const f=+ml[1],bon=+(ml[2]||0),r=+ml[3],tot=+ml[4];if(tot!==f+bon+r||bon<2)viol('PAC-BAYONET',`melé ${f}+${bon}+${r}=${tot}: falta +2 de Bayonetas [A34]`);else hit('PAC-BAYONET-FP');}}}
 // Ocultas: Cueva / Trinchera / Fortín en Defensa; Pinchos al entrar
 for(const [act,fort,mode] of [['hidden trenchline','trench','ok'],['hidden pillbox','pillbox','ok'],['hidden cave','cave','ok'],['hidden trenchline','trench','posture'],['hidden trenchline','trench','fort'],['hidden cave','cave','nocrest']]){
  const m=setup(sid);if(!m)return;const [g,d]=m;const s='A',o='L';if(g.P.A.nat!=='J'){skip('PAC-HIDDEN-forzado(A no es Japón)');return;}
  const tgt=g.onMap('A').find(u=>!CAT[u.k].tank);if(!tgt)continue;const h=tgt.hex;g.P.A.posture=mode==='posture'?'attack':'defend';
  if(mode==='fort')g.hm[h].fort='foxholes';else delete g.hm[h].fort;
  if(act==='hidden cave'&&mode==='ok'){const hh=C.ALLHEX.find(x=>g.isCrestHex(x)&&!g.isWater(x)&&!g.impass(x));if(!hh){skip('PAC-CAVE-forzado(sin hex cresta)');continue;}g.place(tgt,hh);}
  const hx=tgt.hex;if(g.isWater(hx)||g.impass(hx)){skip('PAC-HIDDEN-forzado(hex de agua)');continue;}const crest=g.isCrestHex(hx);if(act==='hidden cave'&&mode==='nocrest'&&crest){skip('PAC-CAVE-forzado(hex ya cresta)');continue;}
  g.P.A.hand=cardOf(act).slice(0,1);let offered=false;
  try{driveAns(g,g.defend('A',[hx],9,{}),{defActs:q=>{const x=q.opts.find(y=>y.card&&CARDS_(y.card).act===act);if(x){offered=true;return x.v;}return 'no';}});}catch(err){viol('ORACLE-ERR','defensa '+err.message);}
  const exp=mode==='ok'&&!g.isWater(hx)&&(act!=='hidden cave'||crest)&&!(g.hm[hx].fort&&mode==='fort');
  if(mode==='ok'){if(!offered)viol('PAC-HIDDEN',`«${act}» no ofrecida en hex válido ${hx} [A43]`);else if(g.hm[hx].fort!==fort&&tgt.loc==='map')viol('PAC-HIDDEN',`«${act}»: fortificación ${g.hm[hx].fort}≠${fort} [A43]`);else hit('PAC-HIDDEN-'+fort);}
  else if(offered)viol('PAC-HIDDEN',`«${act}» ofrecida en modo ${mode} (postura no Defensor / ya hay fortificación / no es cresta) [A43]`);else hit('PAC-HIDDEN-NO-'+mode);}
 // Panji: tras entrar un enemigo
 for(const mode of ['minas','alambrada','defensor-no']){const m=setup(sid);if(!m)return;const [g,d]=m;if(g.P.A.nat!=='J')return;const mover=g.onMap('L').find(u=>!CAT[u.k].tank);if(!mover)continue;const h=mover.hex;if(g.isWater(h)){skip('PAC-PANJI-forzado(hex de agua)');continue;}delete g.hm[h].fort;
  g.P.A.posture=mode==='defensor-no'?'attack':'defend';g.P.A.hand=cardOf('hidden panji').slice(0,1);let offered=false;
  try{driveAns(g,g.reactToMove('L',{us:[mover],spent:1},h,{ids:new Set([mover.id])},false),{hiddenFort:q=>{const x=q.opts.find(y=>y.v==='hpj');if(x){offered=true;return 'hpj';}return 'no';},panjiKind:q=>mode==='alambrada'?'w':'m'});}catch(err){viol('ORACLE-ERR','panji '+err.message);}
  if(mode==='defensor-no'){if(offered)viol('PAC-PANJI','Panji ofrecida a quien no es Defensor [A43]');else hit('PAC-PANJI-NO');}
  else if(!offered)viol('PAC-PANJI','Panji no ofrecida [A43.3]');else if(g.hm[h].fort!==(mode==='minas'?'mines':'wire'))viol('PAC-PANJI',`fortificación ${g.hm[h].fort} [A43.3]`);else hit('PAC-PANJI-'+mode);}
}
function adjOK(g,ps,h){return ps.some(p=>C.hexDist(g.pStat(p).hex,h)===1);}
const CARDS_=k=>C.CARDS[k];const SIDEN=s=>s==='A'?'Japón':'Aliados';
let ng=0;for(const sid of ids.slice(0,8)){try{forcedActs(sid);}catch(e){viol('ORACLE-ERR','acciones '+e.stack.split('\n').slice(0,3).join(' | '));}}
for(const sid of ids.slice(0,8)){try{forced(sid);}catch(e){viol('ORACLE-ERR','forzado '+e.stack.split('\n').slice(0,3).join(' | '));}}
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}
 console.error(CUR,n);}}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
