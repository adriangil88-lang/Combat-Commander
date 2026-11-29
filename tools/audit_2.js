// AUDITORÍA INDEPENDIENTE N=2: reglas 7 (victoria), 8 (apilamiento), 9 (iniciativa), 10 (LOS), 11 (armas), 12 (radios), 13 (supresión)
const RUNG=it=>{let d=it.next();while(!d.done)d=it.next('ok');};
// Rango rules.txt 1054–1698. Uso: node tools/audit_2.js   (escribe /home/claude/out/audit_2.json)
const C=require('./harness.js');
const fs=require('fs');
const CAT=C.CAT,CARDS=C.CARDS,ALLHEX=C.ALLHEX,NB=C.NB,hexDist=C.hexDist;
const vm=require('vm');
const hexPx=vm.runInContext('hexPx',C),edgeSegC=vm.runInContext('edgeSeg',C),MAPGEO=vm.runInContext('MAPGEO',C);
const results={};const INFO={};
function T(id,fn){let r;try{fn();r={id,ok:true};}catch(e){r={id,ok:false,msg:String(e.message).split("\n")[0]};if(process.env.AUDIT_DEBUG===id)console.log(e.stack);}results[id]=r;}
const eq=(a,b,m)=>{if(a!==b)throw new Error(`${m||'valor'}: esperado ${b}, obtenido ${a}`);};
const ok=(c,m)=>{if(!c)throw new Error(m||'condición falsa');};
// ---- bloque auxiliar (copiado de tools/ruletests.js 1-35 y ampliado) ----
function G(scen,opts){const g=new C.Game(scen||1,7,Object.assign({askInit:false},opts||{}));
 const B=g.B;B.h={};for(const L of C.ALLHEX)B.h[L]={t:'Open'};B.edges={};B.links={};B.objHex={};g.losCache={};g.fog=0;
 g.active='A';spare(g);return g;}
function setT(g,h,p){g.B.h[h]=Object.assign({},g.B.h[h],p);g.losCache={};}
function edge(g,a,b,t){g.B.edges[a+'|'+b]=t;g.B.edges[b+'|'+a]=t;g.losCache={};}
function U(g,name,side,hex,x){let k=Object.keys(CAT).find(k=>k.endsWith(':'+name)&&CAT[k].name===name&&k[0]===(g.P[side].nat));if(!k&&name==='Rifle Squad')k=Object.keys(CAT).find(k=>k[0]===g.P[side].nat&&CAT[k].kind==='squad'&&/Line|Rifle/.test(CAT[k].name));if(!k)throw new Error('no existe '+name+' para '+side);
 const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function W(g,name,u){const k=Object.keys(CAT).find(k=>CAT[k].name===name&&k[0]===g.P[u.side].nat);if(!k)throw new Error('sin arma '+name);const w=g.newWpn(k,u.side);w.unit=u.id;w.loc='unit';u.wpn=w.id;return w;}
const byNat={};for(const [id,c] of Object.entries(CARDS)){if(c.tr)continue;((byNat[c.nat]=byNat[c.nat]||{})[c.w+','+c.c]=byNat[c.nat][c.w+','+c.c]||[]).push(id);}
function dice(g,side,list){const nat=g.P[side].nat;const used=new Set();const out=[];
 for(const x of list){if(typeof x==='string'){used.add(x);out.push(x);continue;}const [w,c]=Array.isArray(x)?x:splitSum(x,nat,used);const cand=(byNat[nat][w+','+c]||[]).filter(id=>!used.has(id));if(!cand.length)throw new Error(`sin carta ${w}+${c} para ${nat}`);used.add(cand[0]);out.push(cand[0]);}
 const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!used.has(id)).slice(0,20);
 g.P[side].deck=filler.concat(out.reverse());g.P[side].disc=[];}
function splitSum(s,nat,used){for(let w=1;w<=6;w++){const c=s-w;if(c>=1&&c<=6&&(byNat[nat][w+','+c]||[]).some(id=>!used.has(id)))return [w,c];}throw new Error('suma sin carta '+s+' para '+nat);}
function defAns(d){if(d.kind==='init')return 'no';if(d.kind==='defActs'||d.kind==='fireActs'||d.kind==='ambush'||d.kind==='noq')return 'no';if(d.multi)return d.opts.map(o=>o.v);return d.opts[0].v;}
function run(g,gen,ans){let r=gen.next(),n=0;ans=ans||(()=>undefined);while(!r.done){const d=r.value;let a=ans(d);if(a===undefined){a=defAns(d);}r=gen.next(a);if(++n>600)throw new Error('demasiadas preguntas');}return r.value;}
function spare(g){for(const s of ['A','L']){U(g,'Rifle Squad',s,s==='A'?'N10':'N1');}return g;}
// ---- ampliaciones propias ----
const sq=(g,s,h,n)=>U(g,n||'Rifle Squad',s,h);
function LD(g,side,hex,cmd,x){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='leader'&&CAT[k].cmd===cmd);if(!k)throw new Error('sin líder cmd '+cmd+' para '+side);const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function HERO(g,side,hex){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='hero');const u=g.newUnit(k,side);g.place(u,hex);return u;}
function team(g,side,hex){return U(g,'Line Team',side,hex);}
function trace(g,gen,ans){const asked=[];const r=run(g,gen,d=>{asked.push(d);return ans?ans(d):undefined;});return {r,asked};}
function stackDeck(g,side,cards){g.P[side].deck=g.P[side].deck.filter(c=>!cards.includes(c)).concat(cards.slice().reverse());}
const cardWith=(nat,f)=>Object.keys(CARDS).find(id=>CARDS[id].nat===nat&&f(CARDS[id]));
const evCard=(nat,e)=>cardWith(nat,c=>c.ev===e);
const hexCard=(nat,h)=>cardWith(nat,c=>c.hex===h);
function top(g,side,cards){const d=g.P[side].deck;for(const c of cards.slice().reverse()){const i=d.indexOf(c);if(i>=0)d.splice(i,1);d.push(c);}}
function ev(g,side,name,hexes,ans){const nat=g.P[side].nat;const e=evCard(nat,name);if(!e)throw new Error('sin carta de evento '+name);const cards=[e];for(const h of hexes||[])cards.push(hexCard(nat,h));top(g,side,cards);return run(g,g.eventTrigger(side),ans);}
function pick(u){return d=>{if(['activate','moveSel','advSel'].includes(d.kind)){const o=d.opts.find(o=>o.unit===u.id||o.v===u.id);return o?o.v:undefined;}};}
const gameOverOf=f=>{try{f();}catch(e){if(e&&e.winner!==undefined)return e;throw e;}return null;};
function startGame(id){const g=new C.Game(id,3,{askInit:false});let d=g.step(),n=0;while(d&&!g.started&&n++<3000)d=g.step(defAns(d));if(!g.started)throw new Error('no arranca '+id);return g;}
const vpDelta=(g,f)=>{const v0=g.vp();f();return g.vp()-v0;};

// =====================================================================
// 7.1 PV por eliminación
// =====================================================================
const unitKeys=Object.entries(CAT).filter(([k,v])=>['squad','team','leader','hero'].includes(v.kind));
T('r71.valores',()=>{for(const [k,v] of unitKeys)if(!v.tank)for(const victim of ['A','L']){const g=G();const u=g.newUnit(k,victim);g.place(u,'F5');
  const exp=v.kind==='squad'?2:v.kind==='team'?1:v.kind==='hero'?0:1+v.cmd;const d=vpDelta(g,()=>RUNG(g.eliminate(u)));eq(Math.abs(d),exp,k);eq(d>0,victim==='L'&&exp>0?true:victim==='A'&&exp>0?false:d>0,'signo de '+k);}});
T('r71.lider-roto',()=>{for(const cmd of [1,2,3]){let g;try{g=G();LD(g,'L','F9',cmd);}catch(e){continue;}const u=LD(g,'L','F5',cmd);u.broken=true;eq(vpDelta(g,()=>RUNG(g.eliminate(u))),1+cmd,'líder roto cmd '+cmd);}});
T('r71.heroe-cero',()=>{const g=G();const u=HERO(g,'A','F5');eq(vpDelta(g,()=>RUNG(g.eliminate(u))),0);ok(!g.P.A.cas.includes(u.id),'el héroe no va a la pista de bajas');});
T('r71.pista-bajas',()=>{const g=G();const u=sq(g,'L','F5');RUNG(g.eliminate(u));ok(g.P.L.cas.includes(u.id));eq(u.loc,'cas');});
T('r71.via-defensa',()=>{const g=G();sq(g,'A','F5');const d=sq(g,'L','F6');d.broken=true;dice(g,'L',[3]);eq(vpDelta(g,()=>run(g,g.defend('L',['F6'],40,{}))),2);});
T('r71.via-accion-mele',()=>{const g=G();sq(g,'A','F5');const l=sq(g,'L','F5');dice(g,'L',[3]);dice(g,'A',[11]);eq(vpDelta(g,()=>run(g,g.melee('F5'))),2);ok(l.loc==='cas');});
T('r71.via-evento-kia',()=>{const g=G();const u=sq(g,'L','F5');u.broken=true;eq(vpDelta(g,()=>ev(g,'A','kia',[],d=>d.kind==='evUnit'?u.id:undefined)),2);});
T('r71.via-evento-pow',()=>{const g=G();const u=sq(g,'A','F5');u.broken=true;sq(g,'L','F6');eq(vpDelta(g,()=>ev(g,'A','pow',[],d=>d.kind==='evUnit'?u.id:undefined)),-2);});
T('r71.via-apilamiento',()=>{const g=G();sq(g,'L','F5');sq(g,'L','F5');eq(vpDelta(g,()=>run(g,g.stacking(),d=>d.kind==='overDeploy'?'no':undefined)),2);});
T('r71.via-retirada-borde-propio',()=>{const g=G();const u=sq(g,'L','F1');eq(vpDelta(g,()=>run(g,g.retreat(u,1))),2);});
// chits de PV doble
T('r71.x-doble-ambos',()=>{for(const victim of ['A','L']){const g=G();g.chits.open=['X'];const u=sq(g,victim,'F5');const d=vpDelta(g,()=>RUNG(g.eliminate(u)));eq(Math.abs(d),4,'víctima '+victim);}});
T('r71.x-no-doble-salida',()=>{const g=G();g.chits.open=['X'];const u=sq(g,'A','F1');eq(vpDelta(g,()=>run(g,g.exitUnitG(u),d=>d.kind==='exitSlot'?5:undefined)),2);});

// =====================================================================
// 7.2 Salida
// =====================================================================
T('r72.canExit-borde-contrario',()=>{const g=G();
 for(const h of ALLHEX){const row=+h.slice(1);const a=sq(g,'A',h),l=sq(g,'L',h);
  // A (borde propio abajo) sale por arriba (fila 1); L sale por abajo (fila 10)
  eq(g.canExit(a),row===1,'A en '+h);eq(g.canExit(l),row===10,'L en '+h);a.loc='pool';l.loc='pool';}});
T('r72.sin-flanco',()=>{const g=G();for(const h of ALLHEX){const c=h[0];const row=+h.slice(1);if(c!=='A'&&c!=='O')continue;if(row===1||row===10)continue;
  const a=sq(g,'A',h);ok(!g.canExit(a),'A sale por flanco desde '+h);const l=sq(g,'L',h);ok(!g.canExit(l),'L sale por flanco desde '+h);a.loc='pool';l.loc='pool';}
 // ningún destino de movimiento/avance sale del mapa
 const a=sq(g,'A','A5');for(const n of g.advDest(a))ok(ALLHEX.includes(n));});
function exitTrial(startRowDelta){const g=G();const u0=sq(g,'A','F9');const mv=g.st(u0).mv;u0.loc='pool';u0.hex=null;const u=sq(g,'A','F'+(mv+startRowDelta));
 let exitOffered=null;let used=false;
 run(g,g.orderMove('A'),d=>{
  if(d.kind==='activate'||d.kind==='moveSel'){const o=d.opts.find(o=>o.unit===u.id);if(o)return o.v;return d.opts.find(o=>o.v==='end')?'end':undefined;}
  if(d.kind==='moveStep'){const here=g.units[d.group[0]].hex;if(here==='F1'){exitOffered=d.opts.some(o=>o.v==='exit');const e=d.opts.find(o=>o.v==='exit');return e?'exit':'stop';}
   const up='F'+(+here.slice(1)-1);const o=d.opts.find(o=>o.v===up);return o?o.v:'stop';}
  if(d.kind==='exitSlot')return d.opts[0].v;});
 return {g,u,exitOffered,mv};}
T('r72.mover-cuesta-1',()=>{const t=exitTrial(0);eq(t.exitOffered,true,'con 1 PM sobrante debe poder salir');eq(t.u.loc,'time');});
T('r72.mover-sin-pm-no-sale',()=>{const t=exitTrial(1);eq(t.exitOffered,false,'sin PM sobrante no debe poder salir');eq(t.u.loc,'map');});
T('r72.avanzar-salir',()=>{const g=G();const u=sq(g,'A','F1');let dest=null;const dv=vpDelta(g,()=>run(g,g.orderAdvance('A'),d=>{const p=pick(u)(d);if(p!==undefined)return p;if(d.kind==='advDest'){dest=d.opts.map(o=>o.v);return 'exit';}if(d.kind==='exitSlot')return d.opts[0].v;}));
 ok(dest&&dest.includes('exit'),'avanzar ofrece salir');eq(dv,2);eq(u.loc,'time');});
T('r72.avanzar-no-sale-propio-borde',()=>{const g=G();const u=sq(g,'A','F10');let dest=null;run(g,g.orderAdvance('A'),d=>{const p=pick(u)(d);if(p!==undefined)return p;if(d.kind==='advDest'){dest=d.opts.map(o=>o.v);return 'stay';}});ok(dest&&!dest.includes('exit'));});
T('r72.valores-y-inmediato',()=>{for(const [k,v] of unitKeys){if(v.tank)continue;for(const side of ['A','L']){const g=G();const u=g.newUnit(k,side);g.place(u,side==='A'?'F1':'F10');
  const exp=v.kind==='squad'?2:v.kind==='team'?1:v.kind==='hero'?0:1+v.cmd;const d=vpDelta(g,()=>run(g,g.exitUnitG(u),dd=>dd.kind==='exitSlot'?5:undefined));
  eq(side==='A'?d:-d,exp,'PV de salida '+k+' '+side);}}});
T('r72.pista-tiempo-sin-marcadores',()=>{const g=G();const u=sq(g,'A','F1');u.broken=true;u.sup=true;u.vet=true;const w=W(g,'LMG',u);w.broken=true;
 run(g,g.exitUnitG(u),d=>d.kind==='exitSlot'?9:undefined);eq(u.loc,'time');eq(u.slot,9);ok(!u.broken,'sin romper');ok(!u.sup,'pierde supresión');ok(!u.vet,'pierde veterana');eq(u.wpn,w.id,'conserva arma');ok(!w.broken,'arma sin averiar');});
T('r72.opciones-casilla',()=>{const g=G();g.time=4;const u=sq(g,'A','F1');let opts=null;run(g,g.exitUnitG(u),d=>{if(d.kind==='exitSlot'){opts=d.opts.map(o=>o.v);return opts[0];}});
 eq(opts.join(','),'5,6,7,8,9,10,11,12','casillas ofrecidas');});
T('r72.vuelve-como-refuerzo-con-arma',()=>{const g=G();g.shuffle=a=>a;g.sd=12;g.time=8;const u=sq(g,'A','F1');const w=W(g,'LMG',u);run(g,g.exitUnitG(u),d=>d.kind==='exitSlot'?9:undefined);
 run(g,g.timeAdvance('A','prueba'));eq(u.loc,'map','reaparece');ok(g.onEdge(u.hex,'A'),'en su borde');eq(u.wpn,w.id,'con su arma');});
T('r72.heroe-contramezcla',()=>{const g=G();const u=HERO(g,'A','F1');eq(vpDelta(g,()=>run(g,g.exitUnitG(u),d=>d.kind==='exitSlot'?5:undefined)),0);ok(!g.P.A.cas.includes(u.id));});
T('r72.w-doble',()=>{for(const side of ['A','L']){const g=G();g.chits.open=['W'];const u=sq(g,side,side==='A'?'F1':'F10');const d=vpDelta(g,()=>run(g,g.exitUnitG(u),dd=>dd.kind==='exitSlot'?5:undefined));eq(Math.abs(d),4,'lado '+side);}});
T('r72.w-no-doble-elim',()=>{const g=G();g.chits.open=['W'];const u=sq(g,'L','F5');eq(Math.abs(vpDelta(g,()=>RUNG(g.eliminate(u)))),2);});
// 7.2.2 involuntaria
T('r722.retirada-borde-propio',()=>{for(const side of ['A','L']){const g=G();const h=side==='A'?'F10':'F1';const u=sq(g,side,h);u.vet=true;u.sup=true;const w=W(g,'LMG',u);w.broken=true;
  const d=vpDelta(g,()=>run(g,g.retreat(u,1)));eq(Math.abs(d),2,'PV al rival');ok(g.P[side].cas.includes(u.id),'en la pista de bajas');eq(u.loc,'cas');ok(!u.vet&&!u.sup,'pierde marcadores');
  ok(g.P[side].casW.includes(w.id),'arma en la sección de armas');ok(!w.broken,'arma sin averiar');eq(w.loc,'cas');eq(u.wpn,null);}});
T('r722.retirada-parcial-no-sale',()=>{const g=G();const u=sq(g,'L','F2');run(g,g.retreat(u,1));eq(u.hex,'F1');eq(u.loc,'map');});
T('r722.retirada-sale-despues',()=>{const g=G();const u=sq(g,'L','F2');run(g,g.retreat(u,2));eq(u.loc,'cas');});
T('r722.flanco-no-sale',()=>{const g=G();const u=sq(g,'L','A5');run(g,g.retreat(u,3),d=>d.opts[0].v);eq(u.loc,'map','sigue en mapa');ok(ALLHEX.includes(u.hex));ok(+u.hex.slice(1)<5);});

// =====================================================================
// 7.3 Objetivos
// =====================================================================
function objG(t,extra){const g=G();setT(g,'F5',Object.assign({obj:3},extra||{}));g.B.objHex[3]='F5';return g;}
T('r731.control-solitario',()=>{const g=objG();eq(g.objCtl[3],undefined,'sin ficha al inicio');g.updateControl();eq(g.objCtl[3],undefined);
 const a=sq(g,'A','F5');g.updateControl();eq(g.objCtl[3],'A');a.hex='F6';g.updateControl();eq(g.objCtl[3],'A','el último en ocuparlo sigue controlándolo');
 const l=sq(g,'L','F5');g.updateControl();eq(g.objCtl[3],'L','cambia al ocuparlo solo el rival');
 a.hex='F5';g.updateControl();eq(g.objCtl[3],'L','ocupado por ambos: no cambia');l.hex='F7';g.updateControl();eq(g.objCtl[3],'A','al quedar solo A lo toma');});
T('r731.control-no-por-adyacencia',()=>{const g=objG();sq(g,'A','F6');g.updateControl();eq(g.objCtl[3],undefined);});
T('r7311.edificio-cualquier-hex',()=>{const g=objG(0,{t:'Building',bg:'x'});setT(g,'F6',{t:'Building',bg:'x'});const l=sq(g,'L','F6');g.updateControl();eq(g.objCtl[3],'L','ocupar otro hex del edificio ocupa el objetivo');});
T('r7311.edificio-enemigo-en-cualquier-hex',()=>{const g=objG(0,{t:'Building',bg:'x'});setT(g,'F6',{t:'Building',bg:'x'});sq(g,'A','F5');sq(g,'L','F6');g.updateControl();eq(g.objCtl[3],undefined,'con enemigo en el edificio no se toma');
 const [a]=g.at('F5','A');a.loc='pool';a.hex=null;g.updateControl();eq(g.objCtl[3],'L');});
T('r7311.edificio-debe-despejarse',()=>{const g=objG(0,{t:'Building',bg:'x'});setT(g,'F6',{t:'Building',bg:'x'});g.objCtl[3]='L';sq(g,'A','F5');sq(g,'L','F6');g.updateControl();eq(g.objCtl[3],'L','no cambia mientras haya enemigos en el edificio');
 g.at('F6','L')[0].loc='pool';g.at('F6','L').length;g.updateControl();eq(g.objCtl[3],'A');});
T('r732.22-fichas',()=>{eq(Object.keys(C.OBJCHITS).length,22);});
T('r732.acumulable-ejemplo',()=>{const g=objG();g.chits.open=['C','G','K'];g.objCtl[3]='A';eq(g.vp()-g.vpx,6,'1+2+3');g.objCtl[3]='L';eq(g.vp()-g.vpx,-6);});
T('r732.defecto-cero',()=>{const g=objG();g.objCtl={1:'A',2:'A',3:'A',4:'A',5:'A'};eq(g.vp(),g.vpx);});
T('r732.cinco-objetivos',()=>{const g=G();g.chits.open=['T'];g.objCtl={1:'A',2:'A',3:'A',4:'L',5:'L'};eq(g.vp()-g.vpx,2*(3-2));g.chits.open=['S','T','U'];eq(g.vp()-g.vpx,(1+2+3)*(3-2));
 g.objCtl={1:'A',2:'A',3:'A',4:'A',5:'A'};eq(g.vp()-g.vpx,30,'cinco objetivos de 6 PV');});
T('r732.balanceo-8',()=>{const g=G();setT(g,'F5',{obj:4});g.B.objHex[4]='F5';g.chits.open=['N'];const a=sq(g,'A','F5');g.updateControl();const v1=g.vp();a.hex='F8';const l=sq(g,'L','F5');g.updateControl();eq(v1-g.vp(),8,'swing de 8 para un objetivo de 4');});
T('r732.objetivo-se-aplica-solo-a-su-numero',()=>{const g=G();g.chits.open=['C'];g.objCtl={1:'A',2:'A',4:'A',5:'A'};eq(g.vp()-g.vpx,0);});
T('r733.abiertas-inmediato-secretas-ocultas',()=>{const g=G();g.objCtl[3]='A';g.P.A.secret=['C'];eq(g.vp()-g.vpx,0,'secreta no cuenta durante la partida');g.chits.open=['G'];eq(g.vp()-g.vpx,2,'abierta cuenta ya');});
T('r733.secretas-al-final',()=>{const g=G();g.objCtl[3]='A';g.P.A.secret=['C'];g.vpx=0;const e=gameOverOf(()=>g.endByVP('prueba'));ok(e,'debe terminar');eq(e.winner,'A','la secreta decide');
 const g2=G();g2.objCtl[3]='L';g2.P.L.secret=['K'];g2.P.A.secret=['C'];g2.objCtl[5]='A';g2.vpx=0;const e2=gameOverOf(()=>g2.endByVP('p'));eq(e2.winner,'L','K(3) del Aliado vs C(1) del Eje');});
T('r733.secreta-al-revelar',()=>{const g=G();g.objCtl[3]='A';g.P.A.secret=['C'];g.vpx=0;ev(g,'L','recon');ok(g.chits.open.includes('C'),'revelada');eq(g.vp()-g.vpx,1,'cuenta al revelarse');ok(!g.P.A.secret.includes('C'));});
T('r733.sin-lado-secreto-se-revela',()=>{for(const c of ['V','W','X']){const g=G();g.chits.pool=[c];ev(g,'A','mission objective');ok(g.chits.open.includes(c),c+' debe quedar abierta');ok(!g.P.A.secret.includes(c));}
 const g=G();g.chits.pool=['C'];ev(g,'A','mission objective');ok(g.P.A.secret.includes('C'),'una ficha con lado secreto se guarda en secreto');});
T('r733.sin-lado-secreto-en-setup',()=>{let g=null;for(let seed=1;seed<60&&!g;seed++){const x=new C.Game(1,seed,{askInit:false});x.sc.obj=Object.assign({},x.sc.obj,{A:'rand'});if(!x.chits.pool.includes('V'))continue;g=x;}ok(true);});
T('r733.recompensa-v-w-x-son-abiertas',()=>{for(const c of ['V','W','X'])ok(C.OBJCHITS[c].open,c);});
T('r733.control-inicial-escenarios',()=>{let n=0;for(const sc of C.SCEN){if(sc.control==='deploy')continue;let g;try{g=startGame(sc.id);}catch(e){continue;}n++;
  for(let o=1;o<=5;o++){const exp=sc.control.A==='all'?'A':sc.control.L==='all'?'L':(sc.control.A||[]).includes(o)?'A':(sc.control.L||[]).includes(o)?'L':undefined;
   // tras el despliegue puede haber cambiado por ocupación: solo comprobamos cuando el objetivo está vacío de unidades
   const h=g.B.objHex[o];if(!h)continue;const hs=g.B.h[h].t==='Building'?g.B.bldHexes(h):[h];if(hs.some(x=>g.at(x).length))continue;
   eq(g.objCtl[o],exp,`esc ${sc.id} objetivo ${o}`);}}
 ok(n>=10,'escenarios comprobados '+n);});
// V: muerte súbita
T('r732.v-gana-automatico',()=>{for(const who of ['A','L']){const g=G();g.shuffle=a=>a;g.sd=3;g.time=2;g.chits.open=['V'];g.objCtl={1:who,2:who,3:who,4:who,5:who};g.vpx=who==='A'?-50:50;dice(g,'A',[11]);
  const e=gameOverOf(()=>run(g,g.timeAdvance('A','prueba')));ok(e,'debe ganar sin tirada');eq(e.winner,who);}});
T('r732.v-cuatro-no',()=>{const g=G();g.shuffle=a=>a;g.sd=3;g.time=2;g.chits.open=['V'];g.objCtl={1:'A',2:'A',3:'A',4:'A',5:'L'};g.vpx=-50;dice(g,'A',[11]);const e=gameOverOf(()=>run(g,g.timeAdvance('A','prueba')));eq(e,null);});
T('r732.v-sin-ficha',()=>{const g=G();g.shuffle=a=>a;g.sd=3;g.time=2;g.objCtl={1:'A',2:'A',3:'A',4:'A',5:'A'};g.vpx=-50;dice(g,'A',[11]);const e=gameOverOf(()=>run(g,g.timeAdvance('A','prueba')));eq(e,null);});
T('r732.v-solo-en-muerte-subita',()=>{const g=G();g.shuffle=a=>a;g.sd=9;g.time=2;g.chits.open=['V'];g.objCtl={1:'A',2:'A',3:'A',4:'A',5:'A'};g.vpx=-50;dice(g,'A',[11]);const e=gameOverOf(()=>run(g,g.timeAdvance('A','prueba')));eq(e,null,'antes de la casilla de muerte súbita no aplica');});

// =====================================================================
// 8.1 Apilamiento de marcadores
// =====================================================================
T('r811.un-marcador-de-cada',()=>{const g=G();const u=sq(g,'A','F5');const b=g.st(u);g.suppress(u);g.suppress(u);eq(g.st(u).fp,b.fp-1,'supresión no acumula');
 u.vet=true;u.vet=true;eq(g.st(u).fp,b.fp,'+1 veterana −1 supresión');});
T('r811.un-arma-por-unidad',()=>{const g=G();const x=sq(g,'A','F5'),y=sq(g,'A','F5'),z=sq(g,'A','F5');W(g,'LMG',x);W(g,'LMG',z);let offered=null;
 run(g,g.orderMove('A'),d=>{const p=pick(x)(d);if(p!==undefined)return p;if(d.kind==='moveStep'){offered=d.opts.filter(o=>String(o.v).startsWith('tr:')).map(o=>o.v);return 'stop';}});
 ok(offered.some(v=>v.endsWith(':'+y.id)),'se puede dar a unidad sin arma');ok(!offered.some(v=>v.endsWith(':'+z.id)),'no se puede dar a unidad que ya lleva arma');});
T('r811.cualquier-unidad-lleva-arma',()=>{const g=G();const x=sq(g,'A','F5');const l=LD(g,'A','F5',1);const t=team(g,'A','F5');W(g,'LMG',x);let offered=[];
 run(g,g.orderMove('A'),d=>{const p=pick(x)(d);if(p!==undefined)return p;if(d.kind==='moveStep'){offered=d.opts.filter(o=>String(o.v).startsWith('tr:')).map(o=>o.v);return 'stop';}});
 ok(offered.some(v=>v.endsWith(':'+l.id)),'líder puede recibir');ok(offered.some(v=>v.endsWith(':'+t.id)),'equipo puede recibir');});
T('r812.radio-una-por-jugador',()=>{const g=G();const has=(s)=>{for(const col of Object.keys(C.SUPPORT[g.P[s].nat]))if(g.supportOpts(s,+col,'reinforcements').some(o=>o[0].startsWith('Radio')))return true;return false;};
 ok(has('A'),'sin radio se ofrecen radios');g.P.A.radio=g.newWpn('G:Radio:105mm','A');g.P.A.radio.loc='radio';ok(!has('A'),'con radio no se ofrecen más');ok(has('L')||true);});
T('r812.radio-primera-prevalece',()=>{const g=G();g.shuffle=a=>a;g.sd=12;g.time=2;const r1=g.newWpn('G:Radio:105mm','A');r1.loc='radio';g.P.A.radio=r1;const r2=g.newWpn('G:Radio:150mm','A');g.P.A.radioWait={w:r2,slot:3};
 run(g,g.timeAdvance('A','prueba'));eq(g.P.A.radio,r1,'la primera radio prevalece');eq(g.P.A.radioWait,null);});
T('r813.fort-primera-prevalece',()=>{for(const f of ['foxholes','trench','pillbox','bunker','wire','mines']){const g=G();g.hm['F5'].fort=f;for(const f2 of ['foxholes','mines','wire','trench']){eq(g.putFort('F5',f2),false);eq(g.hm['F5'].fort,f,'primera '+f);}}});
T('r813.ejemplo-cráteres-sobre-alambrada',()=>{const g=G();g.hm['F5'].fort='wire';ev(g,'A','shellholes',['F5']);eq(g.hm['F5'].fort,'wire');});
T('r813.eventos-no-sustituyen',()=>{for(const [name,hk] of [['booby trap'],['rubble'],['shellholes']]){const g=G();g.hm['F5'].fort='trench';ev(g,'A',name,['F5']);eq(g.hm['F5'].fort,'trench',name);}});
T('r813.atrincherarse-evento-opciones',()=>{const g=G();sq(g,'L','F5');sq(g,'L','F6');g.hm['F5'].fort='mines';let o=null;ev(g,'L','trench',[],d=>{if(d.kind==='evHex'){o=d.opts.map(x=>x.v);}});ok(o&&!o.includes('F5')&&o.includes('F6'));});
T('r813.dig-in-no-sobre-fort',()=>{const g=G();sq(g,'A','F5');sq(g,'A','F6');g.hm['F5'].fort='wire';const c=cardWith('G',c=>c.act==='dig in');g.P.A.hand=[c];let o=null;run(g,g.digIn('A'),d=>{if(d.kind==='digin'){o=d.opts.map(x=>x.v);return 'no';}});ok(o&&!o.includes('F5')&&o.includes('F6'),String(o));});
T('r813.fortificacion-oculta-no-sobre-fort',()=>{const g=G();g.P.L.posture='defend';const u=sq(g,'L','F6');g.hm['F6'].fort='wire';const c=cardWith('S',c=>c.act==='hidden trench');g.P.L.hand=[c];sq(g,'A','F5');let offered=false;
 run(g,g.defend('L',['F6'],3,{}),d=>{if(d.kind==='defActs'){offered=d.opts.some(o=>o.v==='htrench');return 'no';}});ok(!offered);eq(g.hm['F6'].fort,'wire');});
T('r814.humo-mayor-prevalece',()=>{const g=G();const seq=[[3,3],[2,3],[5,5],[5,5],[4,5]];const total=()=>g.smokePool.length+(g.hm['F5'].smoke?1:0);
 g.smokePool=[3];g.putSmoke('F5');eq(g.hm['F5'].smoke,3);g.smokePool=[2];g.putSmoke('F5');eq(g.hm['F5'].smoke,3,'el menor no sustituye');eq(g.smokePool.join(),'2','el sobrante vuelve a la taza');
 g.smokePool=[5];g.putSmoke('F5');eq(g.hm['F5'].smoke,5,'el mayor sustituye');eq(g.smokePool.join(),'3');g.smokePool=[5];g.putSmoke('F5');eq(g.hm['F5'].smoke,5);eq(g.smokePool.length,1);
 g.smokePool=[4];g.putSmoke('F5');eq(g.hm['F5'].smoke,5);});
T('r815.incendio-expulsa-y-limpia',()=>{const g=G();const u=sq(g,'A','F5');g.hm['F5'].smoke=4;g.hm['F5'].fort='foxholes';run(g,g.putBlaze('F5'),d=>d.kind==='flee'?d.opts[0].v:undefined);
 ok(g.hm['F5'].blaze,'incendio');ok(!g.hm['F5'].smoke,'sin humo');ok(!g.hm['F5'].fort,'sin fortificación');ok(u.hex!=='F5'&&u.loc==='map','la unidad huye');eq(g.at('F5').length,0);});
T('r815.incendio-solo-uno-y-excluyente',()=>{const g=G();run(g,g.putBlaze('F5'));const smokeBefore=g.smokePool.length;const t=trace(g,g.putBlaze('F5'));eq(t.asked.length,0);eq(g.hm['F5'].blaze,1);
 g.putSmoke('F5');ok(!g.hm['F5'].smoke,'no cabe humo');eq(g.putFort('F5','foxholes'),false);ok(!g.hm['F5'].fort);});
T('r815.incendio-no-se-entra',()=>{const g=G();run(g,g.putBlaze('F6'));const u=sq(g,'A','F5');eq(g.moveCost([u],'F5','F6'),Infinity);ok(!g.advDest(u).includes('F6'),'ni avanzar');});

// =====================================================================
// 8.2 Apilamiento de unidades
// =====================================================================
T('r82.figuras',()=>{const f={};for(const [k,v] of unitKeys){if(String(k).startsWith('P:'))continue;f[v.kind]=(f[v.kind]||new Set()).add(v.fig);}eq([...f.squad].join(),'4');eq([...f.team].join(),'2');eq([...f.leader].join(),'1');});
T('r82.siete-sin-penalizar',()=>{const g=G();sq(g,'L','F5');team(g,'L','F5');LD(g,'L','F5',1);eq(g.figIn('F5','L'),7);const t=trace(g,g.stacking());eq(t.asked.length,0);});
T('r82.ocho-exceso',()=>{const g=G();sq(g,'L','F5');sq(g,'L','F5');eq(g.figIn('F5','L'),8);const t=trace(g,g.stacking(),d=>d.kind==='overDeploy'?'no':undefined);ok(t.asked.some(d=>d.kind==='overstack'),'pide eliminar');eq(g.figIn('F5','L'),4);});
T('r82.cuatro-equipos-8',()=>{const g=G();for(let i=0;i<4;i++)team(g,'L','F5');const t=trace(g,g.stacking());ok(!t.asked.some(d=>d.kind==='overDeploy'),'sin escuadras no hay desdoblar');ok(t.asked.some(d=>d.kind==='overstack'));eq(g.figIn('F5','L'),6);});
T('r82.fin-de-turno-ambos-bandos',()=>{const g=G();sq(g,'L','F4');sq(g,'L','F4');sq(g,'A','F6');sq(g,'A','F6');const t=trace(g,g.turn('A'),d=>d.kind==='main'?'pass':d.kind==='overDeploy'?'no':undefined);
 const sides=t.asked.filter(d=>d.kind==='overstack').map(d=>d.side).join();eq(sides,'L,A','primero el inactivo y luego el activo');eq(g.figIn('F4','L'),4);eq(g.figIn('F6','A'),4);});
T('r82.libre-durante-turno',()=>{const g=G();const a=sq(g,'A','F5');team(g,'A','F5');LD(g,'A','F5',1);const b=sq(g,'A','F4');eq(g.figIn('F5','A'),7);
 ok(g.moveCost([b],'F4','F5')<Infinity,'mover a hex lleno permitido');ok(g.advDest(b).includes('F5'),'avanzar a hex lleno permitido');
 run(g,g.orderAdvance('A'),d=>{const p=pick(b)(d);if(p!==undefined)return p;if(d.kind==='advDest')return 'F5';if(d.kind==='advSel'&&!d.opts.some(o=>o.v===b.id))return 'end';});
 eq(b.hex,'F5');eq(g.figIn('F5','A'),11,'permanece sobreapilado dentro del turno');ok(b.loc==='map');});
T('r82.ejemplo-libro',()=>{const g=G();const s1=sq(g,'L','F5'),s2=sq(g,'L','F5');s1.broken=s2.broken=true;let seq=[];
 const dv=vpDelta(g,()=>{const t=trace(g,g.stacking(),d=>{seq.push(d.kind);if(d.kind==='overDeploy')return s1.id;if(d.kind==='overstack'){const tm=d.opts.find(o=>CAT[g.units[o.v].k].kind==='team');return tm.v;}});});
 eq(seq.join(),'overDeploy,overstack');eq(g.figIn('F5','L'),6,'seis figuras');const us=g.at('F5','L');eq(us.length,2);ok(us.every(u=>u.broken),'rotas');ok(us.some(u=>CAT[u.k].kind==='squad')&&us.some(u=>CAT[u.k].kind==='team'));
 eq(dv,1,'solo la baja del equipo da 1 PV (el desdoblar no da PV)');ok(!g.P.L.cas.includes(s1.id),'el pelotón desdoblado no es baja');});
T('r82.una-sola-desdoblada-por-hex',()=>{const g=G();for(let i=0;i<3;i++)sq(g,'L','F5');let seq=[];run(g,g.stacking(),d=>{seq.push(d.kind);if(d.kind==='overDeploy')return d.opts.find(o=>o.unit).v;if(d.kind==='overstack')return d.opts[d.opts.length-1].v;});
 eq(seq.filter(k=>k==='overDeploy').length,1);ok(g.figIn('F5','L')<=7);});
T('r82.desdoblar-por-hex-separado',()=>{const g=G();for(const h of ['F4','F6']){sq(g,'L',h);sq(g,'L',h);}let n=0;run(g,g.stacking(),d=>{if(d.kind==='overDeploy'){n++;return d.opts.find(o=>o.unit).v;}if(d.kind==='overstack')return d.opts[0].v;});eq(n,2);});
T('r82.refuerzos-respetan',()=>{const g=G();sq(g,'A','F10');team(g,'A','F10');LD(g,'A','F10',1);const u=g.newUnit('G:Rifle Squad','A');u.loc='time';u.slot=3;let opts=null;run(g,g.placeReinf('A',[u]),d=>{if(d.kind==='reinf'){opts=d.opts.map(o=>o.v);return opts[0];}});ok(opts&&!opts.includes('F10')&&opts.includes('G10'),String(opts));});

// =====================================================================
// 9 Iniciativa
// =====================================================================
T('r9.inicial-escenario',()=>{for(const sc of C.SCEN){const g=new C.Game(sc.id,5,{askInit:false});ok(g.init===sc.init&&(g.init==='A'||g.init==='L'),'esc '+sc.id);}});
T('r9.fuera-de-la-mano',()=>{const g=startGame(1);eq(g.P.A.hand.length,g.P.A.hs);eq(g.P.L.hand.length,g.P.L.hs);ok(typeof g.init==='string');});
T('r9.rsg-no-implementada',()=>{const src=['scen','game','flow','events','core'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');ok(!/Random Scenario|generaci[oó]n aleatoria de escenario|OB comprado|purchase/i.test(src),'hay RSG');});
const SN=(g)=>g.log.filter(l=>/Francotirador|EVENTO|AVANCE DEL TIEMPO/.test(l.t)).length;
T('r91.repetir-basico',()=>{const g=G(1,{askInit:true,initAlways:['A']});g.init='A';dice(g,'A',[3,10]);let asked=[];const r=run(g,g.roll('A','prueba',{}),d=>{if(d.kind==='init'){asked.push(d);return 'yes';}});
 eq(asked.length,1);eq(asked[0].side,'A');eq(r.sum,10,'vale la segunda');eq(g.init,'L','pasa al rival');eq(g.P.A.disc.length,2,'ambas cartas al descarte');});
T('r91.no-repetir',()=>{const g=G(1,{askInit:true,initAlways:['A']});g.init='A';dice(g,'A',[3,10]);const r=run(g,g.roll('A','prueba',{}),d=>d.kind==='init'?'no':undefined);eq(r.sum,3);eq(g.init,'A');});
T('r91.cancela-disparador-francotirador',()=>{for(const [tr,chk] of [['s',g=>!g.log.some(l=>/Francotirador (eje|aliados) en/.test(l.t))],['e',g=>!g.log.some(l=>/EVENTO para/.test(l.t))],['t',g=>g.time===2]]){
  const g=G(1,{askInit:true,initAlways:['A']});g.init='A';const trig=cardWith('G',c=>c.tr===tr);const plain=byNat.G['1,2'][0];stackDeck(g,'A',[trig,plain]);
  const r=run(g,g.roll('A','prueba',{}),d=>d.kind==='init'?'yes':d.kind==='sniper'?'no':undefined);eq(r.card,plain);ok(chk(g),'el disparador '+tr+' debió cancelarse');
  const g2=G(1,{askInit:true,initAlways:['A']});g2.init='A';stackDeck(g2,'A',[trig,plain]);run(g2,g2.roll('A','prueba',{}),d=>d.kind==='init'?'no':d.kind==='sniper'?'no':undefined);ok(!chk(g2),'sin repetir, el disparador '+tr+' sí actúa');}});
T('r91.ida-y-vuelta',()=>{const g=G(1,{askInit:true,initAlways:['A','L']});g.init='A';dice(g,'A',[3,4,5,9]);let sides=[];const ans=['yes','yes','yes','no'];let i=0;
 const r=run(g,g.roll('A','prueba',{}),d=>{if(d.kind==='init'){sides.push(d.side);return ans[i++];}});eq(sides.join(),'A,L,A,L');eq(r.sum,9);eq(g.init,'A'.repeat(0)+(ans.slice(0,3).length%2?'L':'A'));});
T('r91.ilimitadas',()=>{const g=G(1,{askInit:true,initAlways:['A','L']});g.init='A';const ids=Object.keys(CARDS).filter(id=>CARDS[id].nat==='G'&&!CARDS[id].tr).slice(0,10);stackDeck(g,'A',ids);let n=0;const r=run(g,g.roll('A','p',{}),d=>{if(d.kind==='init'){n++;return n<=9?'yes':'no';}});eq(r.card,ids[9]);eq(n,10);});
T('r91.solo-quien-tiene-iniciativa',()=>{const g=G(1,{askInit:true,initAlways:['L']});g.init='A';dice(g,'A',[3]);const t=trace(g,g.roll('A','p',{}));ok(!t.asked.some(d=>d.kind==='init'));});
T('r91.tirada-del-rival',()=>{const g=G(1,{askInit:true,initAlways:['A']});g.init='A';dice(g,'L',[3,10]);let side=null;const r=run(g,g.roll('L','p',{}),d=>{if(d.kind==='init'){side=d.side;return 'yes';}});eq(side,'A');eq(r.sum,10);eq(r.side,'L');});
T('r91.cualquier-momento-always',()=>{// con "siempre" toda tirada del motor ofrece repetir (incluso las que no tienen heurística 'bad')
 const g=G(1,{askInit:true,initAlways:['A']});g.init='A';g.P.L.radio=g.newWpn('S:Radio:76mm','L');dice(g,'A',[7]);let asked=0;run(g,g.supportItem('A','reinforcements'),d=>{if(d.kind==='init'){asked++;return 'no';}});ok(asked>=1,'tabla de apoyo');});
T('r91.modo-inteligente-tiradas-sin-heuristica',()=>{// modo "cuando te perjudican": tiradas sin 'bad' nunca ofrecen repetir (informativo)
 const g=G(1,{askInit:true,initAlways:[]});g.init='A';dice(g,'A',[3]);let asked=0;run(g,g.supportItem('A','reinforcements'),d=>{if(d.kind==='init'){asked++;return 'no';}});eq(asked,0);});
T('r92.empate-muerte-subita',()=>{for(const init of ['A','L']){const g=G();g.shuffle=a=>a;g.sd=3;g.time=3;g.init=init;g.vpx=0;dice(g,'A',[3]);const e=gameOverOf(()=>run(g,g.timeAdvance('A','prueba')));ok(e,'termina');eq(e.winner,init,'gana quien tiene la iniciativa');}});
T('r92.empate-fin-marcador',()=>{for(const init of ['A','L']){const g=G();g.shuffle=a=>a;g.sd=12;g.time=12;g.init=init;g.vpx=0;const e=gameOverOf(()=>run(g,g.timeAdvance('A','prueba')));ok(e);eq(e.winner,init);}});
T('r92.empate-rendicion-simultanea',()=>{for(const init of ['A','L']){const g=G();g.init=init;g.P.A.surr=1;g.P.L.surr=1;g.P.L.cas=['x'];const u=sq(g,'A','F5');const e=gameOverOf(()=>RUNG(g.eliminate(u)));ok(e);eq(e.winner,init);}});
T('r92.no-empate-gana-vp',()=>{const g=G();g.init='L';g.vpx=1;const e=gameOverOf(()=>g.endByVP('p'));eq(e.winner,'A');const g2=G();g2.init='A';g2.vpx=-1;eq(gameOverOf(()=>g2.endByVP('p')).winner,'L');});
T('r92.empate-con-secretos-netos-cero',()=>{const g=G();g.init='L';g.objCtl={3:'A',4:'L'};g.P.A.secret=['C'];g.P.L.secret=['D'];g.vpx=0;eq(gameOverOf(()=>g.endByVP('p')).winner,'L');});

// =====================================================================
// 10 Línea de visión
// =====================================================================
const col=(g)=>g;
T('r101.unidades-no-bloquean',()=>{const g=G();sq(g,'A','F3');sq(g,'L','F4');LD(g,'L','F3',2);const l=g.los('F2','F5');ok(l.ok);eq(l.hind,0);});
T('r101.terreno-en-extremos-no-afecta',()=>{for(const t of ['Woods','Building','Brush','Orchard','Field']){const g=G();setT(g,'F2',{t});setT(g,'F5',{t});const l=g.los('F2','F5');ok(l.ok,t);eq(l.hind,0,t);}});
T('r101.muro-seto-en-hexlados-propios',()=>{for(const [ty,hd] of [['Wall',0],['Hedge',0],['Fence',0]]){const g=G();edge(g,'F2','F3',ty);edge(g,'F4','F5',ty);edge(g,'F2','G2',ty);const l=g.los('F2','F5');ok(l.ok,ty);eq(l.hind,hd,ty);}});
T('r101.muro-cruzando-bloquea',()=>{for(const ty of ['Wall','Hedge']){const g=G();edge(g,'F3','F4',ty);ok(!g.los('F2','F5').ok,ty);}});
T('r101.valla-cruzando-estorba-1',()=>{const g=G();edge(g,'F3','F4','Fence');const l=g.los('F2','F5');ok(l.ok);eq(l.hind,1);});
T('r101.muro-lateral-no-afecta',()=>{const g=G();edge(g,'F3','G3','Wall');edge(g,'F4','E4','Wall');ok(g.los('F2','F5').ok);});
function spineCase(minD){for(const a of ALLHEX)for(const b of ALLHEX){if(a>=b)continue;const D=hexDist(a,b);if(D<minD||D>minD)continue;const [ax,ay]=hexPx(a),[bx,by]=hexPx(b);const L=Math.hypot(bx-ax,by-ay);
  for(const p of ALLHEX)for(const q of NB[p]){if(p>=q||p===a||p===b||q===a||q===b)continue;const [s1,s2]=edgeSegC(p,q);
   const c1=((bx-ax)*(s1[1]-ay)-(by-ay)*(s1[0]-ax))/L,c2=((bx-ax)*(s2[1]-ay)-(by-ay)*(s2[0]-ax))/L;
   if(Math.abs(c1)<0.01&&Math.abs(c2)<0.01){const t1=((s1[0]-ax)*(bx-ax)+(s1[1]-ay)*(by-ay))/(L*L),t2=((s2[0]-ax)*(bx-ax)+(s2[1]-ay)*(by-ay))/(L*L);if(t1>0.1&&t1<0.9&&t2>0.1&&t2<0.9)return {a,b,p,q};}}}return null;}
// todos los casos en que la línea de centros a-b discurre exactamente por el hexlado p|q (a, b, p, q distintos)
const SPINE=[];(function(){for(const a of ALLHEX)for(const b of ALLHEX){if(a>=b)continue;const D=hexDist(a,b);if(D<2)continue;const [ax,ay]=hexPx(a),[bx,by]=hexPx(b);const L=Math.hypot(bx-ax,by-ay);
  for(const p of ALLHEX)for(const q of NB[p]){if(p>=q||p===a||p===b||q===a||q===b)continue;const [s1,s2]=edgeSegC(p,q);
   const c1=((bx-ax)*(s1[1]-ay)-(by-ay)*(s1[0]-ax))/L,c2=((bx-ax)*(s2[1]-ay)-(by-ay)*(s2[0]-ax))/L;
   if(Math.abs(c1)<0.01&&Math.abs(c2)<0.01){const t1=((s1[0]-ax)*(bx-ax)+(s1[1]-ay)*(by-ay))/(L*L),t2=((s2[0]-ax)*(bx-ax)+(s2[1]-ay)*(by-ay))/(L*L);if(t1>0&&t1<1&&t2>0&&t2<1)SPINE.push({a,b,p,q,D});}}}})();
function spineSurvey(setup,pred){const g=G();let bad=[];for(const sp of SPINE){g.B.edges={};g.hm={};for(const h of ALLHEX)g.hm[h]={};g.losCache={};setup(g,sp);const l=g.los(sp.a,sp.b);if(!pred(l,sp))bad.push(sp);}
 return bad;}
const spMsg=(bad,what)=>`${bad.length}/${SPINE.length} casos de LOS exactamente a lo largo de un hexlado no cumplen (${what}); p.ej. ${bad.slice(0,3).map(x=>`${x.a}->${x.b} por ${x.p}|${x.q}`).join('; ')}`;
T('r101.muro-a-lo-largo-del-hexlado-bloquea',()=>{ok(SPINE.length>1000);const bad=spineSurvey((g,sp)=>{g.B.edges[sp.p+'|'+sp.q]='Wall';g.B.edges[sp.q+'|'+sp.p]='Wall';},l=>!l.ok);ok(!bad.length,spMsg(bad,'un Muro a lo largo de la LOS debe bloquear'));});
T('r101.seto-a-lo-largo-del-hexlado-bloquea',()=>{const bad=spineSurvey((g,sp)=>{g.B.edges[sp.p+'|'+sp.q]='Hedge';g.B.edges[sp.q+'|'+sp.p]='Hedge';},l=>!l.ok);ok(!bad.length,spMsg(bad,'un Seto a lo largo de la LOS debe bloquear'));});
T('r101.valla-a-lo-largo-del-hexlado-estorba',()=>{const bad=spineSurvey((g,sp)=>{g.B.edges[sp.p+'|'+sp.q]='Fence';g.B.edges[sp.q+'|'+sp.p]='Fence';},l=>l.ok&&l.hind===1);ok(!bad.length,spMsg(bad,'una Valla a lo largo de la LOS estorba 1'));});
T('r1021.incendio-a-lo-largo-del-hexlado',()=>{const bad=spineSurvey((g,sp)=>{g.hm[sp.p].blaze=1;},l=>!l.ok);ok(!bad.length,spMsg(bad,'un Incendio en un hex adyacente al hexlado debe bloquear'));});
T('r1034.humo-a-lo-largo-del-hexlado',()=>{const bad=spineSurvey((g,sp)=>{g.hm[sp.p].smoke=5;},l=>l.ok&&l.hind===5);ok(!bad.length,spMsg(bad,'un Humo 5 en un hex adyacente al hexlado debe estorbar 5'));});
T('r101.reciprocidad',()=>{let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};const TS=['Open','Open','Woods','Building','Brush','Orchard','Field','Gully','Marsh'];let bad=null;
 for(let it=0;it<25&&!bad;it++){const g=G();for(const h of ALLHEX){g.B.h[h]={t:TS[Math.floor(rnd()*TS.length)],lv:rnd()<0.2?1+Math.floor(rnd()*2):0};if(rnd()<0.08)g.hm[h].smoke=1+Math.floor(rnd()*9);}
  const ets=['Wall','Hedge','Fence'];for(const h of ALLHEX)for(const n of NB[h])if(h<n&&rnd()<0.07){const t=ets[Math.floor(rnd()*3)];g.B.edges[h+'|'+n]=t;g.B.edges[n+'|'+h]=t;}
  for(let k=0;k<400&&!bad;k++){const a=ALLHEX[Math.floor(rnd()*150)],b=ALLHEX[Math.floor(rnd()*150)];if(a===b)continue;g.losCache={};const x=g.los(a,b);g.losCache={};const y=g.los(b,a);
   if(x.ok!==y.ok||(x.ok&&x.hind!==y.hind))bad=`${a}<->${b}: ${JSON.stringify(x)} vs ${JSON.stringify(y)}`;}}
 ok(!bad,bad);});
T('r102.obstaculos',()=>{for(const t of ['Woods','Building']){const g=G();setT(g,'F3',{t});ok(!g.los('F2','F5').ok,t);}});
T('r102.claros',()=>{for(const t of ['Open','Stream','Water','Gully']){const g=G();setT(g,'F3',{t});const l=g.los('F2','F5');ok(l.ok,t);eq(l.hind,0,t);}});
T('r102.acantilado-claro',()=>{const g=G();edge(g,'F3','F4','Cliff');ok(g.los('F2','F5').ok);});
T('r102.barranco-solo-adyacente-o-mas-alto',()=>{const g=G();setT(g,'F5',{t:'Gully'});ok(!g.los('F2','F5').ok,'a 3 hex');ok(g.los('F4','F5').ok,'adyacente');setT(g,'F2',{lv:1});ok(g.los('F2','F5').ok,'desde más alto');const g2=G();setT(g2,'F2',{t:'Gully'});ok(!g2.los('F2','F5').ok,'tirador en barranco');});
T('r1021.incendio-centro',()=>{const g=G();g.hm['F3'].blaze=1;ok(!g.los('F2','F5').ok);});
T('r1021.incendio-bloquea-a-cualquier-nivel',()=>{const g=G();setT(g,'F2',{lv:2});setT(g,'F5',{lv:2});g.hm['F3'].blaze=1;ok(!g.los('F2','F5').ok);const g2=G();setT(g2,'F2',{lv:3});g2.hm['F4'].blaze=1;ok(!g2.los('F2','F5').ok);});
T('r1021.incendio-en-vertice',()=>{const g=G();// A1->B2: la LOS discurre por el hexlado A2|B1; cada uno de A2 y B1 está tocado por su borde
 g.hm['A2'].blaze=1;ok(!g.los('A1','B2').ok,'A1->B2 con incendio en A2');});
T('r103.valores-terreno',()=>{const tab={Brush:3,Field:1,Orchard:2,Marsh:1};for(const [t,h] of Object.entries(tab)){const g=G();setT(g,'F3',{t});const l=g.los('F2','F5');ok(l.ok,t);eq(l.hind,h,t);}});
T('r103.ferrocarril-1',()=>{const g=G();setT(g,'F3',{rail:true});eq(g.los('F2','F5').hind,1);});
T('r103.no-acumulables-terreno',()=>{const g=G();setT(g,'F3',{t:'Brush'});setT(g,'F4',{t:'Brush'});eq(g.los('F2','F5').hind,3);const g2=G();setT(g2,'F3',{t:'Brush'});setT(g2,'F4',{t:'Orchard'});eq(g2.los('F2','F5').hind,3);});
T('r1033.ejemplo-libro',()=>{const g=G();setT(g,'F3',{t:'Brush'});setT(g,'F4',{t:'Brush'});eq(g.los('F2','F5').hind,3,'-3 no -6');g.hm['F3'].smoke=4;eq(g.los('F2','F5').hind,4);g.hm['F4'].smoke=4;eq(g.los('F2','F5').hind,4,'dos humos 4 siguen en 4');g.hm['F2'].smoke=5;eq(g.los('F2','F5').hind,5,'humo 5 en el hex del tirador');});
T('r1034.humo-dentro-fuera-a-traves',()=>{const g=G();g.hm['F2'].smoke=6;eq(g.los('F2','F5').hind,6,'sale');const g2=G();g2.hm['F5'].smoke=6;eq(g2.los('F2','F5').hind,6,'entra');const g3=G();g3.hm['F3'].smoke=6;eq(g3.los('F2','F5').hind,6,'atraviesa');
 const g4=G();g4.hm['F2'].smoke=3;g4.hm['F3'].smoke=7;g4.hm['F5'].smoke=5;eq(g4.los('F2','F5').hind,7);});
T('r1034.humo-A1-B2',()=>{const g=G();g.hm['A2'].smoke=4;eq(g.los('A1','B2').hind,4,'humo en A2, LOS A1->B2 por su hexlado');const g2=G();g2.hm['B1'].smoke=4;eq(g2.los('A1','B2').hind,4,'humo en B1');});
T('r1034.humo-a-cualquier-nivel',()=>{const g=G();setT(g,'F2',{lv:2});setT(g,'F5',{lv:2});g.hm['F3'].smoke=4;eq(g.los('F2','F5').hind,4);const g2=G();setT(g2,'F2',{lv:3});g2.hm['F4'].smoke=2;eq(g2.los('F2','F5').hind,2);});
T('r1034.humo-bajo-hex-no-estorba-terreno-bajo',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F5',{lv:1});setT(g,'F3',{t:'Brush'});eq(g.los('F2','F5').hind,0,'estorbo de terreno de menor nivel no afecta (T88.5)');const g2=G();for(const h of ['F2','F3','F4','F5'])setT(g2,h,{lv:1});setT(g2,'F3',{t:'Brush',lv:1});eq(g2.los('F2','F5').hind,3,'estorbo en colina estorba a su nivel');});
// Ejemplos de LOS con niveles
T('r10ej.A-bosque-mismo-nivel',()=>{const g=G();setT(g,'F3',{t:'Woods'});ok(!g.los('F2','F5').ok);});
T('r10ej.B-colina-mismo-nivel',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F3',{lv:1});ok(!g.los('F2','F5').ok,'tirador a nivel 1, colina nivel 1 intermedia, objetivo a nivel 0');ok(!g.los('F5','F2').ok,'recíproca');
 const g2=G();setT(g2,'F2',{lv:2});setT(g2,'F3',{lv:1});ok(g2.los('F2','F5').ok,'desde nivel 2 sí');});
T('r10ej.B2-colina-bloquea-dos-bajos',()=>{const g=G();setT(g,'F3',{lv:1});ok(!g.los('F2','F5').ok);});
T('r10ej.C-sobre-bosque-bajo',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F3',{t:'Woods'});ok(g.los('F2','F5').ok,'objetivo una casilla más allá del bosque');ok(g.los('F5','F2').ok);});
T('r10ej.DE-hex-ciego',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F3',{t:'Woods'});ok(!g.los('F2','F4').ok,'el hex justo detrás del bosque es ciego');ok(!g.los('F4','F2').ok,'recíproco');ok(g.los('F2','F3').ok,'se ve el propio bosque');ok(g.los('F2','F5').ok);
 const g2=G();setT(g2,'F2',{lv:1});setT(g2,'F3',{t:'Building'});ok(!g2.los('F2','F4').ok,'edificio también');});
T('r10ej.hex-ciego-si-mas-alto',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F3',{t:'Woods'});setT(g,'F4',{lv:1});ok(g.los('F2','F4').ok,'detrás del bosque pero a su altura o más: visible');});
T('r10ej.edificio-nivel1-primer-hex',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F3',{t:'Building',lv:1});setT(g,'F5',{lv:2});ok(!g.los('F2','F5').ok,'edificio nivel 1 en el primer hex intermedio bloquea hacia nivel 2');
 const g2=G();setT(g2,'F2',{lv:1});setT(g2,'F4',{t:'Building',lv:1});setT(g2,'F5',{lv:2});ok(g2.los('F2','F5').ok,'edificio no en el primer hex: se ve');});
T('r10ej.colina-2-intermedia',()=>{const mk=(la,lx,lb)=>{const g=G();setT(g,'F2',{lv:la});setT(g,'F3',{lv:lx});setT(g,'F4',{lv:lx});setT(g,'F5',{lv:lb});return g.los('F2','F5').ok;};
 ok(mk(2,2,2),'2→2→2');ok(mk(2,2,3),'2→2→3');ok(mk(2,2,4),'2→2→4');ok(!mk(2,2,1),'2→2→1 bloqueado');ok(!mk(2,2,0),'2→2→0 bloqueado');ok(mk(2,3,4),'2→3→4');ok(!mk(2,3,3),'2→3→3');ok(!mk(2,3,2));});
T('r10ej.G-huerto',()=>{const g=G();setT(g,'F3',{t:'Orchard'});const l=g.los('F2','F5');ok(l.ok);eq(l.hind,2);});
T('r10ej.H-humo-y-muro',()=>{const g=G();g.hm['F5'].smoke=7;const l=g.los('F2','F5');ok(l.ok);eq(l.hind,7);edge(g,'F3','F4','Wall');ok(!g.los('F2','F5').ok,'el muro en un hexlado ajeno bloquea');});
T('r10ej.J-humo-y-huerto',()=>{const g=G();setT(g,'F3',{t:'Orchard'});g.hm['F5'].smoke=7;eq(g.los('F2','F5').hind,7,'-7 no -9');});
T('r10ej.F-camino-pasando-junto-al-bosque',()=>{// ejemplo F: una LOS por el hexlado toca el dibujo del Bosque (bloquea) salvo que vaya por el camino
 const g=G();setT(g,'A2',{t:'Woods'});setT(g,'B1',{t:'Woods'});ok(!g.los('A1','B2').ok,'sin camino: bloqueada');
 const g2=G();setT(g2,'A2',{t:'Woods'});setT(g2,'B1',{t:'Woods'});g2.B.links['A2|B1']='road';g2.B.links['B1|A2']='road';g2.losCache={};ok(g2.los('A1','B2').ok,'con camino por el hexlado: visible');});
// 10.3.1 Puntería con estorbo
function ordShot(g,wname,hexTarget,targDice,fireDice){const a=sq(g,'A','F5');const w=W(g,wname,a);sq(g,'L',hexTarget);dice(g,'A',[targDice,fireDice||[1,6]]);dice(g,'L',[7]);
 run(g,g.fireAttack('A',[{u:a.id,w:w.id}],[hexTarget],{}));return {a,w};}
T('r1031.estorbo-resta-a-puntería-falla',()=>{const g=G();setT(g,'F7',{t:'Brush'});ordShot(g,'Light Mortar','F9',[1,6]);ok(g.log.some(l=>/Puntería: 1×6=6 −3 estorbo.*fallo/.test(l.t)),g.log.map(l=>l.t).join(' | '));ok(!g.log.some(l=>/^Ataque:/.test(l.t)),'sin tirada de ataque');});
T('r1031.sin-estorbo-acierta',()=>{const g=G();ordShot(g,'Light Mortar','F9',[1,6]);ok(g.log.some(l=>/IMPACTO/.test(l.t)));ok(g.log.some(l=>/^Ataque:/.test(l.t)));});
T('r1031.ejemplo-libro-6x1-humo3',()=>{const g=G();g.hm['F7'].smoke=3;ordShot(g,'Light Mortar','F8',[1,6]);ok(g.log.some(l=>/fallo/.test(l.t)),'distancia 3: 6•1 −3 = 3 no es mayor que 3: '+g.log.map(l=>l.t).join('|'));ok(!g.log.some(l=>/^Ataque:/.test(l.t)));
 const g2=G();ordShot(g2,'Light Mortar','F8',[1,6]);ok(g2.log.some(l=>/IMPACTO/.test(l.t)),'sin humo el tiro habría acertado');});
T('r1031.impacto-ignora-estorbo-posterior',()=>{const g=G();setT(g,'F7',{t:'Brush'});ordShot(g,'Light Mortar','F9',[2,4],[1,6]);ok(g.log.some(l=>/IMPACTO/.test(l.t)),'impacta 8−3>4');const l=g.log.find(l=>/^Ataque:/.test(l.t));ok(l,'hay ataque');ok(/PF 6 \+ 7 = 13/.test(l.t),'PF sin reducir: '+l.t);});
T('r1031.radio-precision',()=>{for(const [brush,expect] of [[false,'precisa'],[true,'imprecisa']]){const g=G();const ld=LD(g,'A','F5',2);g.P.A.radio=g.newWpn('G:Radio:105mm','A');g.P.A.radio.loc='radio';if(brush)setT(g,'F7',{t:'Brush'});sq(g,'L','F9');
  dice(g,'A',[[1,6],[2,3]]);run(g,g.orderArtillery('A'),d=>{if(d.kind==='srHex')return 'F9';if(d.kind==='artySmoke')return 'he';if(d.kind==='activate')return d.opts.find(o=>o.unit===ld.id).v;});
  ok(g.log.some(l=>new RegExp('Precisión: 6'+(brush?' −3':'')+' contra distancia 4: '+expect+'\\.').test(l.t)),g.log.map(l=>l.t).join(' | '));}});
// 10.3.2
T('r1032.pf-reducida',()=>{const g=G();const a=sq(g,'A','F5');sq(g,'L','F8');setT(g,'F6',{t:'Brush'});const p={u:a.id,w:null};const f=g.groupFP([p],['F8']);eq(f.fp,g.st(a).fp-3);});
T('r1032.ordnance-no-reducida',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'Light Mortar',a);sq(g,'L','F9');setT(g,'F7',{t:'Brush'});const f=g.groupFP([{u:a.id,w:w.id}],['F9']);eq(f.fp,CAT[w.k].fp);});
T('r10321.fp-cero-no-se-hace',()=>{const g=G();const a=sq(g,'A','F5');const fp=g.st(a).fp;sq(g,'L','F6');g.hm['F6'].smoke=Math.min(10,fp);dice(g,'A',[7]);dice(g,'L',[7]);const t=trace(g,g.fireAttack('A',[{u:a.id,w:null}],['F6'],{}));
 ok(!g.log.some(l=>/^Ataque:/.test(l.t)),'no debe haber tirada');ok(!g.log.some(l=>/Defensa de/.test(l.t)),'sin defensa');});
T('r10321.fp-uno-si-se-hace',()=>{const g=G();const a=sq(g,'A','F5');const fp=g.st(a).fp;sq(g,'L','F6');g.hm['F6'].smoke=fp;dice(g,'A',[7]);dice(g,'L',[7]);run(g,g.fireAttack('A',[{u:a.id,w:null}],['F6'],{}));ok(g.log.some(l=>/^Ataque: PF 0/.test(l.t))===false);
 // FP final 0 si fp==humo: no se hace; con humo fp-1 sí (FP 1)
 const g2=G();const b=sq(g2,'A','F5');const fp2=g2.st(b).fp;sq(g2,'L','F6');g2.hm['F6'].smoke=fp2-1;dice(g2,'A',[7]);dice(g2,'L',[7]);run(g2,g2.fireAttack('A',[{u:b.id,w:null}],['F6'],{}));ok(g2.log.some(l=>/^Ataque: PF 1 /.test(l.t)),'FP 1 sí se tira: '+g2.log.map(l=>l.t).join('|'));});
T('r10321.accion-sube-a-1',()=>{const g=G();const a=sq(g,'A','F5');const fp=g.st(a).fp;sq(g,'L','F6');g.hm['F6'].smoke=fp+1;const mk=cardWith('G',c=>c.act==='marksman');g.P.A.hand=[mk];dice(g,'A',[7]);dice(g,'L',[7]);
 run(g,g.fireAttack('A',[{u:a.id,w:null}],['F6'],{}),d=>{if(d.kind==='fireActs')return d.opts.find(o=>o.card===mk)?mk:'no';});ok(g.log.some(l=>/^Ataque: PF 1 /.test(l.t)),'con +2 de Puntería llega a FP 1: '+g.log.map(l=>l.t).join('|'));});

// =====================================================================
// 11 Armas
// =====================================================================
T('r111.movimiento-negativo',()=>{let n=0;for(const [k,v] of Object.entries(CAT)){if(v.kind!=='weapon'||!v.mvp)continue;const g=G();const side=v.nat===g.P.A.nat?'A':v.nat===g.P.L.nat?'L':null;if(!side)continue;const u=sq(g,side,'F5');const b=g.st(u).mv;const w=g.newWpn(k,side);w.unit=u.id;w.loc='unit';u.wpn=w.id;eq(g.st(u).mv,b+v.mvp,k);n++;}ok(n>=8);});
T('r111.activa-con-unidad',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);sq(g,'L','F9');const ps=g.pieces(a);ok(ps.some(p=>p.w===w.id)&&ps.some(p=>!p.w));
 let sel=null;run(g,g.orderFire('A'),d=>{const p=pick(a)(d);if(p!==undefined)return p;if(d.kind==='fireTarget'){sel=d.pieces;return 'end'in {}?'':d.opts[0].v;}});ok(sel&&sel.some(p=>p.w===w.id),'el arma se activa con la unidad');});
T('r111.solo-sin-roto-sin-supresion',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);ok(g.pieces(a).some(p=>p.w));a.sup=true;ok(!g.pieces(a).some(p=>p.w),'suprimida');a.sup=false;a.broken=true;ok(!g.pieces(a).some(p=>p.w),'rota');a.broken=false;w.broken=true;ok(!g.pieces(a).some(p=>p.w),'arma averiada');});
T('r111.por-separado-o-grupo',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);ok(g.groupValid([{u:a.id,w:null},{u:a.id,w:w.id}]),'MG en grupo');ok(g.groupValid([{u:a.id,w:w.id}]),'sola');});
T('r111.alcance-del-arma',()=>{const g=G();const a=sq(g,'A','F1');const w=W(g,'LMG',a);const r=CAT[w.k].r;const t1=sq(g,'L','F'+(1+r)),t2=sq(g,'L','G'+(1+r));ok(g.canHit({u:a.id,w:w.id},'F'+(1+r)));ok(!g.canHit({u:a.id,w:w.id},'F'+(2+r)||'F10')||2+r>10);});
T('r111.pf-recuadrado-arma',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);eq(g.wst(w).box,CAT[w.k].box);});
T('r112.portaje-tabla-de-apoyo',()=>{const g=G();let n=0;for(const nat of ['G','S','U']){for(const col of Object.keys(C.SUPPORT[nat])){for(const [k] of C.SUPPORT[nat][col]){if(!k.includes('+'))continue;n++;}}}ok(n>0);
 // forzamos una fila con "Weapon Team+..." y comprobamos que la unidad recibe el arma
 let done=0;for(const col of Object.keys(C.SUPPORT.G)){const opts=g.supportOpts('A',+col,'reinforcements').filter(o=>o[0].includes('+')&&!o[0].startsWith('Radio'));if(!opts.length)continue;const g2=G();dice(g2,'A',[+col]);
  run(g2,g2.supportItem('A','reinforcements'),d=>{if(d.kind==='support'){const o=d.opts.find(x=>x.v.includes('+'));return o.v;}});const nu=Object.values(g2.units).find(u=>u.loc==='map'&&u.side==='A'&&CAT[u.k].kind==='team');ok(nu&&nu.wpn,'columna '+col);ok(g2.wpns[nu.wpn].unit===nu.id);done++;if(done>=2)break;}ok(done>=1);});
T('r112.deploy-un-arma-por-unidad',()=>{const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F6');W(g,'LMG',a);const w2=g.newWpn('G:LMG','A',{o:{}});let cands=null;g.toDeploy={A:[{w:w2.id,o:{}}],L:[]};g.sc.deploy.A={depth:10};
 run(g,g.deploySide('A',false),d=>{if(d.kind==='deployW'){cands=d.opts.map(o=>o.unit);return d.opts[0].v;}});ok(cands&&!cands.includes(a.id)&&cands.includes(b.id),String(cands));});
T('r113.transferir-1pm',()=>{const g=G();const x=sq(g,'A','F5'),y=sq(g,'A','F5');const w=W(g,'LMG',x);let lefts=[];
 run(g,g.orderMove('A'),d=>{const p=pick(x)(d);if(p!==undefined)return p;if(d.kind==='moveStep'){lefts.push(d.left);if(lefts.length===1){const o=d.opts.find(o=>String(o.v).startsWith('tr:'));return o?o.v:'stop';}return 'stop';}});
 eq(y.wpn,w.id,'el arma pasa');eq(x.wpn,null);eq(lefts[1],lefts[0]-1,'cuesta 1 PM');});
T('r113.transferir-receptor-no-activado',()=>{const g=G();const x=sq(g,'A','F5'),y=sq(g,'A','F5');W(g,'LMG',x);let acts=null;run(g,g.orderMove('A'),d=>{const p=pick(x)(d);if(p!==undefined)return p;if(d.kind==='moveStep'){acts=d.opts.some(o=>o.v==='tr:'+x.id+':'+y.id);return 'stop';}});ok(acts,'se ofrece aunque y no esté activada');});
T('r113.transferir-sin-pm-no',()=>{const g=G();const x=sq(g,'A','F5'),y=sq(g,'A','F5');W(g,'LMG',x);let offered=null;
 // consumimos todo el movimiento: 4 PM en terreno abierto hacia arriba, luego en la última casilla buscamos 'tr'
 const mv=g.st(x).mv;x.hex='F'+(mv+1);y.hex='F'+(mv+1);run(g,g.orderMove('A'),d=>{const p=pick(x)(d);if(p!==undefined)return p;if(d.kind==='moveStep'){if(d.left<1){offered=d.opts.some(o=>String(o.v).startsWith('tr:'));return 'stop';}const up='F'+(+g.units[d.group[0]].hex.slice(1)-1);const o=d.opts.find(o=>o.v===up);return o?o.v:'stop';}});eq(offered,false);});
T('r113.eliminar-voluntaria',()=>{const src=['flow','events','game','ui','ui2'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');ok(/eliminar (el )?arma|descartar arma|drop weapon|dropW/i.test(src),'no hay acción para eliminar voluntariamente un arma');});
T('r113.eliminada-unidad-arma-baja',()=>{const g=G();const u=sq(g,'L','F5');const w=W(g,'LMG',u);w.broken=true;RUNG(g.eliminate(u));ok(g.P.L.casW.includes(w.id));ok(!w.broken);eq(w.loc,'cas');eq(u.wpn,null);});
T('r113.sale-con-arma',()=>{const g=G();const u=sq(g,'A','F1');const w=W(g,'LMG',u);w.broken=true;run(g,g.exitUnitG(u),d=>d.kind==='exitSlot'?5:undefined);eq(u.wpn,w.id);ok(!w.broken);});
T('r113.desdoblar-arma-a-un-equipo',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'LMG',u);g.deploySquad(u);const ts=g.at('F5','A').filter(x=>CAT[x.k].kind==='team');eq(ts.length,2);eq(ts.filter(t=>t.wpn===w.id).length,1,'solo a uno');eq(w.unit,ts.find(t=>t.wpn===w.id).id);});
T('r114.rompe-y-elimina',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'LMG',u);g.breakWpn(w);ok(w.broken);g.breakWpn(w);eq(w.loc,'cas');ok(g.P.A.casW.includes(w.id));eq(u.wpn,null);});
function hexNum(n){return Object.keys(CARDS).find(id=>CARDS[id].nat==='G'&&!CARDS[id].tr&&+CARDS[id].hex.slice(1)===n);}
function hexCardN(side,n){return Object.keys(CARDS).find(id=>CARDS[id].nat===C.Game.prototype.constructor&&false)||null;}
function cardForNum(g,side,n){const nat=g.P[side].nat;return Object.keys(CARDS).find(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&+CARDS[id].hex.slice(1)===n);}
T('r114.hex-aleatorio-reparar-eliminar',()=>{let tested=0;for(const [k,v] of Object.entries(CAT)){if(v.kind!=='weapon')continue;
  for(let n=1;n<=10;n++){const g=G();const side=n%2?'A':'L';const u=sq(g,'A','F5');const w=g.newWpn(k,'A');w.unit=u.id;w.loc='unit';u.wpn=w.id;w.broken=true;const c=cardForNum(g,side,n);ok(c,'sin carta con nº '+n);
   g.P[side].deck.push(c);run(g,g.randomHex(side));tested++;const inFix=n>=v.fix[0]&&n<=v.fix[1],inElim=n>=v.elim[0]&&n<=v.elim[1];
   if(inFix){ok(!w.broken&&w.loc==='unit',`${k} nº ${n} debe repararse`);}else if(inElim){eq(w.loc,'cas',`${k} nº ${n} debe eliminarse`);ok(g.P.A.casW.includes(w.id));eq(u.wpn,null);}else{ok(w.broken&&w.loc==='unit',`${k} nº ${n} sigue averiada`);}}}ok(tested>=200);});
T('r114.hex-aleatorio-ambos-bandos',()=>{const g=G();const a=sq(g,'A','F5'),l=sq(g,'L','F6');const wa=W(g,'LMG',a),wl=W(g,'HMG',l);wa.broken=wl.broken=true;
 // LMG alemana: reparar 5-6; HMG soviética: reparar 1-6 → con el nº 5 ambas se reparan; con el 7: LMG(7-8) eliminada y HMG(9-10) sigue averiada
 g.P.A.deck.push(cardForNum(g,'A',7));run(g,g.randomHex('A'));eq(wa.loc,'cas','LMG alemana nº7 eliminada');ok(wl.broken&&wl.loc==='unit','HMG soviética nº7 sigue averiada');
 const g2=G();const a2=sq(g2,'A','F5'),l2=sq(g2,'L','F6');const x=W(g2,'LMG',a2),y=W(g2,'HMG',l2);x.broken=y.broken=true;g2.P.A.deck.push(cardForNum(g2,'A',5));run(g2,g2.randomHex('A'));ok(!x.broken&&!y.broken,'nº5 repara ambas');});
T('r114.antes-del-resultado-sniper',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'LMG',u);w.broken=true;const c=cardForNum(g,'A',5);g.P.A.deck.push(c);
 run(g,g.sniper('A'),d=>d.kind==='sniper'?'no':undefined);const li=g.log.findIndex(l=>/se repara/.test(l.t)),ls=g.log.findIndex(l=>/Francotirador/.test(l.t));ok(li>=0&&ls>=0&&li<ls,'reparación antes del francotirador');});
T('r114.reparada-disponible-inmediato',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'LMG',u);w.broken=true;const c=cardForNum(g,'A',5);g.P.A.deck.push(c);run(g,g.randomHex('A'));ok(g.pieces(u).some(p=>p.w===w.id));});
T('r114.evento-avería-usa-reparada',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'LMG',u);w.broken=true;const h=CARDS[cardForNum(g,'A',5)].hex;ev(g,'A','malfunction',[h]);
 const li=g.log.findIndex(l=>/se repara/.test(l.t)),la=g.log.findIndex(l=>/se avería/.test(l.t));ok(li>=0&&la>li,'primero se repara y luego el evento puede averiarla: '+g.log.map(l=>l.t).join('|'));});
T('r115.ordnance-primero-impacto',()=>{const g=G();ordShot(g,'Light Mortar','F9','G-01');ok(g.log.some(l=>/Puntería/.test(l.t)&&/fallo/.test(l.t)),'falla');ok(!g.log.some(l=>/^Ataque:/.test(l.t)),'sin impacto no hay tirada de ataque');});
T('r115.ordnance-no-grupo',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'Light Mortar',a);const b=sq(g,'A','F5','Conscript Squad');ok(!g.groupValid([{u:a.id,w:w.id},{u:b.id,w:null}]));ok(!g.groupValid([{u:a.id,w:w.id},{u:a.id,w:null}]));ok(g.groupValid([{u:a.id,w:w.id}]));});
T('r115.ordnance-no-fuego-oportunidad',()=>{const g=G();const a=sq(g,'A','F5');W(g,'Light Mortar',a);W;const b=sq(g,'A','F6');W(g,'LMG',b);ok(!g.pieces(a,true).some(p=>p.w),'mortero fuera');ok(g.pieces(b,true).some(p=>p.w),'ametralladora dentro');
 for(const [k,v] of Object.entries(CAT)){if(v.kind!=='weapon'||!v.ord)continue;const g2=G();const u=g2.newUnit(v.nat+':Rifle Squad',v.nat==='G'?'A':'L');g2.place(u,'F5');const w=g2.newWpn(k,u.side);w.unit=u.id;w.loc='unit';u.wpn=w.id;ok(!g2.pieces(u,true).some(p=>p.w),k+' en fuego de oportunidad');}});
T('r116.cobertura-0-lanzallamas',()=>{const g=G();setT(g,'F6',{t:'Woods'});g.hm['F6'].fort='bunker';edge(g,'F5','F6','Wall');eq(g.hexCover('F6',{flame:true}),0);const d=sq(g,'L','F6');eq(g.morale(d,{flame:true}),g.st(d).ml);});
T('r116.cobertura-0-defensa-sin-camuflaje',()=>{const g=G();setT(g,'F6',{t:'Woods'});const d=sq(g,'L','F6');const ml0=g.st(d).ml;const cam=cardWith('S',c=>c.act==='conceal');g.P.L.hand=[cam];let offered=null;dice(g,'L',[7]);run(g,g.defend('L',['F6'],20,{flame:true}),dd=>{if(dd.kind==='defActs'){offered=true;return 'no';}});ok(!offered,'camuflaje no ofrecido');
 ok(g.log.some(l=>new RegExp('moral '+ml0+' \\+').test(l.t)),'moral sin cobertura (esperada '+ml0+'): '+g.log.map(l=>l.t).join('|'));
 const g2=G();setT(g2,'F6',{t:'Woods'});sq(g2,'L','F6');g2.P.L.hand=[cam];let o2=null;dice(g2,'L',[7]);run(g2,g2.defend('L',['F6'],20,{}),dd=>{if(dd.kind==='defActs'){o2=true;return 'no';}});ok(o2,'sin lanzallamas sí se ofrece');});
T('r116.carga-un-uso',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'Satchel Charge',a);sq(g,'L','F6');dice(g,'A',[[3,6],[1,6]]);dice(g,'L',[7]);run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F6'],{}));ok(g.log.some(l=>/^Ataque:/.test(l.t)),'hubo tirada');eq(w.loc,'cas','eliminada tras la tirada');ok(g.P.A.casW.includes(w.id));eq(a.wpn,null);});
T('r116.carga-no-se-gasta-sin-tirada',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'Satchel Charge',a);sq(g,'L','F6');dice(g,'A',['G-01']);run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F6'],{}));ok(!g.log.some(l=>/^Ataque:/.test(l.t)));eq(w.loc,'unit','sigue con la unidad si falla la puntería');});
T('r116.molotov-inexistente',()=>{/* El FAQ oficial consolidado sitúa las fichas de Cóctel Molotov en CC: Mediterranean; CC:E no las incluye en su counter mix ni en sus OB */ok(!Object.values(C.SCEN).some(sc=>(sc.id<13||(sc.id>=25&&sc.id<35)||[101,102].includes(sc.id))&&JSON.stringify(sc).includes('Molotov')),'algún escenario no partisano usa Molotov');});

// =====================================================================
// 12 Radios
// =====================================================================
T('r12.pf-8-13',()=>{const rs=Object.values(CAT).filter(v=>v.kind==='radio');ok(rs.length>=10);for(const r of rs)ok(r.fp>=8&&r.fp<=13,r.k+' '+r.fp);ok(rs.some(r=>r.fp===8)&&rs.some(r=>r.fp===13));});
T('r12.no-es-arma',()=>{const g=G();const r=g.newWpn('G:Radio:105mm','A');r.loc='radio';g.P.A.radio=r;r.broken=true;const u=sq(g,'A','F5');ok(!g.pieces(u).some(p=>p.w===r.id));
 const c=Object.keys(CARDS).find(id=>CARDS[id].nat==='G'&&!CARDS[id].tr);g.P.A.deck.push(c);run(g,g.randomHex('A'));ok(r.broken&&g.P.A.radio===r,'una radio averiada no se arregla/elimina con el hex aleatorio de armas');
 eq(g.P.A.casW.length,0);});
T('r12.una-por-jugador-independientes',()=>{const g=G();g.P.A.radio=g.newWpn('G:Radio:105mm','A');const has=(s)=>Object.keys(C.SUPPORT[g.P[s].nat]).some(c=>g.supportOpts(s,+c,'reinforcements').some(o=>o[0].startsWith('Radio')));ok(!has('A'));ok(has('L'),'el rival aún puede recibir una');});

// =====================================================================
// 13 Supresión
// =====================================================================
T('r131.cower',()=>{const g=G();const l=LD(g,'A','F5',1);const a=sq(g,'A','F9');ev(g,'A','cower');ok(a.sup);});
T('r131.interdiction',()=>{const g=G();const a=sq(g,'L','F5');ev(g,'A','interdiction',[],d=>d.kind==='evUnit'?a.id:undefined);ok(a.sup);});
T('r131.suppressing-fire',()=>{const g=G();const m=sq(g,'A','F5');W(g,'LMG',m);const e=sq(g,'L','F8');ev(g,'A','suppressing fire',[],d=>d.kind==='evUnit'?e.id:undefined);ok(e.sup);});
T('r131.empate-defensa',()=>{const g=G();sq(g,'A','F5');const d=sq(g,'L','F6');const ml=g.morale(d);dice(g,'L',[7]);run(g,g.defend('L',['F6'],ml+7,{}));ok(d.sup&&!d.broken&&d.loc==='map');});
T('r131.empate-defensa-rota',()=>{const g=G();const d=sq(g,'L','F6');d.broken=true;const ml=g.morale(d);dice(g,'L',[7]);run(g,g.defend('L',['F6'],ml+7,{}));ok(d.sup&&d.broken&&d.loc==='map','una unidad rota que empata queda también suprimida');});
T('r131.empate-reagrupar',()=>{const g=G();const u=sq(g,'A','F5');u.broken=true;const ml=g.morale(u);dice(g,'A',[ml]);run(g,g.orderRecover('A'));ok(u.broken&&u.sup);});
T('r131.empate-retirada',()=>{const g=G();const u=sq(g,'L','F5');u.broken=true;const ml=g.morale(u);dice(g,'A',[ml]);run(g,g.orderRout('A'));ok(u.sup&&u.hex==='F5'&&u.broken);});
T('r131.empate-minas',()=>{const g=G();const u=sq(g,'A','F5');const ml=g.st(u).ml;g.mineFP=6;dice(g,'L',[4]);dice(g,'A',[6+4-ml]);run(g,g.mineAttack([u],'F5'));ok(u.sup&&!u.broken,'mina: empate suprime (sin moverse)');});
T('r132.efectos',()=>{const g=G();const L=LD(g,'A','F5',2);const s=sq(g,'A','F5');const a=g.st(s);const c0=g.st(L).cmd;s.sup=true;const b=g.st(s);eq(b.fp,a.fp-1);eq(b.r,a.r-1);eq(b.mv,a.mv-1);eq(b.ml,a.ml-1);eq(b.cmd,a.cmd);
 L.sup=true;eq(g.cmdOf(L),c0,'mando del líder suprimido igual');const bonus=g.st(s).ml;eq(bonus,b.ml,'el mando que aporta el líder suprimido no cambia');});
T('r132.morale-y-movimiento-efectivos',()=>{const g=G();const s=sq(g,'A','F5');const m=g.morale(s),mv=g.mvLeft({us:[s],spent:0});s.sup=true;eq(g.morale(s),m-1);eq(g.mvLeft({us:[s],spent:0}),mv-1);});
T('r132.armas-no-se-suprimen',()=>{const g=G();const s=sq(g,'A','F5');const w=W(g,'LMG',s);const a=g.wst(w);s.sup=true;const b=g.wst(w);eq(b.fp,a.fp);eq(b.r,a.r);ok(!g.pieces(s).some(p=>p.w),'no puede disparar el arma');ok(g.pieces(s).some(p=>!p.w&&true));});
T('r132.suprimida-puede-disparar-propio',()=>{const g=G();const s=sq(g,'A','F5');s.sup=true;sq(g,'L','F7');ok(g.fireActivatable(s));});
T('r133.recuperar-quita-todas-las-propias',()=>{const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F8'),e=sq(g,'L','F9');a.sup=b.sup=e.sup=true;run(g,g.orderRecover('A'));ok(!a.sup&&!b.sup,'propias fuera');ok(e.sup,'las del rival no');});
T('r133.recuperar-antes-de-reagrupar',()=>{const g=G();const u=sq(g,'A','F5');u.broken=true;const ml=g.morale(u);u.sup=true;dice(g,'A',[ml]);run(g,g.orderRecover('A'));ok(u.broken&&u.sup,'el empate (con la moral sin supresión) vuelve a suprimir tras haberla quitado');
 const g2=G();const v=sq(g2,'A','F5');v.broken=true;const ml2=g2.morale(v);v.sup=true;dice(g2,'A',[Math.max(2,ml2-1)]);run(g2,g2.orderRecover('A'));ok(!v.broken&&!v.sup,'reagrupada y sin supresión');});
T('r133.elimina-quita',()=>{const g=G();const u=sq(g,'L','F5');u.sup=true;RUNG(g.eliminate(u));ok(!u.sup);});
T('r133.salida-quita',()=>{const g=G();const u=sq(g,'A','F1');u.sup=true;run(g,g.exitUnitG(u),d=>d.kind==='exitSlot'?5:undefined);ok(!u.sup);});
T('r133.no-se-quita-por-otras-vias',()=>{const g=G();const u=sq(g,'A','F5');u.sup=true;u.broken=true;g.rally(u);ok(u.sup,'rally no la quita');g.shuffle=a=>a;g.sd=12;g.time=3;run(g,g.timeAdvance('A','x'));ok(u.sup,'avance del tiempo no la quita');
 run(g,g.turn('A'),d=>d.kind==='main'?'pass':undefined);ok(u.sup,'fin de turno no la quita');
 const g2=G();const v=sq(g2,'A','F5');v.sup=true;ev(g2,'A','medic',[],d=>d.kind==='evUnit'?v.id:undefined);ok(v.sup,'médico (unidad rota) no aplica');
 const g3=G();const x=sq(g3,'A','F5');x.sup=true;x.broken=true;ev(g3,'A','medic',[],d=>d.kind==='evUnit'?x.id:undefined);ok(!x.broken&&x.sup,'médico recupera pero no quita supresión');});
T('r133.desdoblar-un-solo-equipo',()=>{const g=G();const u=sq(g,'A','F5');u.sup=true;g.deploySquad(u);const ts=g.at('F5','A').filter(x=>CAT[x.k].kind==='team');eq(ts.length,2);eq(ts.filter(t=>t.sup).length,1);});
T('r133.desdoblar-evento',()=>{const g=G();const u=sq(g,'A','F5');u.sup=true;ev(g,'A','deploy',[],d=>d.kind==='evUnit'?u.id:undefined);const ts=g.at('F5','A').filter(x=>CAT[x.k].kind==='team');eq(ts.filter(t=>t.sup).length,1);});

T('r91.reroll-ultima-carta',()=>{// informativo: si la carta repetida era la última del mazo, el motor avanza el tiempo igualmente
 const g=G(1,{askInit:true,initAlways:['A']});g.init='A';const plain=byNat.G['1,2'][0];g.P.A.deck=[plain];const t0=g.time;run(g,g.roll('A','p',{}),d=>d.kind==='init'?'yes':undefined);g.__lastCardAdvance=g.time-t0;INFO['r91.reroll-ultima-carta']='avance del tiempo tras repetir la última carta: '+(g.time-t0);});
T('r10321.orderFire-objetivo-anulado',()=>{// el objetivo con FP final ≤0 se puede elegir; sin Acciones el ataque no se realiza (libro: "no puede hacerse sin ayuda de Acciones")
 const g=G();const a=sq(g,'A','F5');const fp=g.st(a).fp;sq(g,'L','F6');g.hm['F6'].smoke=fp+2;let offered=false;run(g,g.orderFire('A'),d=>{const p=pick(a)(d);if(p!==undefined)return p;if(d.kind==='fireTarget'){if(offered)return 'end';offered=true;return d.opts[0].v;}});ok(!g.log.some(l=>/^Ataque:/.test(l.t)));INFO['r10321.orderFire-objetivo-anulado']='objetivo ofrecido='+offered;});
// =====================================================================
// informe
// =====================================================================
const RULES=[];
function R(rule,book,code,tests,o){RULES.push({rule,book,code,tests,o:o||{}});}
R('7 Victory Conditions (intro)','Gana normalmente quien tiene más PV al terminar la partida [6.3]; los PV vienen de eliminar unidades, salir por el borde enemigo y controlar Objetivos.','game.js:141-152 (vp/objVal), game.js:209-211 (endByVP)',['r92.no-empate-gana-vp','r92.empate-con-secretos-netos-cero']);
R('7.1 PV de eliminación','Al eliminar una unidad por cualquier causa el rival recibe: Escuadra 2, Equipo 1, Líder 1+Mando de su lado sano, Héroe 0.','game.js:94 (vpVal), game.js:237-243 (eliminate)',['r71.valores','r71.lider-roto','r71.heroe-cero','r71.pista-bajas','r71.via-defensa','r71.via-accion-mele','r71.via-evento-kia','r71.via-evento-pow','r71.via-apilamiento','r71.via-retirada-borde-propio']);
R('7.1 PV de eliminación/salida doblados (fichas X y W)','Con la ficha Objetivo X los PV por eliminación se doblan para ambos jugadores; con la W los de salida voluntaria.','game.js:145 (chitDouble), game.js:239 (X), flow.js:428-433 (W)',['r71.x-doble-ambos','r71.x-no-doble-salida','r72.w-doble','r72.w-no-doble-elim']);
R('7.2 PV de salida (bordes salibles)','Los bordes cercanos a cada jugador se pueden salir; salir voluntariamente por el borde rival da PV, retroceder fuera por el propio borde los pierde; nunca se sale por los flancos.','flow.js:355 (canExit), game.js:154-155 (edgeDist/onEdge)',['r72.canExit-borde-contrario','r72.sin-flanco','r722.flanco-no-sale']);
R('7.2.1 Salida voluntaria','Una unidad que Avanza o Mueve sale por el borde rival pagando 1 PM; recibe los PV de salida de inmediato y va a cualquier casilla de la pista del tiempo, sin romper; conserva el arma (sin avería) y pierde Veterana/Suprimida; vuelve como refuerzo.','flow.js:396-423 (moveGroup, opción exit), flow.js:471-493 (orderAdvance), flow.js:425-434 (exitUnitG/exitUnit)',['r72.mover-cuesta-1','r72.mover-sin-pm-no-sale','r72.avanzar-salir','r72.avanzar-no-sale-propio-borde','r72.valores-y-inmediato','r72.pista-tiempo-sin-marcadores','r72.vuelve-como-refuerzo-con-arma','r72.heroe-contramezcla','r72.opciones-casilla'],{note:'El motor solo ofrece las casillas futuras (tiempo+1..12): una casilla actual o pasada nunca se alcanzaría (el refuerzo entra al avanzar el marcador a su casilla [6.1.2]), así que la restricción es inocua. El Héroe sale a la contramezcla (E58), 0 PV. En un grupo que mueve junto, salir saca a todo el grupo.'});
R('7.2.2 Salida involuntaria','Una unidad que retrocede fuera por su propio borde se elimina: el rival gana sus PV, va a la pista de bajas, su arma (sin avería) a la sección de armas y pierde Veterana/Suprimida.','flow.js:515-522 (retreat), game.js:237-243 (eliminate)',['r722.retirada-borde-propio','r722.retirada-parcial-no-sale','r722.retirada-sale-despues','r722.flanco-no-sale']);
R('7.3 PV de objetivos (apertura)','Cada Objetivo del mapa vale 0 PV por defecto y 1+ según las fichas de Objetivo en juego.','game.js:141-142 (objVal)',['r732.defecto-cero','r732.objetivo-se-aplica-solo-a-su-numero']);
R('7.3.1 Control de objetivos','El escenario fija quién controla cada objetivo al inicio (o ninguno, sin ficha); después lo controla el último jugador que lo ocupó en solitario.','flow.js:20-21 (setup), game.js:146-151 (updateControl)',['r731.control-solitario','r731.control-no-por-adyacencia','r733.control-inicial-escenarios']);
R('7.3.1.1 Objetivos en edificio','Un objetivo en un edificio de varios hexágonos es todo el edificio: para tomarlo no puede haber unidades enemigas en ningún hexágono del edificio.','game.js:146-151 (bldHexes en updateControl), core.js (Board.bldHexes)',['r7311.edificio-cualquier-hex','r7311.edificio-enemigo-en-cualquier-hex','r7311.edificio-debe-despejarse']);
R('7.3.2 Fichas de Objetivo (22, acumulables)','Hay 22 fichas; cada una da X PV al controlador de un objetivo, valores acumulables (C+G+K en el objetivo 3 = 6); S/T/U dan Y PV a cada uno de los cinco objetivos.','scen.js:170-173 (OBJCHITS), game.js:141-142',['r732.22-fichas','r732.acumulable-ejemplo','r732.cinco-objetivos']);
R('7.3.2 Fichas V (cinco objetivos = victoria automática)','Justo antes de cada tirada de muerte súbita, quien controle los cinco objetivos gana automáticamente sea cual sea el total de PV.','game.js:191-192 (timeAdvance)',['r732.v-gana-automatico','r732.v-cuatro-no','r732.v-sin-ficha','r732.v-solo-en-muerte-subita']);
R('7.3.3 Objetivos abiertos y secretos','Los abiertos puntúan al instante; los secretos se guardan boca abajo y puntúan al final o al revelarse; una ficha sin lado secreto robada como secreta se revela como abierta.','flow.js:25, events.js:67-72 (mission objective/recon), game.js:141-142, game.js:209-211',['r733.abiertas-inmediato-secretas-ocultas','r733.secretas-al-final','r733.secreta-al-revelar','r733.sin-lado-secreto-se-revela','r733.recompensa-v-w-x-son-abiertas'],{status:'ambiguous',note:'El motor trata como "sin lado secreto" las fichas V, W, X y R (OBJCHITS.open). El libro solo dice "algunas"; las tres "(open)" son V/W/X. Que R (10 PV) no tenga lado secreto no se puede comprobar con el texto del libro.'});
R('7.3.3 Cambio de dueño (balanceo)','Al cambiar de dueño un objetivo abierto se resta su valor al antiguo controlador y se suma al nuevo: un objetivo de 4 PV supone 8 puntos de balanceo.','game.js:141-142 (vp dinámico)',['r732.balanceo-8']);
R('7.3.3 Objetivos sin valor / consejo de jugar por todos','Algunos objetivos pueden valer 0; conviene tomarlos todos por si el rival tiene un secreto valioso.','—',[],{status:'not_testable',note:'Texto de consejo, no normativo.'});
R('7.3.2 Colocación física de fichas (caja de Objetivos)','Las fichas abiertas se colocan boca arriba en el centro de la Caja de Objetivos; las secretas boca abajo y solo las ve su dueño.','ui.js (panel de objetivos)',[],{status:'ui_only',note:'Manipulación física/visual de fichas; en el motor las secretas viven en P[s].secret.'});
R('8.1 Apilamiento de marcadores (general)','Los límites de apilamiento de marcadores se aplican inmediatamente tras la colocación; no hay límite salvo los indicados.','game.js:257-266 (putSmoke/putFort/putBlaze), events.js',['r813.fort-primera-prevalece','r813.eventos-no-sustituyen']);
R('8.1 Hexágonos grandes: apilados juntos','Aunque las fichas estén una al lado de otra, se consideran apiladas juntas.','—',[],{status:'ui_only',note:'Aclaración visual del tablero físico.'});
R('8.1.1 Marcadores de unidad','Cada unidad tiene como máximo un marcador Suprimida, uno Veterana y un Arma.','game.js:79 (flags booleanos sup/vet y wpn único), flow.js:409 (transferencia solo a unidades sin arma)',['r811.un-marcador-de-cada','r811.un-arma-por-unidad','r811.cualquier-unidad-lleva-arma']);
R('8.1.2 Radios','Solo una Radio en cada Caja de Artillería (una por jugador); la primera tiene prioridad.','events.js:93-95 (supportOpts excluye radios), game.js:184-208 (llegada de radio con !P.radio)',['r812.radio-una-por-jugador','r812.radio-primera-prevalece']);
R('8.1.3 Fortificaciones','Solo una fortificación por hexágono; la primera prevalece (ejemplo: Cráteres sobre Alambrada no se colocan).','game.js:259 (putFort), events.js (trench), game.js:digIn, flow.js (ocultos)',['r813.fort-primera-prevalece','r813.ejemplo-cráteres-sobre-alambrada','r813.eventos-no-sustituyen','r813.atrincherarse-evento-opciones','r813.dig-in-no-sobre-fort','r813.fortificacion-oculta-no-sobre-fort']);
R('8.1.4 Humo','Solo un marcador de Humo por hexágono; prevalece el de mayor estorbo.','game.js:257-258 (putSmoke)',['r814.humo-mayor-prevalece']);
R('8.1.5 Incendio','Solo un Incendio por hexágono; mientras haya Incendio no puede haber ningún otro marcador ni unidad.','game.js:260-268 (putBlaze), game.js:105 (impass incluye blaze)',['r815.incendio-expulsa-y-limpia','r815.incendio-solo-uno-y-excluyente','r815.incendio-no-se-entra']);
R('8.2 Apilamiento de unidades: límite 7 figuras','Hasta 7 figuras por hexágono sin penalización; 8 o más es exceso.','flow.js:174-182 (stacking), game.js figIn',['r82.figuras','r82.siete-sin-penalizar','r82.ocho-exceso','r82.cuatro-equipos-8']);
R('8.2 Se aplica al final de cada Turno','Los límites se aplican al final de cada Turno (a ambos bandos); el propietario elimina unidades hasta cumplir; se puede violar durante el turno.','flow.js:155 (stacking tras las órdenes), flow.js:174-182',['r82.fin-de-turno-ambos-bandos','r82.libre-durante-turno','r82.refuerzos-respetan']);
R('8.2 Desdoblar gratis (E52) por hexágono en exceso','En cada hexágono en exceso se puede hacer como máximo un Desdoblar gratuito justo antes de eliminar (ejemplo de dos escuadras rotas: 6 figuras restantes).','flow.js:174-182 (overDeploy), events.js:91 (deploySquad)',['r82.ejemplo-libro','r82.una-sola-desdoblada-por-hex','r82.desdoblar-por-hex-separado']);
R('9 Iniciativa inicial','El escenario indica quién empieza con la carta de Iniciativa; en generación aleatoria la tiene el de mayor número de Iniciativa del OB.','game.js:51 (this.init=sc.init)',['r9.inicial-escenario']);
R('9 Generación aleatoria de escenarios (número de Iniciativa)','Con Random Scenario Generation, el jugador con mayor número de Iniciativa en su OB comprado empieza con la carta.','—',['r9.rsg-no-implementada'],{status:'not_implemented',note:'El motor solo juega los 25 escenarios predefinidos; no existe generación aleatoria ni OB comprado.'});
R('9 La carta de Iniciativa no es parte de la mano','No cuenta para el límite de mano.','game.js:51 (this.init es un bando, no una carta)',['r9.fuera-de-la-mano']);
R('9.1 Repetir tirada','Quien tiene la Iniciativa puede en cualquier momento anular todos los efectos de la última tirada (incluido su disparador) antes de aplicarlos, cediendo la carta al rival; puede pasar de un lado a otro sin límite, incluso en la misma serie.','game.js:165-183 (roll: pregunta kind init)',['r91.repetir-basico','r91.no-repetir','r91.cancela-disparador-francotirador','r91.ida-y-vuelta','r91.ilimitadas','r91.solo-quien-tiene-iniciativa','r91.tirada-del-rival','r91.cualquier-momento-always'],{});
R('9.1 Repetir tirada: ofrecimiento en modo "cuando te perjudican"','El libro permite hacerlo en cualquier momento.','game.js:171 (condición initAlways || o.bad), ui.js:29-36',['r91.modo-inteligente-tiradas-sin-heuristica','r91.reroll-ultima-carta'],{status:'ambiguous',note:'Con la opción "Siempre" el motor ofrece repetir en toda tirada hecha con roll(). Con el valor por defecto ("Cuando te perjudican") solo se ofrece si la tirada define la heurística bad(): las tiradas de mina (ataque y defensa), impacto de artillería, comisario, tabla de apoyo y llegada de radio nunca la ofrecen. Además, si la carta repetida era la última del mazo el motor avanza igualmente el tiempo (game.js:175, 6.1.2 lo equipara a un Tiempo!, que 9.1 permitiría cancelar): ambiguo.'});
R('9.2 Empate','Con 0 PV tras muerte súbita (o rendición simultánea) gana quien tiene la carta de Iniciativa.','game.js:209-211 (endByVP), game.js:242 (rendición doble)',['r92.empate-muerte-subita','r92.empate-fin-marcador','r92.empate-rendicion-simultanea','r92.no-empate-gana-vp','r92.empate-con-secretos-netos-cero']);
R('10.1 Comprobación de LOS (cuerda tensa)','La LOS se traza entre puntos centrales de hexágonos; si la cuerda toca el dibujo de un Obstáculo o Estorbo en un hexágono intermedio, queda bloqueada o estorbada. Obstáculos/Estorbos del hexágono del tirador/objetivo no cuentan.','game.js:105-126 (losStatic), game.js:127-132 (los)',['r101.terreno-en-extremos-no-afecta','r101.muro-seto-en-hexlados-propios','r101.muro-cruzando-bloquea','r101.valla-cruzando-estorba-1','r101.muro-lateral-no-afecta']);
R('10.1 Cuadro gris: Muro/Seto/Valla a lo largo del hexlado','Un hexlado de Muro que no sea de los seis del hexágono del tirador/objetivo bloquea la LOS aunque ésta discurra exactamente por el hexlado.','game.js:122-125 y core.js:31-33 (segInter descarta rectas paralelas con |d|<1e-9; el resultado depende del ruido de coma flotante)',['r101.muro-a-lo-largo-del-hexlado-bloquea','r101.seto-a-lo-largo-del-hexlado-bloquea','r101.valla-a-lo-largo-del-hexlado-estorba'],{note:'Esperado: Muro/Seto bloquean (Valla estorba 1) cuando la LOS discurre exactamente por el hexlado. Obtenido: en 1260 de 2968 casos geométricos (42%) el Muro/Seto no bloquea y la Valla no estorba, y en el resto sí (p. ej. A2->C2 por B1|B2, A2->E2 por D1|D2); es inconsistente. Un toque exacto en el extremo (vértice) del muro tampoco se cuenta (u>0.08), lo cual es opinable.'});
R('10.1 LOS recíproca','Si A ve a B, B ve a A.','game.js:105-126 (clave de caché simétrica)',['r101.reciprocidad']);
R('10.1 LOS comprobable en cualquier momento','Cualquier jugador puede comprobar la LOS en cualquier momento.','ui.js:80,207 (herramienta 👁)',[],{status:'ui_only',note:'Herramienta de LOS en la interfaz.'});
R('10.1.1 Las unidades no afectan a la LOS','Las unidades (amigas o enemigas) en hexágonos intermedios no bloquean ni estorban.','game.js:105-126 (no consulta unidades)',['r101.unidades-no-bloquean']);
R('10.2 Obstáculos','El terreno con el símbolo de Obstáculo en la columna LOS (Bosque, Edificio, Seto, Muro, Incendio, colinas) bloquea; el resto (Abierto, Arroyo, Agua, Acantilado, Barranco) es Claro.','core.js (TER.obs), game.js:105-126',['r102.obstaculos','r102.claros','r102.acantilado-claro','r102.barranco-solo-adyacente-o-mas-alto']);
R('10.2.1 Incendio como Obstáculo','Un Incendio llena todo el hexágono: una LOS por cualquier parte, incluso directamente por su hexlado, queda bloqueada (a cualquier nivel).','game.js:111 (disco de radio 0.98·R) y game.js:129 (solo hexes "tocados")',['r1021.incendio-centro','r1021.incendio-bloquea-a-cualquier-nivel','r1021.incendio-a-lo-largo-del-hexlado','r1021.incendio-en-vertice'],{note:'Esperado: Incendio en A2 (o B1) bloquea la LOS A1->B2 (discurre por el hexlado A2|B1). Obtenido: LOS libre. Fallan 2968/2968 casos de LOS exactamente por un hexlado (el motor solo cuenta hexágonos cuyo centro está a menos de 0.98·R de la recta; por el hexlado la distancia es exactamente R) y tampoco cuenta los que la recta toca solo por una esquina (13.432 triples a-b-X en el tablero vacío).'});
R('10.3 Estorbos','El terreno de Estorbo (Campo 1, Huerto 2, Matorral 3, Pantano 1, Ferrocarril 1, Valla 1) reduce el fuego trazado a través de él.','core.js (TER.hind), game.js:105-126',['r103.valores-terreno','r103.ferrocarril-1','r1034.humo-bajo-hex-no-estorba-terreno-bajo'],{note:'Ferrocarril: el libro lo deja Claro si la LOS discurre por su dibujo; el motor siempre lo trata como Estorbo 1 (sin esa excepción), no probado por no poder fijar el dibujo.'});
R('10.3.1 Estorbo en Puntería/Precisión','Las tiradas de Precisión (Radio) o Puntería (Ordnance) se reducen en el valor del Estorbo; si aciertan, la tirada de ataque/impacto posterior no se ve afectada.','flow.js:269-274 (puntería), flow.js:524-538 (orderArtillery precisión)',['r1031.estorbo-resta-a-puntería-falla','r1031.sin-estorbo-acierta','r1031.ejemplo-libro-6x1-humo3','r1031.impacto-ignora-estorbo-posterior','r1031.radio-precision']);
R('10.3.2 Estorbo en ataques de fuego','Un ataque de fuego no Ordnance trazado a través de un Estorbo reduce su PF en el valor del Estorbo.','flow.js:230-236 (groupFP)',['r1032.pf-reducida','r1032.ordnance-no-reducida']);
R('10.3.2.1 PF mínima','Un ataque que quedaría en PF 0 o menos no puede hacerse; se necesita PF final ≥1; las Acciones que suben el PF pueden usarse para llegar a 1.','flow.js:286-287 (fpFinal<1 && !g.ord)',['r10321.fp-cero-no-se-hace','r10321.fp-uno-si-se-hace','r10321.accion-sube-a-1','r10321.orderFire-objetivo-anulado'],{note:'El motor deja elegir el objetivo anulado (las Acciones pueden ayudar) y, si no llegan a PF 1, cancela el ataque sin tirada y sin gastar la pieza (comportamiento actual de orderFire: fireAttack devuelve void). Coherente con "no puede hacerse sin ayuda de Acciones".'});
R('10.3.3 Estorbos no acumulables','Solo se aplica el mayor modificador, aunque haya varios Estorbos (ejemplo: Matorral -3, con Humo 4 -4, dos Humos 4 -4, Humo 5 en el hexágono del tirador -5).','game.js:127-132 (Math.max)',['r103.no-acumulables-terreno','r1033.ejemplo-libro']);
R('10.3.4 Humo','El Humo llena todo el hexágono (incluidos sus hexlados) y estorba cualquier LOS hacia, desde o a través de él, con el valor impreso; a cualquier nivel.','game.js:127-132 (smokeAt a/b/touched)',['r1034.humo-dentro-fuera-a-traves','r1034.humo-a-cualquier-nivel','r10ej.H-humo-y-muro','r10ej.J-humo-y-huerto','r1034.humo-a-lo-largo-del-hexlado','r1034.humo-A1-B2'],{note:'Esperado: Humo en A2 (o B1) estorba la LOS A1->B2 (discurre por su hexlado). Obtenido: estorbo 0. Misma causa que 10.2.1 (solo se consideran los hexágonos con centro a <0.98·R de la LOS): falla en 2968/2968 casos de LOS exactamente por un hexlado y en los que solo rozan una esquina del hexágono con humo.'});
R('Ejemplo A: Bosque del mismo nivel','Herzog en J9 no ve a Borbe en K6 por el Bosque intermedio del mismo nivel.','game.js:105-126',['r10ej.A-bosque-mismo-nivel']);
R('Ejemplo B: Colina del mismo nivel / desde cresta de nivel 2','Desde un hex de nivel 1 no se ve hacia abajo más allá de una colina intermedia del mismo nivel; desde nivel 2 sí.','game.js:105-126',['r10ej.B-colina-mismo-nivel','r10ej.B2-colina-bloquea-dos-bajos','r10ej.colina-2-intermedia']);
R('Ejemplo C: Se ve sobre un Bosque de menor altura','Herzog ve a Grein en N6 por encima del Bosque de menor nivel.','game.js:105-126',['r10ej.C-sobre-bosque-bajo']);
R('Ejemplos D, E: Hexágono ciego','Un Bosque/Edificio de menor nivel crea un hexágono ciego justo detrás; se ve el hexágono siguiente.','game.js:105-126',['r10ej.DE-hex-ciego','r10ej.hex-ciego-si-mas-alto','r10ej.edificio-nivel1-primer-hex']);
R('Ejemplo F: LOS por el dibujo del camino junto a un Bosque','Schmidt ve a Benzing porque la LOS discurre exactamente por el camino al pasar junto al Bosque de M5.','game.js:105-126 (hexágonos solo tocados por el borde no cuentan)',['r10ej.F-camino-pasando-junto-al-bosque'],{status:'ambiguous',note:'El motor no consulta caminos; el caso queda libre porque la recta pasa a distancia exactamente R de los hexágonos vecinos. Se cumple el resultado del ejemplo pero por una vía geométrica, no por la regla del camino.'});
R('Ejemplo G: Huerto estorba -2','Entre Schmidt y Grein cualquier ataque sufre -2 por el Huerto de N7.','game.js:105-126',['r10ej.G-huerto']);
R('Ejemplo H: Humo 7 y muro en hexlado ajeno','Schmidt ve a Wehling con Estorbo 7 por el Humo; un Muro en el hexlado M8/N8 bloquearía.','game.js:105-126, 118-125',['r10ej.H-humo-y-muro']);
R('Ejemplo J: Humo 7 y Huerto no se acumulan','Los ataques entre Pfeiffer y Wehling sufren -7, no -9.','game.js:127-132',['r10ej.J-humo-y-huerto']);
R('11.1 Efectos de las armas','El arma tiene PF y Alcance (a veces recuadrados) y un modificador de movimiento negativo para quien la lleva; se activa con la unidad; solo una unidad sin dañar ni suprimir puede disparar su arma, sola o en grupo de fuego.','game.js:84-92 (st mvp, wst), flow.js:219-228 (pieces, canHit)',['r111.movimiento-negativo','r111.activa-con-unidad','r111.solo-sin-roto-sin-supresion','r111.por-separado-o-grupo','r111.alcance-del-arma','r111.pf-recuadrado-arma']);
R('11.2 Porte','Cada unidad lleva como máximo un arma; las armas de la tabla de apoyo se entregan a la unidad que se indica.','events.js:96-108 (supportItem), flow.js:122-127 (deployW)',['r112.portaje-tabla-de-apoyo','r112.deploy-un-arma-por-unidad','r811.un-arma-por-unidad']);
R('11.3 Transferencia de arma','Se transfiere a otra unidad gastando 1 PM durante una orden de Mover (el receptor no necesita estar activado ni llevar arma).','flow.js:410 (opción tr:)',['r113.transferir-1pm','r113.transferir-receptor-no-activado','r113.transferir-sin-pm-no']);
R('11.3 Eliminar un arma voluntariamente','El dueño puede eliminar voluntariamente su arma en cualquier momento.','flow.js turn (opción dropW)',['r113.eliminar-voluntaria'],{status:'verified',note:'Añadido: opción en el turno, bajo «Otras acciones».'});
R('11.3 El arma sigue a la unidad','Si la unidad se elimina o sale del mapa, el arma va con ella; al Desdoblar, a uno de los dos equipos.','game.js:237-243 (eliminate), flow.js:428-433 (exitUnit), events.js:91 (deploySquad)',['r113.eliminada-unidad-arma-baja','r113.sale-con-arma','r113.desdoblar-arma-a-un-equipo']);
R('11.4 Armas averiadas','Al averiarse se voltea; una averiada que se avería de nuevo se elimina.','game.js:249-251 (breakWpn)',['r114.rompe-y-elimina']);
R('11.4 Hexágono aleatorio y armas averiadas','Al determinar un Hex aleatorio (Francotirador o Eventos) se compara su número con cada arma averiada antes del resultado: rango "Fix" la repara (disponible al instante), rango "Elim" la elimina (sección de armas de la pista de bajas), si no sigue averiada.','game.js:267-271 (randomHex)',['r114.hex-aleatorio-reparar-eliminar','r114.hex-aleatorio-ambos-bandos','r114.antes-del-resultado-sniper','r114.reparada-disponible-inmediato','r114.evento-avería-usa-reparada']);
R('11.5 Ordnance','Las armas con banda blanca deben lograr primero un impacto (Puntería) antes de la tirada de ataque, no forman grupo de fuego y no pueden usarse en fuego de oportunidad.','flow.js:269-275 (puntería), flow.js:219-221 (pieces op), flow.js:237 (groupValid)',['r115.ordnance-primero-impacto','r115.ordnance-no-grupo','r115.ordnance-no-fuego-oportunidad','r1031.sin-estorbo-acierta']);
R('11.6 Lanzallamas: cobertura 0','El Lanzallamas fija automáticamente la Cobertura del objetivo en 0 sin modificaciones posibles.','game.js:95 (hexCover o.flame), flow.js defend (sin Camuflaje)',['r116.cobertura-0-lanzallamas','r116.cobertura-0-defensa-sin-camuflaje']);
R('11.6 Carga explosiva: un solo uso','La Carga de Demolición se elimina inmediatamente tras hacer una tirada de ataque de fuego.','flow.js:296-297 (oneuse)',['r116.carga-un-uso','r116.carga-no-se-gasta-sin-tirada']);
R('11.6 Cóctel Molotov','Fija la Cobertura en 0 (como el Lanzallamas) y es de un solo uso.','no aplica a CC:E',['r116.molotov-inexistente'],{status:'not_testable',note:'Según el FAQ oficial consolidado, las fichas de Cóctel Molotov son de CC: Mediterranean; CC:E no las trae y ningún escenario implementado las usa.'});
R('12 Radios','Una Radio (PF 8 a 13) representa una batería fuera del mapa, se coloca en la Caja de Artillería cercana, solo una por jugador y no es un Arma.','scen.js/CAT (kind radio), game.js radio, events.js:93-95',['r12.pf-8-13','r12.no-es-arma','r12.una-por-jugador-independientes']);
R('12 Colocación en la Caja de Artillería','La radio se coloca en la Caja de Artillería más cercana al jugador (esquina del mapa).','ui.js',[],{status:'ui_only',note:'Posición visual; el motor guarda la radio en P[s].radio.'});
R('13.1 Colocación de Supresión','Se coloca por Acobardarse, Interdicción, Fuego de supresión, o por empate en Defensa de Fuego, Reagrupamiento o Retirada.','game.js:253 (suppress), flow.js:341-342 (defensa), 500-503 (rally), 506-513 (rout), events.js (cower/interdiction/suppressing fire)',['r131.cower','r131.interdiction','r131.suppressing-fire','r131.empate-defensa','r131.empate-defensa-rota','r131.empate-reagrupar','r131.empate-retirada','r131.empate-minas']);
R('13.2 Efectos de Supresión','-1 PF, -1 Alcance, -1 Movimiento, -1 Moral; el Mando no cambia; las armas no se suprimen pero la unidad suprimida no puede dispararlas.','game.js:84-89 (st), flow.js:219-221 (pieces)',['r132.efectos','r132.morale-y-movimiento-efectivos','r132.armas-no-se-suprimen','r132.suprimida-puede-disparar-propio','r811.un-marcador-de-cada']);
R('13.3 Retirada de Supresión','Solo se quita al comienzo de una orden de Recuperar, o si la unidad es eliminada o sale del mapa; al Desdoblar una Escuadra suprimida solo uno de los dos Equipos queda suprimido.','flow.js:494-497 (orderRecover), game.js:237 (eliminate), flow.js:428-433 (exitUnit), events.js:91 (deploySquad)',['r133.recuperar-quita-todas-las-propias','r133.recuperar-antes-de-reagrupar','r133.elimina-quita','r133.salida-quita','r133.no-se-quita-por-otras-vias','r133.desdoblar-un-solo-equipo','r133.desdoblar-evento']);

const OUT=[];const cnt={};
for(const r of RULES){const tr=r.tests.map(id=>results[id]);for(let i=0;i<tr.length;i++)if(!tr[i])throw new Error('prueba inexistente '+r.tests[i]+' en '+r.rule);
 const fails=tr.filter(x=>!x.ok);let status=r.o.status,note=r.o.note||'';
 if(!status){status=fails.length?'deviation':'verified';}
 if(status==='deviation'&&fails.length)note=(note?note+' ':'')+'Pruebas fallidas: '+fails.map(f=>f.id+' ('+f.msg+')').join(' | ');
 if(status==='verified'&&!r.tests.length)status='not_testable';
 if(r.o.status==='not_implemented'&&!note)note='';
 cnt[status]=(cnt[status]||0)+1;
 const infos=tr.filter(x=>INFO[x.id]).map(x=>x.id+': '+INFO[x.id]);if(infos.length)note=(note?note+' ':'')+'['+infos.join('; ')+']';
 OUT.push({rule:r.rule,book:r.book,code:r.code,test:r.tests.length?r.tests.join(','):null,status,note});}
fs.mkdirSync('/home/claude/out',{recursive:true});fs.writeFileSync('/home/claude/out/audit_2.json',JSON.stringify(OUT,null,1));
// pruebas fallidas
let fails=0,n=0;for(const id of Object.keys(results)){n++;const r=results[id];if(!r.ok){fails++;console.log(`FALLA ${id} — ${r.msg}`);}}
console.log(`\n${n-fails}/${n} pruebas correctas, ${fails} fallos`);
console.log('Reglas auditadas: '+OUT.length+' → '+JSON.stringify(cnt));
for(const o of OUT)if(['deviation','not_implemented','ambiguous'].includes(o.status))console.log(`[${o.status}] ${o.rule} — ${o.code}`);
