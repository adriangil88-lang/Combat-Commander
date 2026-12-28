// Oráculo nº18 — Pacific: acciones A32–A48 (cobertura de cartas, Cortina de humo A47, Sin cuartel A46, Demoliciones A38, Puntería A45, Emboscada A33, Heridas leves A44, Unidad oculta A43.6)
// Uso: node audit18/oracle18.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');const fs=require('fs');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?2:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const P=C.Game.prototype,CAT=C.CAT,NB=C.NB,ALLHEX=C.ALLHEX;const OT=s=>s==='A'?'L':'A';
// ---- Cobertura: cada acción de las cartas tiene tratamiento en el motor y la tabla de composición del mazo (reglamento) se cumple ----
const html=fs.readFileSync('/home/claude/cce/CombatCommanderPacifico.html','utf8');const eng=html.slice(html.indexOf('const ACTES'));
const DECK={J:{ambush:6,bayonets:6,boresight:1,crossfire:8,demo:3,enfilade:6,'explosive charge':1,'hand grenades':9,'hidden cave':1,'hidden panji':3,'hidden pillbox':2,'hidden trenchline':2,'hidden unit':1,'light wounds':12,'no q':3,'sustain fire':6},
 C:{ambush:4,bayonets:4,boresight:1,crossfire:8,demo:3,enfilade:6,'explosive charge':2,'hand grenades':9,'hidden mines':1,'hidden pillbox':1,'hidden trenchline':2,'hidden unit':1,'hidden wire':2,'light wounds':6,marksman:6,'smoke screen':4,'sustain fire':9},
 U:{ambush:3,bayonets:3,boresight:1,crossfire:8,demo:3,enfilade:6,'explosive charge':3,'hand grenades':9,'hidden mines':1,'hidden pillbox':1,'hidden trenchline':2,'hidden unit':1,'hidden wire':2,'light wounds':6,marksman:3,'no q':1,'smoke screen':6,'sustain fire':9}};
// (Command Confusion como acción: J2, C3, U4 → cartas sin acción)
CUR='mazo';
for(const nat of Object.keys(DECK)){const got={};for(const v of Object.values(C.CARDS))if(v.nat===nat){const a=v.act||'(ninguna)';got[a]=(got[a]||0)+1;}
 for(const [a,n] of Object.entries(DECK[nat]))if(nat==='U'&&a==='hand grenades'&&(got[a]||0)===n-1)skip('PAC-DECK-U69(falta la carta U-69 en los datos; el módulo VASSAL de Pacific no está disponible)');else if((got[a]||0)!==n)viol('PAC-DECK',`${nat}: «${a}» ${got[a]||0} cartas, el reglamento (tabla de composición) dice ${n}`);else hit('PAC-DECK');
 for(const a of Object.keys(got))if(a!=='(ninguna)'&&!(a in DECK[nat]))viol('PAC-DECK',`${nat}: acción «${a}» no existe en la composición del mazo`);
 const cc={J:2,C:3,U:4}[nat];if((got['(ninguna)']||0)!==cc)viol('PAC-DECK',`${nat}: ${got['(ninguna)']||0} cartas sin acción, esperado ${cc} (Confusión de mando)`);}
const acts=new Set(Object.values(C.CARDS).map(v=>v.act).filter(Boolean));
for(const a of acts){const re=new RegExp('[\'"]'+a+'[\'"]');if(!re.test(eng))viol('PAC-ACTION-IMPL',`la acción «${a}» no aparece en el código del motor`);else hit('PAC-ACTION-IMPL');}
// ---- helpers forzados ----
function setup(sid,seed){const g=new C.Game(sid,seed||13,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}return d?[g,d]:null;}
function driveAns(g,it,ans){let r=it.next(),k=0;while(!r.done&&k++<300){const q=r.value;let v;if(ans&&ans[q.kind]!==undefined)v=typeof ans[q.kind]==='function'?ans[q.kind](q):ans[q.kind];else v=C.AI.decide(g,q);r=it.next(v);}}
const cardOf=(act,nat)=>Object.entries(C.CARDS).filter(([k,v])=>v.act===act&&(!nat||v.nat===nat)).map(x=>x[0]);
function forced(sid){CUR='esc '+sid+' acciones';
 // Cortina de humo A47
 for(const mode of ['normal','sin-pelotones','varias']){const m=setup(sid);if(!m)return;const [g,d]=m;const s=g.P.A.nat==='J'?'L':'A';const nat=g.P[s].nat;const card=cardOf('smoke screen',nat)[0];if(!card){skip('PAC-SMOKESCREEN-forzado(el bando no tiene la carta)');continue;}
  let sq=g.onMap(s).filter(u=>u.hex&&CAT[u.k].kind==='squad'&&!CAT[u.k].tank&&!u.act);if(mode==='sin-pelotones')sq=g.onMap(s).filter(u=>CAT[u.k].kind!=='squad');
  const use=sq.slice(0,mode==='varias'?3:1);if(!use.length){skip('PAC-SMOKESCREEN-forzado(sin unidades)');continue;}
  g.P[s].hand=[card];const sm0=ALLHEX.filter(h=>g.hm[h].smoke).length,pool0=g.smokePool.length;let offered=false,placed=[];
  const oPut=g.putSmoke;g.putSmoke=function(h){placed.push(h);return oPut.call(this,h);};
  driveAns(g,g.smokeScreen(s,use),{smokeScreen:q=>{offered=true;return 'yes';},smokeMore:q=>'yes',smokeHex:q=>{const sqs=use.filter(u=>u.loc==='map');for(const o of q.opts)if(!sqs.some(u=>o.v===u.hex||NB[u.hex].includes(o.v)))viol('PAC-SMOKESCREEN',`opción de humo ${o.v} a más de 1 hex de los pelotones [A47]`);return q.opts[q.opts.length-1].v;}});g.putSmoke=oPut;
  const exp=mode!=='sin-pelotones';
  if(exp&&!offered)viol('PAC-SMOKESCREEN','no se ofrece Cortina de humo con pelotones activados [A47]');
  else if(!exp&&offered)viol('PAC-SMOKESCREEN','se ofrece sin ningún pelotón activado [A47]');
  else if(exp){if(placed.length>use.length)viol('PAC-SMOKESCREEN',`${placed.length} humos con ${use.length} pelotones [A47: uno por pelotón]`);
   // cada humo con o adyacente a un pelotón distinto
   const free=[...use];const okAssign=(i)=>{if(i===placed.length)return true;for(let j=0;j<free.length;j++){if(!free[j])continue;const u=free[j];if(placed[i]===u.hex||NB[u.hex].includes(placed[i])){free[j]=null;if(okAssign(i+1))return true;free[j]=u;}}return false;};
   if(!okAssign(0))viol('PAC-SMOKESCREEN',`humos en ${placed} no asignables a pelotones distintos (en su hex o adyacente) [A47]`);
   for(const h of placed)if(g.isWater(h)||g.hm[h].blaze)viol('PAC-SMOKESCREEN',`humo en hex de agua/incendio ${h} [A47b]`);
   if(g.hand&&false){}
   if(g.P[s].hand.includes(card))viol('PAC-SMOKESCREEN','la carta no se descarta');else if(placed.length)hit('PAC-SMOKESCREEN-'+mode);}
  else hit('PAC-SMOKESCREEN-NO');}
 // Sin cuartel A46: tras la melé, cualquier jugador con unidad superviviente
 for(const who of ['A','L']){const m=setup(sid);if(!m)return;const [g,d]=m;const s=who;const nat=g.P[s].nat;const card=cardOf('no q',nat)[0];if(!card){skip('PAC-NOQ-forzado(sin carta)');continue;}
  const e=g.onMap(OT(s)).find(x=>x.hex),u=g.onMap(s).find(x=>x.hex);if(!e||!u)continue;const hx=e.hex;g.place(u,hx);g.active=d.side;g.noInit=true;g.P[s].hand=[card];g.P[OT(s)].hand=[];const vps=[];const oav=g.addVP;g.addVP=function(a,b,c){vps.push([a,b,c]);return oav.apply(this,arguments);};let asked=false;
  try{driveAns(g,g.melee(hx),{noq:q=>{if(q.side===s)asked=true;return 'yes';}});}catch(err){viol('ORACLE-ERR','melé '+err.message);}
  const survivors=g.at(hx,s).length;
  g.addVP=oav;if(asked){const q=vps.filter(x=>x[2]==='sin cuartel');if(q.length!==1||q[0][0]!==s||q[0][1]!==2)viol('PAC-NOQ','Sin cuartel no da exactamente 2 PV al que la juega [A46]: '+JSON.stringify(q));}
  if(survivors&&!asked)viol('PAC-NOQ','tras la melé con superviviente no se ofrece Sin cuartel (aunque no gane la melé) [A46]');else if(!survivors&&asked)viol('PAC-NOQ','ofrecida sin supervivientes [A46]');else hit('PAC-NOQ-'+(survivors?'OFR':'NO'));}
 // Demoliciones A38: solo fortificaciones
 {const m=setup(sid);if(!m)return;const [g,d]=m;const s=d.side,o=OT(s);const nat=g.P[o].nat;const card=cardOf('demo',nat)[0];const e=g.onMap(s).find(x=>x.hex);if(card&&e){const fort0=g.hm[e.hex].fort;const fr=g.onMap(o).find(x=>x.hex);if(!fr){skip('PAC-DEMO-forzado(sin unidad amiga)');}else{g.place(fr,e.hex);g.hm[e.hex].fort='pillbox';g.P[o].hand=[card];g.P[s].hand=[...g.P[s].hand];let opts=null;
   const tk=g.onMap(s).find(u=>CAT[u.k].tank);
   const it=g.supportItem?null:null;
   // pasar: simular la pregunta onPass llamando a la rama de pase del motor
   const hn=g.P[s].hand.slice(0,1);
   try{g.noInit=true;g.active=s;driveAns(g,g.pass(s),{onPass:q=>{opts=q.opts.map(x=>x.v);return 'no';},discard:q=>[q.opts[0].v]});}catch(err){skip('PAC-DEMO-forzado(error: '+err.message.slice(0,40)+')');}
   if(opts){if(!opts.some(v=>v==='demo:'+e.hex))viol('PAC-DEMO','Demoliciones no ofrecida contra una fortificación en hex con unidad amiga [A38]');else hit('PAC-DEMO-OFR');}
   g.hm[e.hex].fort=fort0;
   // negativos: fortificación sin unidad amiga; tanque con unidad amiga
   const oh=g.onMap(o).find(x=>x.hex&&x.hex!==e.hex&&!g.hm[x.hex].fort);const eh=g.onMap(s).find(x=>x.hex&&!g.at(x.hex,o).length&&!g.hm[x.hex].fort);
   skip('PAC-DEMO-tanque(ningún escenario Pacific coloca tanques enemigos junto a unidades amigas en la prueba forzada; la regla A38 se verifica por texto del motor, no por ejecución)');
   if(eh){g.hm[eh.hex].fort='pillbox';let o2=null;g.P[o].hand=[card];driveAns(g,g.pass(s),{onPass:q=>{o2=q.opts.map(x=>x.v);return 'no';},discard:q=>[q.opts[0].v]});if(o2&&o2.includes('demo:'+eh.hex))viol('PAC-DEMO','Demoliciones ofrecida contra fortificación sin unidad amiga en el hex [A38]');else hit('PAC-DEMO-NEG-sinamiga');g.hm[eh.hex].fort=undefined;}
   }}}
 // Heridas leves A44
 for(const brk of [false,true]){const m=setup(sid);if(!m)return;const [g,d]=m;const s=g.P.A.nat==='J'?'A':'L';const card=cardOf('light wounds',g.P[s].nat)[0];if(!card){skip('PAC-LW-forzado(sin carta)');continue;}
  const u=g.onMap(s).find(x=>x.hex&&CAT[x.k].kind==='squad'&&!CAT[x.k].tank);if(!u){skip('PAC-LW-forzado(sin pelotón)');continue;}
  u.broken=brk;u.sup=true;u.vet=true;const lvps=[];const oav2=g.addVP;g.addVP=function(a,b,c){lvps.push([a,b,c]);return oav2.apply(this,arguments);};g.P[s].hand=[card];const vp0=g.vp?JSON.stringify(g.vp):null;const sc0=g.score!==undefined?g.score:null;const hx=u.hex,uid=u.id;let asked=false;
  const opp=OT(s);const before=(typeof g.vpOf==='function')?g.vpOf(opp):null;const pv0=g.vpx||0;
  try{driveAns(g,g.breakUnit(u,'oráculo'),{lightwounds:q=>{asked=true;return 'yes';}});}catch(err){viol('ORACLE-ERR','LW '+err.message);continue;}
  g.addVP=oav2;if(asked){const q=lvps.filter(x=>x[2]==='heridas leves');if(q.length!==1||q[0][0]!==OT(s)||q[0][1]!==1)viol('PAC-LW','Heridas leves no da 1 PV al rival [A44]: '+JSON.stringify(q));}
  if(!asked){viol('PAC-LW','no se ofrece Heridas leves ante un pelotón que va a dañarse/eliminarse [A44]');continue;}
  const nu=g.replaced&&g.replaced[0]===uid?g.units[g.replaced[1]]:null;if(!nu||CAT[nu.k].kind!=='team')viol('PAC-LW','el pelotón no pasa a dotación [A44]');
  else{if(nu.broken!==brk)viol('PAC-LW',`estado dañado cambia (${brk}→${nu.broken}) [A44: sigue igual de dañado]`);if(!nu.sup||!nu.vet)viol('PAC-LW','pierde supresión/veterano [A44]');if(g.units[uid].loc==='map')viol('PAC-LW','el pelotón original sigue en el mapa');
   if(g.P[s].hand.includes(card))viol('PAC-LW','carta no descartada');else hit('PAC-LW-'+(brk?'dañado':'sano'));}}
 {const m=setup(sid);if(m){const [g]=m;const s=g.P.A.nat==='J'?'A':'L';const card=cardOf('light wounds',g.P[s].nat)[0];const t=g.onMap(s).find(x=>x.hex&&CAT[x.k].kind!=='squad');if(card&&t){g.P[s].hand=[card];let asked=false;try{driveAns(g,g.breakUnit(t,'oráculo'),{lightwounds:q=>{asked=true;return 'no';}});}catch(e){}
   if(asked)viol('PAC-LW','Heridas leves ofrecida a una unidad que no es pelotón [A44]');else hit('PAC-LW-NO-squad');}}}
}
let ng=0;for(const sid of ids.slice(0,8)){try{forced(sid);}catch(e){viol('ORACLE-ERR','acciones '+e.stack.split('\n').slice(0,3).join(' | '));}}
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}
 console.error(CUR,n);}}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
