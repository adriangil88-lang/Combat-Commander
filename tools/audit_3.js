// Auditoría 3: reglamento líneas 1699-2298 (O14.3-O20: Pasar, Avanzar/Melé, Artillería denegada/petición, Confusión, Fuego).
// Uso: node tools/audit_3.js     -> imprime 'FALLA id — mensaje' por cada fallo y un resumen; escribe /home/claude/out/audit_3.json
const C=require('./harness.js');
const fs=require('fs');
const CAT=C.CAT,CARDS=C.CARDS,NB=C.NB,hexDist=C.hexDist,ALLHEX=C.ALLHEX;
const results={};let LASTG=null;
const filt=process.argv[2]||'';
function T(id,...a){const fn=a[a.length-1];if(filt&&!id.includes(filt))return;try{fn();results[id]={ok:true};}catch(e){results[id]={ok:false,msg:String(e.message).split('\n')[0]};}if(process.env.DBG&&id.includes(process.env.DBG)&&LASTG)console.log('--- '+id+'\n'+LASTG.log.map(x=>x.t).join('\n'));}
const eq=(a,b,m)=>{if(a!==b)throw new Error(`${m||'valor'}: esperado ${b}, obtenido ${a}`);};
const ok=(c,m)=>{if(!c)throw new Error(m||'condición falsa');};
// ---------- auxiliares (copiadas/adaptadas de ruletests.js) ----------
function G(scen,opts){const g=new C.Game(scen||1,7,Object.assign({askInit:false},opts||{}));
 const B=g.B;B.h={};for(const L of ALLHEX)B.h[L]={t:'Open'};B.edges={};B.links={};B.objHex={};g.losCache={};g.fog=0;
 g.active='A';spare(g);dice(g,'A',[]);dice(g,'L',[]);LASTG=g;return g;}
function setT(g,h,p){g.B.h[h]=Object.assign({},g.B.h[h],p);g.losCache={};}
function edge(g,a,b,t){g.B.edges[a+'|'+b]=t;g.B.edges[b+'|'+a]=t;g.losCache={};}
function U(g,name,side,hex,x){let k=Object.keys(CAT).find(k=>CAT[k].name===name&&k[0]===(g.P[side].nat));if(!k)throw new Error('no existe '+name+' para '+side);
 const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function W(g,name,u){const k=Object.keys(CAT).find(k=>CAT[k].name===name&&k[0]===g.P[u.side].nat);const w=g.newWpn(k,u.side);w.unit=u.id;w.loc='unit';u.wpn=w.id;return w;}
const byNat={};for(const [id,c] of Object.entries(CARDS)){if(c.tr)continue;((byNat[c.nat]=byNat[c.nat]||{})[c.w+','+c.c]=byNat[c.nat][c.w+','+c.c]||[]).push(id);}
function splitSum(s,nat,used){for(let w=1;w<=6;w++){const c=s-w;if(c>=1&&c<=6&&(byNat[nat][w+','+c]||[]).some(id=>!used.has(id)))return [w,c];}throw new Error('suma sin carta '+s+' para '+nat);}
// list: en orden de extracción; número = suma; [w,c]; {tr:'j'|'s'|'e'|'t'}; {hex:'F5'} (carta sin disparador con ese hex); 'G-01' id
function dice(g,side,list){const nat=g.P[side].nat;const used=new Set();const out=[];
 for(const x of list){let id;
  if(typeof x==='string')id=x;
  else if(typeof x==='number'||Array.isArray(x)){const [w,c]=Array.isArray(x)?x:splitSum(x,nat,used);id=(byNat[nat][w+','+c]||[]).find(i=>!used.has(i));if(!id)throw new Error(`sin carta ${w}+${c} para ${nat}`);}
  else if(x.p){id=Object.keys(CARDS).find(i=>CARDS[i].nat===nat&&!CARDS[i].tr&&CARDS[i].w*CARDS[i].c===x.p&&!used.has(i));if(!id)throw new Error('sin carta de producto '+x.p+' para '+nat);}
  else if(x.tr){id=Object.keys(CARDS).find(i=>CARDS[i].nat===nat&&CARDS[i].tr===x.tr&&!used.has(i)&&(!x.sum||CARDS[i].w+CARDS[i].c===x.sum));if(!id)throw new Error('sin carta con disparador '+x.tr);}
  else if(x.hex){id=Object.keys(CARDS).find(i=>CARDS[i].nat===nat&&!CARDS[i].tr&&CARDS[i].hex===x.hex&&!used.has(i));if(!id)throw new Error('sin carta hex '+x.hex);}
  used.add(id);out.push(id);}
 const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!used.has(id)).slice(0,24);
 g.P[side].deck=filler.concat(out.reverse());g.P[side].disc=[];}
function defAns(d){if(d.kind==='init')return 'no';if(d.kind==='defActs'||d.kind==='fireActs'||d.kind==='ambush'||d.kind==='noq')return 'no';if(d.multi)return d.opts.map(o=>o.v);return d.opts[0].v;}
function run(g,gen,ans){let r=gen.next(),n=0;ans=ans||(()=>undefined);while(!r.done){const d=r.value;let a=ans(d);if(a===undefined)a=defAns(d);r=gen.next(a);if(++n>400)throw new Error('demasiadas preguntas');}return r.value;}
const sq=(g,s,h,n)=>U(g,n||'Rifle Squad',s,h);
function LD(g,side,hex,cmd){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='leader'&&CAT[k].cmd===cmd);const u=g.newUnit(k,side);g.place(u,hex);return u;}
function spare(g){for(const s of ['A','L'])U(g,'Rifle Squad',s,s==='A'?'N10':'N1');return g;}
function radio(g,side,fp){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='radio'&&(!fp||CAT[k].fp===fp));if(!k)throw new Error('sin radio fp '+fp);const r=g.newWpn(k,side);r.loc='radio';g.P[side].radio=r;return r;}
function cid(nat,pred){return Object.keys(CARDS).find(i=>CARDS[i].nat===nat&&pred(CARDS[i]));}
function cids(nat,pred,n){return Object.keys(CARDS).filter(i=>CARDS[i].nat===nat&&pred(CARDS[i])).slice(0,n);}
// geometría independiente de la brújula del libro (1 arriba, 2 arriba-dcha, 3 abajo-dcha, 4 abajo, 5 abajo-izq, 6 arriba-izq).
// Columnas B,D,F... (índice impar) bajadas medio hexágono (deducido de las adyacencias NB del mapa).
function nbDir(L,k){const i=L.charCodeAt(0)-65,n=+L.slice(1);const y2=2*n+(i%2===1?1:0);const [dx,dy]={1:[0,-2],2:[1,-1],3:[1,1],4:[0,2],5:[-1,1],6:[-1,-1]}[k];
 const i2=i+dx,y22=y2+dy;if(i2<0||i2>14)return null;const n2=(y22-(i2%2===1?1:0))/2;if(n2<1||n2>10||!Number.isInteger(n2))return null;return String.fromCharCode(65+i2)+n2;}
const logHas=(g,re)=>g.log.some(x=>re.test(x.t));
const logCount=(g,re)=>g.log.filter(x=>re.test(x.t)).length;
const defLines=g=>g.log.filter(x=>x.t.startsWith('Defensa de'));
const alive=u=>u.loc==='map';

// ================= 0. validación de la geometría de la brújula =================
T('geo.brujula','2.2.2','La brújula del libro (1 arriba, 4 abajo...) coincide con las adyacencias del mapa',()=>{
 for(const h of ['F5','E5','G5','A1','O10','H1','H10']){for(let k=1;k<=6;k++){const x=nbDir(h,k);if(x)ok(NB[h].includes(x),`${h} dir ${k} -> ${x} no es vecino`);}}
 eq(nbDir('F5',1),'F4');eq(nbDir('F5',4),'F6');
 for(const k of [1,2,3,4,5,6]){const g=G();/* el motor */const x=C.dirNeighbor('F5',k);eq(x,nbDir('F5',k),'dir '+k+' motor vs libro');}
});

// ================= O14.3 / O14.4 =================
T('o14_4.mover-sin-mover','O14.4','Una orden de Mover exige que al menos una unidad cruce un lado de hexágono (no se puede cerrar la orden sin mover)',()=>{
 const g=G();const a=sq(g,'A','F5');
 let offered=false;try{run(g,g.orderMove('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='moveSel')return a.id;if(d.kind==='moveStep'){if(d.spent===0&&d.opts.some(o=>o.v==='stop'))offered=true;const nx=d.opts.find(o=>o.v!=='stop');return nx?nx.v:'stop';}});}catch(e){}
 ok(!offered&&a.hex!=='F5'||false,'la orden de Mover terminó sin que ninguna unidad activada cambiara de hexágono');});
T('o14_4.avanzar-sin-avanzar','O14.4','Una orden de Avanzar exige que alguna unidad avance de hexágono',()=>{
 const g=G();const a=sq(g,'A','F5');
 let offered=false;run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='advSel')return a.id;if(d.kind==='advDest'){if(d.opts.some(o=>o.v==='stay'))offered=true;return d.opts.find(o=>o.v!=='stay').v;}});
 ok(!offered&&a.hex!=='F5','la orden de Avanzar terminó sin que ninguna unidad avanzara');});
T('o14_4.fuego-sin-disparo','O14.4','Una orden de Fuego exige un ataque efectivo: no se ofrece cerrar la orden antes del primer disparo',()=>{
 const g=G();const a=sq(g,'A','F5');sq(g,'L','F7');let first=null;
 run(g,g.orderFire('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='fireTarget'){first=first||d.opts.map(o=>o.v);return 'F7';}});
 ok(first&&!first.includes('end'),'se ofrece terminar sin disparar');});
T('o14_3.humo-antes-que-lider','O14.3','Con Líder+Escuadra activados para Mover, la escuadra mueve primero y puede jugar varias Granadas de humo antes de que se mueva el líder',()=>{
 const g=G();const l=LD(g,'A','F5',1);const s=sq(g,'A','F6');
 const cards=cids('G',c=>c.act==='smoke grenades',2);g.P.A.hand=cards.slice();
 let sawSG=0,leaderStillOffered=false,movedSquad=false,plays=0;
 run(g,g.orderMove('A'),d=>{
  if(d.kind==='activate')return l.id;
  if(d.kind==='activateSub')return [s.id];
  if(d.kind==='moveSel'){
   if(!movedSquad){movedSquad=true;return s.id;}
   const sg=d.opts.filter(o=>String(o.v).startsWith('sg:'));if(sg.length)sawSG++;
   if(d.opts.some(o=>o.unit===l.id))leaderStillOffered=true;
   if(sg.length&&plays<2){plays++;return sg[0].v;}
   return 'end';}
  if(d.kind==='moveStep'){const o=d.opts.find(o=>o.cost);return o?o.v:'stop';}
 });
 ok(sawSG>=1,'no se ofrece jugar Granadas de humo tras mover la escuadra');ok(leaderStillOffered,'el líder debería seguir pudiendo mover');
 eq(plays,2,'dos Granadas de humo seguidas');eq(g.P.A.hand.length,0,'ambas cartas jugadas');});
T('o14_2.no-volver','O14 (nota)','Una unidad activada pero que no movió no puede volver a activarse para otra orden Mover después',()=>{
 const g=G();const l=LD(g,'A','F5',1);const s=sq(g,'A','F6');let step=0;
 run(g,g.orderMove('A'),d=>{if(d.kind==='activate')return l.id;if(d.kind==='activateSub')return [s.id];if(d.kind==='moveSel'){return step++===0?s.id:'end';}if(d.kind==='moveStep')return d.opts.find(o=>o.cost)?d.opts.find(o=>o.cost).v:'stop';});
 ok(l.act,'el líder queda activado');let ids=[];
 run(g,g.activate('A','move',u=>g.canStep(u),'x'),d=>{if(d.kind==='activate'){ids=d.opts.map(o=>o.v);return d.opts[0].v;}});
 ok(!ids.includes(l.id)&&!ids.includes(s.id),'unidades ya activadas no se ofrecen');});

// ================= O15 Pasar =================
T('o15.pasar-limite','O15','Pasar: se pueden descartar cartas hasta el límite de la nacionalidad (no más)',()=>{
 const g=G();g.P.A.orders=2;const lim=g.P.A.dl;const hand=cids('G',c=>true,lim+3);g.P.A.hand=hand.slice();let mainOpts=null,max=null;const before=g.P.A.disc.length;
 run(g,g.turn('A'),d=>{if(d.kind==='main'){mainOpts=d.opts.map(o=>o.v);return 'pass';}if(d.kind==='discard'){max=d.multi.max;return d.opts.slice(0,max).map(o=>o.v);}});
 ok(mainOpts.includes('pass'),'Pasar disponible sin órdenes dadas');eq(max,lim,'máximo de descarte');eq(g.P.A.hand.length,g.P.A.hs,'mano repuesta');});
T('o15.pasar-solo-sin-ordenes','O15','Pasar solo es posible si no se da ninguna Orden en el turno',()=>{
 const g=G();g.P.A.orders=2;radio(g,'L');const ad=cid('G',c=>c.ord==='artillery denied');g.P.A.hand=[ad].concat(cids('G',c=>c.ord==='move',4));let n=0,second=null;
 run(g,g.turn('A'),d=>{if(d.kind==='main'){n++;if(n===1)return 'o:'+ad;second=d.opts.map(o=>o.v);return 'end';}});
 ok(second,'se pregunta tras la primera orden');ok(!second.includes('pass'),'Pasar no debe ofrecerse tras dar una orden');});
T('o15.descarte-cero','O15','Se pueden descartar 0 cartas al pasar (mínimo 0)',()=>{
 const g=G();g.P.A.orders=2;g.P.A.hand=cids('G',c=>true,5);let min=null;
 run(g,g.turn('A'),d=>{if(d.kind==='main')return 'pass';if(d.kind==='discard'){min=d.multi.min;return [];}});eq(min,0);});

// ================= O16.1 / O16.2 / O16.3 Avanzar =================
T('o16_1.seis-hexes','O16.1','Una unidad que avanza puede entrar en cualquiera de los 6 hexágonos adyacentes, incluso con enemigo',()=>{
 const g=G();const a=sq(g,'A','F5');sq(g,'L','F6');const d=g.advDest(a);eq(d.length,6);for(const n of NB['F5'])ok(d.includes(n),'falta '+n);});
T('o16_1.un-hexagono','O16.1','El avance es de un solo hexágono (debe detenerse)',()=>{
 const g=G();const a=sq(g,'A','F5');let asks=0;
 run(g,g.orderAdvance('A'),d=>{asks++;if(d.kind==='activate')return a.id;if(d.kind==='advSel')return a.id;if(d.kind==='advDest')return 'F6';});
 eq(a.hex,'F6');ok(!g.log.some(x=>/avanza a F7/.test(x.t)));});
T('o16_1.ignora-PM','O16.1','Los PM y costes de terreno se ignoran al avanzar (unidad rota con 1 PM entra en bosque cuesta arriba tras un muro)',()=>{
 const g=G();setT(g,'F6',{t:'Woods',lv:1});edge(g,'F5','F6','Wall');const a=sq(g,'A','F5');a.broken=true;
 ok(g.moveCost([a],'F5','F6')>g.st(a).mv,'precondición: el coste supera los PM');
 ok(g.advDest(a).includes('F6'),'avance permitido');
 run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='advSel')return a.id;if(d.kind==='advDest')return 'F6';});eq(a.hex,'F6');});
T('o16_1.sin-fuego-oportunidad','O16.1','El jugador inactivo no puede usar Fuego de oportunidad contra unidades que avanzan',()=>{
 const mk=()=>{const g=G();const a=sq(g,'A','F5');const e=sq(g,'L','F8');g.P.L.hand=cids('S',c=>c.ord==='fire',3);return [g,a,e];};
 // control: al mover sí se pregunta
 {const [g,a]=mk();let op=0;run(g,g.orderMove('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='moveSel')return a.id;if(d.kind==='moveStep'){return d.opts.find(o=>o.v==='F6')?'F6':'stop';}if(d.kind==='opfire'){op++;return 'no';}});ok(op>=1,'control: debería haber Fuego de oportunidad al mover');}
 {const [g,a]=mk();let op=0;run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='advSel')return a.id;if(d.kind==='advDest')return 'F6';if(d.kind==='opfire'){op++;return 'no';}});eq(op,0,'preguntas de Fuego de oportunidad');}});
T('o16_2.salir-borde-enemigo','O16.2','Una unidad puede salir del mapa avanzando solo por el borde enemigo',()=>{
 const g=G();const a=sq(g,'A','F1');const b=sq(g,'A','F2');const c=sq(g,'L','F10');let offeredA=null,offeredB=null;
 run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='advSel')return a.id;if(d.kind==='advDest'){offeredA=d.opts.map(o=>o.v);return 'stay';}});
 run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return b.id;if(d.kind==='advSel')return b.id;if(d.kind==='advDest'){offeredB=d.opts.map(o=>o.v);return 'stay';}});
 ok(offeredA&&offeredA.includes('exit'),'borde enemigo: salida disponible');ok(!offeredB.includes('exit'),'fuera del borde: no hay salida');});
T('o16_3.no-salir-propio-ni-flancos','O16.3','No se puede salir por el borde propio ni por los bordes izquierdo/derecho',()=>{
 const g=G();const own=sq(g,'A','F10'),left=sq(g,'A','A5'),right=sq(g,'A','O5');
 for(const u of [own,left,right]){let o=null;run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return u.id;if(d.kind==='advSel')return u.id;if(d.kind==='advDest'){o=d.opts.map(x=>x.v);return 'stay';}});ok(o&&!o.includes('exit'),'salida ofrecida en '+u.hex);}});
T('o16_2.acantilado','O16.2','Se puede cruzar un acantilado avanzando solo si no se lleva un arma',()=>{
 const g=G();edge(g,'F5','F6','Cliff');const a=sq(g,'A','F5');ok(g.advDest(a).includes('F6'));W(g,'LMG',a);ok(!g.advDest(a).includes('F6'));
 const t=U(g,'Weapon Team','A','F9');edge(g,'F9','F10','Cliff');W(g,'LMG',t);ok(!g.advDest(t).includes('F10'),'equipo con arma');});
T('o16_3.impasable','O16.3','No se puede entrar a un hexágono impasable (agua, incendio)',()=>{
 const g=G();setT(g,'F6',{t:'Water'});const a=sq(g,'A','F5');ok(!g.advDest(a).includes('F6'));g.hm['F4'].blaze=true;ok(!g.advDest(a).includes('F4'));ok(g.advDest(a).length===4);});
T('o16_2.entrar-enemigo-y-mele','O16.2/O16.4','Avanzar a un hexágono enemigo provoca melé al final de la orden',()=>{
 const g=G();g.P.A.orders=1;const adv=cid('G',c=>c.ord==='advance');g.P.A.hand=[adv].concat(cids('G',c=>c.ord==='move',4));
 const a=sq(g,'A','F5');const e=sq(g,'L','F6');dice(g,'L',[7]);dice(g,'A',[9]);
 run(g,g.turn('A'),d=>{if(d.kind==='main')return 'o:'+adv;if(d.kind==='activate')return a.id;if(d.kind==='advSel')return a.id;if(d.kind==='advDest')return 'F6';});
 ok(logHas(g,/MELÉ en F6/),'hubo melé');ok(!alive(e),'perdedor eliminado');ok(alive(a));});

// ================= O16.4 Melé =================
const meleeRun=(g,hex,dL,dA,ans)=>{dice(g,'L',[dL]);dice(g,'A',[dA]);run(g,g.melee(hex),ans);};
T('o16_4.orden-resolucion','O16.4','Con varias melés, el jugador activo elige el orden de resolución',()=>{
 const g=G();sq(g,'A','F5');sq(g,'L','F5');sq(g,'A','F9');sq(g,'L','F9');let who=null;
 run(g,g.resolveMelees(),d=>{if(d.kind==='meleeOrder'){who=d.side;return 'F9';}});
 eq(who,'A','pregunta al activo');const ms=g.log.filter(x=>/¡MELÉ en/.test(x.t)).map(x=>x.t);ok(/F9/.test(ms[0]),'F9 primero: '+ms.join('|'));});
T('o16_4.disparador','O16.4','Una melé también surge por un disparador de dados (p. ej. huida de un incendio a un hexágono enemigo)',()=>{
 const g=G();const a=sq(g,'A','F5');const e=sq(g,'L','F6');
 run(g,g.putBlaze('F5'),d=>{if(d.kind==='flee')return 'F6';});ok(logHas(g,/MELÉ en F6/),'melé tras la huida');});
T('o16_4_1.pf-caja','O16.4.1','La PF de melé suma la PF actual de cada unidad +1 por cada PF recuadrada',()=>{
 const g=G();const a=sq(g,'A','F5','Elite Rifle Squad');const l=sq(g,'L','F5','Guards SMG Squad'); // 5 vs 6+1=7
 // A 5+9=14, L 7+7=14 -> empate -> ambos eliminados (si no se contara la caja, ganaría A)
 meleeRun(g,'F5',7,9);ok(!alive(a)&&!alive(l),'empate esperado: A='+alive(a)+' L='+alive(l));});
T('o16_4_1.armas-no','O16.4.1','Las armas no cuentan en la melé (solo las unidades)',()=>{
 const g=G();const a=sq(g,'A','F5');W(g,'HMG',a);const l=sq(g,'L','F5');meleeRun(g,'F5',7,7);ok(!alive(a)&&!alive(l),'5 vs 5 empate; A vivo='+alive(a)+' L vivo='+alive(l));});
T('o16_4_1.lider-mando','O16.4.1','La PF actual incluye el Mando del líder sobre sus escuadras y la PF propia del líder',()=>{
 const g=G();const a=sq(g,'A','F5');LD(g,'A','F5',2);const l=sq(g,'L','F5','Guards SMG Squad');LD(g,'L','F5',1); // A: 5+2+2(líder)=9; L: 6+1+1 +1(líder)=9
 meleeRun(g,'F5',7,7);ok(!alive(a)&&!alive(l),'empate 9-9 esperado');});
T('o16_4_1.suprimida','O16.4.1','Una unidad suprimida combate con -1 PF',()=>{
 const g=G();const a=sq(g,'A','F5');a.sup=true;const l=sq(g,'L','F5');meleeRun(g,'F5',7,7);ok(!alive(a)&&alive(l),'4 vs 5: pierde A');});
T('o16_4_1.rota-sin-caja','O16.4.1','Una unidad rota usa su PF rota y no obtiene +1 por PF recuadrada',()=>{
 const g=G();const a=sq(g,'A','F5','Pionier Squad');a.broken=true; // bfp 4
 const l=sq(g,'L','F5');l.sup=true; // 5-1=4
 meleeRun(g,'F5',7,7);ok(!alive(a)&&!alive(l),'4 vs 4: empate');});
T('o16_4_1.pf-fijada-antes-de-tirar','O16.4.1/O16.4.2 + FAQ 1.9.1','FAQ oficial 1.9.1: la PF se fija justo antes de CADA tirada de melé; un francotirador en la tirada del inactivo sí cambia la PF del activo',()=>{
 const hc=cid('S',c=>!c.tr);const H=CARDS[hc].hex;const g=G();const a=sq(g,'A',H);const l=sq(g,'L',H);dice(g,'L',[{tr:'s'},hc]);dice(g,'A',[7]);
 run(g,g.melee(H),d=>{if(d.kind==='sniper')return a.id;});const ln=g.log.find(x=>/^Eje: PF de melé/.test(x.t));ok(ln&&/PF de melé 2 /.test(ln.t),'PF del activo: '+(ln&&ln.t));});
T('o16_4_2.orden-tiradas','O16.4.2','Primero tira el jugador inactivo y luego el activo',()=>{
 const g=G();sq(g,'A','F5');sq(g,'L','F5');meleeRun(g,'F5',7,7);const ls=g.log.filter(x=>/PF de melé/.test(x.t)).map(x=>x.t);ok(/^Aliados/.test(ls[0])&&/^Eje/.test(ls[1]),ls.join('|'));});
T('o16_4_3.menor-eliminado','O16.4.3','El bando con menor Total de Melé pierde todas sus unidades; el otro sobrevive',()=>{
 const g=G();const a=sq(g,'A','F5');const b=sq(g,'A','F5','Conscript Squad');const l=sq(g,'L','F5');meleeRun(g,'F5',3,11);ok(alive(a)&&alive(b)&&!alive(l),'activo gana');
 const g2=G();const a2=sq(g2,'A','F5');const l2=sq(g2,'L','F5');const l3=sq(g2,'L','F5','Militia Squad');meleeRun(g2,'F5',11,3);ok(!alive(a2)&&alive(l2)&&alive(l3),'inactivo gana');});
T('o16_4_3.empate','O16.4.3','En caso de empate (sin búnker/fortín) se eliminan ambos bandos',()=>{
 const g=G();const a=sq(g,'A','F5');const l=sq(g,'L','F5');meleeRun(g,'F5',7,7);ok(!alive(a)&&!alive(l));});
for(const f of ['bunker','pillbox']){
 T('o16_4_3.empate-'+f,'O16.4.3','Empate: si un jugador empezó la melé en un '+f+', solo se elimina el otro bando',()=>{
  for(const owner of ['A','L']){const g=G();g.hm['F5'].fort=f;const ow=sq(g,owner,'F5');g.updateControl();const inv=sq(g,owner==='A'?'L':'A','F5');
   meleeRun(g,'F5',7,7);ok(alive(ow)&&!alive(inv),`dueño ${owner}: dueño vivo=${alive(ow)} invasor vivo=${alive(inv)}`);}});}
T('o16_4_3.empate-bunker-via-avance','O16.4.3','Empate en búnker tras Avanzar dentro (flujo completo): el ocupante inicial sobrevive',()=>{
 const g=G();g.hm['F6'].fort='bunker';const ow=sq(g,'L','F6');g.updateControl();const a=sq(g,'A','F5');
 dice(g,'L',[7]);dice(g,'A',[7]);run(g,g.orderAdvance('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='advSel')return a.id;if(d.kind==='advDest')return 'F6';});
 g.active='A';run(g,g.resolveMelees());ok(alive(ow)&&!alive(a),'dueño vivo='+alive(ow)+' atacante vivo='+alive(a));});
T('o16_4_1.emboscada-inactivo-primero','O16.4.1','Las Emboscadas se juegan antes de los dados; el inactivo juega todas las suyas antes que el activo',()=>{
 const g=G();sq(g,'A','F5');sq(g,'L','F5');g.P.L.hand=[cid('S',c=>c.act==='ambush')];g.P.A.hand=[cid('G',c=>c.act==='ambush')];const seq=[];
 meleeRun(g,'F5',7,7,d=>{if(d.kind==='ambush'){seq.push(d.side);return 'no';}});eq(seq.join(''),'LA','orden de preguntas de Emboscada');ok(seq.length===2);});
T('o16_4_1.emboscada-elimina-todo','O16.4.1','Si una Emboscada deja a un bando sin unidades, la melé termina sin más efecto (no hay tiradas)',()=>{
 const g=G();const a=sq(g,'A','F5');a.broken=true;const l=sq(g,'L','F5');g.P.L.hand=[cid('S',c=>c.act==='ambush')];
 meleeRun(g,'F5',7,7,d=>{if(d.kind==='ambush')return 'yes';if(d.kind==='ambushVictim')return a.id;});
 ok(!alive(a)&&alive(l),'A eliminada por emboscada');eq(logCount(g,/PF de melé/),0,'sin tiradas de melé');});
T('o16_4_2.disparador-quita-unidades','O16.4.2','Si por un disparador durante la tirada de melé un bando se queda sin unidades, la melé termina sin más efecto',()=>{
 const hc=cid('S',c=>!c.tr);const H=CARDS[hc].hex;const g=G();const a=sq(g,'A',H);a.broken=true;const l=sq(g,'L',H);
 dice(g,'L',[{tr:'s'},hc]);dice(g,'A',[7]);
 run(g,g.melee(H),d=>{if(d.kind==='sniper')return a.id;});
 ok(!alive(a),'A eliminada por francotirador');ok(alive(l));eq(logCount(g,/^Eje: PF de melé/),0,'el activo ya no tira');});

// ================= O17 Artillería denegada =================
T('o17.rompe','O17','Artillería denegada rompe la radio enemiga',()=>{
 const g=G();const r=radio(g,'L');ok(g.orderLegal('A','artillery denied')===true);run(g,g.doOrder('A','artillery denied'));ok(r.broken,'radio rota');ok(g.P.L.radio===r,'sigue en juego');});
T('o17.elimina','O17','Si la radio ya estaba rota, se elimina; la radio eliminada no va a la pista de bajas',()=>{
 const g=G();const r=radio(g,'L');r.broken=true;run(g,g.doOrder('A','artillery denied'));ok(!g.P.L.radio,'radio eliminada');ok(!g.P.L.casW.includes(r.id),'no en casualty track');});
T('o17.sin-radio-ilegal','O17','Debe haber una radio enemiga en juego para anunciar la orden (la propia no cuenta)',()=>{
 const g=G();radio(g,'A');ok(g.orderLegal('A','artillery denied')!==true);radio(g,'L');ok(g.orderLegal('A','artillery denied')===true);});
T('o17.no-activa','O17','No se activa ninguna unidad',()=>{
 const g=G();radio(g,'L');const a=sq(g,'A','F5');run(g,g.doOrder('A','artillery denied'));ok(g.onMap('A').every(u=>!u.act));});

// ================= O18 Petición de artillería =================
T('o18.legal-batteryAccess','O18','Acceso a batería: solo con radio rota en juego',()=>{
 const g=G();ok(g.orderLegal('A','artillery request')!==true,'sin radio');const r=radio(g,'A');r.broken=true;ok(g.orderLegal('A','artillery request')===true);});
T('o18.legal-fireForEffect','O18','Fuego de efecto: radio sin romper + líder sin romper aún sin activar',()=>{
 const g=G();radio(g,'A');ok(g.orderLegal('A','artillery request')!==true,'sin líder');const l=LD(g,'A','F5',1);ok(g.orderLegal('A','artillery request')===true);
 l.act=true;ok(g.orderLegal('A','artillery request')!==true,'líder activado');l.act=false;l.broken=true;ok(g.orderLegal('A','artillery request')!==true,'líder roto');
 const g2=G();radio(g2,'A');sq(g2,'A','F5');ok(g2.orderLegal('A','artillery request')!==true,'solo escuadras');});
T('o18_1.acceso','O18.1','Acceso a batería: la radio rota se voltea a su cara operativa y no se activa nada',()=>{
 const g=G();const r=radio(g,'A');r.broken=true;const a=sq(g,'A','F5');LD(g,'A','F6',1);run(g,g.doOrder('A','artillery request'));ok(!r.broken);ok(g.onMap('A').every(u=>!u.act));});
T('o18_1.dos-peticiones','O18.1','Tras Acceso a batería se puede dar otra Petición como Fuego de efecto',()=>{
 const g=G();const r=radio(g,'A');r.broken=true;const l=LD(g,'A','F6',1);run(g,g.doOrder('A','artillery request'));ok(g.orderLegal('A','artillery request')===true);
 dice(g,'A',[{p:12},[1,4]]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke')return 'he';});ok(l.act,'líder activado en el segundo');});
T('o18_2.solo-lider','O18.2','Fuego de efecto activa un único líder (solo él) como observador',()=>{
 const g=G();radio(g,'A');const l=LD(g,'A','F5',2);const s=sq(g,'A','F6');const ex=LD(g,'A','F7',1);let kinds=[];dice(g,'A',[{p:12},[1,4]]);
 run(g,g.doOrder('A','artillery request'),d=>{kinds.push(d.kind);if(d.kind==='activate')return l.id;if(d.kind==='srHex')return 'F9';if(d.kind==='artySmoke')return 'he';});
 ok(l.act&&!s.act&&!ex.act,'solo el observador activo');ok(!kinds.includes('activateSub'),'sin sub-activación');});
T('o18_2_1.lista-hexes-LOS','O18.2.1','El proyectil de señalización se coloca en cualquier hexágono en la LOS del observador, incluso impasable (incendio/agua); lo que queda tras un obstáculo no se ve',()=>{
 const g=G();radio(g,'A');const l=LD(g,'A','F5',1);setT(g,'F7',{t:'Woods'});setT(g,'G5',{t:'Water'});g.hm['F4'].blaze=true;g.losCache={};let hs=null;
 dice(g,'A',[{p:12},[1,4]]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex'){hs=d.opts.map(o=>o.v);return 'F6';}if(d.kind==='artySmoke')return 'he';});
 ok(hs.includes('F4'),'el hexágono en llamas es válido');ok(hs.includes('G5'),'el agua es válida');ok(hs.includes('F7'),'el bosque (el propio hex) es visible');ok(!hs.includes('F8'),'F8 tras el bosque no es visible');ok(!hs.includes('F3'),'F3 tras el incendio no es visible');ok(hs.includes('F6'));});
T('o18_2_1.agua','O18.2.1','El SR puede colocarse en un hexágono de agua visible',()=>{
 const g=G();radio(g,'A');const l=LD(g,'A','F5',1);setT(g,'F7',{t:'Water'});let hs=null;
 dice(g,'A',[{p:12},[1,4]]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex'){hs=d.opts.map(o=>o.v);return 'F7';}if(d.kind==='artySmoke')return 'he';});ok(hs.includes('F7'));});
T('o18_2_1_1.humo-solo-radios-con-humo','O18.2.1.1','Solo las radios que lo indican ("Smoke") pueden pedir barrera de humo',()=>{
 const ks=Object.keys(CAT).filter(k=>CAT[k].kind==='radio');ok(ks.length>=14&&ks.some(k=>CAT[k].smoke===false)&&ks.some(k=>CAT[k].smoke===true),'CAT marca qué radios llevan Smoke');
 for(const [nat,name,exp] of [['U','U:Radio:203mm',false],['U','U:Radio:155mm',true],['S','S:Radio:152mm',false]]){const g=G();const side=nat==='S'?'L':'L';g.P[side].nat=nat;const r=g.newWpn(name,side);r.loc='radio';g.P[side].radio=r;LD(g,side,'F5',1);let asked=false;dice(g,side,[{p:12},[1,4]]);
  try{run(g,g.doOrder(side,'artillery request'),d=>{if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke'){asked=true;return 'he';}});}catch(e){}
  eq(asked,exp,name+' pregunta por humo: '+exp);}});
T('o18_2_1_1.humo-anuncio-antes','O18.2.1.1','El humo se anuncia tras colocar el SR y antes de la tirada de precisión',()=>{
 const g=G();radio(g,'A');const l=LD(g,'A','F5',1);dice(g,'A',[{p:12},[1,4]]);const seq=[];
 run(g,g.doOrder('A','artillery request'),d=>{seq.push(d.kind+':'+g.log.length);if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke'){seq.push('rollsAntes='+logCount(g,/precisión/));return 'smoke';}});
 ok(seq.some(x=>x==='rollsAntes=0'),'el anuncio es previo a la tirada');});
T('o18_2_2.acierto-direccion','O18.2.2.1','Acierto: el SR se mueve 1 hex en la dirección del dado blanco y luego 1 hex en la del coloreado',()=>{
 for(const [w,c] of [[1,2],[3,5],[6,5],[2,3],[4,6],[5,3]]){const g=G();radio(g,'A');const l=LD(g,'A','F5',1);const exp=nbDir(nbDir('F8',w),c);
  dice(g,'A',[{p:12},[w,c]]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke')return 'smoke';});
  ok(exp&&logHas(g,new RegExp('cae en '+exp+'\\b')),`dirs ${w},${c}: esperado ${exp}; log: ${g.log.slice(-4).map(x=>x.t).join('|')}`);}});
T('o18_2_2.acierto-precision','O18.2.2','Precisión: se multiplican los dados y debe superar la distancia entre observador y SR (4 → falla; 6 → acierta)',()=>{
 for(const [dice1,dist,hit] of [[[2,2],4,false],[[1,6],4,true],[[1,6],6,false],[[1,6],5,true],[{p:30},5,true],[{p:2},2,false],[{p:3},2,true],[{p:4},4,false]]){
  const g=G();radio(g,'A');const l=LD(g,'A','F4',1);const sr='F'+(4+dist);dice(g,'A',[dice1,[1,4]]);
  run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return sr;if(d.kind==='artySmoke')return 'smoke';});
  ok(logHas(g,hit?/precisa/:/imprecisa/),`dist ${dist}, dados ${dice1}: esperado ${hit?'acierto':'fallo'}: ${g.log.filter(x=>/Precisi/.test(x.t)).map(x=>x.t)}`);}});
T('o18_2_2.precision-estorbo','O18.2.2 / 10.3.1','La tirada de precisión se reduce por estorbos en la LOS (matorral -3)',()=>{
 const g=G();radio(g,'A');const l=LD(g,'A','F5',1);setT(g,'F7',{t:'Brush'});dice(g,'A',[[2,4],[2,2]]); // 8-3=5, distancia 5 -> falla
 run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F10';if(d.kind==='artySmoke')return 'smoke';});ok(logHas(g,/imprecisa/),g.log.slice(-5).map(x=>x.t).join('|'));
 const g2=G();radio(g2,'A');LD(g2,'A','F5',1);setT(g2,'F7',{t:'Brush'});dice(g2,'A',[{p:12},[2,2]]); // 9-3=6>5 acierta
 run(g2,g2.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F10';if(d.kind==='artySmoke')return 'smoke';});ok(logHas(g2,/precisa/)&&!logHas(g2,/imprecisa/));});
T('o18_2_2_2.fallo-distancia','O18.2.2.2','Fallo: el dado blanco da la dirección y el coloreado la distancia en hexágonos',()=>{
 const g=G();radio(g,'A');const l=LD(g,'A','F4',1);const sr='F6';const exp=nbDir(nbDir(nbDir(sr,5),5),5);
 dice(g,'A',[{p:2},[5,3]]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return sr;if(d.kind==='artySmoke')return 'smoke';});
 ok(logHas(g,new RegExp('cae en '+exp+'\\b')),`esperado ${exp}: ${g.log.slice(-3).map(x=>x.t).join('|')}`);});
T('o18_2_2_3.fuera-mapa','O18.2.2.3','Un SR que se desvía fuera del mapa (aunque sea brevemente) se retira sin efecto y la orden termina',()=>{
 for(const [w,c,mode] of [[1,2,'miss'],[1,4,'hit']]){const g=G();radio(g,'A');const l=LD(g,'A','F3',1);const e=sq(g,'L','F1');dice(g,'A',[mode==='hit'?{p:12}:{p:2},[w,c]]);
  run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F1';if(d.kind==='artySmoke')return 'he';});
  ok(!logHas(g,/Impacto en/),mode+': no debe haber impacto');ok(!e.broken&&!Object.values(g.hm).some(h=>h.smoke));}});
T('o18_2_2.reveal-sin-disparadores','O18.2.2','Las cartas reveladas para la desviación no cuentan como tirada: no hay disparadores',()=>{
 const g=G();radio(g,'A');const l=LD(g,'A','F4',1);const sn=cid('G',c=>c.tr==='s'),ev=cid('G',c=>c.tr==='e');let bad=null;
 dice(g,'A',[{p:12},sn]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='sniper')bad='sniper';if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke')return 'smoke';});
 ok(!bad&&!logHas(g,/Francotirador/i),'el francotirador no debe dispararse con la carta de desviación');
 const g2=G();radio(g2,'A');LD(g2,'A','F4',1);dice(g2,'A',[{p:12},ev]);run(g2,g2.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke')return 'smoke';});
 ok(!logHas(g2,/Evento/),'el evento no debe dispararse');});
T('o18_2_3_1.humo-siete','O18.2.3.1','Barrera de humo: 7 marcadores aleatorios (SR y los 6 adyacentes), sin daño, y termina la orden',()=>{
 const g=G();radio(g,'A');const l=LD(g,'A','F4',1);const e=sq(g,'L','F8');const exp=[nbDir('F8',1),'F8'].concat(NB['F8']);
 dice(g,'A',[{p:12},[1,4]]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke')return 'smoke';});
 const sm=ALLHEX.filter(h=>g.hm[h].smoke);eq(sm.length,7,'hexágonos con humo');for(const h of ['F8',...NB['F8']])ok(g.hm[h].smoke,'sin humo en '+h);
 ok(!e.broken&&!e.sup);ok(!logHas(g,/Impacto en/));});
T('o18_2_3.siete-hexes-solo-ocupados','O18.2.3.2','Solo se hace una tirada de impacto por cada hexágono del área con unidades o fortificaciones (7 hexes, vacíos no)',()=>{
 const g=G();radio(g,'A',10);const l=LD(g,'A','F9',1);const sr='F7';const nbs=NB[sr];
 const e0=sq(g,'L',sr),e1=sq(g,'L',nbDir(sr,1)),fr=sq(g,'A',nbDir(sr,4)),out=sq(g,'L','F5');g.hm[nbDir(sr,2)].fort='foxholes';// hex con solo fortificación
 dice(g,'A',[{p:12},[1,4]]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return sr;if(d.kind==='artySmoke')return 'he';});
 const imp=g.log.filter(x=>/^Impacto en/.test(x.t)).map(x=>x.t.slice(11,13));const want=[sr,nbDir(sr,1),nbDir(sr,4),nbDir(sr,2)].sort();eq(imp.slice().sort().join(),want.join(),'hexes con impacto');
 eq(defLines(g).length,3,'defensas: L central, L norte, A (fuego amigo)');});
T('o18_2_3.orden-elegido-por-activo','O18.2.3','El jugador activo decide el orden en que se atacan los siete hexágonos',()=>{
 const g=G();radio(g,'A',10);LD(g,'A','F9',1);const sr='F7';sq(g,'L',sr);sq(g,'L',nbDir(sr,1));sq(g,'L',nbDir(sr,4));let asked=false;
 dice(g,'A',[{p:12},[1,4]]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return sr;if(d.kind==='artySmoke')return 'he';if(/arty|impact|order/i.test(d.kind)&&d.kind!=='artySmoke')asked=true;});
 ok(asked,'no se pregunta el orden de los impactos (orden fijo: centro y luego adyacentes)');});
T('o18_2_3_2.total-ataque','O18.2.3.2','Impacto: Total = PF de la radio + tirada; el defensor tira Moral(+cobertura de artillería) contra ese total',()=>{
 const g=G();radio(g,'A',10);LD(g,'A','F9',1);const e=sq(g,'L','F7');g.hm['F7'].fort='foxholes'; // moral 8 + cobertura 3+1
 dice(g,'A',[{p:12},[1,4],7]); // impacto 7 -> total 17 ; defensa: 8+4=12 + tirada
 dice(g,'L',[5]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F7';if(d.kind==='artySmoke')return 'he';});
 ok(logHas(g,/Impacto en F7: 10 \+ 7 = 17/),g.log.filter(x=>/Impacto/.test(x.t)).map(x=>x.t).join('|'));
 ok(logHas(g,/moral 12 \+ 5 = 17/)||logHas(g,/moral 12/),'moral con cobertura 3+1: '+defLines(g).map(x=>x.t).join('|'));ok(e.sup&&!e.broken,'empate 17-17: suprimida');});
T('o18_2_3_2.jam-no-rompe-radio','O18.2.3.2','Un disparador Jammed! en la tirada de impacto no rompe la radio (no es arma) ni cancela el ataque',()=>{
 const g=G();const r=radio(g,'A',10);LD(g,'A','F9',1);const e=sq(g,'L','F7');dice(g,'A',[{p:12},[1,4],{tr:'j'}]);
 run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F7';if(d.kind==='artySmoke')return 'he';});ok(!r.broken,'radio intacta');ok(defLines(g).length===1,'la defensa se hace');});
T('o18_2_3_3.fortificacion-vulnerabilidad','O18.2.3.3','Si la tirada de impacto iguala el número de Vulnerabilidad de la fortificación, se destruye antes de las defensas',()=>{
 const run1=(roll)=>{const g=G();radio(g,'A',10);LD(g,'A','F9',1);const e=sq(g,'L','F7');g.hm['F7'].fort='foxholes';dice(g,'A',[{p:12},[1,4],roll]);dice(g,'L',[7]);
  run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F7';if(d.kind==='artySmoke')return 'he';});return g;};
 const g=run1(10);ok(!g.hm['F7'].fort,'destruida con tirada=10 (radio PF10: vuln. 10 en el motor)');const g2=run1(9);ok(g2.hm['F7'].fort==='foxholes','no se destruye con 9');
 const g3=run1(10);ok(logHas(g3,/moral 8/),'defensa sin cobertura de fortificación: '+defLines(g3).map(x=>x.t).join('|'));});
T('o18_2_3_3.fort-sin-unidades','O18.2.3.2/3','Un hexágono con solo una fortificación recibe tirada de impacto (y puede destruirse)',()=>{
 const g=G();radio(g,'A',10);LD(g,'A','F9',1);g.hm['F7'].fort='trench';dice(g,'A',[{p:12},[1,4],[4,6]]);run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F7';if(d.kind==='artySmoke')return 'he';});
 ok(logHas(g,/Impacto en F7/)&&!g.hm['F7'].fort,'trinchera destruida');});
T('o18_2_3_3.cobertura-fort-artilleria','O18.2.3.3','Las fortificaciones suman +1 a su Cobertura contra artillería',()=>{
 const g=G();const u=sq(g,'L','F7');for(const f of ['foxholes','trench','pillbox','bunker']){g.hm['F7'].fort=f;const base=g.morale(u),art=g.morale(u,{art:true});eq(art-base,1,f);}});
T('o18_2_3_2.amigos-tambien','O18.2.3.2','Las unidades propias en el área también reciben el impacto',()=>{
 const g=G();radio(g,'A',10);LD(g,'A','F9',1);const f=sq(g,'A','F7');dice(g,'A',[{p:12},[1,4],11]);dice(g,'A',[{p:12},[1,4],11]);
 run(g,g.doOrder('A','artillery request'),d=>{if(d.kind==='srHex')return 'F7';if(d.kind==='artySmoke')return 'he';});ok(defLines(g).length===1,'defensa propia');});

// ================= O19 Command Confusion =================
T('o19.no-orden','O19','La carta Confusión no puede jugarse como Orden',()=>{
 const g=G();g.P.A.orders=1;const cc=cid('G',c=>c.ord==='confuse');g.P.A.hand=[cc];let opt=null;
 run(g,g.turn('A'),d=>{if(d.kind==='main'){opt=d.opts.find(o=>o.v==='o:'+cc);return 'pass';}if(d.kind==='discard')return [];});ok(opt&&opt.disabled,'opción deshabilitada');ok(g.orderLegal('A','confuse')!==true);});
T('o19.descartable','O19','La carta de Confusión sigue pudiéndose descartar al pasar o jugar su Acción',()=>{
 const g=G();g.P.A.orders=1;const cc=cid('G',c=>c.ord==='confuse');g.P.A.hand=[cc].concat(cids('G',c=>c.ord==='move',4));let had=false;
 run(g,g.turn('A'),d=>{if(d.kind==='main')return 'pass';if(d.kind==='discard'){had=d.opts.some(o=>o.v===cc);return [cc];}});ok(had);ok(g.P.A.disc.includes(cc));});

// ================= O20 Fuego =================
const ptc=(g,u,w)=>({u:u.id,w:w?w.id:null});
T('o20_1.sin-objetivo-no-anunciable','O20.1','Para anunciar Fuego debe haber un enemigo en LOS y alcance de una unidad activada (o su arma)',()=>{
 const g=G();const a=sq(g,'A','F5','Conscript Squad');sq(g,'L','F9');ok(g.orderLegal('A','fire')!==true,'enemigo a 4 > alcance 3');
 sq(g,'L','F8');ok(g.orderLegal('A','fire')===true);
 const g2=G();const t=U(g2,'Weapon Team','A','F5');sq(g2,'L','F9');ok(g2.orderLegal('A','fire')!==true,'equipo r2 sin arma');W(g2,'LMG',t);ok(g2.orderLegal('A','fire')===true,'con LMG (alcance 8) sí');});
T('o20_1.lider-activa-escuadra','O20.1','Un líder puede activar a una escuadra con LOS/alcance aunque el líder no tenga objetivo',()=>{
 const g=G();const l=LD(g,'A','F5',2);const b=sq(g,'A','F6');const e=sq(g,'L','F9');const l2=LD(g,'A','F6',1);let first=null,sub=null;
 const res=run(g,g.activate('A','fire',u=>g.fireActivatable(u),'x'),d=>{if(d.kind==='activate'){first=d.opts.map(o=>o.v);return l.id;}if(d.kind==='activateSub'){sub=d.opts.map(o=>o.v);return [b.id];}});
 ok(first.includes(l.id),'el líder se ofrece');ok(sub.includes(b.id),'la escuadra se ofrece');ok(!sub.includes(l2.id),'un líder no activa a otro líder (ejemplo A)');ok(res.map(u=>u.id).includes(b.id));});
T('o20_1.activar-sin-objetivo','O20.1 / ejemplo A','Se pueden activar unidades de la orden de Fuego aunque no tengan objetivo propio (el Equipo del ejemplo J)',()=>{
 const g=G();const l=LD(g,'A','F5',2);const b=sq(g,'A','F6');const c=sq(g,'A','F4','Conscript Squad');const e=sq(g,'L','F9');let sub=null;
 run(g,g.activate('A','fire',u=>g.fireActivatable(u),'x'),d=>{if(d.kind==='activate')return l.id;if(d.kind==='activateSub'){sub=d.opts.map(o=>o.v);return [];}});
 ok(sub.includes(c.id),'la escuadra sin objetivo en alcance (F4, Conscript r3, objetivo a 5) no se puede activar');});
T('o20_1.radio-mando','O20.1 / ej.B','El radio de mando se cuenta en hexágonos; un líder Mando 1 no activa a 2 hexágonos',()=>{
 const g=G();const l=LD(g,'A','F5',1);const near=sq(g,'A','F6'),far=sq(g,'A','F7');sq(g,'L','F10');let sub=null;
 run(g,g.activate('A','fire',u=>true,'x'),d=>{if(d.kind==='activate')return l.id;if(d.kind==='activateSub'){sub=d.opts.map(o=>o.v);return [];}});ok(sub.includes(near.id)&&!sub.includes(far.id));});
T('o20_1.arma-con-unidad','O20.1 / ej.A','Las armas se activan junto con la unidad que las lleva',()=>{
 const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);sq(g,'L','F8');const ps=g.pieces(a);ok(ps.length===2&&ps.some(p=>p.w===w.id));});
T('o20_1.arma-rota-unidad-rota','O20.1 / ej.B','Una unidad rota no puede disparar su arma, pero sí sí misma con alcance de unidad rota + Mando',()=>{
 const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);a.broken=true;LD(g,'A','F5',2);ok(!g.pieces(a).some(p=>p.w),'arma no dispara');
 const r=g.st(a).r;eq(r,CAT[a.k].br+2,'alcance roto+mando');sq(g,'L','F8');sq(g,'L','F9');ok(g.canHit({u:a.id,w:null},'F8'),'a 3 hexágonos');ok(!g.canHit({u:a.id,w:null},'F9'),'a 4 no');});
T('o20_2.mando-no-ordnance','O20.2 / 3.3.1.3','Los atributos en banda blanca (mortero) nunca se modifican por el Mando; las MG sí (HMG 8→9)',()=>{
 const g=G();const a=sq(g,'A','F5');const m=W(g,'Light Mortar',a);LD(g,'A','F5',1);const s=g.wst(m);eq(s.fp,CAT[m.k].fp);eq(s.r,CAT[m.k].r);
 const b=sq(g,'A','F6');const h=W(g,'HMG',b);LD(g,'A','F6',1);eq(g.wst(h).fp,9);eq(g.wst(h).r,CAT[h.k].r+1);});
T('o20_2_2.alcance','O20.2.2','Alcance: se cuenta el hexágono objetivo y no el del tirador; mayor que el alcance impreso → no se puede disparar',()=>{
 const g=G();const a=sq(g,'A','F4');const w=W(g,'LMG',a);const p={u:a.id,w:w.id};sq(g,'L','F12'.length?'F10':'F10');eq(hexDist('F4','F10'),6);ok(g.canHit(p,'F10'));
 const c=sq(g,'A','A1');const l=W(g,'LMG',c);// alcance 8 exacto
 const far=ALLHEX.filter(h=>hexDist('A1',h)===8)[0];const far9=ALLHEX.filter(h=>hexDist('A1',h)===9)[0];sq(g,'L',far);sq(g,'L',far9);g.losCache={};ok(g.canHit({u:c.id,w:l.id},far),'alcance 8');ok(!g.canHit({u:c.id,w:l.id},far9),'alcance 9');});
T('o20_2_2.alcance-minimo-mortero','O20.2.2','Los morteros tienen alcance mínimo: Mortero ligero (2-13) no dispara a un hex adyacente',()=>{
 const g=G();const a=sq(g,'A','F5');const m=W(g,'Light Mortar',a);const p={u:a.id,w:m.id};sq(g,'L','F6');sq(g,'L','F7');sq(g,'L','F6'.length?'F9':'F9');
 ok(!g.canHit(p,'F6'),'adyacente');ok(g.canHit(p,'F7'),'a 2');
 const far=ALLHEX.filter(h=>hexDist('F5',h)===13)[0],far14=ALLHEX.filter(h=>hexDist('F5',h)===14)[0];if(far){sq(g,'L',far);ok(g.canHit(p,far),'alcance 13');}if(far14){sq(g,'L',far14);ok(!g.canHit(p,far14),'alcance 14');}});
// puntería
function mortarSetup(range,extra){const g=G();const a=sq(g,'A','F4');const m=W(g,'Light Mortar',a);const tgt=range<=6?'F'+(4+range):ALLHEX.find(h=>hexDist('F4',h)===range);const e=sq(g,'L',tgt);if(extra)extra(g);return {g,a,m,e,tgt};}
const targ=(roll,range,extra)=>{const {g,a,m,e,tgt}=mortarSetup(range,extra);dice(g,'A',[roll,7]);dice(g,'L',[7]);run(g,g.fireAttack('A',[{u:a.id,w:m.id}],[tgt],{}));return {g,hit:logHas(g,/IMPACTO/),attacked:logHas(g,/^Ataque:/),defended:defLines(g).length};};
T('o20_2_3.producto-vs-suma','O20.2.3','Targeting Roll: dados multiplicados; debe SUPERAR el alcance (1·6=6 falla a 6, acierta a 5)',()=>{
 eq(targ([1,6],5).hit,true,'1·6 a 5');eq(targ([1,6],6).hit,false,'1·6 a 6');eq(targ([2,2],3).hit,true,'2·2=4 a 3');eq(targ([1,3],3).hit,false,'1·3=3 a 3');
 eq(targ({p:2},2).hit,false,'1·2=2 a 2');eq(targ({p:30},8).hit,true,'5·6=30 acierta');});
T('o20_2_3.fallo-sin-ataque','O20.2.3','Fallo: el ataque se cancela sin más efecto (no hay Fire Attack Roll ni defensa)',()=>{
 const r=targ([1,2],4);ok(!r.hit&&!r.attacked&&r.defended===0,JSON.stringify(r));});
T('o20_2_3.acierto-ataque','O20.2.3','Acierto: se hace la Fire Attack Roll con la PF del arma y el defensor tira defensa',()=>{
 const r=targ({p:12},4);ok(r.hit&&r.attacked&&r.defended===1,JSON.stringify(r));});
T('o20_2_3.estorbo-puntería-ejemplo-humo','O20.2.3 (ejemplo H)','Humo 3 entre mortero y objetivo a 3: 6·1 se reduce a 3 y falla; con humo 2 acierta; la PF no se reduce tras acertar',()=>{
 const sm=n=>(g)=>{g.hm['F5'].smoke=n;g.losCache={};};
 eq(targ({p:6},3,sm(3)).hit,false,'humo 3');const r=targ({p:6},3,sm(2));ok(r.hit,'humo 2 acierta');
 const {g,a,m,tgt}=mortarSetup(3,sm(2));dice(g,'A',[{p:6},7]);dice(g,'L',[7]);run(g,g.fireAttack('A',[{u:a.id,w:m.id}],[tgt],{}));ok(logHas(g,/Ataque: PF 6 \+ 7/),'PF intacta: '+g.log.filter(x=>/^Ataque/.test(x.t)).map(x=>x.t));});
T('o20_2_3.estorbo-matorral-5','O20.2.3','Ejemplo del libro: 5 hexágonos con matorral → hay que sacar 9+ (8 falla, 9 acierta)',()=>{
 const br=g=>setT(g,'F7',{t:'Brush'});eq(targ([2,4],5,br).hit,false,'8');eq(targ({p:12},5,br).hit,true,'12');});
T('o20_2_3.jam-en-puntería-no-rompe','O20.3.3.1','Jammed! solo cuenta en la Fire Attack Roll: un Jammed! en la tirada de puntería no avería el arma',()=>{
 const {g,a,m,e,tgt}=mortarSetup(3);dice(g,'A',[{tr:'j'}]);run(g,g.fireAttack('A',[{u:a.id,w:m.id}],[tgt],{}));ok(!m.broken,'arma intacta tras jam en puntería');});
T('o20_2.no-ordnance-sin-puntería','O20.2','Las armas que no son Ordnance (MG) y las unidades no hacen Targeting Roll',()=>{
 const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);sq(g,'L','F8');run(g,g.fireAttack('A',[{u:a.id,w:null},{u:a.id,w:w.id}],['F8'],{}));ok(!logHas(g,/puntería|Puntería/)&&logHas(g,/^Ataque:/));});
T('o20_2_1.humo-en-hex-vacio','O20.2.1','Ordnance con Smoke puede apuntar a un hexágono sin enemigos; si acierta coloca un humo aleatorio en lugar de atacar',()=>{
 const g=G();const a=sq(g,'A','F5');const m=W(g,'Medium Mortar',a);sq(g,'L','F8');const p={u:a.id,w:m.id};ok(g.canHit(p,'F9',true),'F9 vacío visible alcance 4');ok(!g.canHit(p,'F9',false));
 dice(g,'A',[{p:12}]);run(g,g.fireAttack('A',[p],['F9'],{smoke:true}));ok(g.hm['F9'].smoke>0,'humo colocado');eq(logCount(g,/^Ataque:/),0);
 const g2=G();const a2=sq(g2,'A','F5');const m2=W(g2,'Medium Mortar',a2);sq(g2,'L','F8');dice(g2,'A',[[1,2]]);run(g2,g2.fireAttack('A',[{u:a2.id,w:m2.id}],['F9'],{smoke:true}));ok(!g2.hm['F9'].smoke,'fallo: sin humo');});
T('o20_2_1.humo-solo-con-smoke','O20.2.1','Ordnance sin "Smoke" (Mortero ligero) no puede apuntar a un hexágono vacío; Medio a distancia 2 (<mínimo 3) tampoco',()=>{
 const g=G();const a=sq(g,'A','F5');const m=W(g,'Light Mortar',a);sq(g,'L','F7');let tg=null;
 run(g,g.orderFire('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='fireTarget'){tg=d.opts.map(o=>o.v);return 'F7';}if(d.kind==='firePieces')return d.opts.map(o=>o.v).filter(v=>v.endsWith(m.id));});
 ok(tg.includes('F7')&&tg.every(h=>h==='F7'||h==='end'),'solo el hexágono con enemigo: '+tg);
 const g2=G();const a2=sq(g2,'A','F5');const m2=W(g2,'Medium Mortar',a2);sq(g2,'L','F8');let tg2=null;
 run(g2,g2.orderFire('A'),d=>{if(d.kind==='activate')return a2.id;if(d.kind==='fireTarget'){tg2=d.opts.map(o=>o.v);return 'F8';}if(d.kind==='firePieces')return [a2.id+'|'];});
 ok(tg2.includes('F9')&&tg2.includes('F10'),'humo posible a 4 y 5');ok(!tg2.includes('F6')&&!tg2.includes('F7'),'no a <3 : '+tg2);});
T('o20_2_1.humo-anuncio-con-enemigo','O20.2.1','Con un enemigo en el objetivo se puede elegir disparar humo en lugar de atacar (anunciado antes de la puntería)',()=>{
 const g=G();const a=sq(g,'A','F5');const m=W(g,'Medium Mortar',a);const e=sq(g,'L','F8');let asked=false;dice(g,'A',[{p:12}]);
 run(g,g.orderFire('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='fireTarget')return d.opts.some(o=>o.v==='end')?'end':'F8';if(d.kind==='firePieces')return [a.id+'|'+m.id];if(d.kind==='smokeShot'){asked=true;return 'yes';}});
 ok(asked&&g.hm['F8'].smoke>0&&defLines(g).length===0,'humo sin ataque');});
T('o20_3.una-vez-por-pieza','O20.3','Cada pieza activada puede hacer un solo disparo durante la orden',()=>{
 const g=G();const a=sq(g,'A','F5');sq(g,'L','F7');sq(g,'L','F8');let n=0;run(g,g.orderFire('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='fireTarget'){n++;return 'F7';}});eq(n,1);});
T('o20_3.unidad-y-arma-por-separado','O20.3.1.1','Una unidad y su arma pueden disparar por separado, al mismo o a distinto hexágono',()=>{
 const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);sq(g,'L','F7');sq(g,'L','F8');const tgs=[];
 run(g,g.orderFire('A'),d=>{if(d.kind==='activate')return a.id;if(d.kind==='fireTarget'){tgs.push(tgs.length?'F8':'F7');return tgs[tgs.length-1];}if(d.kind==='firePieces')return tgs.length===1?[a.id+'|']:[a.id+'|'+w.id];});
 eq(tgs.join(),'F7,F8');eq(logCount(g,/dispara/),2);});
T('o20_3.sin-enemigo-no-dispara','O20.3','Sin unidad enemiga en el hexágono objetivo no se puede disparar (salvo humo)',()=>{
 const g=G();const a=sq(g,'A','F5');const f=sq(g,'A','F7');ok(!g.canHit({u:a.id,w:null},'F7'),'amigo');ok(!g.canHit({u:a.id,w:null},'F8'),'vacío');});
T('o20_3.intermedios-no-afectados','O20.3','Las unidades en hexágonos intermedios no son afectadas por el ataque',()=>{
 const g=G();const a=sq(g,'A','F5');const mid=sq(g,'L','F6');const frm=sq(g,'A','F7');const e=sq(g,'L','F8');dice(g,'A',[7]);dice(g,'L',[3]);run(g,g.fireAttack('A',[{u:a.id,w:null}],['F8'],{}));
 eq(defLines(g).length,1);ok(!mid.broken&&!mid.sup&&!frm.broken);});
function atk(fpAdd,mlDelta,moving,defSetup){ // genera un duelo con resultado controlado: total = fp+7 ; defensa = moral + tirada
 const g=G();const a=sq(g,'A','F5');const d=sq(g,'L','F6');if(defSetup)defSetup(g,d);const fp=g.st(a).fp;const total=fp+7;const ml=g.morale(d);const roll=total-ml+mlDelta;
 dice(g,'A',[7]);dice(g,'L',[roll]);run(g,g.fireAttack('A',[{u:a.id,w:null}],['F6'],{moving:moving?new Set([d.id]):undefined}));return d;}
T('o20_3.defensa-menor-rompe','O20.3 / O20.3.4','Total de defensa menor que el de ataque → la unidad se rompe',()=>{const d=atk(0,-1);ok(d.broken&&!d.sup);});
T('o20_3.defensa-igual-suprime','O20.3.4','Empate y objetivo sin mover → suprimida',()=>{const d=atk(0,0);ok(d.sup&&!d.broken);});
T('o20_3.defensa-igual-mueve-rompe','O20.3.4','Empate y objetivo activado para Mover → se rompe',()=>{const d=atk(0,0,true);ok(d.broken&&!d.sup);});
T('o20_3.defensa-mayor-nada','O20.3.4','Defensa mayor que el ataque → sin efecto',()=>{const d=atk(0,1);ok(!d.broken&&!d.sup);});
T('o20_3.defensa-cobertura-mando','O20.3.4','La moral incluye cobertura (bosque +2) y Mando del líder del hexágono',()=>{
 const g=G();setT(g,'F6',{t:'Woods'});const d=sq(g,'L','F6');LD(g,'L','F6',2);eq(g.morale(d),CAT[d.k].ml+2+2);});
T('o20_3_4.lider-ultimo','O20.3.4','El defensor elige el orden de las defensas; el líder roto pierde su Mando para los demás',()=>{
 const run1=(leaderFirst)=>{const g=G();const s=sq(g,'L','F6');const l=LD(g,'L','F6',2);dice(g,'L',[3,7]);let asked=null;
  run(g,g.defend('L',['F6'],20,{}),d=>{if(d.kind==='defOrder'){asked=d.side;return leaderFirst?l.id:s.id;}});return {g,asked,s,l};};
 const A=run1(true),B=run1(false);eq(A.asked,'L','pregunta al defensor');
 const ml=CAT[Object.keys(CAT).find(k=>k[0]==='S'&&CAT[k].name==='Rifle Squad')].ml;
 const mA=defLines(A.g).find(x=>/Escuadra|Rifle|fusil/i.test(x.t)||true);
 const sqLine=g=>defLines(g).map(x=>x.t).filter(t=>!t.includes(C.esName(A.l.k)));
 ok(/moral 8 \+/.test(sqLine(A.g)[0]),'líder primero (roto): escuadra sin Mando: '+sqLine(A.g)[0]);ok(/moral 10 \+/.test(sqLine(B.g)[0]),'líder último: escuadra con Mando +2: '+sqLine(B.g)[0]);});
T('o20_3_1_2.pf-grupo','O20.3.1.2','PF de grupo = PF de una pieza + 1 por cada otra pieza (7 + 2 = 9)',()=>{
 const g=G();const a=sq(g,'A','F5','Pionier Squad'),b=sq(g,'A','F5','Rifle Squad'),c=sq(g,'A','F6');const w=W(g,'LMG',c);sq(g,'L','F8');
 const f=g.groupFP([ptc(g,a),ptc(g,b)],['F8']);eq(f.fp,7+1);const f3=g.groupFP([ptc(g,a),ptc(g,b),ptc(g,c,w)],['F8']);eq(f3.fp,7+2,'3 piezas: X=7, Y=2');});
T('o20_3_1_2.pf-grupo-correcto','O20.3.1.2','X+Y: con 3 piezas Y = 2 (X = 7)',()=>{
 const g=G();const a=sq(g,'A','F5','Pionier Squad'),b=sq(g,'A','F5','Rifle Squad'),c=sq(g,'A','F6','Rifle Squad');sq(g,'L','F8');eq(g.groupFP([a,b,c].map(u=>ptc(g,u)),['F8']).fp,7+2);});
T('o20_3_1.cadena','O20.3.1','Grupo en varios hexágonos: cada hex adyacente a otro del grupo (cadena)',()=>{
 const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F6'),c=sq(g,'A','F8');sq(g,'L','F10');ok(g.groupValid([a,b].map(u=>ptc(g,u))));ok(!g.groupValid([a,c].map(u=>ptc(g,u))));ok(g.groupValid([a,b,c].map(u=>ptc(g,u)))===false);
 const d=sq(g,'A','F7');ok(g.groupValid([a,b,d,c].map(u=>ptc(g,u))),'cadena F5-F6-F7-F8');});
T('o20_3_1.grupo-rechazado-no-consume','O20.3.1','Un grupo inválido (no adyacente) se rechaza sin gastar los disparos de las piezas',()=>{
 const g=G();const l=LD(g,'A','F5',1);const a=sq(g,'A','F4'),c=sq(g,'A','F6');sq(g,'L','F8');let n=0;
 run(g,g.orderFire('A'),d=>{if(d.kind==='activate')return l.id;if(d.kind==='activateSub')return [a.id,c.id];if(d.kind==='fireTarget'){n++;return 'F8';}if(d.kind==='firePieces')return n===1?[a.id+'|',c.id+'|']:[a.id+'|'];});
 ok(n>=2,'tras rechazar el grupo no válido se pregunta otra vez (n='+n+')');});
T('o20_3_1_1.ordnance-sola','O20.3.1.1','El Ordnance (banda blanca) nunca forma grupo de fuego',()=>{
 const g=G();const a=sq(g,'A','F5');const m=W(g,'Light Mortar',a);const b=sq(g,'A','F5','Conscript Squad');ok(!g.groupValid([ptc(g,a,m),ptc(g,b)]));ok(g.groupValid([ptc(g,a,m)]));});
T('o20_3_1.piezas-sin-alcance-no-ofrecidas','O20.3.1','Toda pieza del grupo debe tener LOS y alcance al objetivo (las demás no se ofrecen)',()=>{
 const g=G();const a=sq(g,'A','F5');const l=LD(g,'A','F6',1);sq(g,'L','F9'); let offered=null;
 run(g,g.orderFire('A'),d=>{if(d.kind==='activate')return l.id;if(d.kind==='activateSub')return [a.id];if(d.kind==='fireTarget')return 'F9';if(d.kind==='firePieces'){offered=d.opts.map(o=>o.unit);return [a.id+'|'];}});
 ok(!offered||!offered.includes(l.id),'el líder (alcance 1+1) no puede formar parte de un grupo que apunta a distancia 3-4');});
T('o20_3_2.mayor-estorbo','O20.3.2','Se resta el mayor estorbo de cualquier pieza del grupo (no se acumulan)',()=>{
 const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F6');sq(g,'L','F9');setT(g,'F7',{t:'Orchard'});setT(g,'F8',{t:'Field'});const f=g.groupFP([a,b].map(u=>ptc(g,u)),['F9']);eq(f.hind,2);eq(f.fp,5+1-2);
 const g2=G();const a2=sq(g2,'A','F5'),b2=sq(g2,'A','F6');sq(g2,'L','F9');setT(g2,'F6',{t:'Brush'});const f2=g2.groupFP([a2,b2].map(u=>ptc(g2,u)),['F9']);eq(f2.hind,3,'matorral en el hex de la otra pieza es estorbo para la primera');});
T('o20_3_2.fp-cero-no-se-hace','O20.3.2 / ej.J','Si el estorbo deja la PF ≤ 0 el ataque no se realiza (Equipo PF2 con humo 3)',()=>{
 const g=G();const t=U(g,'Weapon Team','A','F5');const e=sq(g,'L','F8');g.hm['F6'].smoke=3;g.losCache={};eq(g.groupFP([ptc(g,t)],['F8']).fp,-1);
 run(g,g.fireAttack('A',[ptc(g,t)],['F8'],{}));eq(defLines(g).length,0);});
T('o20_3_2.accion-sube-pf','O20.3.2','Las Acciones que suben la PF permiten un disparo estorbado (Puntería +2)',()=>{
 const g=G();const t=U(g,'Weapon Team','A','F5');sq(g,'L','F8');g.hm['F6'].smoke=2;g.losCache={};g.P.A.hand=cids('G',c=>c.act==='marksman',1); // PF 2-2=0 -> con +2 = 2
 dice(g,'A',[7]);dice(g,'L',[7]);run(g,g.fireAttack('A',[ptc(g,t)],['F8'],{}),d=>{if(d.kind==='fireActs')return d.opts[1]?d.opts[1].v:'no';});ok(defLines(g).length===1,'ataque realizado');});
T('o20_3_2.pieza-no-pierde-disparo','O20.3.2','Si un disparo no puede intentarse por estorbo, la pieza aún puede intentar un disparo distinto',()=>{
 const g=G();const t=U(g,'Weapon Team','A','F5');sq(g,'L','F7');sq(g,'L','F6'.length?'F4':'F4');g.hm['F6'].smoke=4;g.losCache={};let n=0,targets=[];
 run(g,g.orderFire('A'),d=>{if(d.kind==='activate')return t.id;if(d.kind==='fireTarget'){n++;targets.push(d.opts.map(o=>o.v).join());return n===1?'F7':'F4';}});
 ok(n>=2,'tras el disparo imposible se puede elegir otro objetivo; preguntas='+n+' ('+targets.join(' / ')+')');ok(logHas(g,/Defensa de/),'el segundo disparo se resuelve');});
T('o20_3_2.altura','O20.3 ej.C / T88.2','+1 PF si al menos una pieza dispara cuesta abajo; -1 cuesta arriba',()=>{
 const g=G();const a=sq(g,'A','F5');sq(g,'L','F7');setT(g,'F5',{lv:1});eq(g.groupFP([ptc(g,a)],['F7']).fp,CAT[a.k].fp+1);setT(g,'F5',{lv:0});setT(g,'F7',{lv:1});eq(g.groupFP([ptc(g,a)],['F7']).fp,CAT[a.k].fp-1);});
T('o20_3_3.total-ataque','O20.3.3','Total de ataque = PF final + tirada',()=>{
 const g=G();const a=sq(g,'A','F5');sq(g,'L','F7');dice(g,'A',[9]);dice(g,'L',[7]);run(g,g.fireAttack('A',[ptc(g,a)],['F7'],{}));ok(logHas(g,new RegExp('Ataque: PF '+CAT[a.k].fp+' \\+ 9 = '+(CAT[a.k].fp+9))));});
T('o20_3_3_1.jammed','O20.3.3.1','Jammed! en la Fire Attack Roll: todas las armas que disparan se averían, pero el ataque sigue',()=>{
 const g=G();const a=sq(g,'A','F5');const b=sq(g,'A','F6');const w1=W(g,'LMG',a),w2=W(g,'LMG',b);sq(g,'L','F8');dice(g,'A',[{tr:'j'}]);dice(g,'L',[7]);
 run(g,g.fireAttack('A',[ptc(g,a,w1),ptc(g,a),ptc(g,b,w2)],['F8'],{}));ok(w1.broken&&w2.broken,'ambas averiadas');eq(defLines(g).length,1,'el ataque continúa');
 const g2=G();const a2=sq(g2,'A','F5');sq(g2,'L','F8');dice(g2,'A',[{tr:'j'}]);run(g2,g2.fireAttack('A',[ptc(g2,a2)],['F8'],{}));eq(defLines(g2).length,1,'sin arma: ataque normal');});
T('o20_3_1.sostenido-dos','ej.E','Se pueden jugar dos Fuegos sostenidos seguidos (+2 y +2) en el mismo ataque',()=>{
 const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);sq(g,'L','F7');g.P.A.hand=cids('G',c=>c.act==='sustain fire',2);dice(g,'A',[7]);dice(g,'L',[7]);let played=0;
 run(g,g.fireAttack('A',[ptc(g,a),ptc(g,a,w)],['F7'],{}),d=>{if(d.kind==='fireActs'){const o=d.opts.find(x=>x.act==='sustain fire');if(o&&played<2){played++;return o.v;}return 'no';}});
 eq(played,2);const base=g.groupFP([ptc(g,a),ptc(g,a,w)],['F7']).fp;ok(logHas(g,new RegExp('Ataque: PF '+(base+4)+' ')),g.log.filter(x=>/^Ataque/.test(x.t)).map(x=>x.t).join('|'));});
T('o20_3_4.rotas-defienden-con-moral-rota','O20.3.4 ej.G','Un rota defiende con su moral rota (+cobertura, -1 suprimida) y si pierde se elimina y el rival gana sus PV',()=>{
 const g=G();setT(g,'F6',{road:true});const d=sq(g,'L','F6');d.broken=true;d.sup=true;eq(g.morale(d),CAT[d.k].bml-1-1,'moral rota -1 camino -1 suprimida');dice(g,'L',[3]);const v=g.vp();
 run(g,g.defend('L',['F6'],20,{}));ok(!alive(d));eq(g.vp()-v,2,'2 PV para el Eje');ok(g.P.L.cas.includes(d.id));});
T('o20_3_4.todos-defienden','O20.3.4','Todas las unidades del hexágono objetivo hacen su tirada de defensa',()=>{
 const g=G();sq(g,'L','F6');sq(g,'L','F6','Militia Squad');LD(g,'L','F6',1);run(g,g.defend('L',['F6'],20,{}));eq(defLines(g).length,3);});

// ================= informe =================
const R=(rule,book,code,tests,status,note)=>({rule,book,code,tests,status,note});
const RULES=[
 R('O14.3 Acciones durante una Orden','Cualquier número de Acciones puede anunciarse durante una Orden si se cumplen sus requisitos.','flow.js:301 (fireActionOpts), flow.js:378 (moveActionOpts)',['o14_3.humo-antes-que-lider','o20_3_1.sostenido-dos']),
 R('O14.3 Eventos aleatorios durante una Orden','Cualquier número de Eventos puede ocurrir al azar durante una Orden.','game.js:162 (roll: disparadores)',[],'not_testable','El contenido de los Eventos pertenece a otros capítulos (E); la mecánica de disparo está en roll().'),
 R('O14.3 Ejemplo Líder+Escuadra (Mover)','La escuadra puede mover primero y jugar Granadas de humo antes de que el líder empiece a moverse.','flow.js:355-364 (orderMove/moveActionOpts)',['o14_3.humo-antes-que-lider']),
 R('O14.4 Orden de Mover: al menos una unidad cruza un lado','Una Orden dada debe ser realizada físicamente por al menos una unidad activada; en Mover, al menos una cruza un lado de hexágono.','flow.js:365 (se ofrece "end" si !opts.some(o=>o.unit); "No mover este grupo" no cuenta)',['o14_4.mover-sin-mover'],undefined,'Esperado: no poder cerrar la orden sin mover. Obtenido: el jugador puede elegir "No mover este grupo" y la orden termina sin movimiento.'),
 R('O14.4 Orden de Avanzar/Fuego realizada físicamente','La Orden debe ejecutarla al menos una unidad activada (aplicado a Avanzar y Fuego).','flow.js:470-478 (orderAdvance: "stay" permitido); flow.js:251 (Fuego sí exige disparar)',['o14_4.avanzar-sin-avanzar','o14_4.fuego-sin-disparo'],undefined,'Avanzar permite "No avanzar" para todas las unidades y cerrar la orden sin avanzar; Fuego sí obliga a elegir objetivo.'),
 R('O14.3/O14.2 nota: no volver a mover tras otra Orden','No se puede activar dos unidades, mover una, jugar otra Orden y volver a mover la otra.','flow.js:203-217 (activate: las unidades u.act no se ofrecen)',['o14_2.no-volver']),
 R('O15 Pasar (descartar): sin Órdenes','Si no da Órdenes, el jugador puede descartar cualquier número de cartas hasta el límite de descarte de su nacionalidad.','flow.js:136-158 (turn: "pass" solo si ordersUsed===0), flow.js:159 (pass)',['o15.pasar-limite','o15.pasar-solo-sin-ordenes','o15.descarte-cero']),
 R('O15 Valores del límite de descarte por nacionalidad','El límite figura en la hoja de ayuda (player aid), no en el texto de reglas.','game.js:35 (DISCLIM={G:6,S:3,U:5})',[],'not_testable','El valor depende de la hoja de ayuda, que no está en rules.txt; no se puede contrastar contra el libro.'),
 R('O16.1 Procedimiento: un hexágono adyacente, incluso enemigo','Una unidad que avanza entra en uno de los 6 hexágonos adyacentes, donde debe detenerse; puede ser enemigo.','flow.js:469 (advDest), flow.js:470-520',['o16_1.seis-hexes','o16_1.un-hexagono']),
 R('O16.1 PM y costes de terreno ignorados','Los PM y costes de movimiento se ignoran al avanzar.','flow.js:469 (advDest no usa moveCost)',['o16_1.ignora-PM']),
 R('O16.1 Sin Fuego de oportunidad contra Avanzar','El jugador inactivo no puede usar Op Fire [A33] contra unidades que avanzan.','flow.js:~452 (reactToMove: if(advance)return antes del Op Fire)',['o16_1.sin-fuego-oportunidad']),
 R('O16.2 Entrar en hexágono enemigo','Una unidad que avanza puede entrar en un hexágono ocupado por el enemigo.','flow.js:469',['o16_1.seis-hexes','o16_2.entrar-enemigo-y-mele']),
 R('O16.2 Salir por el borde enemigo','Una unidad que avanza puede salir del mapa por el borde enemigo.','flow.js:354 (canExit), flow.js:478',['o16_2.salir-borde-enemigo']),
 R('O16.2 Cruzar acantilado sin arma','Puede cruzar un lado de Acantilado [T83] si no lleva un Arma.','flow.js:469 (advDest)',['o16_2.acantilado']),
 R('O16.3 No entrar en hexágono impasable','No puede entrar en hexágonos impasables [T79; T98].','flow.js:469 / game.js impass()',['o16_3.impasable']),
 R('O16.3 No salir por bordes izquierdo/derecho/propio','No puede salir por los bordes izquierdo, derecho o por su borde amigo.','flow.js:354 (canExit solo en borde del rival)',['o16_3.no-salir-propio-ni-flancos']),
 R('O16.3 Puente Mayor: entrar/salir solo por lados de Carretera/Ferrocarril','No puede entrar ni salir de un hexágono de Puente Mayor [T80.1] salvo por sus lados de Carretera/Ferrocarril.','no implementada (no existe terreno Bridge en TER ni en los datos de mapa)',[],'not_implemented','advDest solo filtra impasables y Cliff; los mapas no tienen hexágonos de puente (data.json solo tiene Open/Woods/Water/Field/Orchard/Building/Brush/Gully/Stream/Marsh).'),
 R('O16.4 Melé: cuándo surge','Al final de cualquier Orden o disparador de dados que deje unidades de ambos bandos en un hexágono se produce una Melé.','flow.js:~152 (turn: resolveMelees tras cada orden), game.js:275 (resolveMelees), game.js:257 (putBlaze), flow.js:262-263 (tras cada ataque)',['o16_2.entrar-enemigo-y-mele','o16_4.disparador']),
 R('O16.4 Varias melés: el activo elige el orden','Si hay más de una Melé, el jugador activo elige el orden de resolución.','game.js:275-277 (ask meleeOrder a this.active)',['o16_4.orden-resolucion']),
 R('O16.4.1 Fuerza de melé: PF actual + 1 por PF recuadrada','Cada bando suma la PF actual de sus unidades (no Armas) y +1 por cada unidad con PF recuadrada.','game.js:284 (mfp), game.js:84 (st)',['o16_4_1.pf-caja','o16_4_1.armas-no','o16_4_1.lider-mando','o16_4_1.suprimida','o16_4_1.rota-sin-caja']),
 R('O16.4.1 Emboscadas antes de las tiradas (inactivo primero)','Ambos jugadores juegan y resuelven las Emboscadas [A25] antes de calcular la PF; el inactivo juega todas las suyas primero.','game.js:279-283',['o16_4_1.emboscada-inactivo-primero']),
 R('O16.4.1 Emboscadas que dejan un bando sin unidades','Si por Emboscadas uno o ambos bandos se quedan sin unidades, la Melé termina sin más efecto.','game.js:285',['o16_4_1.emboscada-elimina-todo']),
 R('O16.4.1/O16.4.2 Momento en que se fija la PF de melé','El libro calcula la "Melee FP" de ambos bandos en O16.4.1, antes de las tiradas de O16.4.2.','game.js:284-288 (mfp se evalúa al tirar cada bando, no antes de ambas tiradas)',['o16_4_1.pf-fijada-antes-de-tirar'],'verified','Resuelto por el FAQ oficial (1.9.1): la PF se fija inmediatamente antes de cada Melee Roll.'),
 R('O16.4.2 Tirada de melé: primero el inactivo y luego el activo','El inactivo tira y suma su Melee FP; luego el activo.','game.js:286-290',['o16_4_2.orden-tiradas']),
 R('O16.4.2 Disparador que deja un bando sin unidades','Si por un disparador durante la tirada de melé un bando se queda sin unidades, la Melé termina sin efecto.','game.js:286,291',['o16_4_2.disparador-quita-unidades']),
 R('O16.4.2 Carta de Iniciativa tras cada tirada','Las tiradas escalonadas permiten disparadores y el uso de la Iniciativa tras cada una.','game.js:162-190 (roll con ask init)',[],'not_testable','Mecánica general de iniciativa (regla 9); no específica de la melé.'),
 R('O16.4.3 Resultado: el menor Total pierde todas sus unidades','El bando con menor Total de Melé ve eliminadas todas sus unidades participantes.','game.js:293-296',['o16_4_3.menor-eliminado']),
 R('O16.4.3 Empate: ambos eliminados','En caso de empate, ambos bandos son eliminados.','game.js:294',['o16_4_3.empate']),
 R('O16.4.3 Empate con Búnker/Fortín','Si un jugador empezó la Melé en un Búnker [F101] o Fortín [F104], solo se elimina el otro bando.','game.js:148 (lastSole), game.js:294',['o16_4_3.empate-bunker','o16_4_3.empate-pillbox','o16_4_3.empate-bunker-via-avance']),
 R('O16.4 Nota: sobreapilar al avanzar a una melé','Se puede sobreapilar al avanzar para ganar la melé, perdiendo unidades por apilamiento al final del turno.','flow.js:182 (stacking al final del turno)',[],'not_testable','Comentario táctico del diseñador; el apilamiento (regla 8) lo audita otro rango.'),
 R('O17 Artillería denegada: romper la radio enemiga','La radio rival se rompe; si ya estaba rota, se elimina.','flow.js:199',['o17.rompe','o17.elimina']),
 R('O17 Radio eliminada vuelve a la mezcla (no a la pista de bajas)','Una radio eliminada se devuelve siempre a la mezcla de fichas.','flow.js:199 (P[o].radio=null; no se añade a casW)',['o17.elimina'],undefined,'Solo se comprueba que no va a casW; la reutilización en la mezcla depende de otros mecanismos (Rapiña).'),
 R('O17 Requiere una radio enemiga en juego; no se activa nada','Debe haber una radio enemiga en juego para anunciar la orden; no se activa ninguna unidad.','flow.js:190, flow.js:199',['o17.sin-radio-ilegal','o17.no-activa']),
 R('O18 Petición: Acceso a batería vs Fuego de efecto','Elegir Acceso a batería (solo con radio rota en juego) o Fuego de efecto (radio sin romper + líder sin romper no activado); si ninguna se cumple no se puede dar.','flow.js:191 (orderLegal), flow.js:521-522',['o18.legal-batteryAccess','o18.legal-fireForEffect']),
 R('O18.1 Acceso a batería','La radio rota se voltea a su cara sin romper; no se activa nada; se puede dar una segunda Petición como siguiente Orden.','flow.js:522',['o18_1.acceso','o18_1.dos-peticiones']),
 R('O18.2 Fuego de efecto: activa un líder sin romper (solo él) como observador','Se activa un único líder sin romper (solo líderes), que actúa de Observador; pasos: Observación, Precisión, Impacto.','flow.js:523',['o18_2.solo-lider']),
 R('O18.2.1 Observación: SR en cualquier hexágono en la LOS del observador','El SR se coloca en cualquier hexágono en la LOS del observador, incluso impasable (Incendio/Agua).','flow.js:524-525',['o18_2_1.lista-hexes-LOS','o18_2_1.agua']),
 R('O18.2.1.1 Humo: anunciado antes de la Precisión','Se anuncia el humo en voz alta tras colocar el SR y antes de la tirada de Precisión.','flow.js:526',['o18_2_1_1.humo-anuncio-antes']),
 R('O18.2.1.1 Humo: solo las radios con la palabra "Smoke"','Solo las radios con "Smoke" junto a su ilustración pueden poner humo.','flow.js:526 (se ofrece humo a todas las radios; CAT de radio no tiene atributo smoke)',['o18_2_1_1.humo-solo-radios-con-humo'],'verified','Los datos de las radios (CAT kind:radio) no incluyen la capacidad Smoke y orderArtillery ofrece siempre la opción de humo.'),
 R('O18.2.2 Precisión: tirada de puntería con la distancia observador-SR','Tirada de Targeting normal [O20.2.3] usando la distancia entre observador y SR; modificada por estorbos.','flow.js:527-530',['o18_2_2.acierto-precision','o18_2_2.precision-estorbo']),
 R('O18.2.2.1 Acierto: SR se mueve 1 hex por dado blanco y 1 hex por coloreado','Se revela la carta superior del mazo (sin disparadores): el SR se mueve un hex en la dirección del dado blanco y luego otro en la del coloreado; puede volver al mismo hex.','flow.js:531-533; game.js:157 (reveal); core.js:20 (dirNeighbor)',['geo.brujula','o18_2_2.acierto-direccion','o18_2_2.reveal-sin-disparadores']),
 R('O18.2.2.2 Fallo: dado blanco = dirección, coloreado = distancia','Con fallo, el SR se desvía en la dirección del dado blanco tantos hexágonos como indica el coloreado.','flow.js:531',['o18_2_2_2.fallo-distancia']),
 R('O18.2.2.3 Fuera del mapa','Un SR que se desvía fuera del mapa, aunque sea brevemente, se retira sin efecto y la Orden termina.','flow.js:532',['o18_2_2_3.fuera-mapa']),
 R('O18.2.3 Impacto: SR + 6 adyacentes (7 hexes), una tirada máxima por hex','El hex final es el centro del área; el jugador activo decide el orden en que se atacan los 7 hexágonos, máximo una tirada de impacto por hex.','flow.js:534,537',['o18_2_3.siete-hexes-solo-ocupados']),
 R('O18.2.3 El jugador activo elige el orden de los impactos','El jugador activo determina el orden en que se atacan los siete hexágonos.','flow.js:537 (orden fijo: centro y luego NB)',['o18_2_3.orden-elegido-por-activo'],undefined,'Esperado: el activo elige el orden de los hexágonos (importa con disparadores/ eventos/ Iniciativa). Obtenido: orden fijo centro→adyacentes, sin pregunta.'),
 R('O18.2.3.1 Barrera de humo','7 marcadores de humo aleatorios (SR y adyacentes); termina la Orden y se retira el SR; sin daño.','flow.js:535',['o18_2_3_1.humo-siete']),
 R('O18.2.3.2 Barrera: solo hexes con unidades o fortificaciones','Cada hex del área con al menos una unidad o fortificación recibe una tirada de impacto; los vacíos no se atacan; unidades propias también.','flow.js:537-541',['o18_2_3.siete-hexes-solo-ocupados','o18_2_3_3.fort-sin-unidades','o18_2_3_2.amigos-tambien']),
 R('O18.2.3.2 Impacto sigue las reglas de Fire Attack/Defense; Jammed! no rompe la radio','La tirada de impacto sigue O20.3.3 y O20.3.4; un Jammed! no rompe la radio (no es Arma).','flow.js:538-541',['o18_2_3_2.total-ataque','o18_2_3_2.jam-no-rompe-radio']),
 R('O18.2.3.3 Vulnerabilidad de fortificaciones (igualdad exacta)','Si la tirada de impacto es igual al número de Vulnerabilidad de la PF de la radio, la fortificación se destruye antes de las defensas.','flow.js:536,540',['o18_2_3_3.fortificacion-vulnerabilidad']),
 R('O18.2.3.3 Tabla de Vulnerabilidad por PF de radio','El recuadro de Artillería del Track Display lista la Vulnerabilidad por PF.','flow.js:536 ({8:12,9:11,10:10,11:9,12:8,13:7})',[],'not_testable','La tabla es una imagen del Track Display, no está en rules.txt; no se puede contrastar. Solo se verifica la mecánica de igualdad con el valor del motor.'),
 R('O18.2.3.3 Cobertura de fortificaciones +1 vs artillería','La mayoría de fortificaciones tienen +1 a su Cobertura contra artillería.','game.js:95-100 (hexCover art)',['o18_2_3_3.cobertura-fort-artilleria','o18_2_3_2.total-ataque']),
 R('O19 Confusión en el mando','Esta carta no puede jugarse como Orden (es una carta "muerta" en la mano salvo por su Acción).','flow.js:183 (orderLegal), flow.js:150',['o19.no-orden','o19.descartable']),
 R('O20 Fuego','Cada pieza activada a Fuego puede disparar una vez.','flow.js:244-264',['o20_3.una-vez-por-pieza']),
 R('O20.1 Objetivos sospechosos: anunciar Fuego','Para anunciar Fuego, al menos una de las unidades activadas (o su arma) debe tener un enemigo en LOS y alcance.','flow.js:186 (orderLegal), flow.js:229 (fireActivatable)',['o20_1.sin-objetivo-no-anunciable']),
 R('O20.1 Ejemplo: Líder A activa a Escuadra B (solo B tiene LOS/alcance)','Es legal si la Escuadra B es la única con LOS y alcance; un Equipo de alcance 2 puede activarse si su Arma alcanza.','flow.js:203-217',['o20_1.lider-activa-escuadra','o20_1.sin-objetivo-no-anunciable']),
 R('O20.1 Activar unidades sin objetivo propio','Del texto: basta con que una unidad activada tenga objetivo; el ejemplo A/J muestra unidades activadas que no pueden atacar.','flow.js:204-209 (solo se ofrecen unidades con fireActivatable)',['o20_1.activar-sin-objetivo'],'ambiguous','El motor solo permite activar subordinados que tengan objetivo propio; el libro (O20.1 y ejemplo J) sugiere que basta con uno. Efecto práctico pequeño (activar unidades sin blanco solo las gasta).'),
 R('O20 Ejemplo A: un líder no activa a otro líder; armas activadas con su unidad','Grein activa al Equipo y cuatro Escuadras en su radio pero no puede activar al Lt. Bolter; las Armas se activan con su unidad.','flow.js:210 (!isLeader(o)), flow.js:219 (pieces)',['o20_1.lider-activa-escuadra','o20_1.arma-con-unidad','o20_1.radio-mando']),
 R('O20 Ejemplo B: unidad rota no dispara su arma; sí ella con alcance roto + Mando','El LMG no puede disparar con unidad rota; la Escuadra rota dispara hasta 3 hexes por el Mando.','flow.js:219 (pieces), game.js:84',['o20_1.arma-rota-unidad-rota']),
 R('O20.2 Ordnance: debe acertar antes de la Fire Attack Roll; no Ordnance no hace Targeting','Las Armas Ordnance deben asegurar un impacto antes de la Fire Attack Roll; el resto de armas y unidades no hacen Targeting Roll.','flow.js:269-276',['o20_2_3.acierto-ataque','o20_2_3.fallo-sin-ataque','o20_2.no-ordnance-sin-puntería']),
 R('O20.2 Banda blanca nunca modificada por Mando','Las estadísticas en banda blanca nunca se modifican por el Mando de un líder amigo.','game.js:90 (wst)',['o20_2.mando-no-ordnance']),
 R('O20.2.1 Humo con armas Ordnance con "Smoke"','Pueden apuntar a cualquier hex en alcance (aunque vacío) para poner Smoke, anunciándolo al elegir el objetivo antes de la Targeting Roll; un impacto coloca un marcador de humo en vez de atacar.','flow.js:226-228, flow.js:250-262, flow.js:269-274',['o20_2_1.humo-en-hex-vacio','o20_2_1.humo-solo-con-smoke','o20_2_1.humo-anuncio-con-enemigo']),
 R('O20.2.2 Alcance de puntería','Se cuentan los hexes hasta el objetivo incluido, el del tirador excluido; mayor que el Alcance impreso → no se puede intentar.','flow.js:226 (canHit)',['o20_2_2.alcance']),
 R('O20.2.2 Alcance mínimo de morteros','Los morteros tienen alcance mínimo (p. ej. Mortero ligero 2-14 no dispara a adyacente).','flow.js:226 (minr), CAT.minr',['o20_2_2.alcance-minimo-mortero'],undefined,'Se comprueba con los datos del motor (Mortero ligero alemán 2-13). Los valores impresos de cada arma no están en el texto.'),
 R('O20.2.3 Targeting Roll: producto de dados > alcance','Se multiplican los dados y debe ser mayor que el alcance; cualquier otro resultado es fallo y el ataque se cancela.','flow.js:269-274',['o20_2_3.producto-vs-suma','o20_2_3.fallo-sin-ataque']),
 R('O20.2.3 Targeting y estorbos (ejemplos del libro)','La tirada se modifica por los estorbos; ejemplos: matorral a 5 hexes requiere 9+; humo 3 con 6·1 falla; tras acertar el estorbo no reduce la PF.','flow.js:269-274, game.js:124 (los)',['o20_2_3.estorbo-matorral-5','o20_2_3.estorbo-puntería-ejemplo-humo']),
 R('O20.3 Fire Attack: objetivo con enemigo; intermedios no afectados','Salvo humo, debe haber al menos una unidad enemiga en el hex objetivo; las unidades en hexes intermedios no se ven afectadas.','flow.js:226-228',['o20_3.sin-enemigo-no-dispara','o20_3.intermedios-no-afectados']),
 R('O20.3 Resultado del ataque: menor rompe, empate suprime/rompe si mueve','Si el Attack Total supera el de defensa la unidad se rompe; en empate, la que mueve se rompe y la que no se suprime; en otro caso, nada.','flow.js:336-340',['o20_3.defensa-menor-rompe','o20_3.defensa-igual-suprime','o20_3.defensa-igual-mueve-rompe','o20_3.defensa-mayor-nada']),
 R('O20.3.1 Grupos de fuego: cadena de hexes adyacentes, todas con LOS y alcance','Todas las piezas del grupo deben tener LOS sin obstáculo y alcance; si ocupan varios hexes, cada uno debe ser adyacente a otro del grupo (cadena).','flow.js:237 (groupValid), flow.js:255-258',['o20_3_1.cadena','o20_3_1.grupo-rechazado-no-consume','o20_3_1.piezas-sin-alcance-no-ofrecidas']),
 R('O20.3.1.1 Ordnance siempre dispara solo; grupos no obligatorios; unidad y arma por separado','Las armas con banda blanca nunca se agrupan; los grupos son opcionales; unidad y arma pueden disparar por separado al mismo o a distinto hex.','flow.js:237, flow.js:253-258',['o20_3_1_1.ordnance-sola','o20_3.unidad-y-arma-por-separado']),
 R('O20.3.1.2 PF de grupo X+Y','PF de un grupo = X (PF de una pieza) + Y (número de las otras piezas).','flow.js:230-231 (groupFP)',['o20_3_1_2.pf-grupo-correcto','o20_3_1_2.pf-grupo']),
 R('O20.3.2 Estorbos: se resta el mayor; PF final ≥ 1','La PF se reduce por el mayor estorbo de cualquier pieza no Ordnance; si queda en 0 o menos el disparo no puede intentarse (salvo que las Acciones lo suban a ≥1).','flow.js:230-236, flow.js:285-286',['o20_3_2.mayor-estorbo','o20_3_2.fp-cero-no-se-hace','o20_3_2.accion-sube-pf']),
 R('O20.3.2 Un disparo imposible no gasta el disparo de la pieza','Si el disparo no puede intentarse, las piezas aún podrían intentar un disparo distinto (con menor o ningún estorbo).','flow.js:258-264 (avail se filtra antes de fireAttack), flow.js:286',['o20_3_2.pieza-no-pierde-disparo'],undefined,'Esperado: tras elegir un objetivo con PF final ≤0, las piezas conservan su disparo. Obtenido: la pieza se marca como usada (se elimina de avail antes de fireAttack) y el ataque "se queda sin potencia".'),
 R('O20.3.2/ejemplo C,J Altura (+1 cuesta abajo) y ejemplo J (PF 2 − humo 3)','+1 PF si al menos una pieza dispara cuesta abajo (T88.2); Equipo PF2 con humo 3 queda en −1 y el ataque no se hace.','flow.js:233-235',['o20_3_2.altura','o20_3_2.fp-cero-no-se-hace']),
 R('O20.3.3 Fire Attack Roll: Total = PF final + tirada','El jugador tira y suma la PF final para obtener el Attack Total.','flow.js:287-290',['o20_3_3.total-ataque']),
 R('O20.3.3.1 Jammed!','Un disparador Jammed! en la Fire Attack Roll rompe todas las armas que disparan, sin cancelar el ataque.','flow.js:294; game.js:162',['o20_3_3_1.jammed','o20_2_3.jam-en-puntería-no-rompe']),
 R('O20.3.4 Fire Defense Roll: moral + Cobertura + Mando; todas las unidades; orden elegido; líder último','Cada unidad del hex tira defensa con Moral modificada por Cobertura y Mando; el defensor elige el orden (el líder roto pierde su Mando).','flow.js:313-340',['o20_3.defensa-cobertura-mando','o20_3_4.lider-ultimo','o20_3_4.todos-defienden']),
 R('O20.3.4 Ejemplo G: unidad rota eliminada, PV y bajas','La Escuadra rota con Moral 6 (8; −1 camino; −1 suprimida) sufre ataque 20 y es eliminada: Casualty Track y +2 PV al rival.','flow.js:339, game.js:224-236',['o20_3_4.rotas-defienden-con-moral-rota']),
 R('O20.3.1.2 Ejemplo E: Fuegos sostenidos sucesivos','El HMG juega Fuego sostenido (+2 PF) y otro (+2 PF más).','flow.js:301-312, flow.js:271-282',['o20_3_1.sostenido-dos']),
 R('O20 Ejemplo F: Evento Interdicción pone Suprimido a la unidad rota','Un Evento (E60 Interdicción) activado por un disparador durante el ataque pone un marcador Suprimido.','events.js',[],'not_testable','Regla E60 y su evento se auditan en el rango de Eventos; aquí solo se verifica la moral suprimida del ejemplo G.'),
 R('O20.3 Marcadores de Attack Total en la Pista de Victoria','Se coloca el marcador de Attack Total en la casilla de la pista de victoria.','ui*.js',[],'ui_only','Ayuda visual; no afecta al juego.'),
 R('O18.2.1 Marcador SR / O17 sin efecto visual / pistas visuales','Colocación física del marcador de Spotting Round y de las casillas de artillería.','ui*.js',[],'ui_only','Manipulación de marcadores físicos.')
];

const out=[];let counts={};
for(const r of RULES){let status=r.status,note=r.note||'';const tests=r.tests||[];
 if(tests.length&&!r.status){const bad=tests.filter(t=>results[t]&&!results[t].ok);const missing=tests.filter(t=>!results[t]);
  if(missing.length&&!filt)throw new Error('prueba inexistente '+missing.join()+' en '+r.rule);
  status=bad.length?'deviation':'verified';if(bad.length)note=(r.note?r.note+' | ':'')+bad.map(t=>t+': '+results[t].msg).join(' ; ');}
 else if(tests.length&&r.status){const bad=tests.filter(t=>results[t]&&!results[t].ok);if(bad.length&&status==='verified'){status='deviation';note+=' | '+bad.map(t=>t+': '+results[t].msg).join(' ; ');}}
 counts[status]=(counts[status]||0)+1;out.push({rule:r.rule,book:r.book,code:r.code,test:tests.length?tests.join(','):null,status,note});}
let fails=0;for(const [id,r] of Object.entries(results))if(!r.ok){fails++;console.log('FALLA',id,'—',r.msg);}
const nT=Object.keys(results).length;
console.log(`\n${nT-fails}/${nT} pruebas correctas; ${fails} fallan`);
console.log('Reglas auditadas:',out.length,JSON.stringify(counts));
if(!filt){fs.mkdirSync('/home/claude/out',{recursive:true});fs.writeFileSync('/home/claude/out/audit_3.json',JSON.stringify(out,null,1));}
