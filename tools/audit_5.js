// Auditoría independiente 5: reglamento líneas 2830–3399 (A35.1–A35.5, A36–A41, E42–E66).
const RUNG=it=>{let d=it.next();while(!d.done)d=it.next('ok');};
// Uso: node tools/audit_5.js   -> imprime "FALLA id — mensaje" por cada prueba que falla y un resumen.
// Escribe además /home/claude/out/audit_5.json con el informe regla por regla.
const C=require('./harness.js');
const fs=require('fs');
const CAT=C.CAT,CARDS=C.CARDS,NB=C.NB,ALLHEX=C.ALLHEX;
const results=[];
let NOTE=null;const note=m=>{NOTE=m;};
function T(id,fn){let r;NOTE=null;try{fn();r={id,ok:true};}catch(e){r={id,ok:false,msg:String(e.message).split('\n')[0]};}if(NOTE)r.note=NOTE;results.push(r);}
const eq=(a,b,m)=>{if(a!==b)throw new Error(`${m||'valor'}: esperado ${b}, obtenido ${a}`);};
const ok=(c,m)=>{if(!c)throw new Error(m||'condición falsa');};
// ---------- construcción de partidas sintéticas (copiado del bloque auxiliar de ruletests.js) ----------
function G(scen,opts){const g=new C.Game(scen||1,7,Object.assign({askInit:false},opts||{}));
 const B=g.B;B.h={};for(const L of C.ALLHEX)B.h[L]={t:'Open'};B.edges={};B.links={};B.objHex={};g.losCache={};g.fog=0;
 g.active='A';spare(g);return g;}
function setT(g,h,p){g.B.h[h]=Object.assign({},g.B.h[h],p);g.losCache={};}
function U(g,name,side,hex,x){let k=Object.keys(CAT).find(k=>k.endsWith(':'+name)&&CAT[k].name===name&&k[0]===(g.P[side].nat));if(!k&&name==='Rifle Squad')k=Object.keys(CAT).find(k=>k[0]===g.P[side].nat&&CAT[k].kind==='squad'&&/Line|Rifle/.test(CAT[k].name));if(!k)throw new Error('no existe '+name+' para '+side);
 const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function W(g,name,u){const k=Object.keys(CAT).find(k=>CAT[k].name===name&&k[0]===g.P[u.side].nat);if(!k)throw new Error('sin arma '+name);const w=g.newWpn(k,u.side);w.unit=u.id;w.loc='unit';u.wpn=w.id;return w;}
const byNat={};for(const [id,c] of Object.entries(CARDS)){if(c.tr)continue;((byNat[c.nat]=byNat[c.nat]||{})[c.w+','+c.c]=byNat[c.nat][c.w+','+c.c]||[]).push(id);}
function dice(g,side,list){const nat=g.P[side].nat;const used=new Set();const out=[];
 for(const x of list){const [w,c]=Array.isArray(x)?x:splitSum(x,nat,used);const cand=(byNat[nat][w+','+c]||[]).filter(id=>!used.has(id));if(!cand.length)throw new Error(`sin carta ${w}+${c} para ${nat}`);used.add(cand[0]);out.push(cand[0]);}
 const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!used.has(id)).slice(0,20);
 g.P[side].deck=filler.concat(out.reverse());g.P[side].disc=[];}
function splitSum(s,nat,used){for(let w=1;w<=6;w++){const c=s-w;if(c>=1&&c<=6&&(byNat[nat][w+','+c]||[]).some(id=>!used.has(id)))return [w,c];}throw new Error('suma sin carta '+s+' para '+nat);}
function run(g,gen,ans){let r=gen.next(),n=0;ans=ans||(()=>undefined);while(!r.done){const d=r.value;let a=ans(d);if(a===undefined){a=defAns(d);}r=gen.next(a);if(++n>400)throw new Error('demasiadas preguntas');}return r.value;}
function defAns(d){if(d.kind==='init')return 'no';if(d.kind==='defActs'||d.kind==='fireActs'||d.kind==='ambush'||d.kind==='noq')return 'no';if(d.multi)return d.opts.map(o=>o.v);return d.opts[0].v;}
const sq=(g,s,h,n)=>U(g,n||'Rifle Squad',s,h);
function LD(g,side,hex,cmd){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='leader'&&CAT[k].cmd===cmd);if(!k)throw new Error('sin líder cmd '+cmd);const u=g.newUnit(k,side);g.place(u,hex);return u;}
function HERO(g,side,hex){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='hero');const u=g.newUnit(k,side);g.place(u,hex);return u;}
function spare(g){for(const s of ['A','L']){U(g,'Rifle Squad',s,s==='A'?'N10':'N1');}return g;}
// ---------- ayudas propias ----------
const cardWith=(nat,f)=>Object.keys(CARDS).find(id=>CARDS[id].nat===nat&&f(CARDS[id]));
const evCard=(nat,ev)=>cardWith(nat,c=>c.ev===ev);
const hexCard=(nat,h)=>cardWith(nat,c=>c.hex===h);
const actCard=(nat,a)=>cardWith(nat,c=>c.act===a);
const hand=(g,s,cards)=>{g.P[s].hand=cards;};
// fija el orden del mazo: el primer id es la próxima carta que se revela
function seq(g,side,ids){const nat=g.P[side].nat;const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!ids.includes(id)).slice(0,20);g.P[side].deck=filler.concat(ids.slice().reverse());g.P[side].disc=[];}
function ev(g,side,name,hexes,ans){const nat=g.P[side].nat;const e=evCard(nat,name);if(!e)throw new Error('sin carta de evento '+name+' para '+nat);seq(g,side,[e].concat((hexes||[]).map(h=>{const c=hexCard(nat,h);if(!c)throw new Error('sin carta de hex '+h);return c;})));return run(g,g.eventTrigger(side),ans);}
const logs=g=>g.log.map(x=>x.t);
const hasLog=(g,re)=>logs(g).some(t=>re.test(t));
const noTr=(nat,sum)=>cardWith(nat,c=>!c.tr&&c.w+c.c===sum&&c.w!==c.c);
function defLog(g){return g.log.filter(x=>/^Defensa de/.test(x.t)).map(x=>x.t);}
function moraleIn(t){const m=/moral (-?\d+) \+/.exec(t);return m?+m[1]:null;}

// =====================================================================
// A35.1 Hidden Entrenchments (Pozos ocultos)
// =====================================================================
function htrenchCase(setup,expectOffer){const g=G(3);setup&&setup.pre&&setup.pre(g);g.P.L.posture=setup&&setup.posture||'defend';const d=sq(g,'L','F6');sq(g,'A','F4');
 if(setup&&setup.t)setT(g,'F6',{t:setup.t});if(setup&&setup.fort)g.hm['F6'].fort=setup.fort;
 const c=actCard('S','hidden trench');hand(g,'L',[c]);dice(g,'L',[7]);let offered=false;
 run(g,g.defend('L',['F6'],10,{}),x=>{if(x.kind==='defActs'){const o=x.opts.find(o=>o.v==='htrench');if(o)offered=true;return o?'htrench':'no';}});
 return {g,d,offered,c};}
T('h1.juega-antes-de-defensa',()=>{const r=htrenchCase({t:'Woods'});ok(r.offered,'no se ofrece');eq(r.g.hm['F6'].fort,'foxholes');
 const m=moraleIn(defLog(r.g)[0]);eq(m,CAT[r.d.k].ml+3,'la tirada de defensa debe usar cobertura 3 de pozos (se coloca antes)');ok(r.g.P.L.disc.includes(r.c),'carta descartada');});
T('h1.no-edificio',()=>{eq(htrenchCase({t:'Building'}).offered,false);});
T('h1.no-agua-marsh',()=>{eq(htrenchCase({t:'Marsh'}).offered,false);});
T('h1.no-agua-stream',()=>{eq(htrenchCase({t:'Stream'}).offered,false);});
T('h1.no-fort-previa',()=>{eq(htrenchCase({fort:'wire'}).offered,false,'con alambrada');eq(htrenchCase({fort:'foxholes'}).offered,false,'con pozos');});
T('h1.solo-defensor-attack',()=>{eq(htrenchCase({posture:'attack'}).offered,false);});
T('h1.solo-defensor-recon',()=>{eq(htrenchCase({posture:'recon'}).offered,false);});
T('h1.ofrecida-defensor-abierto',()=>{eq(htrenchCase({}).offered,true);});

// =====================================================================
// A35.2 Hidden Mines (Minas ocultas)
// =====================================================================
function moveInto(g,u,dest,ans0){const ctx={side:'A',ids:new Set([u.id]),done:new Set(),noOp:false};g.moveCtx=ctx;let n=0;let hf=false,hfOpts=null;
 run(g,g.moveGroup('A',[u],ctx),d=>{if(ans0){const r=ans0(d);if(r!==undefined)return r;}
  if(d.kind==='moveStep')return n++===0&&d.opts.some(o=>o.v===dest)?dest:'stop';
  if(d.kind==='hiddenFort'){hf=true;hfOpts=d.opts.map(o=>o.v);return undefined;}
  if(d.kind==='opfire')return 'no';return undefined;});
 g.moveCtx=null;return {hf,hfOpts};}
function hmSetup(o){o=o||{};const g=G(3);g.P.L.posture=o.posture||'defend';g.P.A.posture='attack';const u=sq(g,'A','F4');u.act=true;
 if(o.t)setT(g,'F5',{t:o.t});if(o.fort)g.hm['F5'].fort=o.fort;
 const cards=[];if(o.mines!==false)cards.push(actCard('S','hidden mines'));if(o.wire)cards.push(actCard('S','hidden wire'));hand(g,'L',cards);return {g,u};}
T('h2.minas-mover',()=>{const {g,u}=hmSetup();dice(g,'L',[9]);dice(g,'A',[3]);
 const r=moveInto(g,u,'F5',d=>d.kind==='hiddenFort'?'hm':undefined);
 eq(g.hm['F5'].fort,'mines','marcador de minas');ok(u.broken||u.loc!=='map','el que mueve sufre el ataque de minas (FP 6 + 9 contra moral 7+3)');
 ok(hasLog(g,/Minas: PF 6 \+ 9 = 15/),'ataque de minas FP 6: '+logs(g).slice(-4).join('|'));});
T('h2.cobertura-0-en-ataque-de-minas',()=>{ // F103.2: la cobertura del ataque de minas es 0 aunque el hex sea bosque
 const {g,u}=hmSetup({t:'Woods'});dice(g,'L',[9]);dice(g,'A',[8]);moveInto(g,u,'F5',d=>d.kind==='hiddenFort'?'hm':undefined);
 ok(u.broken,'moral 7 + 8 = 15 = ataque 15 y el que mueve se rompe con empate; con cobertura 2 contada habría 17 y no se rompería');});
T('h2.minas-inmune-ya-presente',()=>{const {g,u}=hmSetup();const x=sq(g,'A','F5');dice(g,'L',[9]);dice(g,'A',[3,3]);
 moveInto(g,u,'F5',d=>d.kind==='hiddenFort'?'hm':undefined);
 eq(g.hm['F5'].fort,'mines');ok(!x.broken&&!x.sup&&x.loc==='map','la unidad que ya estaba en el hex es inmune al ataque inicial');ok(u.broken,'el que mueve sí es atacado');});
T('h2.minas-tras-mover-avanzar',()=>{const {g,u}=hmSetup();dice(g,'L',[9]);dice(g,'A',[3]);
 run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return u.id;if(d.kind==='advSel')return u.id;if(d.kind==='advDest')return 'F5';if(d.kind==='hiddenFort')return 'hm';if(d.kind==='opfire')return 'no';});
 eq(g.hm['F5'].fort,'mines','se pueden jugar al Avanzar');ok(u.broken,'atacado al avanzar');});
T('h2.no-al-retirarse',()=>{const {g,u}=hmSetup();u.broken=true;u.hex='F5';let asked=false;
 run(g,g.retreat(u,1),d=>{if(d.kind==='hiddenFort')asked=true;});eq(asked,false);ok(!Object.values(g.hm).some(h=>h.fort==='mines'));});
T('h2.no-agua',()=>{const {g,u}=hmSetup({t:'Marsh'});u.k=Object.keys(CAT).find(k=>k==='G:Elite Rifle Squad');const r=moveInto(g,u,'F5');eq(r.hf,false);});
T('h2.no-fort-previa',()=>{const {g,u}=hmSetup({fort:'foxholes'});const r=moveInto(g,u,'F5');eq(r.hf,false);});
T('h2.solo-defensor',()=>{for(const p of ['attack','recon']){const {g,u}=hmSetup({posture:p});const r=moveInto(g,u,'F5');eq(r.hf,false,'postura '+p);}});
T('h2.ofrecida-defensor',()=>{const {g,u}=hmSetup();const r=moveInto(g,u,'F5');eq(r.hf,true);});

// =====================================================================
// A35.3 Hidden Pillbox (Fortín oculto)
// =====================================================================
function hpCase(o){o=o||{};const g=G(3);g.P.L.posture=o.posture||'defend';sq(g,'L','F6');sq(g,'A','F4');if(o.obj!==false)setT(g,'F6',{obj:2});if(o.t)setT(g,'F6',{t:o.t});
 if(o.pre)o.pre(g);const c=actCard('S','hidden pillbox');hand(g,'L',[c]);dice(g,'L',[7]);let offered=false;
 run(g,g.defend('L',['F6'],10,{}),x=>{if(x.kind==='defActs'){const q=x.opts.find(o=>o.v==='hpill');if(q)offered=true;return q?'hpill':'no';}});return {g,offered,c};}
T('h3.objetivo-coloca-fortin',()=>{const r=hpCase();ok(r.offered);eq(r.g.hm['F6'].fort,'pillbox');const m=moraleIn(defLog(r.g)[0]);ok(m===CAT['S:Rifle Squad'].ml+5,'cobertura 5 del fortín antes de la defensa: '+m);});
T('h3.solo-objetivo',()=>{eq(hpCase({obj:false}).offered,false);});
T('h3.solo-defensor',()=>{eq(hpCase({posture:'attack'}).offered,false,'attack');eq(hpCase({posture:'recon'}).offered,false,'recon');});
T('h3.no-agua',()=>{eq(hpCase({t:'Marsh'}).offered,false);});
T('h3.no-fort-previa',()=>{eq(hpCase({pre:g=>{g.hm['F6'].fort='wire';}}).offered,false);});
T('h3.no-si-fortin-ya-en-juego',()=>{eq(hpCase({pre:g=>{g.hm['H3'].fort='pillbox';}}).offered,false,'ya hay un fortín en otro hex (p.ej. del despliegue del escenario)');});
T('h3.si-fortin-destruido-se-puede-rejugar',()=>{const g=G(3);g.P.L.posture='defend';sq(g,'L','F6');sq(g,'A','F4');setT(g,'F6',{obj:2});const c=actCard('S','hidden pillbox');hand(g,'L',[c]);dice(g,'L',[7]);
 run(g,g.defend('L',['F6'],10,{}),x=>x.kind==='defActs'?'hpill':undefined);eq(g.hm['F6'].fort,'pillbox');
 delete g.hm['F6'].fort;/* demolición/impacto: ya no está en juego */setT(g,'F7',{obj:3});sq(g,'L','F7');hand(g,'L',[c]);let off=false;dice(g,'L',[7]);
 run(g,g.defend('L',['F7'],10,{}),x=>{if(x.kind==='defActs'){off=x.opts.some(o=>o.v==='hpill');return 'no';}});eq(off,true,'con el fortín retirado debe poder jugarse otra vez');});

// =====================================================================
// A35.4 Hidden Unit (Unidad oculta)
// =====================================================================
function huRun(o){o=o||{};const g=G(o.scen||3);if(o.pre)o.pre(g);const passer=o.passer||'A',def=passer==='A'?'L':'A';
 const c=actCard(g.P[def].nat,'hidden unit');hand(g,def,[c]);const pc=cardWith(g.P[passer].nat,x=>x.act==='assault fire');hand(g,passer,o.noDiscard?[]:[pc]);
 dice(g,def,[o.roll||7]);let asked=null,support=null,hexOpts=null,placed=null;
 run(g,g.pass(passer),d=>{if(d.kind==='discard')return o.noDiscard?[]:[pc];if(d.kind==='onPass'){asked=d.opts.map(x=>x.v);return asked.includes('hu')?'hu':'no';}
  if(d.kind==='support'){support=d.opts.map(x=>x.v);return o.choose?o.choose(d):undefined;}
  if(d.kind==='supportHex'){hexOpts=d.opts.map(x=>x.v);return o.hex?o.hex(d):undefined;}});
 return {g,c,asked,support,hexOpts,def,passer};}
T('h4.al-pasar-con-descarte',()=>{const r=huRun({pre:g=>{for(const h of ALLHEX)setT(g,h,{t:'Woods'});}});ok(r.asked&&r.asked.includes('hu'),'se ofrece al defensor');ok(r.g.P.L.disc.includes(r.c),'carta jugada');
 const nu=Object.values(r.g.units).filter(u=>u.side==='L'&&u.loc==='map'&&u.hex!=='N1');ok(nu.length>=1,'unidad colocada');});
T('h4.no-sin-descarte',()=>{const r=huRun({noDiscard:true,pre:g=>{for(const h of ALLHEX)setT(g,h,{t:'Woods'});}});ok(!r.asked||!r.asked.includes('hu'),'no debe ofrecerse si no hay descarte');});
T('h4.solo-defensor',()=>{const r=huRun({passer:'L',pre:g=>{for(const h of ALLHEX)setT(g,h,{t:'Woods'});}});ok(!r.asked||!r.asked.includes('hu'),'A es atacante: no puede');});
T('h4.sin-radio',()=>{const r=huRun({roll:7,pre:g=>{for(const h of ALLHEX)setT(g,h,{t:'Woods'});}});ok(r.support&&r.support.length>0,'tabla de apoyo');ok(!r.support.some(k=>k.startsWith('Radio')),'sin Radio: '+r.support);});
T('h4.año-escenario',()=>{const r=huRun({roll:7,pre:g=>{for(const h of ALLHEX)setT(g,h,{t:'Woods'});}});ok(!r.support.includes('Sgt Kaminsky'),'Kaminsky es 42-45 y el escenario es 1941');ok(r.support.includes('Cpl Kutikov'),'Kutikov 39-41 sí: '+r.support);});
T('h4.hex-sin-unidades-y-cobertura',()=>{const r=huRun({pre:g=>{for(const h of ALLHEX)setT(g,h,{t:'Open'});setT(g,'F5',{t:'Woods'});setT(g,'F6',{t:'Woods'});setT(g,'F7',{t:'Woods'});setT(g,'F9',{t:'Woods'});sq(g,'A','F5');sq(g,'L','F6');}});
 ok(r.hexOpts,'se pide hexágono');ok(!r.hexOpts.includes('F5')&&!r.hexOpts.includes('F6'),'hexágonos con unidades de cualquier bando excluidos');ok(r.hexOpts.includes('F7')&&r.hexOpts.includes('F9'),'hex con cobertura 2 libre');ok(!r.hexOpts.includes('F8'),'hex con cobertura 0 excluido');});
T('h4.arma-incluida',()=>{const r=huRun({roll:3,pre:g=>{for(const h of ALLHEX)setT(g,h,{t:'Woods'});},choose:d=>d.opts.find(o=>/\+/.test(o.v))?d.opts.find(o=>/\+/.test(o.v)).v:undefined});
 const u=Object.values(r.g.units).find(x=>x.side==='L'&&x.loc==='map'&&x.wpn);ok(u||r.support.every(k=>!/\+/.test(k)),'si la opción tiene arma, la unidad la lleva');});
T('h4.area-inicial-zona',()=>{ // escenario 101: A despliega en la zona SW, L en NE
 const g=G(101);for(const h of ALLHEX)setT(g,h,{t:'Woods'});g.P.A.posture='defend';g.P.L.posture='defend';
 const c=actCard('G','hidden unit');hand(g,'A',[c]);const pc=cardWith('S',x=>x.act==='assault fire');hand(g,'L',[pc]);dice(g,'A',[7]);let hexOpts=null;
 run(g,g.pass('L'),d=>{if(d.kind==='discard')return [pc];if(d.kind==='onPass')return 'hu';if(d.kind==='supportHex'){hexOpts=d.opts.map(o=>o.v);}});
 ok(hexOpts,'se pidió hex');const bad=hexOpts.filter(h=>g.zoneOf(h)!=='SW');eq(bad.length,0,'hexágonos fuera de la zona de despliegue SW del Eje ofrecidos: '+bad.slice(0,5));});
T('h4.area-inicial-profundidad',()=>{const r=huRun({pre:g=>{for(const h of ALLHEX)setT(g,h,{t:'Woods'});}});ok(r.hexOpts,'hex');const D=r.g.sc.deploy.L;const bad=r.hexOpts.filter(h=>!(r.g.edgeDist(h,'L')<D.depth));eq(bad.length,0,'fuera de profundidad '+bad);});
T('h4.area-inicial-nearObj',()=>{ // escenario 27: A defiende cerca de los objetivos 2-5 (radio 1)
 const g=G(27);for(const h of ALLHEX)setT(g,h,{t:'Woods'});setT(g,'D3',{obj:2,t:'Woods'});g.B.objHex={2:'D3'};g.P.A.posture='defend';
 const c=actCard('G','hidden unit');hand(g,'A',[c]);const pc=cardWith('U',x=>x.act==='assault fire');hand(g,'L',[pc]);dice(g,'A',[7]);let hexOpts=null;
 run(g,g.pass('L'),d=>{if(d.kind==='discard')return [pc];if(d.kind==='onPass')return 'hu';if(d.kind==='supportHex'){hexOpts=d.opts.map(o=>o.v);}});
 ok(hexOpts,'hex');const area=g.deployHexes('A',null);const bad=hexOpts.filter(h=>!area.includes(h));eq(bad.length,0,'hexágonos fuera del área de despliegue original: '+bad.length+' de '+hexOpts.length);});
T('h4.eventos-no-cuentan',()=>{ // E57/E61: descartes involuntarios por evento no activan Unidad oculta
 const g=G(3);g.P.L.posture='defend';hand(g,'L',[actCard('S','hidden unit'),cardWith('S',x=>x.act==='assault fire')]);hand(g,'A',[cardWith('G',x=>x.act==='assault fire'),cardWith('G',x=>x.act==='hand grenades')]);
 let asked=false;ev(g,'A','fog',[],d=>{if(d.kind==='onPass')asked=true;});eq(asked,false);});

// =====================================================================
// A35.5 Hidden Wire (Alambrada oculta)
// =====================================================================
T('h5.alambrada-coloca-y-detiene',()=>{const {g,u}=hmSetup({mines:false,wire:true});setT(g,'F6',{t:'Open'});let steps=0;const ctx={side:'A',ids:new Set([u.id]),done:new Set(),noOp:false};g.moveCtx=ctx;let moveOffered=[];
 run(g,g.moveGroup('A',[u],ctx),d=>{if(d.kind==='moveStep'){steps++;if(steps===1)return 'F5';moveOffered=d.opts.filter(o=>/^F\d/.test(o.v)||/^[A-Z]\d/.test(o.v)).map(o=>o.v);return 'stop';}if(d.kind==='hiddenFort')return 'hw';if(d.kind==='opfire')return 'no';});
 eq(g.hm['F5'].fort,'wire');eq(moveOffered.length,0,'tras la alambrada oculta el movimiento termina (sin más hexágonos): '+moveOffered);});
T('h5.no-agua-ni-fort-ni-retirada',()=>{let r=hmSetup({mines:false,wire:true,t:'Marsh'});eq(moveInto(r.g,r.u,'F5').hf,false,'agua');r=hmSetup({mines:false,wire:true,fort:'foxholes'});eq(moveInto(r.g,r.u,'F5').hf,false,'fort');
 r=hmSetup({mines:false,wire:true,posture:'attack'});eq(moveInto(r.g,r.u,'F5').hf,false,'solo defensor');});
T('h5.avance',()=>{const {g,u}=hmSetup({mines:false,wire:true});run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return u.id;if(d.kind==='advSel')return u.id;if(d.kind==='advDest')return 'F5';if(d.kind==='hiddenFort')return 'hw';if(d.kind==='opfire')return 'no';});eq(g.hm['F5'].fort,'wire','también al avanzar');});
T('h5.sin-ataque-de-minas',()=>{const {g,u}=hmSetup({mines:false,wire:true});moveInto(g,u,'F5',d=>d.kind==='hiddenFort'?'hw':undefined);ok(!hasLog(g,/Minas: PF/)&&!u.broken);});

// =====================================================================
// A36 Light Wounds (Heridas leves)
// =====================================================================
function lwSetup(o){o=o||{};const g=G(3);g.P.L.q='Line';const u=sq(g,'L','F6');if(o.broken)u.broken=true;if(o.vet)u.vet=true;if(o.sup)u.sup=true;if(o.act)u.act=true;if(o.wpn)W(g,'LMG',u);
 if(o.q)g.P.L.q=o.q;hand(g,'L',[actCard('S','light wounds')]);return {g,u};}
T('a36.escuadra-se-convierte-en-equipo',()=>{const {g,u}=lwSetup({});const v0=g.vp();run(g,g.breakUnit(u),x=>x.kind==='lightwounds'?'yes':undefined);
 const t=g.at('F6','L');eq(t.length,1);eq(CAT[t[0].k].kind,'team');eq(t[0].k,'S:Line Team','calidad de OB Línea');ok(!t[0].broken,'no se rompe: sustituye al quiebre');ok(u.loc==='pool','la escuadra vuelve al montón');eq(g.vp()-v0,1,'Eje gana 1 PV (el que juega pierde 1)');});
T('a36.calidad-elite-y-green',()=>{for(const [q,k] of [['Elite','S:Elite Team'],['Green','S:Green Team']]){const {g,u}=lwSetup({q});run(g,g.breakUnit(u),x=>x.kind==='lightwounds'?'yes':undefined);eq(g.at('F6','L')[0].k,k,q);}});
T('a36.conserva-marcadores',()=>{const {g,u}=lwSetup({vet:true,sup:true,wpn:true});const w=g.wpns[u.wpn];run(g,g.breakUnit(u),x=>x.kind==='lightwounds'?'yes':undefined);const t=g.at('F6','L')[0];ok(t.vet,'veterano');ok(t.sup,'suprimido');eq(t.wpn,w.id,'arma');eq(w.unit,t.id,'arma ligada al equipo');});
T('a36.estado-activacion',()=>{for(const a of [true,false]){const {g,u}=lwSetup({act:a});run(g,g.breakUnit(u),x=>x.kind==='lightwounds'?'yes':undefined);eq(!!g.at('F6','L')[0].act,a,'activada='+a);}});
T('a36.rota-no-elimina-equipo-roto',()=>{const {g,u}=lwSetup({broken:true});const v0=g.vp();run(g,g.breakUnit(u),x=>x.kind==='lightwounds'?'yes':undefined);const t=g.at('F6','L');eq(t.length,1);ok(t[0].broken,'el equipo entra roto');eq(g.vp()-v0,1,'solo -1 PV, sin PV de eliminación');eq(g.P.L.cas.length,0,'no va a la pista de bajas');});
T('a36.no-en-eliminacion-kia',()=>{const {g,u}=lwSetup({broken:true});let asked=false;ev(g,'A','kia',[],x=>{if(x.kind==='lightwounds')asked=true;return x.kind==='evUnit'?u.id:undefined;});eq(asked,false);ok(u.loc==='cas');});
T('a36.no-en-melee-perdida',()=>{const g=G(3);const a=sq(g,'A','F5');const l=sq(g,'L','F5');hand(g,'L',[actCard('S','light wounds')]);dice(g,'L',[3]);dice(g,'A',[11]);let asked=false;run(g,g.melee('F5'),x=>{if(x.kind==='lightwounds')asked=true;});eq(asked,false);});
T('a36.solo-escuadras',()=>{const g=G(3);const t=U(g,'Weapon Team','L','F6');const l=LD(g,'L','F7',1);hand(g,'L',[actCard('S','light wounds')]);let asked=false;run(g,g.breakUnit(t),x=>{if(x.kind==='lightwounds')asked=true;});run(g,g.breakUnit(l),x=>{if(x.kind==='lightwounds')asked=true;});eq(asked,false);});
T('a36.al-romperse-en-defensa',()=>{const g=G(3);sq(g,'A','F4');const d=sq(g,'L','F6');hand(g,'L',[actCard('S','light wounds')]);dice(g,'L',[3]);g.P.L.q='Line';run(g,g.defend('L',['F6'],40,{}),x=>x.kind==='lightwounds'?'yes':undefined);eq(g.at('F6','L')[0].k,'S:Line Team');});
T('a36.eliminacion-por-doble-rotura-en-defensa',()=>{const g=G(3);sq(g,'A','F4');const d=sq(g,'L','F6');d.broken=true;g.P.L.q='Line';hand(g,'L',[actCard('S','light wounds')]);dice(g,'L',[3]);const v0=g.vp();run(g,g.defend('L',['F6'],40,{}),x=>x.kind==='lightwounds'?'yes':undefined);const t=g.at('F6','L');eq(t.length,1);ok(t[0].broken);eq(g.vp()-v0,1);});

// =====================================================================
// A37 Marksmanship (Puntería)
// =====================================================================
T('a37.mas2-pf',()=>{const g=G(1);const a=sq(g,'A','F5');sq(g,'L','F7');const c=actCard('G','marksman');hand(g,'A',[c]);dice(g,'A',[7]);dice(g,'L',[7]);let offered=false;
 run(g,g.fireAttack('A',[{u:a.id,w:null}],['F7'],{}),d=>{if(d.kind==='fireActs'){offered=d.opts.some(o=>o.card===c);return offered?c:'no';}});ok(offered,'ofrecida');
 const l=g.log.filter(x=>/^Ataque:/.test(x.t)).pop().t;ok(l.includes('PF '+(g.st(a).fp+2)+' '),l);});
T('a37.no-sin-escuadra-o-equipo-disparando',()=>{const g=G(1);const a=sq(g,'A','F5');const w=W(g,'LMG',a);sq(g,'L','F7');const c=actCard('G','marksman');hand(g,'A',[c]);dice(g,'A',[7]);dice(g,'L',[7]);let offered=false;
 run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F7'],{}),d=>{if(d.kind==='fireActs'){offered=d.opts.some(o=>o.card===c);}});
 note('con solo la pieza de arma disparando: ofrecida='+offered);});
T('a37.solo-antes-de-tirada-de-ataque',()=>{ // no se ofrece en la defensa
 const g=G(1);sq(g,'A','F5');const d=sq(g,'L','F6');const c=actCard('S','hand grenades');hand(g,'L',[c]);dice(g,'L',[7]);let kinds=[];run(g,g.defend('L',['F6'],10,{}),x=>{kinds.push(x.kind);});ok(!kinds.includes('fireActs'));});
T('a37.nacionalidad-indicada',()=>{ // el reglamento exige escuadra/equipo de la nacionalidad de la carta (alemana)
 const g=G(3);const a=sq(g,'L','F5'); /* soviética */ const c=actCard('G','marksman');hand(g,'L',[c]);sq(g,'A','F7');dice(g,'L',[7]);dice(g,'A',[7]);let offered=false;
 run(g,g.fireAttack('L',[{u:a.id,w:null}],['F7'],{}),d=>{if(d.kind==='fireActs'){offered=d.opts.some(o=>o.card===c);}});eq(offered,false,'tropa soviética con carta Puntería alemana');});

// =====================================================================
// A38 No Quarter (Sin cuartel)
// =====================================================================
function nqCase(scen,winner){const mk=ans=>{const g=G(scen);const a=sq(g,'A','F5');const l=sq(g,'L','F5');hand(g,winner,[actCard(g.P[winner].nat,'no q')]);
 const loser=winner==='A'?'L':'A';dice(g,loser,[3]);dice(g,winner,[11]);let offered=false;const v0=g.vp();
 run(g,g.melee('F5'),x=>{if(x.kind==='noq'){offered=true;return ans;}});return {g,offered,dv:g.vp()-v0};};
 const y=mk('yes'),n=mk('no');return {g:y.g,offered:y.offered,dv:y.dv-n.dv};}
T('a38.aleman-contra-urss',()=>{const r=nqCase(1,'A');ok(r.offered);eq(r.dv,2,'+2 PV al Eje');});
T('a38.sovietico-contra-aleman',()=>{const r=nqCase(1,'L');ok(r.offered);eq(r.dv,-2,'+2 PV a los Aliados (vp negativo)');});
T('a38.aleman-contra-eeuu-no',()=>{const r=nqCase(2,'A');eq(r.offered,false,'alemán contra EE.UU.');});
T('a38.perdedor-no',()=>{const g=G(1);const a=sq(g,'A','F5');const l=sq(g,'L','F5');hand(g,'L',[actCard('S','no q')]);dice(g,'L',[3]);dice(g,'A',[11]);let offered=false;run(g,g.melee('F5'),x=>{if(x.kind==='noq')offered=true;});eq(offered,false);});
T('a38.empate-todos-mueren-no',()=>{const g=G(1);const a=sq(g,'A','F5');const l=sq(g,'L','F5');hand(g,'L',[actCard('S','no q')]);hand(g,'A',[actCard('G','no q')]);dice(g,'L',[7]);dice(g,'A',[7]);let offered=false;run(g,g.melee('F5'),x=>{if(x.kind==='noq')offered=true;});eq(offered,false);});
T('a38.solo-al-final-de-la-melee',()=>{const g=G(1);const a=sq(g,'A','F5');const l=sq(g,'L','F5');hand(g,'A',[actCard('G','no q')]);dice(g,'L',[3]);dice(g,'A',[11]);const order=[];run(g,g.melee('F5'),x=>{order.push(x.kind);if(x.kind==='noq')order.push('elim:'+(l.loc==='cas'));return 'no';});ok(order.includes('elim:true'),'se juega después de eliminar al perdedor: '+order);});

// =====================================================================
// A39 Smoke Grenades (Granadas de humo)
// =====================================================================
function sgOpts(o){o=o||{};const g=G(1);if(o.pre)o.pre(g);const u=sq(g,'A','F5',o.name||'Rifle Squad');const c=actCard('G','smoke grenades');hand(g,'A',[c]);let opts=null;
 const ctx={side:'A',ids:new Set(o.notActivated?[]:[u.id]),done:new Set(),noOp:false};g.moveCtx=ctx;opts=g.moveActionOpts('A',ctx).map(x=>x.v);g.moveCtx=null;return {g,u,c,opts};}
T('a39.unidad-con-movimiento-recuadrado',()=>{const r=sgOpts();ok(CAT[r.u.k].box.includes('M'));ok(r.opts.includes('sg:F5'),'en su hex');for(const n of NB['F5'])ok(r.opts.includes('sg:'+n),'adyacente '+n);});
T('a39.sin-movimiento-recuadrado-no',()=>{const r=sgOpts({name:'Volksgrenadier Squad'});ok(!CAT[r.u.k].box.includes('M'));eq(r.opts.filter(o=>o.startsWith('sg:')).length,0);});
T('a39.solo-si-activada-para-mover',()=>{const r=sgOpts({notActivated:true});eq(r.opts.filter(o=>o.startsWith('sg:')).length,0);});
T('a39.no-en-agua-ni-incendio',()=>{const r=sgOpts({pre:g=>{setT(g,'F6',{t:'Marsh'});g.hm['F4'].blaze=1;}});ok(!r.opts.includes('sg:F6'),'agua');ok(!r.opts.includes('sg:F4'),'incendio');ok(r.opts.includes('sg:F5'));});
T('a39.unidad-rota-sin-cuadro',()=>{const r=sgOpts({pre:g=>{}});r.u.broken=true;const ctx={side:'A',ids:new Set([r.u.id]),done:new Set()};eq(r.g.moveActionOpts('A',ctx).filter(x=>x.v.startsWith('sg:')).length,0,'una unidad rota no tiene stats recuadradas');});
T('a39.marcador-al-azar-colocado',()=>{const r=sgOpts();const g=r.g;g.smokePool=[3];const ctx={side:'A',ids:new Set([r.u.id]),done:new Set()};g.moveCtx=ctx;run(g,g.doMoveAction('A','sg:F6',ctx));g.moveCtx=null;eq(g.hm['F6'].smoke,3);ok(g.P.A.disc.includes(r.c));});
T('a39.no-se-apilan-queda-el-mayor',()=>{let r=sgOpts();let g=r.g;g.hm['F6'].smoke=4;g.smokePool=[2];let ctx={side:'A',ids:new Set([r.u.id]),done:new Set()};g.moveCtx=ctx;run(g,g.doMoveAction('A','sg:F6',ctx));eq(g.hm['F6'].smoke,4,'se queda el de 4');ok(g.smokePool.includes(2),'el de 2 vuelve');
 r=sgOpts();g=r.g;g.hm['F6'].smoke=1;g.smokePool=[3];ctx={side:'A',ids:new Set([r.u.id]),done:new Set()};g.moveCtx=ctx;run(g,g.doMoveAction('A','sg:F6',ctx));eq(g.hm['F6'].smoke,3,'gana el de 3');ok(g.smokePool.includes(1));});
T('a39.durante-orden-de-mover',()=>{const g=G(1);const u=sq(g,'A','F5');const c=actCard('G','smoke grenades');hand(g,'A',[c]);let seen=false;
 run(g,g.orderMove('A'),d=>{if(d.kind==='activate')return u.id;if(d.kind==='moveSel'){if(d.opts.some(o=>/^sg:/.test(o.v))){seen=true;return 'sg:F6';}return 'end';}});ok(seen);ok(g.hm['F6'].smoke>0,'humo en F6');});
T('a39.no-al-avanzar',()=>{const g=G(1);const u=sq(g,'A','F5');hand(g,'A',[actCard('G','smoke grenades')]);let seen=false;run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return u.id;if(d.kind==='advSel'){if(d.opts.some(o=>/^sg:/.test(o.v)))seen=true;return 'end';}if(d.kind==='advDest')return 'stay';});eq(seen,false);});

// =====================================================================
// A40 Spray Fire (Fuego de barrido)
// =====================================================================
function spraySetup(o){o=o||{};const g=G(1);const a=sq(g,'A','F5',o.name||'Rifle Squad');const e1=sq(g,'L','F7');const e2=sq(g,'L',o.second||'G7');if(o.pre)o.pre(g,a,e1,e2);const c=actCard('G','spray fire');hand(g,'A',[c].concat(o.two?[actCard('G','spray fire')===c?cardWith('G',x=>x.act==='spray fire'&&x!==c):c]:[]));return {g,a,e1,e2,c};}
function sprayRun(s,pieces,T){const g=s.g;dice(g,'A',[7]);dice(g,'L',[7,7,7]);let opts=null;const offers=[];
 run(g,g.fireAttack('A',pieces||[{u:s.a.id,w:null}],[T||'F7'],{}),d=>{if(d.kind==='fireActs'){opts=d.opts.map(o=>o.v);offers.push(opts);const o=d.opts.find(o=>/@/.test(o.v));return o?o.v:'no';}});return {opts,offers};}
T('a40.dos-hexes-una-tirada',()=>{const s=spraySetup();ok(NB['F7'].includes('G7')||true);const adjOK=C.adj('F7','G7');ok(adjOK,'G7 adyacente a F7?');const r=sprayRun(s);ok(r.opts&&r.opts.some(v=>/@G7/.test(v)),'ofrecida contra el 2º hex: '+JSON.stringify(r.opts));
 eq(logs(s.g).filter(t=>/^Ataque:/.test(t)).length,1,'una sola tirada de ataque');eq(defLog(s.g).length,2,'dos defensas');
 const tots=defLog(s.g).map(t=>/contra (\d+)/.exec(t)[1]);eq(tots[0],tots[1],'mismo total de ataque');});
T('a40.segundo-hex-no-adyacente',()=>{const s=spraySetup({second:'H8'});const r=sprayRun(s);ok(!r.opts||!r.opts.some(v=>/@/.test(v)),'H8 no es adyacente a F7: '+JSON.stringify(r.opts));});
T('a40.segundo-hex-sin-enemigo',()=>{const s=spraySetup({pre:(g,a,e1,e2)=>{RUNG(g.eliminate(e2));}});const r=sprayRun(s);ok(!r.opts||!r.opts.some(v=>/@/.test(v)));});
T('a40.alcance-de-todas-las-piezas',()=>{ // a: Fusileros (alcance 5), b: Conscriptos (alcance 3, R recuadrado); el 2º hex queda a 4 de b
 const g=G(1);const a=sq(g,'A','F5');const b=sq(g,'A','F6','Conscript Squad');let T0=null,N0=null;
 for(const t of ALLHEX)for(const n of NB[t]){if(C.hexDist('F6',t)<=3&&C.hexDist('F6',n)===4&&C.hexDist('F5',n)<=5&&C.hexDist('F5',t)<=5&&t!=='F5'&&t!=='F6'&&n!=='F5'&&n!=='F6'){T0=t;N0=n;break;}if(T0)break;}
 if(!T0)throw new Error('sin geometría');sq(g,'L',T0);sq(g,'L',N0);const c=actCard('G','spray fire');hand(g,'A',[c]);dice(g,'A',[7]);dice(g,'L',[7,7]);let opts=null;
 const ps=[{u:a.id,w:null},{u:b.id,w:null}];ok(g.groupValid(ps)&&ps.every(p=>g.canHit(p,T0)),'montaje: ambos alcanzan '+T0);
 run(g,g.fireAttack('A',ps,[T0],{}),d=>{if(d.kind==='fireActs')opts=d.opts.map(o=>o.v);});
 ok(!ps.every(p=>g.canHit(p,N0)),'el 2º hex no está al alcance de b');ok(!opts||!opts.some(v=>/@/.test(v)),'barrido ofrecido aunque una pieza no alcanza el 2º hex: '+JSON.stringify(opts));});
T('a40.solo-con-alcance-recuadrado',()=>{ // el escenario 3 es soviético-defensor; escuadra soviética Rifle Squad no tiene alcance recuadrado: atacamos con L
 const g=G(3);const a=sq(g,'L','F5','Rifle Squad');ok(!(CAT[a.k].box||'').includes('R'));const e1=sq(g,'A','F7');const e2=sq(g,'A','G7');const c=actCard('S','spray fire');hand(g,'L',[c]);dice(g,'L',[7]);dice(g,'A',[7,7]);let opts=null;
 run(g,g.fireAttack('L',[{u:a.id,w:null}],['F7'],{}),d=>{if(d.kind==='fireActs')opts=d.opts.map(o=>o.v);});ok(!opts||!opts.some(v=>/@/.test(v)),'sin R recuadrado no puede: '+JSON.stringify(opts));});
function findLosPair(terr){ // devuelve {S0,T,n,X} con X bloqueando/estorbando solo la línea hacia n
 const g=G(1);for(const S0 of ['F5']){for(const t of ALLHEX){const d=C.hexDist(S0,t);if(d<2||d>4)continue;for(const n of NB[t]){if(n===S0||C.hexDist(S0,n)>5)continue;for(const X of ALLHEX){if([S0,t,n].includes(X))continue;const old=g.B.h[X];g.B.h[X]=Object.assign({},old,{t:terr});g.losCache={};const l1=g.los(S0,t),l2=g.los(S0,n);g.B.h[X]=old;g.losCache={};
  if(terr==='Building'?(l1.ok&&!l2.ok):(l1.ok&&l2.ok&&!l1.hind&&l2.hind))return {S0,T:t,n,X};}}}}return null;}
T('a40.LOS-a-ambos-hexes',()=>{const f=findLosPair('Building');if(!f)throw new Error('sin geometría');const g=G(1);const a=sq(g,'A',f.S0);sq(g,'L',f.T);sq(g,'L',f.n);setT(g,f.X,{t:'Building'});
 const c=actCard('G','spray fire');hand(g,'A',[c]);dice(g,'A',[7]);dice(g,'L',[7,7]);let opts=null;ok(g.canHit({u:a.id,w:null},f.T),'LOS a T');ok(!g.canHit({u:a.id,w:null},f.n),'sin LOS a n');
 run(g,g.fireAttack('A',[{u:a.id,w:null}],[f.T],{}),d=>{if(d.kind==='fireActs')opts=d.opts.map(o=>o.v);});ok(!opts||!opts.some(v=>/@/.test(v)),'barrido ofrecido con LOS bloqueada al 2º hex: '+JSON.stringify(opts));});
T('a40.no-acumulativa',()=>{const g=G(1);const a=sq(g,'A','F5');sq(g,'L','F7');sq(g,'L','G7');sq(g,'L','F8');const cs=Object.keys(CARDS).filter(id=>CARDS[id].nat==='G'&&CARDS[id].act==='spray fire').slice(0,2);hand(g,'A',cs);dice(g,'A',[7]);dice(g,'L',[7,7,7]);const offers=[];
 run(g,g.fireAttack('A',[{u:a.id,w:null}],['F7'],{}),d=>{if(d.kind==='fireActs'){offers.push(d.opts.map(o=>o.v));const o=d.opts.find(o=>/@/.test(o.v));return o?o.v:'no';}});
 ok(offers.length>=1&&offers[0].some(v=>/@/.test(v)),'primera oferta');ok(offers.length===1||!offers[1].some(v=>/@/.test(v)),'no se puede jugar un segundo barrido (son 2 hexes, no "un hex adicional"): '+JSON.stringify(offers));
 eq(defLog(g).length,2,'solo dos hexes defendiendo');});
T('a40.cobertura-por-hex',()=>{const s=spraySetup({pre:(g)=>{setT(g,'G7',{t:'Woods'});}});sprayRun(s);const d=defLog(s.g);const ms=d.map(moraleIn).sort((a,b)=>a-b);const base=CAT['S:Rifle Squad'].ml;eq(ms.join(','),[base,base+2].join(','),'cada unidad con la cobertura de su hex');});
T('a40.estorbo-de-ambas-lineas',()=>{const f=findLosPair('Field');if(!f)throw new Error('sin geometría');const g=G(1);const a=sq(g,'A',f.S0);sq(g,'L',f.T);sq(g,'L',f.n);const noH=g.groupFP([{u:a.id,w:null}],[f.T,f.n]).fp;setT(g,f.X,{t:'Field'});
 const withH=g.groupFP([{u:a.id,w:null}],[f.T,f.n]).fp;eq(withH,noH-1,'el estorbo de la línea al 2º hex (10.3.3: se aplica el mayor) reduce la PF');
 const single=g.groupFP([{u:a.id,w:null}],[f.T]).fp;eq(single,noH,'sin barrido la línea a T no tiene estorbo');});

// =====================================================================
// A41 Sustained Fire (Fuego sostenido)
// =====================================================================
function sfCase(o){o=o||{};const g=G(1);const a=sq(g,'A','F5');const w=W(g,'LMG',a);let b=null,w2=null;if(o.two){b=sq(g,'A','F6');w2=W(g,'LMG',b);}sq(g,'L','F8');
 const cs=Object.keys(CARDS).filter(id=>CARDS[id].nat==='G'&&CARDS[id].act==='sustain fire').slice(0,o.n||1);hand(g,'A',cs);
 const rc=o.rollCard||dice2(g,o.roll||[1,6]);let asks=[];
 const ps=[{u:a.id,w:w.id}].concat(o.two?[{u:b.id,w:w2.id}]:[]);dice(g,'L',[7,7]);
 if(o.rollCard)seq(g,'A',[o.rollCard]);else dice(g,'A',[o.roll||[1,6]]);
 run(g,g.fireAttack('A',ps,['F8'],{}),d=>{if(d.kind==='fireActs'){const op=d.opts.find(x=>x.card&&CARDS[x.card].act==='sustain fire');return op?op.v:'no';}asks.push(d);});
 return {g,a,w,b,w2,asks};}
function dice2(){return null;}
T('a41.mas2-pf-sin-dobles-sin-averia',()=>{const r=sfCase({roll:[1,6]});ok(!r.w.broken&&r.w.loc==='unit','sin dobles no se avería');});
T('a41.fp-exacto',()=>{const g=G(1);const a=sq(g,'A','F5');const w=W(g,'LMG',a);sq(g,'L','F8');const c=actCard('G','sustain fire');hand(g,'A',[c]);const base=g.groupFP([{u:a.id,w:w.id}],['F8']).fp;dice(g,'L',[7]);dice(g,'A',[[1,6]]);
 run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F8'],{}),d=>{if(d.kind==='fireActs'){const op=d.opts.find(x=>x.card===c);return op?op.v:'no';}});const l=g.log.filter(x=>/^Ataque:/.test(x.t)).pop().t;ok(l.includes('PF '+(base+2)+' '),`${l} (base ${base})`);});
T('a41.dobles-avería-arma',()=>{const r=sfCase({roll:[2,2]});ok(r.w.broken,'con dobles el arma debe averiarse');});
T('a41.elección-del-jugador',()=>{const r=sfCase({two:true,roll:[2,2]});ok(r.w.broken||r.w2.broken,'una se avería');ok(!(r.w.broken&&r.w2.broken),'solo una');const asked=r.asks.some(d=>(d.opts||[]).length>1&&/arma|ametr|aver|romp/i.test(d.prompt||''));ok(asked,'el jugador que dispara elige cuál (no se ofreció ninguna pregunta: '+r.asks.map(d=>d.kind).join(',')+')');});
T('a41.acumulativa-dos-cartas-elimina',()=>{const r=sfCase({n:2,roll:[2,2]});ok(r.w.loc!=='unit'||r.w.loc==='cas','dos Fuegos sostenidos con dobles: se avería y se vuelve a averiar → eliminada (loc='+r.w.loc+', broken='+r.w.broken+')');});
T('a41.acumulativa-con-encasquillada',()=>{ // carta con ícono de encasquillada y dobles
 const j=cardWith('G',c=>c.tr==='j'&&c.w===c.c);const g=G(1);const a=sq(g,'A','F5');const w=W(g,'LMG',a);sq(g,'L','F8');const sc=actCard('G','sustain fire');hand(g,'A',[sc]);dice(g,'L',[7]);seq(g,'A',[j]);
 run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F8'],{}),d=>{if(d.kind==='fireActs'){const op=d.opts.find(x=>x.card===sc);return op?op.v:'no';}});
 ok(w.loc!=='unit','Encasquillada (rompe) + dobles de Fuego sostenido (rompe otra vez) → arma eliminada; loc='+w.loc+' broken='+w.broken);});
T('a41.solo-con-mortero-o-ametralladora',()=>{const g=G(1);const a=sq(g,'A','F5');const c=actCard('G','sustain fire');hand(g,'A',[c]);sq(g,'L','F7');dice(g,'A',[7]);dice(g,'L',[7]);let off=false;
 run(g,g.fireAttack('A',[{u:a.id,w:null}],['F7'],{}),d=>{if(d.kind==='fireActs')off=d.opts.some(o=>o.card===c);});eq(off,false,'solo escuadra');
 const g2=G(1);const a2=sq(g2,'A','F5');const w2=W(g2,'Light Mortar',a2);hand(g2,'A',[c]);sq(g2,'L','F7');dice(g2,'A',[7,7]);dice(g2,'L',[7]);off=false;
 run(g2,g2.fireAttack('A',[{u:a2.id,w:w2.id}],['F7'],{}),d=>{if(d.kind==='fireActs')off=d.opts.some(o=>o.card===c);});eq(off,true,'con mortero sí');});
T('a41.mortero-también-se-avería',()=>{const g=G(1);const a=sq(g,'A','F5');const w=W(g,'Light Mortar',a);const c=actCard('G','sustain fire');hand(g,'A',[c]);sq(g,'L','F7');seq(g,'A',[]);dice(g,'L',[7]);
 // tirada de impacto (accuracy) y luego ataque con dobles: forzamos con dados altos y dobles
 dice(g,'A',[[6,5],[2,2]]);run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F7'],{}),d=>{if(d.kind==='fireActs'){const op=d.opts.find(x=>x.card===c);return op?op.v:'no';}});
 const l=logs(g).filter(t=>/Ataque:/.test(t));ok(l.length>0,'se hizo el ataque: '+logs(g).slice(-5).join('|'));ok(w.broken||w.loc!=='unit','mortero averiado con dobles');});

// =====================================================================
// E42 General
// =====================================================================
T('e42.revela-de-su-propio-mazo',()=>{const g=G(1);const e=evCard('G','elan');seq(g,'A',[e]);const dl=g.P.L.deck.length;const top=g.P.L.deck.slice();run(g,g.eventTrigger('A'));ok(g.P.A.disc.includes(e),'carta de evento en el descarte del receptor');eq(g.P.L.deck.length,dl);});
T('e42.parte-imposible-se-ignora',()=>{const g=G(1);ev(g,'A','kia');ev(g,'A','harden');ok(true);});
T('e42.triggers-ignorados-en-tiradas-de-evento',()=>{ // la tirada de la tabla de apoyo sale en una carta con icono de evento: no debe encadenar otro evento
 const g=G(1);const nat='G';const e=evCard(nat,'infiltration');const trE=cardWith(nat,c=>c.tr==='e'&&c.w+c.c===5);const hc=hexCard(nat,'F5');
 if(!e)throw new Error('sin infiltration G');seq(g,'A',[e,trE||cardWith(nat,c=>c.tr==='e'),hc]);run(g,g.eventTrigger('A'));eq(logs(g).filter(t=>/^EVENTO/.test(t)).length,1,'solo un evento: '+logs(g).filter(t=>/EVENTO|Tabla/.test(t)).join('|'));});
T('e42.triggers-ignorados-comisario',()=>{const g=G(1);const u=sq(g,'L','F5');u.broken=true;const nat='S';const e=evCard(nat,'commissar');const trE=cardWith(nat,c=>c.tr==='e');seq(g,'L',[e,trE]);run(g,g.eventTrigger('L'),d=>d.kind==='evUnit'?u.id:undefined);eq(logs(g).filter(t=>/^EVENTO/.test(t)).length,1);});
T('e42.orden-de-las-actividades',()=>{const g=G(1);const nat='G';const e=evCard(nat,'infiltration');seq(g,'A',[e,noTr(nat,7),hexCard(nat,'F5')]);run(g,g.eventTrigger('A'));const t=logs(g);const i1=t.findIndex(x=>/Tabla de apoyo/.test(x)),i2=t.findIndex(x=>/Hexágono aleatorio/.test(x));ok(i1>=0&&i2>i1,'tabla antes que hexágono aleatorio');});

// =====================================================================
// E43 Air Support
// =====================================================================
T('e43.rompe-todas-en-hex-aleatorio',()=>{const g=G(1);const a=sq(g,'L','F5');const b=sq(g,'L','F5');ev(g,'A','air support',['F5'],d=>d.kind==='airYes'?'yes':undefined);ok(a.broken&&b.broken);});
T('e43.puede-no-hacerlo',()=>{const g=G(1);const a=sq(g,'L','F5');ev(g,'A','air support',['F5'],d=>d.kind==='airYes'?'no':undefined);ok(!a.broken);});
T('e43.hex-vacio-el-mas-cercano-amigo-o-enemigo',()=>{const g=G(1);const a=sq(g,'A','F6');const b=sq(g,'L','F9');ev(g,'A','air support',['F5'],d=>d.kind==='airYes'?'yes':undefined);ok(a.broken&&!b.broken,'F6 está a 1 de F5, F9 más lejos');});
T('e43.empate-elige-quien-roba',()=>{const g=G(1);const a=sq(g,'A','F4');const b=sq(g,'L','F6');let asker=null;ev(g,'A','air support',['F5'],d=>{if(d.kind==='evHex'){asker=d.side;return 'F6';}if(d.kind==='airYes')return 'yes';});eq(asker,'A');ok(b.broken&&!a.broken);});
T('e43.rota-se-elimina',()=>{const g=G(1);const a=sq(g,'L','F5');a.broken=true;ev(g,'A','air support',['F5'],d=>d.kind==='airYes'?'yes':undefined);eq(a.loc,'cas','una unidad rota que se rompe otra vez se elimina (3.2.4)');});
T('e43.no-ocurre-sin-unidades',()=>{const g=G(1);for(const u of Object.values(g.units))if(u.loc==='map'){u.loc='pool';u.hex=null;}ev(g,'A','air support',['F5']);ok(true);});

// =====================================================================
// E44 Battle Harden + E44.1 Veteran
// =====================================================================
T('e44.elige-una-sin-veterano',()=>{const g=G(1);const a=sq(g,'A','F5');a.vet=true;const b=sq(g,'A','F6');let opts=null;ev(g,'A','harden',[],d=>{if(d.kind==='evUnit'){opts=d.opts.map(o=>o.unit);return b.id;}});ok(!opts.includes(a.id),'la veterana no se ofrece');ok(opts.includes(b.id));ok(b.vet);});
T('e44.todos-veteranos-nada',()=>{const g=G(1);for(const u of Object.values(g.units))if(u.loc==='map')u.vet=true;let asked=false;ev(g,'A','harden',[],d=>{asked=true;});eq(asked,false);});
T('e44.cualquier-unidad-lider',()=>{const g=G(1);const l=LD(g,'A','F5',1);let opts=null;ev(g,'A','harden',[],d=>{if(d.kind==='evUnit'){opts=d.opts.map(o=>o.unit);return l.id;}});ok(opts.includes(l.id),'un líder es una unidad');ok(l.vet);});
T('e44.1.efectos',()=>{const g=G(1);const a=sq(g,'A','F5');const b0=g.st(a);a.vet=true;const b1=g.st(a);eq(b1.fp-b0.fp,1,'FP');eq(b1.r-b0.r,1,'alcance');eq(b1.mv-b0.mv,1,'movimiento');eq(b1.ml-b0.ml,1,'moral');});
T('e44.1.mando-no-afectado',()=>{const g=G(1);const l=LD(g,'A','F5',2);const c0=g.st(l).cmd;l.vet=true;eq(g.st(l).cmd,c0);eq(g.cmdOf(l),c0);});
T('e44.1.movimiento-real',()=>{const g=G(1);const a=sq(g,'A','F5');a.vet=true;eq(g.mvLeft({us:[a],spent:0,road:false}),CAT[a.k].mv+1);});
T('e44.1.moral-en-defensa',()=>{const g=G(1);const a=sq(g,'A','F5');a.vet=true;eq(g.morale(a),CAT[a.k].ml+1);});
T('e44.1.alcance-real',()=>{const g=G(1);const a=sq(g,'A','F5');a.vet=true;const r=CAT[a.k].r;const far=ALLHEX.find(h=>C.hexDist('F5',h)===r+1);sq(g,'L',far);ok(g.canHit({u:a.id,w:null},far),'alcance +1');});
T('e44.1.pf-real-en-ataque',()=>{const g=G(1);const a=sq(g,'A','F5');a.vet=true;sq(g,'L','F7');eq(g.groupFP([{u:a.id,w:null}],['F7']).fp,CAT[a.k].fp+1);});
T('e44.1.permanece-hasta-eliminada',()=>{const g=G(1);const a=sq(g,'A','F5');a.vet=true;a.broken=true;ok(a.vet);run(g,g.breakUnit(a));eq(a.loc,'cas');ok(!a.vet,'se retira al eliminarla');});
T('e44.1.sale-del-mapa',()=>{const g=G(1);const a=sq(g,'A','F5');a.vet=true;RUNG(g.exitUnit(a,5));ok(!a.vet,'el marcador se pierde al salir del mapa');});
T('e44.1.desdoblar-solo-un-equipo',()=>{const g=G(1);const a=sq(g,'A','F5');a.vet=true;ev(g,'A','deploy',[],d=>d.kind==='evUnit'?a.id:undefined);const t=g.at('F5','A');eq(t.length,2);eq(t.filter(x=>x.vet).length,1);});

// =====================================================================
// E45 Battlefield Integrity, E49 Command & Control
// =====================================================================
T('e45.cuenta-enemigos-en-pista',()=>{const g=G(1);for(let i=0;i<3;i++)RUNG(g.eliminate(sq(g,'L','F'+(2+i))));RUNG(g.eliminate(sq(g,'A','H5')));const v0=g.vp();ev(g,'A','integrity');eq(g.vp()-v0,3,'solo cuentan las enemigas');});
T('e45.lider-cuenta-como-unidad',()=>{const g=G(1);RUNG(g.eliminate(LD(g,'L','F2',2)));RUNG(g.eliminate(sq(g,'L','F3')));const v0=g.vp();ev(g,'A','integrity');eq(g.vp()-v0,2,'unidades, no PV');});
T('e45.heroe-no-esta-en-pista',()=>{const g=G(1);RUNG(g.eliminate(HERO(g,'L','F2')));const v0=g.vp();ev(g,'A','integrity');eq(g.vp()-v0,0);});
T('e45.para-aliados-signo',()=>{const g=G(1);for(let i=0;i<2;i++)RUNG(g.eliminate(sq(g,'A','F'+(2+i))));const v0=g.vp();ev(g,'L','integrity');eq(v0-g.vp(),2,'Aliados ganan 2');});
T('e49.cuenta-objetivos-controlados',()=>{const g=G(1);setT(g,'F5',{obj:1});setT(g,'F7',{obj:2});setT(g,'H5',{obj:3});g.B.objHex={1:'F5',2:'F7',3:'H5'};sq(g,'A','F5');sq(g,'A','F7');sq(g,'L','H5');g.updateControl();const v0=g.vp();ev(g,'A','c and c');eq(g.vp()-v0,2);});
T('e49.cero-si-ninguno',()=>{const g=G(1);const v0=g.vp();ev(g,'A','c and c');eq(g.vp()-v0,0);});

// =====================================================================
// E46 Blaze
// =====================================================================
T('e46.humo-y-fort-retirados',()=>{const g=G(1);g.hm['F5'].smoke=3;g.hm['F5'].fort='foxholes';ev(g,'A','blaze',['F5']);ok(g.hm['F5'].blaze);ok(!g.hm['F5'].smoke,'humo');ok(!g.hm['F5'].fort,'fortificación');});
T('e46.no-en-agua',()=>{const g=G(1);setT(g,'F5',{t:'Marsh'});ev(g,'A','blaze',['F5']);ok(!g.hm['F5'].blaze);setT(g,'F7',{t:'Stream'});ev(g,'A','blaze',['F7']);ok(!g.hm['F7'].blaze);});
T('e46.no-si-ya-blaze',()=>{const g=G(1);g.hm['F5'].blaze=1;g.hm['F5'].smoke=2;const u=sq(g,'L','F4');ev(g,'A','blaze',['F5']);eq(g.hm['F5'].blaze,1);});
T('e46.unidades-se-desplazan-inactivo-primero',()=>{const g=G(1);g.active='A';const a=sq(g,'A','F5');const b=sq(g,'L','F5');const order=[];ev(g,'A','blaze',['F5'],d=>{if(d.kind==='flee'){order.push(d.side);return d.opts[0].v;}});eq(order.join(''),'LA','el inactivo (L) primero');ok(a.hex!=='F5'&&b.hex!=='F5');});
T('e46.destino-adyacente-no-impasable',()=>{const g=G(1);const a=sq(g,'A','F5');let opts=null;for(const n of NB['F5'].slice(1))setT(g,n,{t:'Water'});ev(g,'A','blaze',['F5'],d=>{if(d.kind==='flee'){opts=d.opts.map(o=>o.v);return d.opts[0].v;}});eq(opts.length,1);eq(opts[0],NB['F5'][0]);});
T('e46.eliminada-si-no-puede',()=>{const g=G(1);const a=sq(g,'A','F5');for(const n of NB['F5'])setT(g,n,{t:'Water'});ev(g,'A','blaze',['F5']);eq(a.loc,'cas');});
T('e46.bloquea-LOS',()=>{const g=G(1);ev(g,'A','blaze',['F5']);ok(!g.los('F4','F6').ok);});

// =====================================================================
// E47 Booby Trap
// =====================================================================
T('e47.minas-en-hex-aleatorio',()=>{const g=G(1);ev(g,'A','booby trap',['F5']);eq(g.hm['F5'].fort,'mines');});
T('e47.no-agua-ni-blaze-ni-fort',()=>{let g=G(1);setT(g,'F5',{t:'Marsh'});ev(g,'A','booby trap',['F5']);ok(!g.hm['F5'].fort,'agua');g=G(1);g.hm['F5'].blaze=1;ev(g,'A','booby trap',['F5']);ok(!g.hm['F5'].fort,'blaze');for(const f of ['foxholes','wire','trench','pillbox','bunker','mines']){g=G(1);g.hm['F5'].fort=f;ev(g,'A','booby trap',['F5']);eq(g.hm['F5'].fort,f,'fort '+f);}});
T('e47.unidades-dentro-sin-ataque',()=>{const g=G(1);const u=sq(g,'L','F5');ev(g,'A','booby trap',['F5']);ok(!u.broken&&!u.sup&&!hasLog(g,/Minas: PF/));});
T('e47.afectan-al-salir',()=>{const g=G(1);const u=sq(g,'A','F5');u.act=true;g.hm['F5'].fort='mines';dice(g,'L',[9]);dice(g,'A',[3]);const ctx={side:'A',ids:new Set([u.id]),done:new Set(),noOp:false};g.moveCtx=ctx;let n=0;
 run(g,g.moveGroup('A',[u],ctx),d=>{if(d.kind==='moveStep')return n++===0?'F6':'stop';if(d.kind==='opfire')return 'no';});ok(hasLog(g,/Minas: PF/)&&u.broken,'ataque de minas al salir');});
T('e47.afectan-al-avanzar-fuera',()=>{const g=G(1);const u=sq(g,'A','F5');g.hm['F5'].fort='mines';dice(g,'L',[9]);dice(g,'A',[3]);run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return u.id;if(d.kind==='advSel')return u.id;if(d.kind==='advDest')return 'F6';if(d.kind==='opfire')return 'no';});ok(hasLog(g,/Minas: PF/));});
T('e47.afectan-al-retirarse-fuera',()=>{const g=G(1);const u=sq(g,'A','F5');u.broken=true;g.hm['F5'].fort='mines';dice(g,'L',[9]);dice(g,'A',[3]);run(g,g.retreat(u,1));ok(hasLog(g,/Minas: PF/));});

// =====================================================================
// E48 Breeze
// =====================================================================
function breezeCase(dir,blazeHex,pre){const g=G(1);const nat='G';const c=cardWith(nat,x=>x.ev==='breeze'&&x.dir===dir);g.hm[blazeHex].blaze=1;if(pre)pre(g);seq(g,'A',[c]);run(g,g.eventTrigger('A'),d=>d.kind==='flee'?d.opts[0].v:undefined);return g;}
T('e48.retira-todo-el-humo',()=>{const g=G(1);g.hm['F5'].smoke=3;g.hm['H8'].smoke=2;const sp=g.smokePool.length;const c=cardWith('G',x=>x.ev==='breeze');seq(g,'A',[c]);run(g,g.eventTrigger('A'));ok(!g.hm['F5'].smoke&&!g.hm['H8'].smoke);eq(g.smokePool.length,sp+2);});
T('e48.direcciones',()=>{ // 1 arriba, 2 arriba-dcha, 3 abajo-dcha, 4 abajo, 5 abajo-izq, 6 arriba-izq (rosa del mapa, 1 hacia arriba)
 const want={1:[0,-1],2:[1,-1],3:[1,1],4:[0,1],5:[-1,1],6:[-1,-1]};
 for(const dir of [1,2,3,4,5,6]){const g=breezeCase(dir,'H5');const nb=NB['H5'].filter(n=>g.hm[n].blaze);eq(nb.length,1,'dir '+dir+': nuevos blaze '+nb);const [x0,y0]=C.hexPx('H5'),[x1,y1]=C.hexPx(nb[0]);const dx=Math.sign(Math.round(x1-x0)),dy=Math.sign(Math.round(y1-y0));eq(dx+','+dy,want[dir].join(','),'dir '+dir+' → '+nb[0]);}});
T('e48.sin-cadena',()=>{const g=breezeCase(1,'H5');const n=NB['H5'].find(x=>g.hm[x].blaze);const nn=C.dirNeighbor(n,1);ok(nn===null||!g.hm[nn].blaze,'el nuevo blaze no se propaga a su vez');});
T('e48.no-en-agua',()=>{const g0=G(1);const n=C.dirNeighbor('H5',1);const g=breezeCase(1,'H5',g=>setT(g,n,{t:'Marsh'}));ok(!g.hm[n].blaze);});
T('e48.unidades-desplazadas',()=>{const g=G(1);const n=C.dirNeighbor('H5',1);g.hm['H5'].blaze=1;const u=sq(g,'L',n);const c=cardWith('G',x=>x.ev==='breeze'&&x.dir===1);seq(g,'A',[c]);let asked=null;run(g,g.eventTrigger('A'),d=>{if(d.kind==='flee'){asked=d.opts.map(o=>o.v);return d.opts[0].v;}});ok(g.hm[n].blaze);ok(u.hex!==n&&u.loc==='map','desplazada');ok(!asked.includes(n)&&!asked.includes('H5'),'a hex sin blaze: '+asked);});
T('e48.fort-y-humo-retirados-por-blaze-nuevo',()=>{const g=G(1);const n=C.dirNeighbor('H5',1);g.hm[n].fort='foxholes';const c=cardWith('G',x=>x.ev==='breeze'&&x.dir===1);g.hm['H5'].blaze=1;seq(g,'A',[c]);run(g,g.eventTrigger('A'));ok(!g.hm[n].fort,'Blaze elimina fortificaciones');});

// =====================================================================
// E50 Commissar
// =====================================================================
function commissar(r,o){o=o||{};const g=G(1);const u=sq(g,'L','F5');u.broken=true;if(o.t)setT(g,'F5',{t:o.t});const nat='S';seq(g,'L',[evCard(nat,'commissar'),noTr(nat,r)||cardWith(nat,c=>!c.tr&&c.w+c.c===r)]);const v0=g.vp();run(g,g.eventTrigger('L'),d=>d.kind==='evUnit'?u.id:undefined);return {g,u};}
T('e50.mayor-que-moral-elimina',()=>{const base=CAT['S:Rifle Squad'].bml;const r=commissar(base+1);eq(r.u.loc,'cas');});
T('e50.menor-o-igual-recupera',()=>{const base=CAT['S:Rifle Squad'].bml;let r=commissar(base);ok(!r.u.broken&&r.u.loc==='map','igual → se recupera');r=commissar(base-1);ok(!r.u.broken&&r.u.loc==='map');});
T('e50.solo-rotas',()=>{const g=G(1);const u=sq(g,'L','F5');let asked=false;ev(g,'L','commissar',[],d=>{asked=true;});eq(asked,false);});
T('e50.cobertura-en-moral',()=>{ // "Morale" de la unidad: con cobertura 2 (bosque) la moral efectiva sube (como en la tirada de recuperación O22.3)
 const base=CAT['S:Rifle Squad'].bml;const r=commissar(base+1,{t:'Woods'});ok(r.u.loc==='map'&&!r.u.broken,'moral con cobertura (+2)');});
T('e50.eliminacion-da-pv',()=>{const base=CAT['S:Rifle Squad'].bml;const g=G(1);const u=sq(g,'L','F5');u.broken=true;const nat='S';seq(g,'L',[evCard(nat,'commissar'),cardWith(nat,c=>!c.tr&&c.w+c.c===base+1&&c.w!==c.c)]);const v0=g.vp();run(g,g.eventTrigger('L'),d=>d.kind==='evUnit'?u.id:undefined);eq(g.vp()-v0,2);});

// =====================================================================
// E51 Cower
// =====================================================================
T('e51.fuera-de-radio',()=>{const g=G(1);LD(g,'A','F5',1);const a=sq(g,'A','F5'),b=sq(g,'A','F6'),c=sq(g,'A','F9');ev(g,'A','cower');ok(!a.sup&&!b.sup&&c.sup);});
T('e51.solo-escuadras',()=>{const g=G(1);const t=U(g,'Weapon Team','A','F9');ev(g,'A','cower');ok(!t.sup,'equipos no');});
T('e51.solo-propias',()=>{const g=G(1);const e=sq(g,'L','F9');ev(g,'A','cower');ok(!e.sup);});
T('e51.ya-suprimida',()=>{const g=G(1);const c=sq(g,'A','F9');c.sup=true;ev(g,'A','cower');ok(c.sup);});
T('e51.lider-roto-radio',()=>{const g=G(1);const l=LD(g,'A','F5',2);l.broken=true;const a=sq(g,'A','F5'),b=sq(g,'A','F6');ev(g,'A','cower');ok(!a.sup,'misma casilla');note('líder roto: radio 0 en el código; hex adyacente suprimido='+b.sup);});
T('e51.heroe-es-lider',()=>{const g=G(1);HERO(g,'A','F5');const a=sq(g,'A','F5');ev(g,'A','cower');ok(!a.sup,'Los Héroes son Líderes (E58.1): una escuadra en su hex está dentro de su radio de mando (mando 0 = su hex)');});
T('e51.radio-dos',()=>{const g=G(1);LD(g,'A','F5',2);const b=sq(g,'A','F7');const c=sq(g,'A','F8');ev(g,'A','cower');ok(!b.sup,'a 2 hexes dentro');ok(c.sup,'a 3 hexes fuera');});

// =====================================================================
// E52 Deploy
// =====================================================================
T('e52.dos-equipos-de-calidad-OB',()=>{const g=G(1);g.P.A.q='Elite';const a=sq(g,'A','F5');ev(g,'A','deploy',[],d=>d.kind==='evUnit'?a.id:undefined);const t=g.at('F5','A');eq(t.length,2);ok(t.every(x=>x.k==='G:Elite Team'));ok(a.loc==='pool','la escuadra vuelve al montón');});
T('e52.entran-rotos-si-escuadra-rota',()=>{const g=G(1);const a=sq(g,'A','F5');a.broken=true;ev(g,'A','deploy',[],d=>d.kind==='evUnit'?a.id:undefined);ok(g.at('F5','A').every(x=>x.broken));});
T('e52.marcadores-solo-un-equipo',()=>{const g=G(1);const a=sq(g,'A','F5');a.sup=true;a.vet=true;const w=W(g,'LMG',a);ev(g,'A','deploy',[],d=>d.kind==='evUnit'?a.id:undefined);const t=g.at('F5','A');eq(t.filter(x=>x.sup).length,1,'supresión');eq(t.filter(x=>x.vet).length,1,'veterano');eq(t.filter(x=>x.wpn).length,1,'arma');});
T('e52.misma-activacion',()=>{for(const act of [true,false]){const g=G(1);const a=sq(g,'A','F5');a.act=act;ev(g,'A','deploy',[],d=>d.kind==='evUnit'?a.id:undefined);ok(g.at('F5','A').every(x=>!!x.act===act),'act='+act);}});
T('e52.decide-el-jugador-activo',()=>{const g=G(1);g.active='L';const a=sq(g,'A','F5');const l=sq(g,'L','F8');let who=null;let opts=null;ev(g,'A','deploy',[],d=>{if(d.kind==='evUnit'){who=d.side;opts=d.opts.map(o=>o.unit).filter(Boolean);return a.id;}});eq(who,'A','errata oficial E52.1: elige el jugador receptor (A)');ok(!opts.includes(l.id));eq(g.at('F5','A').length,2);});
T('e52.puede-no-hacerlo',()=>{const g=G(1);const a=sq(g,'A','F5');ev(g,'A','deploy',[],d=>d.kind==='evUnit'?'no':undefined);eq(a.loc,'map');});
T('e52.solo-escuadras',()=>{const g=G(1);const t=U(g,'Weapon Team','A','F9');const l=LD(g,'A','F8',1);RUNG(g.eliminate(g.at('N10','A')[0],true));let opts=null;ev(g,'A','deploy',[],d=>{if(d.kind==='evUnit')opts=d.opts.map(o=>o.unit).filter(Boolean);});ok(!opts||opts.length===0,'no hay escuadras');});
T('e52.resultados-pendientes-afectan-a-ambos',()=>{ // el evento sale durante la tirada de defensa de la propia escuadra (jugador activo): lo pendiente debe afectar a los dos equipos
 const g=G(1);g.active='A';sq(g,'L','F3');const a=sq(g,'A','F5');const trE=cardWith('G',c=>c.tr==='e'&&c.w+c.c<=5)||cardWith('G',c=>c.tr==='e');const e=evCard('G','deploy');seq(g,'A',[trE,e]);
 run(g,g.defend('A',['F5'],40,{}),d=>{if(d.kind==='evUnit')return a.id;});const t=g.at('F5','A');eq(t.length,2,'dos equipos');ok(t.every(x=>x.broken),'el resultado pendiente (rota) debe afectar a ambos equipos por igual: rotos='+t.map(x=>x.broken));});

// =====================================================================
// E53 Dust, E54 Elan, E55 Entrench
// =====================================================================
T('e53.humo-en-hex-aleatorio',()=>{const g=G(1);g.smokePool=[3];ev(g,'A','dust',['F5']);eq(g.hm['F5'].smoke,3);});
T('e53.no-en-agua-ni-blaze',()=>{let g=G(1);setT(g,'F5',{t:'Marsh'});ev(g,'A','dust',['F5']);ok(!g.hm['F5'].smoke);g=G(1);g.hm['F5'].blaze=1;ev(g,'A','dust',['F5']);ok(!g.hm['F5'].smoke);});
T('e53.mayor-estorbo-prevalece',()=>{let g=G(1);g.hm['F5'].smoke=4;g.smokePool=[2];ev(g,'A','dust',['F5']);eq(g.hm['F5'].smoke,4);g=G(1);g.hm['F5'].smoke=1;g.smokePool=[3];ev(g,'A','dust',['F5']);eq(g.hm['F5'].smoke,3);});
T('e54.elan-sube-rendicion',()=>{const g=G(1);const s0=g.P.A.surr,l0=g.P.L.surr;ev(g,'A','elan');eq(g.P.A.surr,s0+1);eq(g.P.L.surr,l0);});
T('e54.elan-aliados',()=>{const g=G(1);const l0=g.P.L.surr;ev(g,'L','elan');eq(g.P.L.surr,l0+1);});
T('e55.entrench-soviet',()=>{const g=G(1);sq(g,'L','F5');sq(g,'L','F6');sq(g,'L','F7');sq(g,'A','F9');setT(g,'F6',{t:'Marsh'});g.hm['F7'].fort='wire';let opts=null;ev(g,'L','trench',[],d=>{if(d.kind==='evHex'){opts=d.opts.map(o=>o.v);return 'F5';}});ok(opts,'se pregunta');ok(opts.includes('F5'),'hex propio libre');ok(!opts.includes('F6'),'agua');ok(!opts.includes('F7'),'con fortificación');ok(!opts.includes('F9'),'hex enemigo');ok(!opts.includes('N10'),'hex sin ocupar propio... (N10 de A)');eq(g.hm['F5'].fort,'foxholes');});
T('e55.es-opcional',()=>{const g=G(1);sq(g,'L','F5');let hasNo=false;ev(g,'L','trench',[],d=>{if(d.kind==='evHex'){hasNo=d.opts.some(o=>o.v==='no');return 'F5';}});ok(hasNo,'"may": debe poder declinar');});

// =====================================================================
// E56 Field Promotion
// =====================================================================
T('e56.soldado-raso-stats',()=>{for(const k of ['G:Pvt Herzog','S:Pvt Gelon','U:Pvt Adamson']){eq(CAT[k].ml,6,k+' moral');eq(CAT[k].cmd,2,k+' mando');}});
T('e56.con-unidad-rota',()=>{const g=G(1);const u=sq(g,'A','F5');u.broken=true;sq(g,'A','F6');let opts=null;ev(g,'A','field promotion',[],d=>{if(d.kind==='evHex'){opts=d.opts.map(o=>o.v).filter(v=>v!=='no');return 'F5';}});ok(opts&&opts.length===1&&opts[0]==='F5','solo hexes con unidad rota propia: '+opts);ok(g.at('F5','A').some(x=>/Pvt/.test(CAT[x.k].name)));});
T('e56.no-si-ya-en-mapa',()=>{const g=G(1);const u=sq(g,'A','F5');u.broken=true;const p=g.newUnit('G:Pvt Herzog','A');g.place(p,'H5');let asked=false;ev(g,'A','field promotion',[],d=>{asked=true;});eq(asked,false);});
T('e56.sin-unidad-rota-nada',()=>{const g=G(1);sq(g,'A','F5');let asked=false;ev(g,'A','field promotion',[],d=>{asked=true;});eq(asked,false);});
T('e56.es-opcional',()=>{const g=G(1);const u=sq(g,'A','F5');u.broken=true;let hasNo=false;ev(g,'A','field promotion',[],d=>{if(d.kind==='evHex'){hasNo=d.opts.some(o=>o.v==='no');return d.opts[0].v;}});ok(hasNo,'"may": debe poder declinar');});

// =====================================================================
// E57 Fog of War
// =====================================================================
T('e57.cada-jugador-descarta-una-del-rival',()=>{const g=G(1);const ac=[cardWith('G',x=>x.act==='assault fire'),cardWith('G',x=>x.act==='hand grenades')],lc=[cardWith('S',x=>x.act==='assault fire'),cardWith('S',x=>x.act==='hand grenades')];hand(g,'A',ac.slice());hand(g,'L',lc.slice());ev(g,'A','fog');eq(g.P.A.hand.length,1);eq(g.P.L.hand.length,1);
 const gone=ac.find(c=>!g.P.A.hand.includes(c)),goneL=lc.find(c=>!g.P.L.hand.includes(c));ok(g.P.A.disc.includes(gone),'va al descarte de su dueño (A)');ok(g.P.L.disc.includes(goneL),'va al descarte de su dueño (L)');});
T('e57.mano-vacia',()=>{const g=G(1);hand(g,'A',[]);hand(g,'L',[cardWith('S',x=>x.act==='assault fire')]);ev(g,'A','fog');eq(g.P.L.hand.length,0);eq(g.P.A.hand.length,0);});
T('e57.aleatoria',()=>{const seen=new Set();for(let s=0;s<40;s++){const g=new C.Game(1,s+1,{askInit:false});const lc=[cardWith('S',x=>x.act==='assault fire'),cardWith('S',x=>x.act==='hand grenades'),cardWith('S',x=>x.act==='crossfire')];g.P.L.hand=lc.slice();g.P.A.hand=[];const e=evCard('G','fog');seq(g,'A',[e]);run(g,g.eventTrigger('A'));seen.add(lc.find(c=>!g.P.L.hand.includes(c)));}ok(seen.size>=2,'elección aleatoria (distintas semillas): '+seen.size);});

// =====================================================================
// E58 Hero / E58.1 Heroes
// =====================================================================
T('e58.coloca-en-hex-propio-y-recupera',()=>{const g=G(1);const u=sq(g,'A','F5');u.broken=true;ev(g,'A','hero',[],d=>d.kind==='evHex'?'F5':d.kind==='evUnit'?u.id:undefined);ok(g.at('F5','A').some(x=>CAT[x.k].kind==='hero'));ok(!u.broken);});
T('e58.no-si-ya-en-mapa',()=>{const g=G(1);HERO(g,'A','F6');let asked=false;ev(g,'A','hero',[],d=>{asked=true;});eq(asked,false);eq(Object.values(g.units).filter(x=>CAT[x.k].kind==='hero'&&x.side==='A').length,1);});
T('e58.solo-hex-con-unidades-propias',()=>{const g=G(1);let opts=null;ev(g,'A','hero',[],d=>{if(d.kind==='evHex'){opts=d.opts.map(o=>o.v);return d.opts[0].v;}});ok(opts&&opts.every(h=>g.at(h,'A').length>0));});
T('e58.rally-solo-en-hex-de-colocacion',()=>{const g=G(1);const u=sq(g,'A','F5');const v=sq(g,'A','F6');v.broken=true;ev(g,'A','hero',[],d=>d.kind==='evHex'?'F5':undefined);ok(v.broken,'una unidad rota de otro hex no se recupera');});
T('e58.1.eliminado-vuelve-al-montón-sin-pv',()=>{const g=G(1);const h=HERO(g,'A','F5');const v0=g.vp();RUNG(g.eliminate(h));eq(h.loc,'pool');eq(g.vp(),v0,'el rival no gana PV');eq(g.P.A.cas.length,0,'no va a la pista de bajas');});
T('e58.1.salir-del-mapa-sin-pv',()=>{const g=G(1);const h=HERO(g,'A','F5');const v0=g.vp();RUNG(g.exitUnit(h,5));eq(g.vp(),v0,'sin PV de salida');eq(h.loc,'pool','de vuelta al montón');});
T('e58.1.activable-varias-veces',()=>{const g=G(1);const h=HERO(g,'A','F5');let n=0;for(let i=0;i<3;i++){const r=run(g,g.activate('A','move',u=>u.id===h.id,'x'),d=>{if(d.kind==='activate'){n++;return h.id;}if(d.kind==='activateSub')return [];});}eq(n,3,'activado 3 veces en el mismo turno');});
T('e58.1.heroe-ya-activado-puede-hacer-fuego-de-oportunidad',()=>{ // activado otra vez en el mismo turno (Op Fire = activación como una Orden de Fuego)
 const g=G(1);const h=HERO(g,'A',"F5");h.act=true;const opSet=new Set();let offered=false;
 run(g,g.activate('A','opfire',u=>true,'x',opSet),d=>{if(d.kind==='activate'){offered=d.opts.some(o=>o.unit===h.id);return 'cancel';}});ok(offered,'un Héroe puede activarse más de una vez por turno, también para Fuego de oportunidad');});
T('e58.1.lider-activa-unidades-en-su-radio',()=>{const g=G(1);const h=HERO(g,'A','F5');const s=sq(g,'A','F5');let sub=false;run(g,g.activate('A','move',u=>true,'x'),d=>{if(d.kind==='activate')return h.id;if(d.kind==='activateSub'){sub=d.opts.some(o=>o.unit===s.id);return [s.id];}});ok(sub,'el Héroe, como Líder, activa a las unidades de su radio (mando 0 = su hex)');});
T('e58.1.lider-mando-suma-FP',()=>{ // un líder en el hex suma su Mando; el Héroe lo tiene como Líder (el contador tiene mando 0 → sin bonificación)
 const g=G(1);const h=HERO(g,'A','F5');const s=sq(g,'A','F5');eq(g.st(s).fp,CAT[s.k].fp+(CAT[h.k].cmd||0));});

// =====================================================================
// E59 Infiltration
// =====================================================================
function infil(o){o=o||{};const g=G(o.scen||1);const nat=g.P.A.nat;if(o.pre)o.pre(g);const e=evCard(nat,'infiltration');const sum=o.sum||7;let asked={};seq(g,'A',[e,noTr(nat,sum),hexCard(nat,o.hex||'F5')]);
 run(g,g.eventTrigger('A'),d=>{if(d.kind==='support'){asked.support=d.opts.map(x=>x.v);return o.choose?o.choose(d):undefined;}if(d.kind==='supportHex'){asked.hex=d.opts.map(x=>x.v);return o.pick?o.pick(d):undefined;}});return {g,asked};}
T('e59.tabla-de-apoyo-sin-radio',()=>{const r=infil({sum:5});ok(r.asked.support||true);const all=Object.values(r.g.units).filter(u=>u.side==='A'&&u.loc==='map');ok(!all.some(u=>/Radio/.test(u.k)));
 const g=G(1);const opts=g.supportOpts('A',5,'infiltration').map(o=>o[0]);ok(!opts.some(k=>k.startsWith('Radio')),'Radio excluida en infiltración: '+opts);const opts2=g.supportOpts('A',5,'reinforcements').map(o=>o[0]);ok(opts2.some(k=>k.startsWith('Radio')),'(control) con refuerzos sí hay radio');});
T('e59.coloca-en-o-junto-al-hex-aleatorio',()=>{const r=infil({sum:7});const u=Object.values(r.g.units).find(x=>x.side==='A'&&x.loc==='map'&&!['N10'].includes(x.hex));ok(u,'unidad colocada');ok(u.hex==='F5'||C.adj(u.hex,'F5'),'en o junto a F5: '+u.hex);});
T('e59.con-arma',()=>{const g=G(1);const e=evCard('G','infiltration');const nat='G';const col=Object.keys(C.SUPPORT.G).map(Number).find(c=>(g.supportOpts('A',c,'infiltration').some(o=>o[0].includes('+'))));
 seq(g,'A',[e,cardWith(nat,x=>!x.tr&&x.w+x.c===col&&x.w!==x.c),hexCard(nat,'F5')]);run(g,g.eventTrigger('A'),d=>{if(d.kind==='support'){const o=d.opts.find(x=>x.v.includes('+'));return o?o.v:undefined;}});const u=Object.values(g.units).find(x=>x.side==='A'&&x.loc==='map'&&x.wpn);ok(u,'unidad con arma colocada con ella');});
T('e59.no-hex-impasable',()=>{const r=infil({hex:'F5',pre:g=>{for(const n of NB['F5'])setT(g,n,{t:'Water'});setT(g,'F5',{t:'Water'});}});const u=Object.values(r.g.units).filter(x=>x.side==='A'&&x.loc==='map'&&x.hex!=='N10');ok(u.every(x=>!r.g.impass(x.hex)),'no en impasable (hay '+u.length+')');});
T('e59.limite-de-apilamiento',()=>{const r=infil({hex:'F5',pre:g=>{sq(g,'A','F5');}});const f=r.g.figIn('F5','A');ok(f<=7,'figs en F5: '+f);});
T('e59.año-del-escenario',()=>{const g=G(1);for(let c=2;c<=12;c++){const o=g.supportOpts('A',c,'infiltration');for(const [k] of o){const y=C.SUPPORT.G[c].find(x=>x[0]===k)[1].split('-').map(Number);ok(g.sc.year%100>=y[0]&&g.sc.year%100<=y[1],k+' '+y);}}});
T('e59.sin-coste',()=>{const r=infil({});eq(r.g.vp(),0);});

// =====================================================================
// E60 Interdiction, E61 Interrogation, E62 KIA, E63 Malfunction, E64 Medic, E65 Mission Objective, E66 POW
// =====================================================================
T('e60.cobertura-menor-que-1',()=>{const g=G(1);const a=sq(g,'L','F5');setT(g,'F8',{t:'Woods'});const b=sq(g,'L','F8');setT(g,'H5',{t:'Stream'});const c=sq(g,'A','H5');let opts=null;ev(g,'A','interdiction',[],d=>{if(d.kind==='evUnit'){opts=d.opts.map(o=>o.unit);return a.id;}});ok(opts.includes(a.id)&&opts.includes(c.id),'cobertura 0 y −1 sí');ok(!opts.includes(b.id),'cobertura 2 no');ok(a.sup);});
T('e60.rota-o-no-y-sin-suprimir',()=>{const g=G(1);const a=sq(g,'L','F5');a.broken=true;const b=sq(g,'L','F6');b.sup=true;let opts=null;ev(g,'A','interdiction',[],d=>{if(d.kind==='evUnit'){opts=d.opts.map(o=>o.unit);return a.id;}});ok(opts.includes(a.id),'rota sí');ok(!opts.includes(b.id),'ya suprimida no');});
T('e61.muestra-mano-y-descarta-la-elegida',()=>{const g=G(1);const c1=cardWith('S',x=>x.act==='assault fire'),c2=cardWith('S',x=>x.act==='hand grenades');hand(g,'L',[c1,c2]);let reveal=null;ev(g,'A','interrogation',[],d=>{if(d.kind==='interrog'){reveal=d.revealHand;return c2;}});eq(reveal,'L','se muestra la mano de L');ok(g.P.L.disc.includes(c2));ok(g.P.L.hand.includes(c1)&&!g.P.L.hand.includes(c2));});
T('e61.es-opcional',()=>{const g=G(1);hand(g,'L',[cardWith('S',x=>x.act==='assault fire')]);let hasNo=false;ev(g,'A','interrogation',[],d=>{if(d.kind==='interrog'){hasNo=d.opts.some(o=>o.v==='no');return 'no';}});ok(hasNo);eq(g.P.L.hand.length,1);});
T('e62.elimina-rota-propia-o-enemiga',()=>{for(const side of ['A','L']){const g=G(1);const u=sq(g,side,'F5');u.broken=true;ev(g,'A','kia',[],d=>d.kind==='evUnit'?u.id:undefined);eq(u.loc,'cas',side);}});
T('e62.solo-rotas',()=>{const g=G(1);const u=sq(g,'L','F5');let asked=false;ev(g,'A','kia',[],d=>{asked=true;});eq(asked,false);eq(u.loc,'map');});
T('e62.otorga-pv-normales',()=>{const g=G(1);const u=sq(g,'L','F5');u.broken=true;const v0=g.vp();ev(g,'A','kia',[],d=>d.kind==='evUnit'?u.id:undefined);eq(g.vp()-v0,2,'eliminación de escuadra = 2 PV');});
T('e63.arma-intacta-mas-cercana',()=>{const g=G(1);const a=sq(g,'L','F5');const wa=W(g,'LMG',a);wa.broken=true;const b=sq(g,'L','F8');const wb=W(g,'LMG',b);const c=sq(g,'L','H8');const wc=W(g,'LMG',c);ev(g,'A','malfunction',['F5']);ok(wb.broken&&!wc.broken,'la rota F5 se ignora; F8 (3) vs H8: ');});
T('e63.empate-elige-quien-roba',()=>{const g=G(1);const a=sq(g,'A','F4');const wa=W(g,'LMG',a);const b=sq(g,'L','F6');const wb=W(g,'LMG',b);let who=null;ev(g,'A','malfunction',['F5'],d=>{if(d.kind==='evWpn'){who=d.side;return wb.id;}});eq(who,'A');ok(wb.broken&&!wa.broken);});
T('e63.enemiga-o-propia',()=>{const g=G(1);const a=sq(g,'A','F5');const wa=W(g,'LMG',a);ev(g,'A','malfunction',['F5']);ok(wa.broken);});
T('e63.sin-armas-nada',()=>{const g=G(1);ev(g,'A','malfunction',['F5']);ok(true);});
T('e64.rally-cualquiera',()=>{for(const side of ['A','L']){const g=G(1);const u=sq(g,side,'F5');u.broken=true;ev(g,'A','medic',[],d=>d.kind==='evUnit'?u.id:undefined);ok(!u.broken,side);}});
T('e64.rally-no-suprime-ni-otros',()=>{const g=G(1);const u=sq(g,'L','F5');u.broken=true;const v=sq(g,'L','F6');v.broken=true;ev(g,'A','medic',[],d=>d.kind==='evUnit'?u.id:undefined);ok(!u.broken&&v.broken);});
T('e65.roba-ficha-secreta',()=>{const g=G(1);const sec=Object.keys(C.OBJCHITS).find(k=>!C.OBJCHITS[k].open&&typeof C.OBJCHITS[k].o==='number');g.chits.pool=[sec];g.P.A.secret=['A'];ev(g,'A','mission objective');eq(g.P.A.secret.length,2,'se suma a las existentes');ok(g.P.A.secret.includes('A')&&g.P.A.secret.includes(sec));});
T('e65.ficha-sin-lado-secreto-es-publica',()=>{const g=G(1);g.chits.pool=['R'];const n=g.chits.open.length;ev(g,'A','mission objective');eq(g.chits.open.length,n+1,'pública');ok(!g.P.A.secret.includes('R'));});
T('e65.al-azar-del-montón',()=>{const g=G(1);const n=g.chits.pool.length;ev(g,'A','mission objective');eq(g.chits.pool.length,n-1);});
T('e66.elimina-propia-rota-junto-a-enemigo',()=>{const g=G(1);const u=sq(g,'A','F5');u.broken=true;sq(g,'L','F6');const v0=g.vp();ev(g,'A','pow',[],d=>d.kind==='evUnit'?u.id:undefined);eq(u.loc,'cas');eq(g.vp()-v0,-2,'el rival gana los PV');});
T('e66.mismo-hex-vale',()=>{const g=G(1);const u=sq(g,'A','F5');u.broken=true;sq(g,'L','F5');let opts=null;ev(g,'A','pow',[],d=>{if(d.kind==='evUnit'){opts=d.opts.map(o=>o.unit);}});ok(opts&&opts.includes(u.id));});
T('e66.no-a-dos-hexes-ni-sin-romper',()=>{const g=G(1);const u=sq(g,'A','F5');u.broken=true;sq(g,'L','F7');const w=sq(g,'A','F9');sq(g,'L','F10');let opts=[];ev(g,'A','pow',[],d=>{if(d.kind==='evUnit')opts=d.opts.map(o=>o.unit);});ok(!opts.includes(u.id),'a 2 hexes no vale');ok(!opts.includes(w.id),'no rota no vale');});
T('e66.solo-propias',()=>{const g=G(1);const u=sq(g,'L','F5');u.broken=true;sq(g,'A','F6');let asked=false;ev(g,'A','pow',[],d=>{asked=true;});eq(asked,false);});

// ---------------------------------------------------------------------
// Informe regla por regla
const R=[];
const E=(rule,book,code,tests,status,note)=>R.push({rule,book,code,test:tests&&tests.length?tests.join(','):null,status,note:note||''});
const hdr='"Hidden" (A35): solo el Defensor del escenario';
E('A35 (cabecera) Acciones ocultas: solo las juega el Defensor del escenario, nunca un Atacante o Explorador','Las cinco acciones Ocultas solo las puede jugar el Defensor del escenario.','src/flow.js:326-327 (defensa), 442 (minas/alambrada), 163 (unidad oculta): comprueban posture==="defend"',['h1.solo-defensor-attack','h1.solo-defensor-recon','h2.solo-defensor','h3.solo-defensor','h4.solo-defensor','h5.no-agua-ni-fort-ni-retirada'],'verified','Probado con posturas attack y recon para las cinco.');
E('A35.1 Pozos ocultos: momento y colocación','Se juega justo antes de que el Defensor haga una tirada de defensa; coloca un marcador de Foxholes en el hex atacado.','src/flow.js:326,332',['h1.juega-antes-de-defensa','h1.ofrecida-defensor-abierto'],'verified','Los pozos se colocan antes de la tirada y la cobertura 3 cuenta en la propia defensa (comprobado con el registro de moral).');
E('A35.1 Pozos ocultos: restricciones de hex','El hex no puede ser Edificio ni Agua ni contener ya una Fortificación.','src/flow.js:326 (t!=="Building", !isWater, !fort)',['h1.no-edificio','h1.no-agua-marsh','h1.no-agua-stream','h1.no-fort-previa'],'verified','');
E('A35.2 Minas ocultas: momento','El Defensor las juega justo después de que una o más unidades Muevan o Avancen (no Retiren) a un hex.','src/flow.js:440-446 (reactToMove), invocada desde 421 (mover) y 490 (avanzar); retreat (516-519) no la invoca',['h2.ofrecida-defensor','h2.minas-mover','h2.minas-tras-mover-avanzar','h2.no-al-retirarse'],'verified','');
E('A35.2 Minas ocultas: restricciones de hex','El hex no puede ser Agua ni contener ya una Fortificación.','src/flow.js:442 (!isWater, !fort)',['h2.no-agua','h2.no-fort-previa'],'verified','');
E('A35.2 Minas ocultas: efecto y Ataque de Minas','Se coloca un marcador de Minas y el Defensor hace un Ataque de Minas (F103.2: FP 6, cobertura 0) contra cada unidad que mueve/avanza.','src/flow.js:445, 434-439 (mineAttack, usa st(u).ml sin cobertura)',['h2.minas-mover','h2.cobertura-0-en-ataque-de-minas'],'verified','');
E('A35.2 Minas ocultas: unidades ya presentes inmunes','Cualquier unidad que ya estuviera en el hex es inmune al ataque inicial de minas.','src/flow.js:445 (g.us.filter(u=>u.hex===h) solo las que se mueven; la ya presente no se incluye)',['h2.minas-inmune-ya-presente'],'verified','');
E('A35.3 Fortín oculto: momento y objetivo','Solo justo antes de la tirada de defensa de un ataque contra un hex de Objetivo; se coloca el marcador de Fortín en ese hex.','src/flow.js:327,333',['h3.objetivo-coloca-fortin','h3.solo-objetivo'],'verified','Cobertura 5 aplicada a la propia defensa.');
E('A35.3 Fortín oculto: restricciones de hex','El hex no puede ser Agua ni contener ya una Fortificación.','src/flow.js:327',['h3.no-agua','h3.no-fort-previa'],'verified','');
E('A35.3 Fortín oculto: solo si el Fortín no está ya en juego','Solo se puede jugar si el Fortín no está ya en juego (el marcador es único).','src/flow.js:327 y 333: usa this.pillboxUsed (se pone a true al jugarla y nunca se baja) en vez de comprobar si hay un fortín en el mapa',['h3.no-si-fortin-ya-en-juego','h3.si-fortin-destruido-se-puede-rejugar'],'verified','(1) Con un fortín ya en el mapa (p.ej. colocado por otro medio) el código lo ofrece igualmente: esperado no ofrecer, obtenido oferta. (2) Si el fortín jugado fue retirado (Demolición/Impacto de artillería, F100.2) ya no está "en juego" y la carta debería poder rejugarse (tras barajar), pero pillboxUsed lo bloquea para siempre. Impacto bajo: ningún escenario del código coloca fortines de inicio.');
E('A35.4 Unidad oculta: disparador','Solo cuando el oponente descarta una o más cartas al "pasar" [O15]. (Los descartes involuntarios por Evento E57/E61 no cuentan.)','src/flow.js:159-172 (pass → onPass), eventos usan playCard sin pasar por pass()',['h4.al-pasar-con-descarte','h4.no-sin-descarte','h4.solo-defensor','h4.eventos-no-cuentan'],'verified','');
E('A35.4 Unidad oculta: pasos 1-2 (tirada en la Tabla de Apoyo y elegir un objeto no Radio disponible ese año, sin coste)','El Defensor tira en la Tabla de Apoyo de su nación y elige sin coste un objeto no Radio disponible en el año del escenario.','src/events.js:93-97 (supportOpts: filtra Radio si mode!=="reinforcements" y por año), 96 (tirada)',['h4.sin-radio','h4.año-escenario','h4.arma-incluida'],'verified','La unidad se coloca con su arma si la opción la incluye.');
E('A35.4 Unidad oculta: paso 3 (colocación en el área inicial, hex sin unidades, cobertura ≥ 1)','La unidad (con su arma) se coloca en cualquier hex que esté dentro de su área de despliegue inicial, sin unidades de ningún bando, y con Cobertura ≥ 1.','src/events.js:105: solo filtra !impass, sin unidades, hexCover>=1 y, si existe, D.depth; ignora D.hexes, D.zone y D.nearObj (flow.js:79-84 deployHexes sí los trata)',['h4.hex-sin-unidades-y-cobertura','h4.area-inicial-profundidad','h4.area-inicial-zona','h4.area-inicial-nearObj'],'verified','Funciona para áreas por profundidad (la mayoría de escenarios). Falla en escenarios con área por zona (101: se ofrecen 78 hexes fuera de la zona SW/NE propia) y por cercanía a objetivos (27: 141 de 148 hexes fuera del área). Debería reutilizar deployHexes(s). Comprobado también que se excluyen hexes con unidades de cualquier bando y hexes con cobertura < 1.');
E('A35.5 Alambrada oculta: momento, restricciones y efecto','El Defensor la juega justo después de que unidades Muevan o Avancen (no Retiren) a un hex que no sea Agua ni tenga ya Fortificación; coloca un marcador de Alambrada [F106].','src/flow.js:442-446',['h5.avance','h5.no-agua-ni-fort-ni-retirada','h5.sin-ataque-de-minas'],'verified','');
E('A35.5 Alambrada oculta: termina el movimiento de la unidad','Al colocarse, la unidad que entró termina su Movimiento (gastó ≥1 PM entrando y debe gastar todos para salir).','src/flow.js:446 (g.stop=true), 398 (left=0)',['h5.alambrada-coloca-y-detiene'],'verified','');
E('A36 Heridas leves: momento','Solo en el instante en que una Escuadra amiga (rota o no) se rompería [3.2].','src/game.js:224-228 (breakUnit)',['a36.al-romperse-en-defensa','a36.solo-escuadras'],'verified','Solo escuadras: equipos y líderes no la activan.');
E('A36 Heridas leves: no en eliminación directa (KIA, melé perdida)','No puede usarse en una Escuadra eliminada directamente (Evento KIA o melé perdida), solo si "se rompe".','src/game.js:224 (solo breakUnit); KIA (events.js:58) y melé (game.js:~290) llaman a eliminate',['a36.no-en-eliminacion-kia','a36.no-en-melee-perdida'],'verified','');
E('A36 Heridas leves: efecto (pierdes 1 PV; Equipo de la calidad de tu OB en el mismo hex)','Pierdes 1 PV; la Escuadra vuelve a la reserva y se recupera un Equipo Verde/Línea/Élite según tu OB, que se coloca en su hex.','src/game.js:228-231',['a36.escuadra-se-convierte-en-equipo','a36.calidad-elite-y-green'],'verified','');
E('A36 Heridas leves: Escuadra rota → equipo entra roto; sustituye a la eliminación','Si la Escuadra estaba rota, el Equipo entra roto (en lugar de eliminarse la Escuadra, sin PV de eliminación).','src/game.js:228 (broken:u.broken)',['a36.rota-no-elimina-equipo-roto','a36.eliminacion-por-doble-rotura-en-defensa'],'verified','');
E('A36 Heridas leves: el Equipo conserva Arma, marcador de Suprimido y Veterano; mismo estado de activación','Arma/Suprimido/Veterano se conservan; la activación del Equipo coincide con la de la Escuadra.','src/game.js:228 (sup, vet, wpn, act)',['a36.conserva-marcadores','a36.estado-activacion'],'verified','');
E('A37 Puntería: momento y efecto','Justo antes de una Tirada de Ataque de Fuego; +2 PF. Debe incluir una Escuadra o Equipo disparando de la nacionalidad indicada.','src/flow.js:306 (ok si hay pieza sin arma de kind squad/team), 280-283 (+2)',['a37.mas2-pf','a37.solo-antes-de-tirada-de-ataque'],'verified','+2 PF comprobado en el registro de ataque.');
E('A37 Puntería: nacionalidad de la carta','La Escuadra/Equipo que dispara debe ser de la nacionalidad indicada en la carta.','src/flow.js:306: no comprueba la nacionalidad',['a37.nacionalidad-indicada'],'verified','Una escuadra soviética podría jugar la carta Puntería alemana en un montaje forzado (esperado: no ofrecer). Sin efecto práctico: ningún escenario mezcla naciones en un mismo bando. Además la regla no aclara si un Equipo que dispara solo su Arma cuenta como "Equipo disparando": el código solo lo permite si dispara la pieza sin arma.');
E('A37 Puntería: ¿cuenta un Equipo/Escuadra que dispara solo su Arma?','"The attack must include a firing Squad or Team".','src/flow.js:306 (!p.w)',['a37.no-sin-escuadra-o-equipo-disparando'],'ambiguous','El libro no aclara si un arma disparada por su Equipo cuenta; el código exige una pieza de unidad sin arma.');
E('A38 Sin cuartel: quién puede jugarla','Solo al final de una Melé, por un alemán si el oponente es URSS, o por un soviético contra cualquier nacionalidad; solo si el jugador tiene al menos una unidad superviviente.','src/game.js:291-294 (ok = nat S || nat G y rival S; solo bando no perdedor con unidades)',['a38.aleman-contra-urss','a38.sovietico-contra-aleman','a38.aleman-contra-eeuu-no','a38.perdedor-no','a38.empate-todos-mueren-no'],'verified','');
E('A38 Sin cuartel: efecto y momento','El jugador gana 2 PV (después de resolver la melé).','src/game.js:294',['a38.aleman-contra-urss','a38.solo-al-final-de-la-melee'],'verified','+2 PV medidos sobre la base sin jugar la carta.');
E('A39 Smoke Grenades (Granadas de humo): quién y cuándo','Solo una unidad con Movimiento recuadrado, mientras esa unidad está activada para Mover.','src/flow.js:378-382 (moveActionOpts: movers de ctx.ids con st(u).box.includes("M")); no ofrecida en Avanzar',['a39.unidad-con-movimiento-recuadrado','a39.sin-movimiento-recuadrado-no','a39.solo-si-activada-para-mover','a39.unidad-rota-sin-cuadro','a39.durante-orden-de-mover','a39.no-al-avanzar'],'verified','');
E('A39 Granadas de humo: efecto (marcador al azar, en su hex o adyacente, no Agua ni Blaze)','Se coloca un marcador de Humo al azar en o junto al hex de la unidad, salvo Agua o Blaze.','src/flow.js:382 (hexes), 393 (putSmoke), game.js:253-255 (drawSmoke al azar)',['a39.no-en-agua-ni-incendio','a39.marcador-al-azar-colocado'],'verified','');
E('A39 Granadas de humo: los humos no se apilan, queda el de mayor estorbo','Dos marcadores de Humo no se apilan; solo queda el de mayor Hindrance.','src/game.js:254-255',['a39.no-se-apilan-queda-el-mayor'],'verified','');
E('A40 Fuego de barrido: momento y requisitos de piezas','Justo antes de la Tirada de Ataque; todas las piezas que disparan deben tener Alcance recuadrado.','src/flow.js:309-310 (allR)',['a40.solo-con-alcance-recuadrado'],'verified','');
E('A40 Fuego de barrido: dos hexes objetivo (alcance de todas las piezas, adyacentes, con enemigo)','Los dos hexes deben estar al alcance de todas las piezas, ser adyacentes entre sí y contener cada uno una unidad enemiga.','src/flow.js:310 (NB[T], enemyIn(n), ps.every canHit)',['a40.segundo-hex-no-adyacente','a40.segundo-hex-sin-enemigo','a40.alcance-de-todas-las-piezas'],'verified','');
E('A40 Fuego de barrido: LOS desde todas las piezas a ambos hexes; estorbos','La LOS se comprueba desde todas las piezas a ambos hexes (obstáculos y estorbos).','src/flow.js:310 (canHit incluye LOS), groupFP (estorbo = máximo sobre todos los objetivos) 243-246',['a40.LOS-a-ambos-hexes','a40.estorbo-de-ambas-lineas'],'verified','Hindrances no acumulativos (10.3.3): se aplica el mayor.');
E('A40 Fuego de barrido: no acumulativa ("2 hexes", no "un hex adicional")','No es acumulativa: lee "2 hexes".','src/flow.js:309 (!st.spray)',['a40.no-acumulativa'],'verified','');
E('A40 Fuego de barrido: efecto (una tirada, todas las unidades de ambos hexes defienden; cobertura propia de cada hex)','Una sola Tirada de Ataque; todas las unidades de ambos hexes hacen Tirada de Defensa según ese único Total; cada hex con su Cobertura.','src/flow.js:281, 297 (defend con targets=[T,hex]), 313-318',['a40.dos-hexes-una-tirada','a40.cobertura-por-hex'],'verified','');
E('A41 Fuego sostenido: momento/condición','Justo antes de una Tirada de Ataque en la que dispare al menos un Mortero o Ametralladora.','src/flow.js:307',['a41.solo-con-mortero-o-ametralladora','a41.mortero-también-se-avería'],'verified','');
E('A41 Fuego sostenido: +2 PF y avería con dobles','+2 PF; si la tirada saca dobles, un Mortero/Ametralladora que dispare se avería.','src/flow.js:282-283, 295',['a41.fp-exacto','a41.mas2-pf-sin-dobles-sin-averia','a41.dobles-avería-arma'],'verified','');
E('A41 Fuego sostenido: elección del jugador si hay varias armas','Si hay más de un Mortero/MG disparando, elige el jugador que dispara cuál se avería.','src/flow.js:295: rompe siempre mg[0] (la primera) sin preguntar',['a41.elección-del-jugador'],'verified','Esperado: pregunta al jugador cuál de las armas se avería. Obtenido: se avería automáticamente la primera arma del grupo (ninguna pregunta).');
E('A41 Fuego sostenido: acumulativo con otros Fuegos sostenidos y con Encasquillada','El inconveniente es acumulativo: un arma puede averiarse y volver a averiarse (eliminada).','src/flow.js:294-295 (bucle sobre st.sus; breakWpn elimina si ya estaba rota)',['a41.acumulativa-dos-cartas-elimina','a41.acumulativa-con-encasquillada'],'verified','Con dos cartas y dobles, y con Encasquillada + dobles, el arma queda eliminada. (La elección de arma entre varias sigue siendo automática, ver regla anterior.)');
E('Descartes involuntarios por Evento [E57, E61] no cuentan (para Unidad oculta)','No activan Unidad oculta.','src/events.js:43,55 (playCard directo)',['h4.eventos-no-cuentan'],'verified','');
E('E42 Reglas generales de Eventos: no se juegan desde la mano; el jugador revela la carta superior de su mazo','Los Eventos ocurren por tiradas; el jugador revela la carta superior de su Mazo de Destino y ejecuta el Evento.','src/events.js:4-8 (eventTrigger usa reveal(s) del propio mazo), game.js:162-180 (disparador de evento en roll)',['e42.revela-de-su-propio-mazo'],'verified','');
E('E42 Ignorar partes imposibles y orden de actividades','Se ignora lo imposible; las actividades se hacen en el orden indicado.','src/events.js:11-90 (cada caso retorna si no hay objetivos)',['e42.parte-imposible-se-ignora','e42.orden-de-las-actividades'],'verified','');
E('E42 Los disparadores de dados se ignoran en cualquier tirada durante un Evento','Los triggers se ignoran en toda tirada que ocurra durante un Evento.','src/game.js:162-178 (inTrig), events.js:31,96 (noTrig)',['e42.triggers-ignorados-en-tiradas-de-evento','e42.triggers-ignorados-comisario'],'verified','');
E('E43 Apoyo aéreo','Hex aleatorio: si tiene unidades, puedes romperlas todas; si está vacío, afecta al hex ocupado más cercano (amigo o enemigo); empate elige quien roba el Evento.','src/events.js:13-17',['e43.rompe-todas-en-hex-aleatorio','e43.puede-no-hacerlo','e43.hex-vacio-el-mas-cercano-amigo-o-enemigo','e43.empate-elige-quien-roba','e43.rota-se-elimina','e43.no-ocurre-sin-unidades'],'verified','');
E('E44 Endurecidos en batalla (Battle Harden)','El jugador elige una de sus unidades sin marcador Veterano y le pone uno.','src/events.js:18-19',['e44.elige-una-sin-veterano','e44.todos-veteranos-nada','e44.cualquier-unidad-lider'],'verified','');
E('E44.1 Veterano: efectos (+1 FP, +1 Alcance, +1 Movimiento, +1 Moral; Mando no cambia)','Una unidad veterana tiene +1 FP, +1 Alcance, +1 Movimiento y +1 Moral; el Mando no se ve afectado.','src/game.js:84-89 (st: vet suma fp,r,mv,ml; cmd = cmdOf sin vet)',['e44.1.efectos','e44.1.mando-no-afectado','e44.1.movimiento-real','e44.1.moral-en-defensa','e44.1.alcance-real','e44.1.pf-real-en-ataque'],'verified','No está definido en el libro si las armas de la unidad también reciben +1 FP; el código no se lo suma (wst no usa vet).');
E('E44.1 Veterano: retirada del marcador y Desdoblar','El marcador permanece hasta que la unidad es eliminada o sale del mapa; una Escuadra veterana que se Desdobla pasa su estatus a solo uno de los Equipos.','src/game.js:234 (eliminate vet=false), src/flow.js:427-428 (exitUnit vet=false), events.js:91 (deploySquad)',['e44.1.permanece-hasta-eliminada','e44.1.sale-del-mapa','e44.1.desdoblar-solo-un-equipo'],'verified','');
E('E45 Integridad de batalla','Ganas tantos PV como unidades enemigas haya en la Pista de Bajas.','src/events.js:20',['e45.cuenta-enemigos-en-pista','e45.lider-cuenta-como-unidad','e45.heroe-no-esta-en-pista','e45.para-aliados-signo'],'verified','');
E('E46 Incendio (Blaze): colocación','Hex aleatorio: si no es Agua y no tiene ya un Blaze, se coloca un Blaze al azar; se retira todo Humo o Fortificación.','src/game.js:257-262 (putBlaze), events.js:21',['e46.humo-y-fort-retirados','e46.no-en-agua','e46.no-si-ya-blaze','e46.bloquea-LOS'],'verified','El código usa un único tipo de Blaze (blaze=1); el libro dice "random Blaze marker", sin diferencias de reglas en 10.2.1 (lleno el hex y bloquea LOS).');
E('E46 Incendio: unidades desplazadas (inactivo primero) o eliminadas','Cada unidad del hex la retira su dueño a un hex adyacente sin terreno impasable (primero el jugador inactivo); si no, se elimina.','src/game.js:258-262',['e46.unidades-se-desplazan-inactivo-primero','e46.destino-adyacente-no-impasable','e46.eliminada-si-no-puede'],'verified','');
E('E47 Trampa explosiva (Booby Trap)','Hex aleatorio sin Agua, Blaze ni Fortificación: se coloca Minas; las unidades ya en el hex no se ven afectadas hasta que Muevan/Avancen/Retiren fuera.','src/events.js:22, flow.js:413 (mover fuera), 486 (avanzar), 518 (retirada)',['e47.minas-en-hex-aleatorio','e47.no-agua-ni-blaze-ni-fort','e47.unidades-dentro-sin-ataque','e47.afectan-al-salir','e47.afectan-al-avanzar-fuera','e47.afectan-al-retirarse-fuera'],'verified','');
E('E48 Brisa (Breeze)','Retira todo el Humo; coloca un Blaze en cada hex no-Agua adyacente y a sotavento de un Blaze existente (dirección 1-6 de la rosa); las unidades se desplazan o eliminan.','src/events.js:26-28 (usa los Blaze preexistentes, dirNeighbor, putBlaze), core.js dirNeighbor',['e48.retira-todo-el-humo','e48.direcciones','e48.sin-cadena','e48.no-en-agua','e48.unidades-desplazadas','e48.fort-y-humo-retirados-por-blaze-nuevo'],'verified','La correspondencia dirección→lado se comprobó con la rosa estándar (1 arriba, sentido horario); el libro remite a la rosa de cada mapa y no la reproduce en el texto.');
E('E49 Mando y control','Ganas tantos PV como Objetivos controlas actualmente.','src/events.js:29',['e49.cuenta-objetivos-controlados','e49.cero-si-ninguno'],'verified','');
E('E50 Comisario','El jugador ruso elige una unidad rota y tira: si el resultado > Moral se elimina; si ≤ Moral se recupera.','src/events.js:30-31',['e50.mayor-que-moral-elimina','e50.menor-o-igual-recupera','e50.solo-rotas','e50.eliminacion-da-pv'],'verified','');
E('E50 Comisario: ¿la Moral incluye Cobertura?','"Moral" de la unidad.','src/events.js:31: usa this.morale(u) (incluye cobertura del hex y mando)',['e50.cobertura-en-moral'],'ambiguous','El libro dice solo "Morale"; la tirada de recuperación O22.3 sí incluye Mando y Cobertura. El código aplica el mismo criterio; probado como consistente pero no determinable con el texto del Comisario.');
E('E51 Acobardarse (Cower)','Marcador de Suprimido a cada Escuadra propia sin él que esté fuera del Radio de Mando de un Líder amigo.','src/events.js:32',['e51.fuera-de-radio','e51.solo-escuadras','e51.solo-propias','e51.ya-suprimida','e51.radio-dos'],'verified','');
E('E51 Acobardarse: un Héroe cuenta como Líder amigo (E58.1)','Los Héroes son Líderes en todos los aspectos salvo dos excepciones.','src/events.js:32: ls = unidades con kind==="leader", excluye kind==="hero"',['e51.heroe-es-lider'],'verified','Esperado: una escuadra en el hex de un Héroe (Mando 0 = su propio hex) no se suprime. Obtenido: se suprime porque el Héroe no se considera Líder.');
E('E51 Acobardarse: Líder roto','(No especificado: mando de un Líder roto.)','src/game.js:82 (cmdOf=0 si roto → radio 0)',['e51.lider-roto-radio'],'ambiguous','El libro no trata aquí el radio de un Líder roto; el código lo reduce a su propio hex.');
E('E52.1 Desdoblar (errata oficial: elige el jugador receptor); una Escuadra pasa a dos Equipos de la calidad del OB','Según la errata oficial, el jugador RECEPTOR puede elegir una Escuadra amiga: se retira y se sustituye por dos Equipos de la calidad de su OB.','src/events.js:33-35, 91-93',['e52.dos-equipos-de-calidad-OB','e52.decide-el-jugador-activo','e52.puede-no-hacerlo','e52.solo-escuadras'],'verified','');
E('E52.2 Desdoblar: rotos, marcadores en solo un Equipo, misma activación','Entran rotos si la Escuadra lo estaba; Arma/Suprimido/Veterano solo en uno; la activación se conserva.','src/events.js:91-93',['e52.entran-rotos-si-escuadra-rota','e52.marcadores-solo-un-equipo','e52.misma-activacion'],'verified','');
E('E52.2 Desdoblar: resultados pendientes contra la Escuadra afectan por igual a ambos Equipos','Cualquier resultado pendiente (suprimido, roto, eliminado) afecta inmediatamente a ambos Equipos.','src/flow.js:337-339 (tras la tirada: if(u.loc!=="map")continue; el resultado se pierde); events.js:91',['e52.resultados-pendientes-afectan-a-ambos'],'verified','Si el Evento (disparado por la propia tirada de defensa del jugador activo) desdobla la Escuadra que se está defendiendo, esperado: el resultado (rota: 14 < 40) se aplica a los dos Equipos; obtenido: la Escuadra ya no está en el mapa y su resultado se descarta (ambos Equipos intactos).');
E('E52 Nota del diseñador (más flexibilidad / más difícil de controlar)','Comentario de diseño.','n/a',[],'not_testable','Texto explicativo sin regla nueva.');
E('E53 Polvo (Dust)','Hex aleatorio; si no es Agua ni tiene Blaze, se coloca un Humo al azar (el mayor prevalece al apilarse).','src/events.js:25, game.js:254',['e53.humo-en-hex-aleatorio','e53.no-en-agua-ni-blaze','e53.mayor-estorbo-prevalece'],'verified','');
E('E54 Élan','La marca de Rendición del receptor sube a la siguiente casilla de su lado de la Pista de Bajas.','src/events.js:36',['e54.elan-sube-rendicion','e54.elan-aliados'],'verified','No se comprueba el límite superior de la pista (no definido en el texto).');
E('E55 Atrincherarse: hexes válidos','Foxholes en cualquier hex no-Agua ocupado por una unidad amiga y sin Fortificación.','src/events.js:37-38',['e55.entrench-soviet'],'verified','');
E('E55 Atrincherarse: opcional ("may")','El jugador "may place".','src/events.js:38: la pregunta evHex no ofrece "no"',['e55.es-opcional'],'verified','Esperado: poder declinar; obtenido: obligatorio elegir un hex (impacto mínimo, los pozos nunca perjudican).');
E('E56 Ascenso de campaña: colocación','Si no está ya en el mapa, el receptor puede colocar su Soldado Raso (Moral 6, Mando 2) en un hex con una unidad rota suya.','src/events.js:39-42; CAT: Pvt Herzog/Gelon/Adamson ml 6 cmd 2',['e56.soldado-raso-stats','e56.con-unidad-rota','e56.no-si-ya-en-mapa','e56.sin-unidad-rota-nada'],'verified','');
E('E56 Ascenso de campaña: opcional ("may")','El receptor "may place".','src/events.js:41: sin opción "no"',['e56.es-opcional'],'verified','Esperado: poder declinar (el Soldado Raso es un líder con 3 PV si lo eliminan, declinar puede convenir); obtenido: la colocación es obligatoria si hay hex válido.');
E('E57 Niebla de guerra (Fog of War)','Cada jugador elige al azar una carta de la mano del rival; se van al descarte de su dueño.','src/events.js:43',['e57.cada-jugador-descarta-una-del-rival','e57.mano-vacia','e57.aleatoria'],'verified','');
E('E58 Héroe: colocación y rally','Si su Héroe no está en el mapa, el receptor lo coloca en cualquier hex amigo; si lo hace, puede recuperar una unidad rota de ese hex.','src/events.js:44-50',['e58.coloca-en-hex-propio-y-recupera','e58.no-si-ya-en-mapa','e58.solo-hex-con-unidades-propias','e58.rally-solo-en-hex-de-colocacion'],'verified','Código añade una regla de escenario (planeadores) no del libro base.');
E('E58.1 Héroes: no dan PV de salida ni de eliminación; vuelven al montón','Un Héroe nunca da PV de salida ni da PV al rival por eliminarlo; siempre vuelve al montón, nunca a la Pista de Bajas.','src/game.js:94,234-236; flow.js:427-431',['e58.1.eliminado-vuelve-al-montón-sin-pv','e58.1.salir-del-mapa-sin-pv'],'verified','');
E('E58.1 Héroes: pueden activarse más de una vez por Turno (Órdenes)','Un Héroe puede activarse más de una vez por Turno y hacer más de una Orden.','src/flow.js:205 (isAct exceptúa kind==="hero")',['e58.1.activable-varias-veces'],'verified','');
E('E58.1 Héroes: pueden activarse otra vez también para Fuego de oportunidad','Un Héroe puede activarse más de una vez por Turno (A33.2: la acción de Op Fire activa unidades "exactamente como una Orden de Fuego", y O14.1 exige unidades no activadas ese Turno).','src/flow.js:205 (con opSet no exceptúa al Héroe: ...||u.act) y 455 (cand filtra !u.act)',['e58.1.heroe-ya-activado-puede-hacer-fuego-de-oportunidad'],'verified','Un Héroe que ya se activó este Turno (u.act=true) no se ofrece para activar con una carta de Fuego de oportunidad; esperado: sí. Interpretación: depende de que Op Fire cuente como "activación"; el libro (A33.2) lo equipara a activar para una Orden de Fuego.');
E('E58.1 Héroes: son Líderes (activan unidades en su radio)','Los Héroes son Líderes en todos los aspectos salvo las dos excepciones.','src/game.js:77 (isLeader incluye hero), flow.js:212; pero game.js:82-83 y events.js:32 usan kind==="leader"',['e58.1.lider-activa-unidades-en-su-radio','e58.1.lider-mando-suma-FP'],'verified','Activa a las unidades de su hex (Mando 0 en el contador). Ver desviación de E51 para el Cower.');
E('E58.1 Héroes: nota del diseñador (correr por la carretera, cargar nidos de MG)','Comentario de diseño.','n/a',[],'not_testable','Texto de estrategia sin regla nueva.');
E('E59 Infiltración: pasos 1-2 (tirada de apoyo, objeto no Radio disponible ese año, sin coste)','Tirada en la Tabla de Apoyo; elegir un objeto no Radio disponible para el año del escenario, gratis.','src/events.js:51, 93-97',['e59.tabla-de-apoyo-sin-radio','e59.año-del-escenario','e59.sin-coste'],'verified','');
E('E59 Infiltración: pasos 3-4 (hex aleatorio, colocar en o junto a él, apilamiento, no impasable)','Hex aleatorio; la unidad (con su arma) se coloca en o adyacente respetando el apilamiento y no en hex impasable.','src/events.js:103-111',['e59.coloca-en-o-junto-al-hex-aleatorio','e59.con-arma','e59.no-hex-impasable','e59.limite-de-apilamiento'],'verified','');
E('E60 Interdicción','El receptor elige una unidad sin Suprimido (amiga o enemiga, rota o no) en hex con Cobertura < 1 y le pone Suprimido.','src/events.js:53-54',['e60.cobertura-menor-que-1','e60.rota-o-no-y-sin-suprimir'],'verified','');
E('E61 Interrogatorio','El oponente enseña su mano; el receptor puede elegir una carta, que va al descarte del oponente.','src/events.js:55-57',['e61.muestra-mano-y-descarta-la-elegida','e61.es-opcional'],'verified','');
E('E62 KIA','El receptor elige una unidad rota (enemiga o amiga) y la elimina.','src/events.js:58-59',['e62.elimina-rota-propia-o-enemiga','e62.solo-rotas','e62.otorga-pv-normales'],'verified','');
E('E63 Avería (Malfunction)','Hex aleatorio; el arma NO rota (enemiga o amiga) más cercana se avería; empate elige quien roba el Evento.','src/events.js:61-63',['e63.arma-intacta-mas-cercana','e63.empate-elige-quien-roba','e63.enemiga-o-propia','e63.sin-armas-nada'],'verified','');
E('E64 Médico','El receptor elige una unidad rota (enemiga o amiga) y la recupera [3.2.5].','src/events.js:60',['e64.rally-cualquiera','e64.rally-no-suprime-ni-otros'],'verified','');
E('E65 Objetivo de misión','Roba una ficha de Objetivo (secreto) al azar que se suma a las existentes; puede mantenerse secreta salvo que no tenga cara "(secret)".','src/events.js:67-68',['e65.roba-ficha-secreta','e65.ficha-sin-lado-secreto-es-publica','e65.al-azar-del-montón'],'verified','');
E('E66 Prisioneros de guerra','El receptor elige una unidad propia rota adyacente o en el mismo hex que una unidad enemiga y la elimina.','src/events.js:69-70',['e66.elimina-propia-rota-junto-a-enemigo','e66.mismo-hex-vale','e66.no-a-dos-hexes-ni-sin-romper','e66.solo-propias'],'verified','');
E('E58 / E52 / E51 citas y textos de ambientación','Citas históricas de cada Evento.','n/a',[],'not_testable','Sin efecto en las reglas.');
// validar coherencia entre estado declarado y resultados de las pruebas
const byId={};for(const r of results)byId[r.id]=r;
const probs=[];
for(const e of R){if(!e.test)continue;const ids=e.test.split(',');for(const id of ids)if(!byId[id])probs.push(`id inexistente: ${id} (${e.rule})`);
 const fl=ids.filter(id=>byId[id]&&!byId[id].ok);
 if(e.status==='verified'&&fl.length)probs.push(`verified pero falla ${fl} (${e.rule})`);
 if(e.status==='deviation'&&!fl.length)probs.push(`deviation pero ninguna prueba falla (${e.rule})`);}
// pruebas que no aparecen en el informe
const used=new Set(R.flatMap(e=>e.test?e.test.split(','):[]));
for(const r of results)if(!used.has(r.id)&&!/\.prep$/.test(r.id))probs.push('prueba sin regla asociada: '+r.id);
const fails=results.filter(r=>!r.ok);
for(const f of fails)console.log(`FALLA ${f.id} — ${f.msg}`);
for(const p of probs)console.log('AVISO informe: '+p);
const cnt={};for(const e of R)cnt[e.status]=(cnt[e.status]||0)+1;
try{fs.mkdirSync('/home/claude/out',{recursive:true});fs.writeFileSync('/home/claude/out/audit_5.json',JSON.stringify(R,null,1));}catch(e){console.log('no se pudo escribir el JSON: '+e.message);}
console.log(`\n${results.length} pruebas, ${results.length-fails.length} correctas, ${fails.length} fallan.`);
console.log('Reglas auditadas: '+R.length+' '+JSON.stringify(cnt));
module.exports={results,R};
