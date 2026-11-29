// AUDITORÍA 1: reglamento (rules.txt) líneas 1–1053 contra el motor. Uso: node tools/audit_1.js
const RUNG=it=>{let d=it.next();while(!d.done)d=it.next('ok');};
// Escribe /home/claude/out/audit_1.json. Las pruebas montan partidas sintéticas con tools/harness.js y comprueban lo que dice el LIBRO.
const C=require('./harness.js');
const fs=require('fs');
const CAT=C.CAT,CARDS=C.CARDS,NB=C.NB,ALLHEX=C.ALLHEX,hexDist=C.hexDist;
const results={};const ENT=[];
function T(id,fn){let r;try{fn();r={id,ok:true};}catch(e){r={id,ok:false,msg:String(e.message).split('\n')[0]};}results[id]=r;}
const eq=(a,b,m)=>{if(a!==b)throw new Error(`${m||'valor'}: esperado ${b}, obtenido ${a}`);};
const ok=(c,m)=>{if(!c)throw new Error(m||'condición falsa');};
// ---------- infraestructura (copiada/adaptada de ruletests.js) ----------
function G(scen,opts){const g=new C.Game(scen||1,7,Object.assign({askInit:false},opts||{}));
 const B=g.B;B.h={};for(const L of ALLHEX)B.h[L]={t:'Open'};B.edges={};B.links={};B.objHex={};g.losCache={};g.fog=0;
 g.active='A';spare(g);return g;}
function setT(g,h,p){g.B.h[h]=Object.assign({},g.B.h[h],p);g.losCache={};}
function U(g,name,side,hex,x){let k=Object.keys(CAT).find(k=>k.endsWith(':'+name)&&CAT[k].name===name&&k[0]===(g.P[side].nat));if(!k&&name==='Rifle Squad')k=Object.keys(CAT).find(k=>k[0]===g.P[side].nat&&CAT[k].kind==='squad'&&/Line|Rifle/.test(CAT[k].name));if(!k)throw new Error('no existe '+name+' para '+side);
 const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function W(g,name,u){const k=Object.keys(CAT).find(k=>CAT[k].name===name&&k[0]===g.P[u.side].nat);const w=g.newWpn(k,u.side);w.unit=u.id;w.loc='unit';u.wpn=w.id;return w;}
const byNat={};for(const [id,c] of Object.entries(CARDS)){if(c.tr)continue;((byNat[c.nat]=byNat[c.nat]||{})[c.w+','+c.c]=byNat[c.nat][c.w+','+c.c]||[]).push(id);}
function splitSum(s,nat,used){for(let w=1;w<=6;w++){const c=s-w;if(c>=1&&c<=6&&(byNat[nat][w+','+c]||[]).some(id=>!used.has(id)))return [w,c];}throw new Error('suma sin carta '+s+' para '+nat);}
// dados: lista de [w,c] | suma | id de carta (p.ej. 'G-01' para forzar un disparador). El primero de la lista sale primero.
function dice(g,side,list){const nat=g.P[side].nat;const used=new Set();const out=[];
 for(const x of list){if(typeof x==='string'&&CARDS[x]){used.add(x);out.push(x);continue;}
  const [w,c]=Array.isArray(x)?x:splitSum(x,nat,used);const cand=(byNat[nat][w+','+c]||[]).filter(id=>!used.has(id));if(!cand.length)throw new Error(`sin carta ${w}+${c} para ${nat}`);used.add(cand[0]);out.push(cand[0]);}
 const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!used.has(id)).slice(0,30);
 g.P[side].deck=filler.concat(out.slice().reverse());g.P[side].disc=[];g.P[side].hand=g.P[side].hand.filter(c=>!used.has(c));}
function run(g,gen,ans){let r=gen.next(),n=0;ans=ans||(()=>undefined);while(!r.done){const d=r.value;let a=ans(d);if(a===undefined)a=defAns(d);r=gen.next(a);if(++n>600)throw new Error('demasiadas preguntas');}return r.value;}
function defAns(d){if(d.kind==='init')return 'no';if(d.kind==='defActs'||d.kind==='fireActs'||d.kind==='ambush'||d.kind==='noq'||d.kind==='lightwounds')return 'no';if(d.multi)return d.opts.map(o=>o.v);return d.opts[0].v;}
const sq=(g,s,h,n)=>U(g,n||'Rifle Squad',s,h);
const mfp=(g,u)=>{const t=g.st(u);return t.fp+(t.box.includes('F')?1:0);};
function tieDice(g,a,l){const fa=mfp(g,a),fl=mfp(g,l);let ra=7,rl=7+fa-fl;if(rl<3||rl>12){ra=7+fl-fa;rl=7;}dice(g,'A',[ra]);dice(g,'L',[rl]);}
const TM=(g,s,h)=>{const k=Object.keys(CAT).find(k=>k[0]===g.P[s].nat&&CAT[k].kind==='team'&&/Line/.test(CAT[k].name));const u=g.newUnit(k,s);g.place(u,h);return u;};
function LD(g,side,hex,cmd){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='leader'&&CAT[k].cmd===cmd);if(!k)throw new Error('sin líder cmd '+cmd);const u=g.newUnit(k,side);g.place(u,hex);return u;}
function HERO(g,side,hex){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='hero');const u=g.newUnit(k,side);g.place(u,hex);return u;}
function spare(g){for(const s of ['A','L'])U(g,'Rifle Squad',s,s==='A'?'N10':'N1');return g;}
const cardWith=(nat,f,skip)=>Object.keys(CARDS).find(id=>CARDS[id].nat===nat&&f(CARDS[id])&&!(skip||[]).includes(id));
const evCard=(nat,ev)=>cardWith(nat,c=>c.ev===ev);
const hexCard=(nat,h,skip)=>cardWith(nat,c=>c.hex===h&&!c.tr,skip)||cardWith(nat,c=>c.hex===h,skip);
const trigCard=(nat,t,skip)=>cardWith(nat,c=>c.tr===t,skip);
const actCard=(nat,a)=>cardWith(nat,c=>c.act===a);
// fija el mazo: el primero de ids será la siguiente carta que salga
function setDeck(g,side,ids,disc){const nat=g.P[side].nat;const used=new Set(ids.concat(disc||[]));const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!used.has(id)).slice(0,30);
 g.P[side].deck=(ids.length&&ids._noFill?[]:filler).concat(ids.slice().reverse());g.P[side].disc=(disc||[]).slice();g.P[side].hand=g.P[side].hand.filter(c=>!used.has(c));}
function boot(id,opts){const g=new C.Game(id,7,Object.assign({askInit:false},opts||{}));let d=g.step(),n=0;while(d&&d.kind!=='main'&&n++<3000)d=g.step(defAns(d));if(n>=3000)throw new Error('setup no termina');return g;}
const lastIdx=(g,re)=>{for(let i=g.log.length-1;i>=0;i--)if(re.test(g.log[i].t))return i;return -1;};
const firstIdx=(g,re)=>g.log.findIndex(x=>re.test(x.t));
const logHas=(g,re)=>g.log.some(x=>re.test(x.t));
function E(rule,book,code,tests,status,note){ENT.push({rule,book,code,tests:tests?[].concat(tests):[],status:status||'verified',note:note||''});}

// =====================================================================
// INTRODUCCIÓN, ESCALA, CONTENIDO
// =====================================================================
T('intro.bandos',()=>{for(const s of C.SCEN){ok(['G','I'].includes(s.nat.A),'Eje alemán/italiano esc.'+s.id);ok(['S','U','B','F','P'].includes(s.nat.L),'Aliado/partisano esc.'+s.id);}});
E('Introducción: un jugador Eje (Alemania) y otro Aliado (América o Rusia)','Un jugador es el Eje (Alemania) y el otro los Aliados (EE.UU. o URSS).','src/scen.js (nat:{A,L}); src/game.js:42','intro.bandos');
E('Introducción: orden fluido (Órdenes del activo, Acciones de ambos), Eventos aleatorios','El turno es fluido: el activo da Órdenes y ambos juegan Acciones; los Eventos ocurren al azar por disparadores.','src/flow.js:136-158 (turn), src/game.js:162-180 (roll/eventTrigger)',null,'not_testable','Descripción general; las reglas concretas se auditan abajo (5, 1.5-1.9).');
E('Game Scale (escala del juego)','Un hex ~30 m, un turno es un lapso arbitrario; unidad=Líder/Equipo(5)/Pelotón(10).','src/core.js (hexes), CAT fig',null,'not_testable','Texto de ambientación sin efecto en reglas.');
T('cont.mazos',()=>{for(const n of ['G','S','U','B','F','I'])eq(Object.values(CARDS).filter(c=>c.nat===n).length,72,'mazo '+n);eq(Object.values(CARDS).filter(c=>c.nat==='P').length,36,'mazo P');});
T('cont.mapas',()=>{eq(Object.keys(C.DATA.maps.maps).filter(m=>/^\d+$/.test(m)&&+m<=12).length,12,'mapas 1-12');});
E('Contenido: 12 mapas, 3 mazos de 72 cartas (+ carta de iniciativa y 3 cartas trampa fuera del mazo)','Doce mapas (6 dobles), 220 cartas (216 Fate + iniciativa + 3 cheat), tablero de pistas.','build/data.json (CARDS, maps)',['cont.mazos','cont.mapas'],'verified','216 cartas Fate (72x3) y mapas 1..12 presentes; fichas físicas (352+280) y cuadernos no verificables.');
E('Contenido: fichas, reglamento, playbook, ayudas de jugador','352 fichas grandes, 280 pequeñas, 24+24 págs., 4 ayudas.','-',null,'not_testable','Componentes físicos.');
E('Convención de referencias [O16.4] y prefijos O/A/E/T/F','Los números entre corchetes remiten a reglas; O=Órdenes, A=Acciones, E=Eventos, T=Terreno, F=Fortificaciones.','-',null,'not_testable','Convención de lectura.');

// =====================================================================
// GLOSARIO
// =====================================================================
T('glos.activar-una-vez',()=>{const g=G();const a=sq(g,'A','F5');for(const x of g.onMap('A'))x.act=true;let asked=0;const r=run(g,g.activate('A','move',u=>true,'x'),d=>{if(d.kind==='activate')asked++;});eq(r.length,0,'unidad ya activada no se ofrece');eq(asked,0);
 const b=sq(g,'A','F6');const r2=run(g,g.activate('A','move',u=>true,'x'),d=>d.kind==='activate'?b.id:undefined);eq(r2.length,1);ok(b.act,'queda marcada activada');
 // se reinicia al empezar el turno del jugador
 const g2=G();const c=sq(g2,'A','F5');c.act=true;run(g2,g2.turn('A'),d=>d.kind==='main'?'pass':d.kind==='discard'?[]:undefined);ok(!c.act,'act se reinicia al inicio del turno');});
E('Glosario: Activate — una unidad/jugador solo se activa para una Orden por turno','Una unidad normalmente sólo puede activarse para una Orden por turno.','src/flow.js:203-216 (activate: u.act), 136-140 (reinicio)','glos.activar-una-vez');
E('Glosario: Active / Inactive','Activo = jugador cuyo turno es; Inactivo = el otro.','src/flow.js:5-12 (this.active)',['ord.solo-turno-propio','glos.inactivo-primero']);
T('glos.adyacente',()=>{for(const h of ALLHEX){const n=NB[h];ok(n.length>=2&&n.length<=6,'vecinos '+h);for(const x of n){eq(hexDist(h,x),1,'dist '+h+x);ok(NB[x].includes(h),'simetría');}}eq(NB['F5'].length,6);eq(NB['A1'].length<6,true);});
E('Glosario: Adjacent — dos hexes que comparten lado','Hexes adyacentes comparten un lado común; hay 6 vecinos.','src/core.js:36-38 (NB)','glos.adyacente');
T('glos.romper',()=>{const g=G();const u=sq(g,'L','F5');const w=W(g,'LMG',u);run(g,g.breakUnit(u));ok(u.broken&&u.loc==='map');ok(!w.broken,'arma no se rompe sola');run(g,g.breakUnit(u));eq(u.loc,'cas','rota+rota=eliminada');
 const g2=G();const v=sq(g2,'L','F5');const w2=W(g2,'LMG',v);g2.breakWpn(w2);ok(w2.broken);ok(!v.broken,'unidad no se rompe con el arma');g2.breakWpn(w2);eq(w2.loc,'cas','arma rota+rota=eliminada');});
E('Glosario: Break/Broken — pieza con su reverso; rota que se rompe otra vez se elimina','Una pieza no rota que "se rompe" se voltea; una rota que se rompe otra vez se elimina.','src/game.js:224-233 (breakUnit), 241-244 (breakWpn)','glos.romper');
E('Glosario: Command — una de las cinco características, sólo Líderes','Command mide cuánto controla un líder a unidades amigas (ver 3.3.1).','src/game.js:82 (cmdOf)',['unid.comando']);
T('glos.cobertura',()=>{const g=G();setT(g,'F5',{t:'Woods'});const u=sq(g,'A','F5');const b=g.st(u).ml;eq(g.hexCover('F5'),2);eq(g.morale(u),b+2,'cobertura se suma a la moral');
 g.hm['F5'].fort='foxholes';eq(g.hexCover('F5'),3,'no acumulativa: Woods(2)+foxholes(3) = 3, no 5');eq(g.morale(u),b+3);
 const g2=G();setT(g2,'F5',{t:'Building'});g2.hm['F5'].fort='trench';ok(g2.hexCover('F5')===4,'Building(3)+trinchera(4)=4 (la mejor)');});
E('Glosario: Cover — la mejor cobertura de un hex se suma a la Moral; no acumulativa','La mejor cobertura del hex se suma a la Moral de cada unidad; varias coberturas no se acumulan.','src/game.js:95-99 (hexCover), 100 (morale)','glos.cobertura');
T('glos.tirada',()=>{const g=G();const hand=g.P.A.hand.slice();g.P.A.hand=[Object.keys(CARDS).find(i=>CARDS[i].nat==='G')];const hc=g.P.A.hand.slice();dice(g,'A',[[3,5]]);const top=g.P.A.deck[g.P.A.deck.length-1];const dl=g.P.A.deck.length;const r=run(g,g.roll('A','prueba'));
 eq(r.sum,8);eq(r.card,top,'sale de lo alto del mazo');eq(g.P.A.deck.length,dl-1);ok(g.P.A.disc.includes(top),'la carta va al descarte');eq(g.P.A.hand.join(),hc.join(),'la mano no se toca');});
E('Glosario: Die Roll / 1.9 Die Rolls — sólo desde lo alto del mazo, nunca desde la mano','Las tiradas se hacen revelando la carta superior del mazo; sólo cuentan los dos dados (suma).','src/game.js:162-168 (roll)','glos.tirada');
E('Glosario: Enemy — unidad/arma/radio del oponente; hex ocupado por enemigo; hex-objetivo controlado por el rival sin unidad amiga; las fortificaciones nunca son enemigas','El término "enemigo" también cubre un hex-objetivo controlado por el oponente y sin unidad propia; fortificaciones nunca son enemigas/amigas.','src/game.js:enemyIn (sólo unidades)',['glos.enemigo'],'ambiguous','El motor sólo considera "enemigo" un hex con unidades enemigas. La extensión a objetivos controlados vacíos no se aplica; en el texto de mi rango ninguna regla concreta depende de ella (los usos del libro dicen "enemy-occupied"), por lo que no se puede probar un efecto observable.');
T('glos.enemigo',()=>{const g=G();setT(g,'F7',{obj:2});g.B.objHex[2]='F7';g.objCtl[2]='L';ok(!g.enemyIn('F7','A'),'(informativo) el motor no trata el objetivo vacío como enemigo');});
T('glos.evento-mano',()=>{const g=G();g.P.A.hand=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G').slice(0,6);let opts=null;run(g,g.turn('A'),d=>{if(d.kind==='main'&&!opts){opts=d.opts.slice();return 'pass';}if(d.kind==='discard')return [];});
 ok(opts.filter(o=>o.v.startsWith('o:')).length===6,'una opción de Orden por carta');ok(opts.every(o=>o.v.startsWith('o:')||['pass','end','heroMove','heroFire'].includes(o.v)),'sólo Órdenes/pasar: no hay opción de jugar el Evento');});
E('Glosario: Event / 1.7 — los Eventos nunca se juegan desde la mano, sólo vía disparador Event!','Los Eventos no pueden jugarse desde la mano; sólo salen de lo alto del mazo por disparador.','src/flow.js:142-143 (opciones de turno sólo Órdenes), src/game.js:174-176','glos.evento-mano');
T('glos.ficha-arma',()=>{for(const [k,c] of Object.entries(CAT)){if(c.kind==='weapon'){ok(typeof c.fp==='number'&&typeof c.r==='number',k+' sin FP/Rango');}if(c.kind==='squad'||c.kind==='team'||c.kind==='leader'||c.kind==='hero'){for(const f of ['fp','r','mv','ml','bfp','br','bmv','bml'])ok(typeof c[f]==='number',k+' sin '+f);}if(c.kind==='leader')ok(typeof c.cmd==='number',k+' sin Command');else if(c.kind!=='hero')ok(c.cmd===undefined,k+' no es líder y tiene Command');}});
E('Glosario: FP / Range / Morale / Movement / MP / Weapon (los Weapons siempre tienen FP y Rango)','Las cinco características base; los Weapons siempre llevan FP y Range.','build/data.json CAT; src/game.js:84-93 (st), wst','glos.ficha-arma');
E('Glosario: Friendly — unidad/arma/radio propio; hex con unidad propia; hex-objetivo propio sin enemigo; fortificaciones nunca amigas','Análogo a Enemy.','src/game.js:enemyIn/at',['glos.enemigo'],'ambiguous','Ver "Enemy".');
E('Glosario: Marker, MG, MP, SR, Piece, Posture, Random Hex, Range, OB (definiciones)','Definiciones de términos.','-',null,'not_testable','Definiciones sin efecto autónomo; las reglas que las usan se prueban en su sitio (1.1, 1.8, 3.1).');
T('glos.estorbo',()=>{ // Obstacle bloquea LOS a través (no hacia dentro/fuera); Hindrance no acumulativa; el humo sí afecta dentro/fuera
 const g=G();setT(g,'F6',{t:'Woods'});ok(g.los('F5','F7').ok===false,'Woods intermedio bloquea');ok(g.los('F5','F6').ok,'hacia dentro del obstáculo se ve');ok(g.los('F6','F8').ok,'desde dentro del obstáculo se ve');
 const h=G();setT(h,'F6',{t:'Field'});setT(h,'F7',{t:'Field'});const a=h.los('F5','F8');ok(a.ok);eq(a.hind,1,'dos Sembrados no se acumulan (1)');
 const s=G();s.hm['F8'].smoke=3;eq(s.los('F5','F8').hind,3,'el humo en el hex destino sí estorba (hacia dentro)');s.hm['F5'].smoke=4;eq(s.los('F5','F8').hind,4,'humo en origen: estorba; no se acumulan (max 4 no 7)');});
E('Glosario: Obstacle / Hindrance / LOS — obstáculo bloquea a través (no dentro/fuera); estorbos no acumulativos (salvo humo dentro/fuera)','Un Obstacle bloquea la LOS a través, nunca hacia/desde su hex; los Hindrances no se acumulan y afectan a través del hex (el humo también dentro/fuera).','src/game.js:105-129 (losStatic/los)','glos.estorbo','verified','Regla 10 completa fuera de mi rango; aquí sólo la definición del glosario.');
T('glos.ordnance',()=>{ // sin grupo; sin Op Fire; sin bono de líder; ha de impactar antes (tirada de dados multiplicados)
 const g=G();const a=sq(g,'A','F5');const w=W(g,'Medium Mortar',a);const b=sq(g,'A','F6');sq(g,'L','F9');LD(g,'A','F5',2);
 const ws=g.wst(w);eq(ws.fp,CAT[w.k].fp,'sin bono de líder en FP');eq(ws.r,CAT[w.k].r,'sin bono de líder en alcance');
 ok(!g.groupValid([{u:a.id,w:w.id},{u:b.id,w:null}]),'ordnance no forma grupo de fuego');
 ok(!g.pieces(a,true).some(p=>p.w),'ordnance no participa en Op Fire');ok(g.pieces(a,false).some(p=>p.w),'pero sí en fuego normal');
 // targeting: 2x2=4 contra rango 4 (F5->F9): no impacta -> sin ataque
 const g2=G();const a2=sq(g2,'A','F5');const w2=W(g2,'Medium Mortar',a2);const d2=sq(g2,'L','F9');dice(g2,'A',[[2,2]]);dice(g2,'L',[7]);run(g2,g2.fireAttack('A',[{u:a2.id,w:w2.id}],['F9'],{}));ok(!logHas(g2,/Ataque:/),'fallo de puntería: no hay ataque');ok(!d2.broken&&!d2.sup);
 const g3=G();const a3=sq(g3,'A','F5');const w3=W(g3,'Medium Mortar',a3);sq(g3,'L','F9');dice(g3,'A',[[2,3],8]);dice(g3,'L',[7]);run(g3,g3.fireAttack('A',[{u:a3.id,w:w3.id}],['F9'],{}));ok(logHas(g3,/Ataque:/),'impacto (6>4): hay ataque');});
E('Glosario: Ordnance — debe impactar antes de atacar, no entra en Fire Group, no Op Fire, sin bono de líder','Ordnance (banda blanca): debe impactar al objetivo; no forma grupo; no Op Fire; el líder no mejora sus stats.','src/flow.js:219-221 (pieces), 237 (groupValid), src/game.js:90-93 (wst), src/flow.js:268-272 (puntería)','glos.ordnance');
E('Glosario: Op(portunity) Fire','Poder jugar Fire como Acción para disparar repetidamente a unidades que se mueven [A33].','src/flow.js:355+ (orderMove/Op Fire)',null,'not_testable','Regla A33 fuera de mi rango.');
E('Glosario: Order — habilidad en la parte superior de la carta; sólo en el turno propio','Las Órdenes sólo se pueden jugar en el turno propio.','src/flow.js:136-158',['ord.solo-turno-propio'],'verified');
T('ord.solo-turno-propio',()=>{// el jugador inactivo nunca recibe pregunta "main"
 const g2=G();let sides=new Set();dice(g2,'A',[7]);g2.P.A.hand=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G').slice(0,6);run(g2,g2.turn('A'),d=>{sides.add(d.side+':'+d.kind);if(d.kind==='main')return 'pass';if(d.kind==='discard')return [];});ok(!sides.has('L:main'),'L no recibe pregunta de Orden en turno de A');});
E('Glosario: Turn — un jugador realizando Órdenes o descartando cartas','Un Turno es un jugador haciendo una o más Órdenes o descartando.','src/flow.js:136-158',['turno.estructura']);
E('Glosario: VP, Unit (ficha grande con soldados), Marker','Definiciones.','-',null,'not_testable','Definiciones.');
E('Glosario: Inactive player goes first cuando ambos deben hacer algo simultáneamente','Si una situación exige que ambos jugadores hagan algo a la vez, el inactivo va primero.','src/game.js:200,202 (timeAdvance), src/flow.js:174 (stacking), 5ª línea de Fuego',['glos.inactivo-primero','tiempo.refuerzos-orden','tiempo.digin-orden']);
T('glos.inactivo-primero',()=>{const g=G();g.active='A';for(let i=0;i<4;i++){TM(g,'A','F5');TM(g,'L','F7');}const sides=[];run(g,g.stacking(),d=>{if(d.kind==='overstack'){sides.push(d.side);}});eq(sides[0],'L','el inactivo (L) resuelve primero el exceso de apilamiento');eq(sides[1],'A');});
E('Glosario: Example A — Walking Wounded puede devolver una unidad eliminada del rival','El Evento no dice "friendly": puedes devolver una unidad eliminada enemiga.','src/events.js:82-85',['glos.walking']);
T('glos.walking',()=>{const g=G();const u=sq(g,'L','F9');RUNG(g.eliminate(u));let offered=null;
 const e=evCard('G','walking wounded');dice(g,'A',[]);setDeck(g,'A',[e,hexCard('G','F5')]);run(g,g.eventTrigger('A'),d=>{if(d.kind==='evUnit'&&!offered){offered=d.opts.map(o=>o.v);return u.id;}});ok(offered&&offered.includes(u.id),'se ofrece la unidad enemiga eliminada');ok(u.loc==='map'&&u.broken,'vuelve rota');});
T('glos.jammed-no-cancela',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);const d=sq(g,'L','F7');dice(g,'A',['G-01']);dice(g,'L',[7]);run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F7'],{}));ok(w.broken,'arma rota');ok(logHas(g,/Defensa de/),'el ataque continúa y el defensor tira');ok(logHas(g,/Ataque: PF/),'se calcula el total');});
E('Glosario: Example B — Jammed! rompe las armas pero NO cancela el ataque','El disparador Jammed! sólo rompe las armas; el ataque no se cancela.','src/game.js:178 (jam), src/flow.js:294','glos.jammed-no-cancela');

// =====================================================================
// 1 CARTAS DE DESTINO
// =====================================================================
E('1 (intro): cada mano necesita carta; sólo el Orden/Acción de una carta en mano; la carta de iniciativa y las cheat no son Fate','Sin carta en mano no hay Orden ni Acción; en mano sólo cuenta la Orden o la Acción; la Iniciativa/cheat no son Fate.','src/flow.js:136-158 (todo vía cartas), build/data.json',['glos.evento-mano','cont.mazos'],'verified','No existe ningún camino de orden sin carta; las 216 cartas son todas Fate de 3 naciones.');
E('1 (intro): "carta" sin identificador = carta Fate','Interpretación de términos.','-',null,'not_testable','Convención de lectura.');
E('1.0 Golden Rule — el efecto de una carta prevalece sobre las reglas (p.ej. Interrogatorio vs 1.2)','Si una carta contradice una regla, manda la carta.','src/events.js:55-57 (interrogation muestra la mano)',['glos.interrogacion'],'verified');
T('glos.interrogacion',()=>{const g=G();const c=evCard('S','harden');g.P.L.hand=[c];dice(g,'A',[]);setDeck(g,'A',[evCard('G','interrogation')]);let rev=null;run(g,g.eventTrigger('A'),d=>{if(d.kind==='interrog'){rev=d.revealHand;return c;}});eq(rev,'L','la mano del rival se muestra al que lee el Evento');ok(g.P.L.disc.includes(c)&&!g.P.L.hand.includes(c));});

// 1.1 mano
T('mano.tamano-escenarios',()=>{for(const s of C.SCEN){const g=new C.Game(s.id,3,{askInit:false});for(const x of ['A','L']){const exp=(s.ssr.handSize&&s.ssr.handSize[x])||(s.nat[x]==='P'?{attack:5,recon:4,defend:3}:{attack:6,recon:5,defend:4})[s.posture[x]];eq(g.P[x].hs,exp,`esc.${s.id} ${x} (${s.posture[x]})`);}}});
T('mano.inicial',()=>{for(const id of [2,3,5]){const g=boot(id);for(const x of ['A','L'])eq(g.P[x].hand.length,g.P[x].hs,`mano inicial esc.${id} ${x}`);}});
E('1.1 Hand Size — Ataque 6, Reconocimiento 5, Defensa 4; también la mano inicial','El tamaño de mano depende de la Postura: Attack 6, Recon 5, Defend 4; determina las cartas iniciales y hasta cuántas se roban.','src/game.js:34 (HANDSIZE), 45 (hs), src/flow.js:128-131 (mano inicial)',['mano.tamano-escenarios','mano.inicial']);
E('1.2 Card Knowledge — manos y mazo secretos, descarte público','Las cartas en mano son secretas, el mazo boca abajo, el descarte es público.','src/ui*.js',null,'ui_only','Visibilidad de información; el motor guarda el descarte (P.disc) como pila pública.');
T('rev.descarte',()=>{const g=G();const top=g.P.A.deck[g.P.A.deck.length-1];const c=run(g,g.reveal('A'));eq(c,top);eq(g.P.A.disc[g.P.A.disc.length-1],top,'sobre el descarte');eq(g.lastReveal.card,top);});
E('1.3 Revealing Cards — revelar = carta superior boca arriba sobre el descarte','Revelar una carta: la superior del mazo se gira y se pone encima del descarte.','src/game.js:157-158 (reveal)','rev.descarte');
T('mazo.barajado',()=>{const g=G();const P=g.P.A;P.deck=P.deck.slice(0,5);P.disc=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G'&&!P.deck.includes(i)).slice(0,9);const O=g.P.L.deck.slice(),OD=g.P.L.disc.slice();const t0=g.time;run(g,g.timeAdvance('A','prueba'));eq(P.deck.length,14,'mazo+descarte juntos');eq(P.disc.length,0,'descarte vacío');eq(g.P.L.deck.join(),O.join(),'el mazo del otro no se toca');eq(g.P.L.disc.join(),OD.join());eq(g.time,t0+1);});
E('1.4 Reshuffle — en cada avance de tiempo el jugador que lo provoca baraja descarte+mazo','En cada Time Advance un jugador baraja su descarte y su mazo juntos para formar un nuevo mazo.','src/game.js:156 (reshuffle), 182-183','mazo.barajado');
E('1.5 Orders — una carta jugada por Orden va al descarte; la Acción no puede jugarse hasta volver a robar','Al jugar una carta por su Orden se descarta inmediatamente.','src/game.js:159 (playCard), src/flow.js:152-153',['ord.descarta']);
T('ord.descarta',()=>{const g=G();const cs=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G'&&CARDS[i].ord==='advance').slice(0,2);g.P.A.hand=cs.slice();g.P.A.orders=1;sq(g,'A','F5');const dl=g.P.A.disc.length;let jugada=null;run(g,g.turn('A'),d=>{if(d.kind==='main'&&!jugada){jugada=cs[0];return 'o:'+cs[0];}});ok(g.P.A.disc.includes(cs[0]),'carta de la Orden en el descarte');ok(!g.P.A.hand.includes(cs[0]),'ya no en mano');});
E('1.6 Actions — jugable en cualquier turno si se cumple el requisito; la carta jugada va al descarte','Una Acción se puede jugar en el turno de cualquiera si cumple el prerrequisito; al jugarla va al descarte (su Orden se pierde).','src/flow.js (defend/fireAttack), src/game.js:159',['acc.descarta']);
T('acc.descarta',()=>{const g=G();setT(g,'F6',{t:'Woods'});const d=sq(g,'L','F6');const c=actCard('S','conceal');g.P.L.hand=[c];dice(g,'L',[7]);let jugada=false;
 run(g,g.defend('L',['F6'],14,{}),x=>{if(x.kind==='defActs'&&!jugada){jugada=true;return 'conceal';}});ok(jugada);ok(g.P.L.disc.includes(c)&&!g.P.L.hand.includes(c),'Camuflaje (del jugador inactivo en turno ajeno) va al descarte');});
E('1.6 Actions (jugable por el inactivo durante el turno del activo)','Acciones en cualquier turno, de cualquiera.','src/flow.js:312-328 (defActs)',['acc.descarta'],'verified','Camuflaje del inactivo en defensa.');
E('1.7 Events — sólo del mazo, por disparador, nunca de la mano','Los Eventos nunca se juegan desde la mano, sólo por disparador Event!.','src/game.js:174-176; src/flow.js:142','glos.evento-mano');
// 1.8 hex aleatorios
T('hexalea.valido',()=>{for(const c of Object.values(CARDS)){ok(/^[A-O]([1-9]|10)$/.test(c.hex)&&ALLHEX.includes(c.hex),'hex inválido '+c.hex+' '+c.id);}});
T('hexalea.revela',()=>{const g=G();const c=hexCard('G','H3');setDeck(g,'A',[c]);const h=run(g,g.randomHex('A'));eq(h,'H3');ok(g.P.A.disc.includes(c),'la carta revelada va al descarte');eq(g.lastHex.hex,'H3');});
T('hexalea.armas',()=>{ // el número se compara con cada arma rota en juego, antes de aplicar el efecto
 const mk=(hx)=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);w.broken=true;setDeck(g,'A',[hexCard('G',hx)]);run(g,g.randomHex('A'));return w;};
 let w=mk('F5');ok(!w.broken&&w.loc==='unit','número 5 en rango Fix [5,6] -> reparada');w=mk('F7');eq(w.loc,'cas','número 7 en rango Elim [7,8] -> eliminada');w=mk('F9');ok(w.broken&&w.loc==='unit','número 9 fuera de ambos -> sigue rota');
 // se comprueba para armas de ambos bandos
 const g=G();const a=sq(g,'L','F8');const w2=W(g,'LMG',a);w2.broken=true;setDeck(g,'A',[hexCard('G','F1')]);run(g,g.randomHex('A'));ok(!w2.broken,'número 1: LMG soviética Fix [1,2] -> debe repararse (también armas del rival)');});
E('1.8 Random Hexes — hex de la carta revelada; su número afecta a armas rotas','Se revela la carta superior y su hex letra-número determina dónde ocurre el Sniper/Evento; su número se compara con las armas rotas [11.4].','src/game.js:259-263 (randomHex)',['hexalea.valido','hexalea.revela','hexalea.armas']);

// =====================================================================
// 1.9 DADOS Y DISPARADORES
// =====================================================================
T('dados.suma',()=>{const g=G();dice(g,'A',[[4,2]]);const r=run(g,g.roll('A','x'));eq(r.sum,6);eq(r.prod,8,'(producto para la tirada de puntería)');});
E('1.9 Die Rolls — suma de los dos dados; excepción: Targeting se multiplica','Los dos dados se suman; en una Targeting Roll se multiplican [O20.2.3].','src/game.js:165 (sum/prod), src/flow.js:268-271','dados.suma');
T('trig.evento-ejecuta',()=>{const g=G();const u=sq(g,'A','F5');const e=trigCard('G','e');const h=evCard('G','harden');const dl=g.P.A.deck.length;setDeck(g,'A',[e,h]);let lado=null;const r=run(g,g.roll('A','x'),d=>{if(d.kind==='evUnit'){lado=d.side;return u.id;}});ok(u.vet,'se ejecutó el Evento de la carta revelada');eq(lado,'A','decide el jugador que lo lee');eq(r.sum,7);ok(g.P.A.disc.includes(h),'la carta del Evento se descarta (se revela)');});
T('trig.evento-defensor',()=>{const g=G();const u=sq(g,'L','F6');const e=trigCard('S','e');const h=evCard('S','harden');const dA=g.P.A.deck.slice();setDeck(g,'L',[e,h]);let lado=null;run(g,g.roll('L','x'),d=>{if(d.kind==='evUnit'){lado=d.side;return u.id;}});eq(lado,'L','el que tira (aunque sea el inactivo) lee y decide');eq(g.P.A.deck.join(),dA.join(),'se usa el mazo del que tira');ok(u.vet);});
E('1.9.1 Die Triggers — pausan el juego y se resuelven por completo antes de aplicar el resultado','Cuatro disparadores: Event!, Jammed!, Sniper!, Time!; pausan el juego y se resuelven antes.','src/game.js:171-178 (roll)',['trig.evento-ejecuta','trig.evento-defensor']);
E('1.9.1.1 Event! Trigger — el que tira revela la carta superior y ejecuta su Evento; decide el que lo lee','El jugador que tira revela la carta superior de su mazo, ignora el resto y ejecuta el Evento; salvo indicación, decide quien lo lee.','src/game.js:175, src/events.js:4-8',['trig.evento-ejecuta','trig.evento-defensor']);
// Jammed
T('trig.jam-ataque',()=>{const g=G();const a=sq(g,'A','F5');const w1=W(g,'LMG',a);const b=sq(g,'A','F6');const w2=W(g,'LMG',b);const w3=W(g,'LMG',sq(g,'A','F4'));const d=sq(g,'L','F7');dice(g,'A',['G-01']);dice(g,'L',[7]);
 run(g,g.fireAttack('A',[{u:a.id,w:w1.id},{u:b.id,w:w2.id}],['F7'],{}));ok(w1.broken&&w2.broken,'todas las armas que disparan se rompen');ok(!w3.broken,'las que no disparan no');});
T('trig.jam-no-defensa',()=>{const g=G();const a=sq(g,'A','F5');sq(g,'A','F4');const d=sq(g,'L','F7');const wd=W(g,'LMG',d);dice(g,'A',[7]);dice(g,'L',['S-01'].filter(i=>CARDS[i]&&CARDS[i].tr==='j'));
 if(!CARDS['S-01']||CARDS['S-01'].tr!=='j')dice(g,'L',[trigCard('S','j')]);run(g,g.fireAttack('A',[{u:a.id,w:null}],['F7'],{}));ok(!wd.broken,'una tirada de defensa con Jammed! no rompe armas');});
T('trig.jam-puntería',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'Medium Mortar',a);sq(g,'L','F9');dice(g,'A',['G-01']);dice(g,'L',[7]);run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F9'],{}));ok(!w.broken,'la Targeting Roll no dispara Jammed!');});
T('trig.jam-melee',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);const b=sq(g,'L','F5');dice(g,'A',['G-01']);dice(g,'L',[7]);run(g,g.melee('F5'));ok(!w.broken,'la tirada de melé no dispara Jammed!');});
E('1.9.1.2 Jammed! Trigger — sólo la Fire Attack Roll; rompe todas las armas que disparan','Jammed! sólo en la Fire Attack Roll (no Targeting ni otras): todas las armas que disparan se rompen; Radios y Minas no son armas.','src/game.js:178; src/flow.js:291-294',['trig.jam-ataque','trig.jam-no-defensa','trig.jam-puntería','trig.jam-melee']);
// Sniper
T('trig.sniper',()=>{const g=G();const e=sq(g,'L','F5');const f=sq(g,'A','F6');const lejos=sq(g,'L','F8');const hc=hexCard('G','F5');const sn=trigCard('G','s');setDeck(g,'A',[sn,hc]);let opts=null,lado=null;
 run(g,g.roll('A','x'),d=>{if(d.kind==='sniper'){opts=d.opts.filter(o=>o.unit).map(o=>o.unit);lado=d.side;return e.id;}});
 ok(opts&&opts.includes(e.id)&&opts.includes(f.id),'unidades en o adyacentes al hex (de cualquier bando)');ok(!opts.includes(lejos.id),'a 2 hexes no');eq(lado,'A','elige quien tira');ok(e.broken,'la unidad elegida se rompe');ok(g.P.A.disc.includes(hc),'carta de hex revelada');});
T('trig.sniper-opcional',()=>{const g=G();const e=sq(g,'L','F5');setDeck(g,'A',[trigCard('G','s'),hexCard('G','F5')]);run(g,g.roll('A','x'),d=>d.kind==='sniper'?'no':undefined);ok(!e.broken,'"puede" elegir: puede no dañar');});
E('1.9.1.3 Sniper! Trigger — se revela la carta, hex aleatorio; el que tira puede romper una unidad en o adyacente','El que tira revela la carta superior, mira su hex aleatorio y puede elegir una unidad en o adyacente a ese hex y romperla.','src/game.js:264-272 (sniper)',['trig.sniper','trig.sniper-opcional']);
// Time
T('trig.tiempo',()=>{const g=G();const t0=g.time;const O=g.P.L.deck.slice();const P=g.P.A;const tcard=trigCard('G','t');setDeck(g,'A',[tcard]);const n=P.deck.length+P.disc.length;run(g,g.roll('A','x'));eq(g.time,t0+1,'el tiempo avanza 1');eq(P.deck.length,n,'baraja descarte+mazo');eq(P.disc.length,0);eq(g.P.L.deck.join(),O.join());});
E('1.9.1.4 Time! Trigger — hace un Time Marker Advancement','Time! pausa el juego para hacer un Time Marker Advancement [6.1.2].','src/game.js:177',['trig.tiempo']);
// IMPORTANTE: última carta + disparador no-Time: tras avance de tiempo
T('trig.ultima-carta-orden',()=>{const g=G();g.shuffle=a=>a.reverse();const e=trigCard('G','e');const h=evCard('G','harden');const u=sq(g,'A','F5');g.P.A.deck=[e];g.P.A.disc=[h];g.sd=12;g.time=1;
 run(g,g.roll('A','x'),d=>d.kind==='evUnit'?u.id:undefined);const iT=firstIdx(g,/AVANCE DEL TIEMPO/),iE=firstIdx(g,/EVENTO para/);ok(iT>=0&&iE>=0,'ambos ocurren');ok(iT<iE,'el avance de tiempo precede al Evento (libro)');eq(g.time,2,'sólo un avance');});
E('1.9.1 IMPORTANT — disparador no-Time por la última carta del mazo se resuelve después del Time Marker Advancement','Un disparador que no sea Time! obtenido con la última carta del mazo se resuelve tras el avance del marcador de tiempo.','src/game.js:172-175','trig.ultima-carta-orden');
T('trig.sin-anidar',()=>{ // tirada dentro de un disparador no produce disparador: Blaze -> huida a hex enemigo -> melé; la tirada de melé es una carta de Sniper!
 const g=G();const a=sq(g,'A','F5');const l=sq(g,'L','F6');const e=trigCard('G','e');const bl=evCard('G','blaze');const hx=hexCard('G','F5');
 setDeck(g,'A',[e,bl,hx]);setDeck(g,'L',[trigCard('S','s'),trigCard('S','e')]);
 run(g,g.roll('A','x'),d=>{if(d.kind==='flee')return 'F6';});
 ok(logHas(g,/MELÉ en F6/),'hubo melé durante el disparador');ok(!logHas(g,/Francotirador (aliados|eje)/i),'la tirada de melé dentro del disparador no dispara Sniper!');eq((g.log.filter(x=>/EVENTO para/.test(x.t))).length,1,'no hay Evento anidado');});
E('1.9.1 IMPORTANT — una tirada hecha al resolver un disparador no puede producir otro disparador','Toda tirada dentro de un disparador ignora Jammed!, Event!, Sniper! y Time!.','src/game.js:174 (!this.inTrig), 190 (noTrig muerte súbita)',['trig.sin-anidar','trig.sd-sin-disparador']);
T('trig.sd-sin-disparador',()=>{const g=G();g.shuffle=a=>a;g.sd=1;g.time=0;const sn=trigCard('G','s');g.P.A.deck=[];g.P.A.disc=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G'&&!CARDS[i].tr).slice(0,5).concat([sn]);run(g,g.timeAdvance('A','x'));ok(logHas(g,/muerte súbita/),'hubo tirada de muerte súbita');ok(!logHas(g,/Francotirador/),'la tirada de muerte súbita no dispara Sniper!');});
// Resultado se aplica después del disparador (ejemplo Retirada + Médico)
T('trig.resultado-diferido',()=>{ // Rout: sumas de Evento = 7; unidad rota con Moral 6 (arroyo -1) -> retirada 1 tras el Médico que la recupera
 const g=G();setT(g,'F5',{t:'Stream'});setT(g,'F4',{t:'Open'});const u=sq(g,'L','F5');u.broken=true;const ml=g.morale(u);ok(ml<7,'moral '+ml);
 const e=trigCard('G','e');const med=evCard('G','medic');setDeck(g,'A',[e,med]);g.P.A.posture='attack';const h0=u.hex;
 run(g,g.orderRout('A'),d=>{if(d.kind==='routWho')return 'L';if(d.kind==='evUnit')return u.id;});
 ok(!u.broken,'el Médico la recuperó');ok(u.hex!==h0||u.loc!=='map','aun así ejecuta la retirada pendiente (libro)');});
E('1.9.1 IMPORTANT — los cuatro disparadores se hacen completos antes de aplicar el resultado de la tirada (ejemplo Rout 7/Event/Médico)','El resultado queda fijado pero no se aplica hasta resolver el disparador; la unidad rallied por Médico igualmente se retira.','src/game.js:171-179, src/flow.js:501-511','trig.resultado-diferido');

// =====================================================================
// 2 MAPAS
// =====================================================================
T('mapa.hexes',()=>{eq(ALLHEX.length,150);for(const id of ['1','2','3','4','5','6','7','8','9','10','11','12']){const m=C.DATA.maps.maps[id];ok(m&&m.hexes,'mapa '+id);for(const L of Object.keys(m.hexes))ok(ALLHEX.includes(L),'id de hex válido '+id+L);ok(C.DATA&&true);}for(const L of ALLHEX)ok(/^[A-O]([1-9]|10)$/.test(L));});
E('2.1 The Battlefield — rejilla hexagonal, terreno por hex, punto central, identificador letra-número','Cada hex tiene terreno, punto central para LOS e identificador (p.ej. C7).','src/core.js:13-20 (ALLHEX), Board','mapa.hexes');
T('mapa.numero',()=>{for(const s of C.SCEN){ok(C.DATA.maps.maps[s.map],'esc.'+s.id+' mapa '+s.map);}});
E('2.2.1 Map Border — número de mapa identifica el mapa del escenario','El número de mapa (arriba a la derecha) identifica qué mapa usa un escenario.','src/scen.js (map), src/game.js:41','mapa.numero');
E('2.2.2 Compass — brújula de 6 lados: 1 arriba, 4 abajo, 2 y 3 derecha, 5 y 6 izquierda (dirección aleatoria)','Brújula hexagonal para orientar el mapa y determinar dirección en artillería/Eventos; 1 arriba, 4 abajo, 2-3 derecha, 5-6 izquierda.','src/core.js:41-47 (dirNeighbor)',['mapa.brujula2']);
E('2.2.3 Artillery Boxes — dos esquinas opuestas para el marcador de Radio','Dos esquinas del mapa contienen Artillery Boxes para la Radio.','src/game.js:P.radio (no es una casilla del mapa)',['mapa.radio-caja'],'verified');
T('mapa.radio-caja',()=>{const g=boot(3);for(const x of ['A','L']){const r=g.P[x].radio;if(r)eq(r.loc,'radio','la radio vive fuera de los hexes (Artillery Box)');}ok(Object.values(g.wpns).filter(w=>CAT[w.k].kind==='radio'&&w.loc==='map').length===0);});
T('mapa.objetivos',()=>{for(const id of ['1','2','3','4','5','6','7','8','9','10','11','12']){const B=new C.Game(1,1,{askInit:false}).B;}let bad=[];for(const s of C.SCEN){if(s.ssr&&s.ssr.gliders)continue;const g=new C.Game(s.id,1,{askInit:false});const nums=Object.keys(g.B.objHex).map(Number).sort();if(nums.join()!=='1,2,3,4,5')bad.push(s.id+':'+nums.join());}ok(!bad.length,'mapas sin los 5 objetivos: '+bad.join(' '));});
E('2.3 Objectives — cinco objetivos numerados 1-5 por mapa; valor según fichas en juego','Cada mapa contiene cinco Objetivos (círculos rojos 1-5); su valor depende de las fichas de objetivo en juego.','build/data.json maps; src/game.js:136-141 (objVal)',['mapa.objetivos']);
// =====================================================================
// 3 UNIDADES
// =====================================================================
T('unid.figuras',()=>{for(const [k,c] of Object.entries(CAT)){if(k.startsWith('P:'))continue;if(c.kind==='leader'||c.kind==='hero')eq(c.fig,1,k);if(c.kind==='team')eq(c.fig,2,k);if(c.kind==='squad')eq(c.fig,4,k);}});
E('3 Units — Name/Rank sin efecto; Figures: 1 Líder, 2 Equipo (5 hombres), 4 Pelotón (10)','Una figura = Líder, dos = Equipo, cuatro = Pelotón (afecta al apilamiento).','build/data.json CAT.fig; src/game.js:fig','unid.figuras');
T('unid.stats',()=>{const g=G();const u=sq(g,'A','F5');const c=CAT[u.k];const s=g.st(u);eq(s.fp,c.fp);eq(s.r,c.r);eq(s.mv,c.mv);eq(s.ml,c.ml);const v=sq(g,'A','F6');v.broken=true;const t=g.st(v);eq(t.fp,c.bfp);eq(t.r,c.br);eq(t.mv,c.bmv);eq(t.ml,c.bml);ok(t.fp<s.fp||t.r<s.r,'rotas con capacidad reducida');});
E('3.1 Unit Stats — una Moral y tres números inferiores (FP, Rango, Movimiento); Líderes además Command','Las unidades tienen Moral y FP/Range/Move; los Líderes también Command.','src/game.js:84-89 (st)','unid.stats');
T('unid.melee-pf',()=>{const g=G();const a=sq(g,'A','F5');const b=sq(g,'L','F5');dice(g,'A',[8]);dice(g,'L',[6]);const fa=g.st(a).fp,fl=g.st(b).fp;run(g,g.melee('F5'));ok(logHas(g,new RegExp(`Eje: PF de melé ${fa} \\+ 8 = ${fa+8}`)),'PF base + tirada');ok(logHas(g,new RegExp(`Aliados: PF de melé ${fl} \\+ 6 = ${fl+6}`)));});
E('3.1.1 Firepower — fuerza base en Melé y al disparar','El FP es la fuerza base en Melé [O16.4] o al disparar [O20 & A33].','src/game.js:276-281 (melee), src/flow.js:238-241 (groupFP)','unid.melee-pf');
T('unid.rango',()=>{const g=G();const a=sq(g,'A','F5');const r=g.st(a).r;const p={u:a.id,w:null};setT(g,'F5',{});sq(g,'L','F'+(5+r+1>10?9:5+r+1));let far=false;const target=ALLHEX.filter(h=>h[0]==='F'&&hexDist('F5',h)===r+1&&!g.at(h).length);const t2=target[0];if(t2){sq(g,'L',t2);ok(!g.canHit(p,t2),'fuera de alcance');}const near=ALLHEX.filter(h=>hexDist('F5',h)===r&&h[0]==='F')[0];if(near){sq(g,'L',near);ok(g.canHit(p,near),'justo a alcance');}});
E('3.1.2 Range — distancia máxima en hexes a la que dispara con su FP','Máximo número de hexes a los que puede disparar.','src/flow.js:canHit','unid.rango');
T('unid.movimiento',()=>{const g=G();const u=sq(g,'A','F5');eq(g.mvLeft({us:[u],spent:0}),CAT[u.k].mv,'MP disponibles = Movimiento');eq(g.moveCost([u],'F5','F6'),1);setT(g,'F6',{t:'Woods'});eq(g.moveCost([u],'F5','F6'),2);});
E('3.1.3 Movement — nº de MPs que puede gastar al mover','El Movimiento es el número de MP disponibles para mover.','src/flow.js:mvLeft/moveCost','unid.movimiento');
T('unid.moral',()=>{const g=G();setT(g,'F5',{t:'Brush'});const u=sq(g,'A','F5');eq(g.morale(u),CAT[u.k].ml+1,'Moral +cobertura');const v=sq(g,'A','F6');eq(g.morale(v),CAT[v.k].ml);});
E('3.1.4 Morale — fuerza al defender, Recuperar/Retirada; modificada por la Cobertura del hex','La Moral es la fuerza en defensa, Recover y Rout; siempre modificada por la Cobertura del hex que ocupa.','src/game.js:100','unid.moral');
T('unid.comando',()=>{for(const [k,c] of Object.entries(CAT)){if(k.startsWith('P:'))continue;if(c.kind==='leader')ok(c.cmd>=0,k);}const g=G();const s=sq(g,'A','F5');eq(g.st(s).cmd,0);const l=LD(g,'A','F6',2);eq(g.st(l).cmd,2);});
E('3.1.5 Command — sólo Líderes; activa unidades adicionales y suma a stats de otras','Command es el número en hex negro, sólo en Líderes.','src/game.js:82','unid.comando');
T('unid.recuadros',()=>{const g=G();const k=Object.keys(CAT).find(k=>k[0]==='G'&&CAT[k].kind==='squad'&&CAT[k].box.includes('F'));ok(k,'existe unidad con FP recuadrada');const a=g.newUnit(k,'A');g.place(a,'F5');const b=g.newUnit(Object.keys(CAT).find(k=>k[0]==='S'&&CAT[k].kind==='squad'&&!CAT[k].box.includes('F')),'L');g.place(b,'F5');
 const fa=g.st(a).fp,fb=g.st(b).fp;dice(g,'A',[7]);dice(g,'L',[7]);run(g,g.melee('F5'));ok(logHas(g,new RegExp(`Eje: PF de melé ${fa+1} \\+ 7`)),'FP recuadrada da +1 en melé');ok(logHas(g,new RegExp(`Aliados: PF de melé ${fb} \\+ 7`)),'sin recuadro no');});
E('3.1.6 Boxed Stats — sólo FP recuadrada da +1 en Melé; el resto sólo habilita Acciones [A26,A39,A40]','Stats recuadrados sólo importan por +1 FP en Melé y por Acciones concretas.','src/game.js:89 (box), 276 (mfp)','unid.recuadros','verified','El uso para A26/A39/A40 está fuera de rango.');
// 3.2
T('rota.stats',()=>{const g=G();const u=sq(g,'A','F5');const f=g.st(u);u.broken=true;const b=g.st(u);ok(b.fp<=f.fp&&b.r<=f.r&&b.mv<=f.mv,'rota: capacidad reducida');ok(u.broken);run(g,g.breakUnit(u));eq(u.loc,'cas');});
E('3.2.1 Broken/Unbroken — dos estados; los ataques "rompen" volteando; el reverso tiene Moral blanca y barra roja','Una unidad está rota o no; se rompe volteándola al reverso (stats reducidos).','src/game.js:84 (st: bfp/br/bmv/bml), 224-233','rota.stats');
T('rota.marcadores',()=>{const g=G();const u=sq(g,'L','F5');u.sup=true;u.vet=true;const w=W(g,'LMG',u);run(g,g.breakUnit(u));ok(u.broken&&u.sup&&u.vet&&u.wpn===w.id,'conserva Suprimido, Veterano y Arma al romperse');g.rally(u);ok(!u.broken&&u.sup&&u.vet&&u.wpn===w.id,'y al recuperarse');});
E('3.2.2 Attached Markers — al cambiar de roto/no roto conserva Suppressed, Veteran y Weapon','Al pasar de roto a no roto o viceversa conserva marcadores de Suprimido, Veterano y Arma.','src/game.js:224-233, 246','rota.marcadores');
T('rota.armas',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'LMG',u);sq(g,'L','F7');ok(g.pieces(u).some(p=>p.w),'no rota: el arma dispara');u.broken=true;ok(!g.pieces(u).some(p=>p.w),'rota: no puede disparar armas');ok(!w.broken,'el arma no se rompe sola');u.broken=false;g.breakWpn(w);ok(!u.broken,'ni la unidad al romperse el arma');
 const g2=G();const v=sq(g2,'A','F5');const w2=W(g2,'LMG',v);run(g2,g2.breakUnit(v));ok(!w2.broken&&v.broken);});
E('3.2.3 Attached Weapons — rota no dispara armas; arma y unidad no se rompen mutuamente','Las unidades rotas no pueden disparar armas; un arma no se rompe/arregla porque lo haga su portador y viceversa.','src/flow.js:219-221 (pieces), src/game.js:224-244','rota.armas');
T('elim.pv',()=>{const mk=(f)=>{const g=G();const u=f(g);const v0=g.vp();RUNG(g.eliminate(u));return {g,u,d:g.vp()-v0};};
 let r=mk(g=>sq(g,'L','F5'));eq(r.d,2,'Pelotón =2 PV para el Eje');eq(r.u.loc,'cas');ok(r.g.P.L.cas.includes(r.u.id),'en la Casualty Track');
 r=mk(g=>TM(g,'L','F5'));eq(r.d,1,'Equipo =1');r=mk(g=>LD(g,'L','F5',1));eq(r.d,2,'Líder cmd1 = 1+1');r=mk(g=>LD(g,'L','F5',2));eq(r.d,3,'Líder cmd2 = 1+2');
 r=mk(g=>{const l=LD(g,'L','F5',2);l.broken=true;return l;});eq(r.d,3,'se usa el Command de su lado no roto');
 r=mk(g=>HERO(g,'L','F5'));eq(r.d,0,'Héroe 0 PV');eq(r.g.P.L.cas.length,0,'el Héroe no va a la Casualty Track');
 const g=G();const u=sq(g,'L','F5');const w=W(g,'LMG',u);RUNG(g.eliminate(u));eq(w.loc,'cas','el arma poseída va a la Casualty Track');ok(g.P.L.casW.includes(w.id));ok(u.wpn===null);});
E('3.2.4 Elimination — rota que se rompe otra vez se elimina: PV al rival tras ponerla en la Casualty Track','Al eliminar una unidad se concede su valor de PV [7.1] al oponente tras colocarla en la Casualty Track.','src/game.js:234-240 (eliminate), 94 (vpVal)','elim.pv');
T('rally.vuelta',()=>{const g=G();const u=sq(g,'A','F5');u.broken=true;g.rally(u);ok(!u.broken);});
E('3.2.5 Rallying — la unidad rota vuelve a su lado no roto','Una unidad que "rally" se voltea a su lado sin romper.','src/game.js:246 (rally)','rally.vuelta');
// 3.3 líderes
T('mando.radio',()=>{ // Leader cmd 2: 2 hexes; cmd 1: adyacentes; cmd 0 (roto): su hex; incluso con terreno impasable o enemigo de por medio
 const probe=(lead)=>{const g=G();lead(g);const L=g.onMap('A').find(u=>CAT[u.k].kind==='leader');const sqs={};for(const h of ['F5','F6','F7','F8']){sqs[h]=sq(g,'A',h);}sq(g,'L','F9');setT(g,'F6',{t:'Water'});sq(g,'L','F6');
  let sub=null;run(g,g.activate('A','move',u=>true,'x'),d=>{if(d.kind==='activate')return L.id;if(d.kind==='activateSub'){sub=d.opts.map(o=>o.hex);return [];}});return sub||[];};
 // La unidad enemiga en F6 impide estar allí: usar hex libre de enemigos
 const run2=(cmd,broken)=>{const g=G();const L=LD(g,'A','F5',cmd||1);if(broken)L.broken=true;const at={};for(const h of ['F5','F7','F4','F3']){at[h]=sq(g,'A',h);}setT(g,'F6',{t:'Water'});sq(g,'L','F6');let sub=[];run(g,g.activate('A','move',u=>true,'x'),d=>{if(d.kind==='activate')return L.id;if(d.kind==='activateSub'){sub=d.opts.map(o=>o.hex);return [];}});return sub;};
 let s=run2(2);ok(s.includes('F5')&&s.includes('F4')&&s.includes('F7')&&s.includes('F3'),'cmd2: 2 hexes aunque haya Agua y un enemigo entre medias: '+s.join());
 s=run2(1);ok(s.includes('F5')&&s.includes('F4')&&!s.includes('F7')&&!s.includes('F3'),'cmd1: sólo mismo hex y adyacentes: '+s.join());
 s=run2(1,true);ok(s.includes('F5')&&!s.includes('F4')&&!s.includes('F7'),'cmd efectivo 0 (líder roto): sólo su hex: '+s.join());});
T('mando.no-lideres',()=>{const g=G();const L1=LD(g,'A','F5',2);const L2=LD(g,'A','F5',1);const s=sq(g,'A','F5');let sub=null;run(g,g.activate('A','move',u=>true,'x'),d=>{if(d.kind==='activate')return L1.id;if(d.kind==='activateSub'){sub=d.opts.map(o=>o.unit);return [];}});ok(sub&&sub.includes(s.id)&&!sub.includes(L2.id),'sólo unidades no-Líder se activan adicionalmente');});
T('mando.opfire',()=>{const g=G();const L=LD(g,'A','F5',2);const s=sq(g,'A','F6');const set=new Set();let sub=false;run(g,g.activate('A','fire',u=>true,'x',set),d=>{if(d.kind==='activate')return L.id;if(d.kind==='activateSub'){sub=true;return [s.id];}});ok(sub&&set.has(L.id)&&set.has(s.id),'el Líder activa unidades en su radio también para Op Fire');});
E('3.3.1.1 Command Radius — Líder activa unidades no-Líder amigas en su radio, aun a través de impasable/enemigo; 0 = mismo hex; 1 = adyacentes','Una Orden/Op Fire normalmente activa una unidad; un Líder activa además todas/algunas/ninguna de las no-Líder en su radio.','src/flow.js:202-216 (inRadius/activate)',['mando.radio','mando.no-lideres','mando.opfire'],'verified','No existen líderes de Command 0 ni 3 en los datos (CAT): Command 0 se probó con un líder roto (Command 0).');
T('mando.suma',()=>{const g=G();const L=LD(g,'A','F5',2);const s=sq(g,'A','F5');const t=TM(g,'A','F5');const o=sq(g,'A','F6');const e=sq(g,'L','F5');
 const c=CAT[s.k];const b=g.st(s);eq(b.fp,c.fp+2);eq(b.r,c.r+2);eq(b.mv,c.mv+2);eq(b.ml,c.ml+2);const ct=CAT[t.k];eq(g.st(t).fp,ct.fp+2,'Equipo también');
 eq(g.st(o).fp,CAT[o.k].fp,'otro hex sin bono');eq(g.st(e).fp,CAT[e.k].fp,'enemigo sin bono');
 const L2=LD(g,'A','F5',1);eq(g.st(s).fp,c.fp+3,'acumulativo con dos líderes (2+1)');eq(g.st(L).fp,CAT[L.k].fp,'un Líder no afecta a otro Líder');eq(g.st(L2).ml,CAT[L2.k].ml);
 L.act=false;// aunque no esté activado
 eq(g.st(s).ml,c.ml+3);});
E('3.3.1.2 Unit Command — el Command se suma a FP, Rango, Mov y Moral de Pelotones/Equipos amigos del hex; acumulativo; no afecta a Líderes','El Command de un Líder se suma a FP, Range, Movement y Morale de Squads y Teams amigos en su hex (acumulativo, aunque el Líder no se active); no se afecta a sí mismo ni a otros Líderes.','src/game.js:83 (ldrBonus), 84-89','mando.suma');
T('mando.armas',()=>{const g=G();const L=LD(g,'A','F5',2);const s=sq(g,'A','F5');const w=W(g,'LMG',s);const c=CAT[w.k];const ws=g.wst(w);eq(ws.fp,c.fp+2);eq(ws.r,c.r+2);
 const L2=LD(g,'A','F5',1);eq(g.wst(w).fp,c.fp+3,'acumulativo');
 const g2=G();const L3=LD(g,'A','F6',2);const lw=W(g,'LMG',L3);eq(g.wst(lw).fp,c.fp,'arma llevada por un Líder no se mejora');
 const g3=G();LD(g3,'A','F5',2);const s3=sq(g3,'A','F5');const m=W(g3,'Medium Mortar',s3);eq(g3.wst(m).fp,CAT[m.k].fp,'Ordnance no se mejora');});
E('3.3.1.3 Weapon Command — suma a FP y Rango de armas sin banda blanca llevadas por no-Líder en el mismo hex; acumulativo; no a las llevadas por Líder','El Command se suma a FP y Range de cada arma sin banda blanca llevada por una unidad no-Líder en el mismo hex.','src/game.js:90-93 (wst)','mando.armas');
// =====================================================================
// 4 PISTAS
// =====================================================================
T('pista.vp-inicial',()=>{let n=0;for(const s of C.SCEN){if(s.id===29||(s.deploy.L&&s.deploy.L.random)||s.nat.L==='P'||s.ssr.gliders||s.ssr.gunEmpl||(s.obj.open||[]).includes('rand'))continue;const g=boot(s.id);eq(g.vp(),s.vp,`esc.${s.id}: PV inicial`);n++;}ok(n>10);});
T('pista.vp-signo',()=>{const g=G();const v=g.vp();g.addVP('A',3);eq(g.vp(),v+3);g.addVP('L',5);eq(g.vp(),v-2);});
E('4.1 / 4.1.1 VP marker — empieza en el valor del escenario y se mueve según PV','El marcador de PV se coloca según el escenario y se mueve hacia/desde cada jugador al ganar/perder PV; el reverso indica >20.','src/game.js:140-144 (vp/addVP), src/flow.js:23-24',['pista.vp-inicial','pista.vp-signo']);
E('4.1.2 Attack Total marker — ayuda mnemotécnica','Marcador sólo mnemotécnico para el total de ataque.','-',null,'ui_only','Sin efecto en reglas; el motor lleva el total internamente.');
T('baja.pista',()=>{const g=G();const ids=[];for(let i=0;i<3;i++){const u=sq(g,'L','F'+(1+i));RUNG(g.eliminate(u));ids.push(u.id);}eq(g.P.L.cas.join(),ids.join(),'orden de casillas = orden de baja (más bajo primero)');
 const g2=G();g2.P.L.surr=3;let over=null;const us=[0,1,2].map(i=>sq(g2,'L','F'+(1+i)));try{RUNG(g2.eliminate(us[0]));RUNG(g2.eliminate(us[1]));ok(!g2.over);RUNG(g2.eliminate(us[2]));}catch(e){over=e;}ok(over&&over.winner==='A','la 3ª baja cae en la casilla de rendición: pierde L');
 const g3=G();g3.P.L.surr=2;const h=HERO(g3,'L','F5');RUNG(g3.eliminate(h));ok(!g3.over,'un Héroe no ocupa casilla');});
E('4.2 Casualty Track — unidades en orden de casillas; pierde quien pone una baja en su casilla de Surrender; armas en la caja central; Héroes no','Cada unidad no-Héroe eliminada ocupa una casilla (más baja primero); quien coloca una baja en su marcador de rendición pierde; las armas van al recuadro central.','src/game.js:234-240','baja.pista');
T('ob.display',()=>{for(const s of C.SCEN){for(const x of ['A','L']){ok(['Elite','Line','Green'].includes(s.q[x]),'calidad esc.'+s.id);ok(s.orders[x]>=1&&s.orders[x]<=6,`órdenes esc.${s.id} ${x}=${s.orders[x]}`);}}const g=G();eq(g.teamFor('A'),'G:Line Team');});
E('4.3.1 OB Display — calidad (Elite/Line/Green) y nº de Órdenes (1-6)','Cada nacionalidad marca su calidad y nº de Órdenes permitidas (1 a 6).','src/scen.js (q, orders); src/game.js:44-46','ob.display');
E('4.3.2 Scenario Date — marcador de año','El escenario indica la casilla del Year Track.','src/scen.js (year)',null,'ui_only','El año no tiene efecto en las reglas del libro dentro de mi rango.');
T('obj.cajas',()=>{const g=boot(1);const sec=[...g.P.A.secret,...g.P.L.secret];const ab=g.vp();for(const c of sec){const n=C.OBJCHITS[c];ok(n&&!n.open,'secretas');}
 const g2=G();g2.P.A.secret=['A'];g2.objCtl[1]='A';eq(g2.vp(),g2.vpx,'las fichas secretas no cuentan hasta el final');eq(g2.objVal('A',true),1);});
E('4.3.3 Objective Box — fichas secretas cerca del jugador, abiertas al centro','Las fichas de objetivo robadas se colocan en la caja; las secretas cerca de cada jugador y las abiertas en el centro.','src/game.js:P.secret / chits.open; src/flow.js:25-33','obj.cajas');
E('4.3.4 Data Boxes — acceso rápido a reglas especiales','Cajas de datos informativas.','-',null,'ui_only','Ayuda impresa.');
// =====================================================================
// 5 SECUENCIA DE JUEGO
// =====================================================================
T('turno.estructura',()=>{const g=boot(2);const first=g.sc.first;eq(g.active,first,'empieza quien indica el escenario');const hs0=g.P[first].hs;const other=first==='A'?'L':'A';const oh=g.P[other].hand.length;
 g.step('pass');g.step([]);// descarta cero
 eq(g.active,other,'los turnos alternan');eq(g.P[first].hand.length,hs0,'roba hasta el tamaño de mano');eq(g.pending.kind,'main');eq(g.pending.side,other);eq(g.turnNo,2);});
E('5 Sequence of Play — el escenario fija quién juega primero; al terminar roba hasta la mano; turnos alternos hasta fin','Un jugador (según escenario) hace el primer Turno; al terminar y robar hasta su Hand Size juega el otro; se alternan.','src/flow.js:5-15 (main), 136-158','turno.estructura');
T('turno.opcion-unica',()=>{const g=G();g.P.A.hand=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G'&&CARDS[i].ord==='advance').slice(0,2);sq(g,'A','F5');const optsAll=[];let n=0;const cs=g.P.A.hand.slice();g.P.A.orders=3;run(g,g.turn('A'),d=>{if(d.kind==='main'){optsAll.push(d.opts.map(o=>o.v));if(n++===0)return 'o:'+cs[0];return 'end';}});
 ok(optsAll[0].includes('pass'),'antes de la 1ª orden se puede pasar');ok(!optsAll[1].includes('pass')&&optsAll[1].includes('end'),'tras una Orden ya no se puede pasar/descartar');});
E('5 Turn: o bien Órdenes o bien descartar (no ambas)','Un Turno consiste en jugar una o más Órdenes o descartar cualquier número de cartas.','src/flow.js:146-148','turno.opcion-unica');
T('ord.maximo',()=>{const g=G();const cs=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G'&&CARDS[i].ord==='advance').slice(0,4);g.P.A.hand=cs.slice();g.P.A.orders=2;for(const h of ['F5','F6','F7','F8'])sq(g,'A',h);let mains=0,used=0;run(g,g.turn('A'),d=>{if(d.kind==='main'){mains++;const o=d.opts.find(x=>x.v.startsWith('o:')&&!x.disabled);return o?o.v:'end';}});eq(g.P.A.ordersUsed,2,'exactamente 2 Órdenes');eq(mains,2,'no se pregunta una 3ª');});
E('5.1 Order Capability — nº máximo de Órdenes por turno (según OB/escenario); se juegan de una en una, viendo resultados','No se puede dar una Orden sin carta; máximo de Órdenes por turno según el OB; se ejecutan una a una.','src/flow.js:141 (ordersUsed>=orders), 152-154','ord.maximo');
T('acc.sin-limite',()=>{const g=G();const a=sq(g,'A','F5');const d=sq(g,'L','F6');// varias acciones en una misma ocasión: Mano con dos Fuego cruzado/Puntería... se prueba con dos Acciones distintas de fuego
 g.P.A.hand=[actCard('G','marksman'),actCard('G','hand grenades')];dice(g,'A',[7]);dice(g,'L',[7]);let jug=0;run(g,g.fireAttack('A',[{u:a.id,w:null}],['F6'],{}),x=>{if(x.kind==='fireActs'){const o=x.opts.find(y=>y.card);if(o){jug++;return o.v;}}});ok(jug>=2,'se pueden jugar varias Acciones (sólo limita el nº de cartas): '+jug);});
E('5.2 Action Capability — sin límite de Acciones salvo cartas; cuando se cumpla el prerrequisito','Se pueden anunciar tantas Acciones como cartas, en cualquier turno, si se cumple el prerrequisito.','src/flow.js:fireAttack (bucle fireActs)','acc.sin-limite');
T('pasar.limite',()=>{for(const [n,l] of [['G',6],['S',3],['U',5]]){const g=G();const side=g.P.A.nat===n?'A':g.P.L.nat===n?'L':null;if(!side)continue;const P=g.P[side];eq(P.dl,l,'límite '+n);P.hand=Object.keys(CARDS).filter(i=>CARDS[i].nat===n).slice(0,l+3);let max=null;run(g,g.pass(side),d=>{if(d.kind==='discard'){max=d.multi.max;return [];}});eq(max,l,'máximo a descartar');}
 const g=G();g.P.A.hand=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G').slice(0,2);let mx=null;run(g,g.pass('A'),d=>{if(d.kind==='discard'){mx=d.multi.max;return d.opts.map(o=>o.v);}});eq(mx,2,'nunca más que las que tiene');eq(g.P.A.hand.length,0);});
E('5.3 Discard Capability — si no da Órdenes puede descartar hasta el límite de su nacionalidad (hoja de ayuda)','Si no hace Órdenes puede descartar [O15] cualquier nº de cartas hasta la capacidad de su nación (en la ayuda de jugador).','src/game.js:35 (DISCLIM G6/S3/U5), src/flow.js:159-162','pasar.limite','verified','El límite por nación está en la hoja de ayuda (no en el texto); se verifica coherencia interna 6/3/5 y que se respeta. Revisar G6/S3/U5 contra la ayuda impresa.');
T('refill.basico',()=>{const g=G();const P=g.P.A;P.hs=6;P.hand=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G').slice(0,2);const o=g.P.L.hand.slice();const od=g.P.L.deck.length;run(g,g.turn('A'),d=>d.kind==='main'?'pass':d.kind==='discard'?[]:undefined);eq(P.hand.length,6);eq(g.P.L.hand.join(),o.join(),'sólo roba el activo');eq(g.P.L.deck.length,od);
 const g2=G();g2.P.A.hs=4;g2.P.A.hand=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G').slice(0,6);run(g2,g2.turn('A'),d=>d.kind==='main'?'pass':d.kind==='discard'?[]:undefined);eq(g2.P.A.hand.length,6,'no descarta de más si ya tiene más');});
T('refill.interrumpido',()=>{const g=G();const P=g.P.A;P.hs=4;P.hand=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G').slice(0,2);const used=new Set(P.hand);const rest=Object.keys(CARDS).filter(i=>CARDS[i].nat==='G'&&!used.has(i)&&!CARDS[i].tr);P.deck=[rest[0]];P.disc=rest.slice(1,9);const t0=g.time;g.sd=12;
 run(g,g.turn('A'),d=>d.kind==='main'?'pass':d.kind==='discard'?[]:undefined);eq(P.hand.length,4,'completa la mano tras el avance');eq(g.time,t0+1,'robar la última carta avanza el tiempo');eq(P.deck.length+P.disc.length,7,'se barajó descarte y se reanudó el robo');ok(P.hand.includes(rest[0]),'la última carta se robó antes');});
E('5.4 Hand Refill — al final de cada Turno el activo (sólo) roba hasta su Hand Size; si roba la última carta del mazo se interrumpe por Time Advance y se reanuda después del barajado','El jugador activo roba hasta su tamaño de mano; robar la última carta provoca un avance de tiempo tras el cual se reanuda el robo con el nuevo mazo.','src/flow.js:157, src/game.js:155 (drawCard)',['refill.basico','refill.interrumpido']);
// =====================================================================
// 6 TIEMPO
// =====================================================================
T('tiempo.inicial',()=>{for(const s of C.SCEN){ok(s.time>=0&&s.time<=12,'time esc.'+s.id);ok(s.sd>=1&&s.sd<=13,'sd esc.'+s.id+'='+s.sd);}const g=boot(5);eq(g.time,g.sc.time);eq(g.sd,g.sc.sd);});
E('6.1.1 Placement (Time marker) — el escenario indica la casilla inicial (normalmente 0)','El escenario indica en qué casilla de la pista de tiempo empieza el marcador.','src/scen.js (time), src/game.js:41','tiempo.inicial');
E('6.2.1 Placement (Sudden Death marker) — según escenario','El escenario indica la casilla del marcador de Muerte Súbita.','src/scen.js (sd)','tiempo.inicial');
T('tiempo.una-vez',()=>{const g=G();g.sd=12;const t0=g.time;const tc=trigCard('G','t');g.P.A.deck=[tc];g.P.A.disc=[];run(g,g.roll('A','x'));eq(g.time,t0+1,'carta final con disparador Time!: sólo un avance');
 const g2=G();g2.sd=12;const t1=g2.time;g2.P.A.deck=[Object.keys(CARDS).find(i=>CARDS[i].nat==='G'&&!CARDS[i].tr)];g2.P.A.disc=[];run(g2,g2.roll('A','x'));eq(g2.time,t1+1,'última carta revelada para una tirada normal: avance');
 const g3=G();g3.sd=12;g3.P.A.deck=[Object.keys(CARDS).find(i=>CARDS[i].nat==='G'&&!CARDS[i].tr)];g3.P.A.disc=[];g3.P.A.hand=[];run(g3,g3.drawCard('A'));eq(g3.time,t1+1,'robar la última carta también');
 const g4=G();g4.sd=12;g4.P.A.deck=[Object.keys(CARDS).find(i=>CARDS[i].nat==='G'&&!CARDS[i].tr)];g4.P.A.disc=[];run(g4,g4.reveal('A'));eq(g4.time,t1+1,'revelar la última carta (hex aleatorio, etc.) también');});
E('6.1.2 Advancement — +1 casilla con un Time! o al revelar/robar la última carta del mazo; sólo una vez si la última carta da Time!','El marcador avanza con Time! o cuando un jugador revela/roba la última carta de su mazo; sólo una vez (no dos) si la última carta revelada da Time!.','src/game.js:155-180','tiempo.una-vez');
T('tiempo.orden-pasos',()=>{ // 1 baraja, 2 muerte súbita (después del barajado), 3 defensor +1 PV, 4 humo, 5 refuerzos (inactivo 1º), 6 Dig In
 const g=G();g.sd=1;g.time=0;g.P.L.posture='defend';g.P.A.posture='attack';g.hm['F5'].smoke=3;const rf=g.newUnit(Object.keys(CAT).find(k=>k[0]==='G'&&CAT[k].kind==='squad'),'A');rf.loc='time';rf.slot=1;const rl=g.newUnit(Object.keys(CAT).find(k=>k[0]==='S'&&CAT[k].kind==='squad'),'L');rl.loc='time';rl.slot=1;
 g.P.A.hand=[actCard('G','dig in')];g.P.L.hand=[actCard('S','dig in')];dice(g,'A',[10]);const seq=[];
 run(g,g.timeAdvance('A','x'),d=>{seq.push(d.kind+':'+d.side);if(d.kind==='removeSmoke')return d.opts[0].v;if(d.kind==='reinf')return d.opts[0].v;if(d.kind==='digin')return 'no';});
 const iS=firstIdx(g,/baraja su mazo/),iR=firstIdx(g,/muerte súbita/),iV=firstIdx(g,/defensor, avance del tiempo/);ok(iS<iR,'baraja antes de la tirada de muerte súbita');ok(iR<iV,'muerte súbita antes que los PV del defensor');
 eq(seq.join(),'removeSmoke:A,reinf:L,reinf:A,digin:L,digin:A','orden: humo (activador), refuerzos inactivo primero, Dig In inactivo primero');});
E('6.1.2 pasos 1-6 en orden (barajar, Sudden Death, +1 PV defensor, quitar humo, refuerzos, Dig In)','Seis pasos en orden tras avanzar el marcador.','src/game.js:181-204','tiempo.orden-pasos');
T('tiempo.muerte-subita',()=>{ // se tira al avanzar hasta o más allá de la casilla SD; menor que la casilla actual del tiempo -> fin
 const mk=(time,sd,sum)=>{const g=G();g.time=time-1;g.sd=sd;dice(g,'A',[sum]);const t=g.P.A.deck.length;let over=null;try{run(g,g.timeAdvance('A','x'));}catch(e){over=e;}return {g,over,rolled:g.P.A.deck.length<t||true,t};};
 let r=mk(5,5,4);ok(r.over&&r.over.winner!==undefined,'llega a la casilla SD, 4<5: fin');
 r=mk(5,5,5);ok(!r.over,'5 no es menor que 5: continúa');
 r=mk(6,5,5);ok(r.over,'más allá de la casilla SD (6): 5<6 termina');
 r=mk(4,5,3);ok(!r.over,'antes de la casilla SD: no hay tirada (aunque salga 3)');
 // tirada realmente no hecha antes de SD: la tirada no se consume
 const g=G();g.time=3;g.sd=6;dice(g,'A',[3]);const before=g.P.A.deck.length;run(g,g.timeAdvance('A','x'));ok(!logHas(g,/muerte súbita/i),'sin tirada de muerte súbita');});
E('6.2.2 Procedure — al avanzar a/más allá de la casilla SD el activador tira (tras barajar); menor que la casilla del Time marker = fin','Si el Time marker avanza a o más allá de la casilla de Sudden Death el activador tira; si el resultado es menor que la casilla del Time marker (no la de SD) la partida termina.','src/game.js:188-195','tiempo.muerte-subita');
T('tiempo.defensor',()=>{const mk=(pa,pl)=>{const g=G();g.P.A.posture=pa;g.P.L.posture=pl;const v=g.vp();run(g,g.timeAdvance('A','x'));return g.vp()-v;};eq(mk('attack','defend'),-1,'defensor Aliado +1');eq(mk('defend','attack'),1,'defensor Eje +1');eq(mk('attack','recon'),0,'sin defensor, nadie');eq(mk('recon','recon'),0);});
E('6.1.2 paso 3 — sólo el Defensor gana 1 PV','El Defensor (sólo) gana 1 PV.','src/game.js:197','tiempo.defensor');
T('tiempo.humo',()=>{const g=G();g.hm['F5'].smoke=3;g.hm['F7'].smoke=2;let side=null,n=0;g.active='A';run(g,g.timeAdvance('L','x'),d=>{if(d.kind==='removeSmoke'){side=d.side;n++;return 'F5';}});eq(side,'L','lo quita el jugador que provoca el avance (no el activo)');eq(n,1,'sólo un marcador');ok(!g.hm['F5'].smoke&&g.hm['F7'].smoke);});
E('6.1.2 paso 4 — el jugador que provoca el avance quita un marcador de humo','El jugador que provoca el avance (sólo) debe retirar un marcador de Smoke del mapa.','src/game.js:198-199','tiempo.humo');
T('tiempo.refuerzos-orden',()=>{const g=G();const mk=(s)=>{const u=g.newUnit(Object.keys(CAT).find(k=>k[0]===g.P[s].nat&&CAT[k].kind==='squad'),s);u.loc='time';u.slot=g.time+1;return u;};const a=mk('A'),l=mk('L');const order=[];run(g,g.timeAdvance('A','x'),d=>{if(d.kind==='reinf'){order.push(d.side);return d.opts[0].v;}});eq(order.join(),'L,A','inactivo primero');ok(a.loc==='map'&&l.loc==='map');ok(g.edgeDist(a.hex,'A')===0&&g.edgeDist(l.hex,'L')===0,'en su propio borde');
 // sólo unidades en la casilla actual (no las futuras)
 const g2=G();const f=g2.newUnit(Object.keys(CAT).find(k=>k[0]==='G'&&CAT[k].kind==='squad'),'A');f.loc='time';f.slot=g2.time+3;run(g2,g2.timeAdvance('A','x'));eq(f.loc,'time','sin llegar aún');
 // límite de apilamiento
 const g3=G();const e=ALLHEX.find(h=>g3.edgeDist(h,'A')===0&&!g3.at(h).length);sq(g3,'A',e);TM(g3,'A',e);LD(g3,'A',e,1);const n=g3.newUnit(Object.keys(CAT).find(k=>k[0]==='G'&&CAT[k].kind==='squad'),'A');n.loc='time';n.slot=g3.time+1;let offered=[];run(g3,g3.timeAdvance('A','x'),d=>{if(d.kind==='reinf'){offered=d.opts.map(o=>o.v);return d.opts[0].v;}});ok(!offered.includes(e),'hex con 7 figuras no ofrecido (límite de apilamiento)');});
T('tiempo.radio',()=>{const g=G();const k=Object.keys(CAT).find(k=>k[0]==='G'&&CAT[k].kind==='radio');const w=g.newWpn(k,'A');w.loc='time';g.P.A.radioWait={w,slot:g.time+1};run(g,g.timeAdvance('A','x'));eq(g.P.A.radio,w,'la radio entra en la Artillery Box');eq(w.loc,'radio');});
E('6.1.2 paso 5 — las unidades en la casilla del tiempo entran en su borde amigo; inactivo primero; límite de apilamiento; la Radio va a su Artillery Box','Si hay unidades en la casilla del Time marker, su dueño las pone en cualquier hex de su borde (inactivo primero), respetando apilamiento; una Radio de refuerzo va a la Artillery Box vacía.','src/game.js:200-203, 209-216 (placeReinf)',['tiempo.refuerzos-orden','tiempo.radio'],'verified','Código usa slot<=tiempo (también casillas pasadas). Radio con caja ocupada: la radio nueva se pierde sin aviso (ver nota en informe).');
T('tiempo.digin-orden',()=>{const g=G();g.hm['F5'].fort=null;g.P.A.hand=[actCard('G','dig in')];g.P.L.hand=[actCard('S','dig in')];const seq=[];run(g,g.timeAdvance('A','x'),d=>{if(d.kind==='digin'){seq.push(d.side);return d.opts.find(o=>o.v!=='no').v;}});eq(seq.join(),'L,A','ambos pueden jugar Dig In, inactivo primero');ok(g.P.L.hand.length===0&&g.P.A.hand.length===0,'las cartas se jugaron');ok(ALLHEX.some(h=>g.hm[h].fort==='foxholes'));});
E('6.1.2 paso 6 — ambos jugadores pueden jugar "Dig In" [A32]','Ambos jugadores pueden jugar Acciones "Dig In".','src/game.js:204, 219-223','tiempo.digin-orden');
// 6.3 fin de partida
T('fin.rendicion',()=>{const g=G();g.P.A.surr=3;const us=[0,1,2].map(i=>sq(g,'A','F'+(1+i)));let ov=null;try{RUNG(g.eliminate(us[0]));RUNG(g.eliminate(us[1]));}catch(e){ov=e;}ok(!ov);try{RUNG(g.eliminate(us[2]));}catch(e){ov=e;}ok(ov&&ov.winner==='L','pierde el Eje al colocar la 3ª baja en su casilla');});
E('6.3 (1) / 6.3.1 — pierde quien coloca una baja en la casilla de su marcador de Surrender, sin importar los PV','Si un jugador debe colocar una baja en su casilla de Surrender pierde automáticamente.','src/game.js:238','fin.rendicion');
T('fin.ultima-unidad',()=>{const g=new C.Game(1,7,{askInit:false});g.active='A';for(const s of ['A','L']){const u=g.newUnit(Object.keys(CAT).find(k=>k[0]===g.P[s].nat&&CAT[k].kind==='squad'),s);g.place(u,s==='A'?'F5':'F8');}let ov=null;try{RUNG(g.eliminate(g.onMap('A')[0]));}catch(e){ov=e;}ok(ov&&ov.winner==='L','sin unidades en el mapa: pierde');
 const g2=new C.Game(1,7,{askInit:false});g2.active='A';for(const s of ['A','L']){const u=g2.newUnit(Object.keys(CAT).find(k=>k[0]===g2.P[s].nat&&CAT[k].kind==='squad'),s);g2.place(u,s==='A'?'F5':'F8');}
 const r=g2.newUnit(Object.keys(CAT).find(k=>k[0]==='G'&&CAT[k].kind==='squad'),'A');r.loc='time';r.slot=5;let ov2=null;try{RUNG(g2.eliminate(g2.onMap('A')[0]));}catch(e){ov2=e;}ok(ov2&&ov2.winner==='L','libro: "last remaining unit on the map" eliminada -> pierde aunque haya refuerzos en la pista de tiempo');});
E('6.3 (2) — la última unidad del jugador en el mapa es eliminada: pierde automáticamente','Si se elimina la última unidad que un jugador tiene en el mapa, pierde.','src/game.js:239 (exige además !units con loc=="time")','fin.ultima-unidad','verified','Esperado (libro, "last remaining unit on the map"): pierde al eliminarse su última unidad en el mapa aunque tenga refuerzos en la pista de tiempo. Obtenido: el motor sólo declara la derrota si además no hay unidades suyas en la pista de tiempo (excepción añadida, no escrita en el libro).');
T('fin.empate-sim-rendicion',()=>{const mk=(init)=>{const g=G();g.P.A.surr=3;g.P.L.surr=3;g.init=init;for(const s of ['A','L']){for(let i=0;i<2;i++){const d=sq(g,s,s==='A'?'B'+(i+1):'M'+(i+1));RUNG(g.eliminate(d));}}
  // melé empatada en F5: ambos pierden su unidad a la vez
  const ua=sq(g,'A','F5'),ul=sq(g,'L','F5');tieDice(g,ua,ul);g.active='A';let ov=null;try{run(g,g.melee('F5'));}catch(e){ov=e;}ok(logHas(g,/muere en la melé/),'melé decidida');return ov;};
 for(const init of ['A','L']){const ov=mk(init);ok(ov&&ov.winner,'terminó');eq(ov.winner,init,`ambos pierden a la vez: gana el que tiene la Iniciativa (${init})`);}});
T('fin.empate-sim-ultima',()=>{const mk=(init)=>{const g=new C.Game(1,7,{askInit:false});g.active='A';g.init=init;for(const s of ['A','L']){const u=g.newUnit(Object.keys(CAT).find(k=>k[0]===g.P[s].nat&&CAT[k].kind==='squad'),s);g.place(u,'F5');}tieDice(g,g.onMap('A')[0],g.onMap('L')[0]);let ov=null;try{run(g,g.melee('F5'));}catch(e){ov=e;}ok(logHas(g,/muere en la melé/),'melé decidida');return ov;};
 for(const init of ['A','L']){const ov=mk(init);ok(ov&&ov.winner,'terminó');eq(ov.winner,init,`última unidad de ambos eliminada a la vez: gana el de la Iniciativa (${init})`);}});
E('6.3.1 — si ambos pierden simultáneamente por (1) o (2), gana quien tiene la carta de Iniciativa','Si ambos jugadores pierden a la vez de ese modo, el titular de la Iniciativa desempata y gana [9.2].','src/game.js:234-239 (eliminate lanza GameOver al primer bando); src/game.js:283-285 (melé empatada elimina A y luego L)',['fin.empate-sim-rendicion','fin.empate-sim-ultima']);
T('fin.salida-ultima',()=>{const g=new C.Game(1,7,{askInit:false});g.active='A';const a=g.newUnit(Object.keys(CAT).find(k=>k[0]==='G'&&CAT[k].kind==='squad'),'A');g.place(a,'F1');const b=g.newUnit(Object.keys(CAT).find(k=>k[0]==='S'&&CAT[k].kind==='squad'),'L');g.place(b,'F5');g.vpx=0;let ov=null;try{RUNG(g.exitUnit(a,5));}catch(e){ov=e;}ok(ov,'la partida termina');eq(ov.winner,'A','sale la última unidad -> se cuentan PV (el Eje ganó 2 por salir), no derrota automática');});
E('6.3 (3) — la última unidad de un jugador en el mapa sale voluntariamente: se cuentan PV (6.3.2)','Si la última unidad de un jugador sale voluntariamente la partida termina y se cuentan los PV (no pierde automáticamente).','src/flow.js:427-432 (exitUnit -> endByVP)','fin.salida-ultima');
T('fin.pv',()=>{const g=G();g.vpx=3;g.init='L';let ov=null;try{g.endByVP('x');}catch(e){ov=e;}eq(ov.winner,'A','más PV gana (marcador de su lado)');g.vpx=-2;try{g.endByVP('x');}catch(e){ov=e;}eq(ov.winner,'L');
 g.vpx=0;g.init='L';try{g.endByVP('x');}catch(e){ov=e;}eq(ov.winner,'L','PV 0: gana el de la Iniciativa');g.init='A';try{g.endByVP('x');}catch(e){ov=e;}eq(ov.winner,'A');
 // objetivos secretos se revelan y se suman al final
 const g2=G();g2.vpx=0;g2.init='A';g2.P.L.secret=['A'];g2.objCtl[1]='L';let o2=null;try{g2.endByVP('x');}catch(e){o2=e;}eq(o2.winner,'L','la ficha secreta de L (+1) decide');
 const g3=G();g3.vpx=0;g3.chits.open=['A'];g3.objCtl[1]='A';ok(g3.vp()>0);});
E('6.3.2 — por salida o Sudden Death: se revelan objetivos secretos y se otorgan; gana quien tiene más PV (marcador en su lado de 0); en 0, el de la Iniciativa','Se revelan las fichas secretas; gana el de más PV; con el marcador en 0 gana quien tiene la Iniciativa.','src/game.js:206-208 (endByVP)','fin.pv');
T('fin.sd-pv',()=>{const g=G();g.sd=4;g.time=3;g.vpx=2;dice(g,'A',[3]);let ov=null;try{run(g,g.timeAdvance('A','x'));}catch(e){ov=e;}ok(ov,'fin');eq(ov.winner,'A');});
E('6.3 (4) — Sudden Death Roll menor que la casilla del tiempo','Una tirada de Muerte Súbita menor que el número de la casilla actual del tiempo termina la partida.','src/game.js:191-193','fin.sd-pv');
E('7 Victory Conditions (intro, fuera de mi rango salvo 6.3)','-','-',null,'not_testable','Fuera de rango.');

// =====================================================================
// brújula (usa la función interna dirNeighbor por el contexto)
// =====================================================================
T('mapa.brujula2',()=>{const ctx=C;const f=C.dirNeighbor;ok(f,'dirNeighbor accesible');
 for(const h of ['F5','G5']){const n1=f(h,1),n4=f(h,4);ok(n1&&n4,'vecinos 1 y 4');eq(n1[0],h[0],'1 es el hex de arriba (misma columna)');eq(+n1.slice(1),+h.slice(1)-1);eq(n4[0],h[0]);eq(+n4.slice(1),+h.slice(1)+1,'4 es el de abajo');
  const cx=(L)=>L.charCodeAt(0);for(const k of [2,3]){const x=f(h,k);ok(x&&cx(x)>cx(h),'dirección '+k+' a la derecha');}for(const k of [5,6]){const x=f(h,k);ok(x&&cx(x)<cx(h),'dirección '+k+' a la izquierda');}
  const n2=f(h,2),n3=f(h,3);const row=(L)=>+L.slice(1);ok(C.hexDist(h,n2)===1&&C.hexDist(h,n3)===1);
  // 2 es el superior-derecha y 3 el inferior-derecha
  const [px,py]=[0,0];}
 });


// ---- pruebas adicionales ----
T('obj.valor-control',()=>{const g=G();setT(g,'F5',{obj:1});setT(g,'H5',{obj:2});g.B.objHex[1]='F5';g.B.objHex[2]='H5';g.chits.open=['A','F'];// A: obj1 1PV ; F: obj2 2PV
 const a=sq(g,'A','F5');g.updateControl();eq(g.objCtl[1],'A');eq(g.objVal('A'),1,'ficha A vale 1 para el objetivo 1');const l=sq(g,'L','H5');g.updateControl();eq(g.objCtl[2],'L');eq(g.objVal('L'),2,'ficha F vale 2 para el objetivo 2');eq(g.vp(),g.vpx+1-2);
 // el último en ocupar en solitario conserva el control al marcharse; el disputado no cambia
 a.hex='F1';g.updateControl();eq(g.objCtl[1],'A','sigue controlado tras irse');const l2=sq(g,'L','F5');g.updateControl();eq(g.objCtl[1],'L','el rival lo ocupa en solitario: cambia');sq(g,'A','F5');g.updateControl();eq(g.objCtl[1],'L','disputado: no cambia');});
E('2.3 Objectives (valor/control) — valor variable según fichas; para el último en controlarlo en solitario [7.3.1]','Cada objetivo vale PV variables para el último bando con control exclusivo, según las fichas en juego.','src/game.js:136-141 (objVal), 143-150 (updateControl)','obj.valor-control');
T('tiempo.fin-pista',()=>{const g=G();g.sd=13;g.time=12;let ov=null;dice(g,'A',[7]);try{run(g,g.timeAdvance('A','x'));}catch(e){ov=e;}ok(ov,'(informativo) el motor termina al pasar de la casilla 12');});
E('6.1/6.2 (fin de la pista de tiempo)','El texto de mi rango no dice qué ocurre si el Time marker sobrepasa el final de la pista (la pista llega a 12).','src/game.js:196 (time>=13 -> endByVP)','tiempo.fin-pista','ambiguous','El motor termina la partida por PV al avanzar a 13. El libro (en el rango auditado) no regula ese caso; probablemente el Sudden Death del escenario lo evita (sd<=13).');
E('6.1.2 paso 3 con ambos jugadores en Defensa','"the Defender (only) gains 1 VP" supone un único Defensor.','src/game.js:197 (bucle sobre ambos bandos)',null,'ambiguous','Si ambos tienen Postura Defend (p.ej. esc. 101) el motor da 1 PV a cada uno (neto 0); el libro sólo prevé un Defensor.');
E('Introducción: formas de ganar (objetivos, destrucción, salida del mapa)','Los jugadores ganan moviéndose para atacar, ocupando objetivos; medida por fichas de objetivo, destrucción de unidades y salida por el borde rival.','src/game.js (vp, eliminate, exitUnit)',['elim.pv','fin.pv','obj.valor-control'],'verified','Resumen; cada regla se prueba por separado.');
E('Glosario: Example/ejemplos y cajas sombreadas','Cajas con aclaraciones.','-',null,'not_testable','Texto explicativo; los dos ejemplos del glosario (A y B) se prueban aparte.');
E('1.8 (hex aleatorio en la carta: casilla verde claro)','El Random Hex es el hex verde claro en la esquina inferior izquierda de cada carta.','build/data.json (cards.hex)',['hexalea.valido'],'verified','Cada una de las 216 cartas tiene un hex válido del mapa 15x10.');
E('2.2.2 Compass (orientación inicial del mapa)','La brújula sirve también para orientar el mapa en el montaje.','-',null,'ui_only','Orientación física del tablero.');
E('1.2 / 1.3 (cartas reveladas son públicas)','El descarte es de conocimiento público.','src/ui*.js',null,'ui_only','Presentación.');

// =====================================================================
// salida
// =====================================================================
let fail=0,total=0;
for(const [id,r] of Object.entries(results)){total++;if(!r.ok){fail++;console.log('FALLA',id,'—',r.msg);}}
const out=[];const cnt={};
for(const e of ENT){let st=e.status,note=e.note;const ts=e.tests.map(t=>results[t]).filter(Boolean);const missing=e.tests.filter(t=>!results[t]);
 let test=e.tests.length?e.tests.join(','):null;
 if(e.tests.length&&st==='verified'){const bad=ts.filter(r=>!r.ok);if(missing.length)throw new Error('prueba inexistente '+missing.join()+' en '+e.rule);if(bad.length){st='deviation';note=(note?note+' | ':'')+'FALLA '+bad.map(r=>r.id+': '+r.msg).join(' ; ');}}
 cnt[st]=(cnt[st]||0)+1;out.push({rule:e.rule,book:e.book,code:e.code,test,status:st,note});}
fs.mkdirSync('/home/claude/out',{recursive:true});fs.writeFileSync('/home/claude/out/audit_1.json',JSON.stringify(out,null,1));
console.log(`\n${total-fail}/${total} pruebas correctas; ${out.length} reglas: `+JSON.stringify(cnt));
for(const o of out)if(o.status==='deviation')console.log('DESVIACIÓN',o.rule,'->',o.note);
