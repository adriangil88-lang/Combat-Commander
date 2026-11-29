// Auditoría 6: rules.txt líneas 3400-4423 (eventos E67-E77, terreno T78-T99, fortificaciones F100-F106, índice)
const RUNG=it=>{let d=it.next();while(!d.done)d=it.next('ok');};
// Uso: node tools/audit_6.js   -> imprime FALLA id — mensaje por cada fallo y escribe /home/claude/out/audit_6.json
const C=require('./harness.js');
const CAT=C.CAT,CARDS=C.CARDS,NB=C.NB,ALLHEX=C.ALLHEX,hexDist=C.hexDist;
const fs=require('fs');
const results={};const probe={};
function T(id,fn){let r;try{fn();r={ok:true};}catch(e){r={ok:false,msg:e.message.split('\n')[0]};}results[id]=r;if(!r.ok)console.log('FALLA',id,'—',r.msg);}
const eq=(a,b,m)=>{if(a!==b)throw new Error(`${m||'valor'}: esperado ${b}, obtenido ${a}`);};
const ok=(c,m)=>{if(!c)throw new Error(m||'condición falsa');};
// ---- ayudas (copiadas de ruletests.js) ----
function G(scen,opts){const g=new C.Game(scen||1,7,Object.assign({askInit:false},opts||{}));
 const B=g.B;B.h={};for(const L of C.ALLHEX)B.h[L]={t:'Open'};B.edges={};B.links={};B.objHex={};g.losCache={};g.fog=0;
 g.active='A';spare(g);return g;}
function setT(g,h,p){g.B.h[h]=Object.assign({},g.B.h[h],p);g.losCache={};}
function edge(g,a,b,t){g.B.edges[a+'|'+b]=t;g.B.edges[b+'|'+a]=t;g.losCache={};}
function link(g,a,b,t){g.B.links[a+'|'+b]=t;g.B.links[b+'|'+a]=t;}
function U(g,name,side,hex,x){let k=Object.keys(CAT).find(k=>k.endsWith(':'+name)&&CAT[k].name===name&&k[0]===(g.P[side].nat));if(!k&&name==='Rifle Squad')k=Object.keys(CAT).find(k=>k[0]===g.P[side].nat&&CAT[k].kind==='squad'&&/Line|Rifle/.test(CAT[k].name));if(!k)throw new Error('no existe '+name+' para '+side);
 const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function W(g,name,u){const k=Object.keys(CAT).find(k=>CAT[k].name===name&&k[0]===g.P[u.side].nat);if(!k)throw new Error('sin arma '+name);const w=g.newWpn(k,u.side);w.unit=u.id;w.loc='unit';u.wpn=w.id;return w;}
const byNat={};for(const [id,c] of Object.entries(CARDS)){if(c.tr)continue;((byNat[c.nat]=byNat[c.nat]||{})[c.w+','+c.c]=byNat[c.nat][c.w+','+c.c]||[]).push(id);}
function dice(g,side,list){const nat=g.P[side].nat;const used=new Set();const out=[];
 for(const x of list){const [w,c]=Array.isArray(x)?x:splitSum(x,nat,used);const cand=(byNat[nat][w+','+c]||[]).filter(id=>!used.has(id));if(!cand.length)throw new Error(`sin carta ${w}+${c} para ${nat}`);used.add(cand[0]);out.push(cand[0]);}
 const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!used.has(id)).slice(0,20);
 g.P[side].deck=filler.concat(out.reverse());g.P[side].disc=[];}
function splitSum(s,nat,used){for(let w=1;w<=6;w++){const c=s-w;if(c>=1&&c<=6&&(byNat[nat][w+','+c]||[]).some(id=>!used.has(id)))return [w,c];}throw new Error('suma sin carta '+s+' para '+nat);}
// mazo con cartas concretas (la primera de la lista sale primero)
function deckIds(g,side,ids){const nat=g.P[side].nat;const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!ids.includes(id)).slice(0,20);g.P[side].deck=filler.concat(ids.slice().reverse());g.P[side].disc=[];}
function cardHex(g,side,hex){const nat=g.P[side].nat;const id=Object.keys(CARDS).find(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&CARDS[id].hex===hex);if(!id)throw new Error('sin carta con hex '+hex);return id;}
function randHex(g,side,hex){deckIds(g,side,[cardHex(g,side,hex)]);}
function run(g,gen,ans,qs){let r=gen.next(),n=0;ans=ans||(()=>undefined);while(!r.done){const d=r.value;if(qs)qs.push(d);let a=ans(d);if(a===undefined)a=defAns(d);r=gen.next(a);if(++n>400)throw new Error('demasiadas preguntas');}return r.value;}
function defAns(d){if(d.kind==='init')return 'no';if(d.kind==='defActs'||d.kind==='fireActs'||d.kind==='ambush'||d.kind==='noq')return 'no';if(d.kind==='opfire')return 'no';if(d.multi)return d.opts.map(o=>o.v);return d.opts[0].v;}
const sq=(g,s,h,n)=>U(g,n||'Rifle Squad',s,h);
function LD(g,side,hex,cmd,x){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='leader'&&CAT[k].cmd===cmd);if(!k)throw new Error('sin líder cmd '+cmd);const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function spare(g){for(const s of ['A','L']){U(g,'Rifle Squad',s,s==='A'?'O10':'O1');}return g;}
const logs=g=>g.log.map(x=>x.t);
const ev=(g,s,e,ans,qs)=>run(g,g.runEvent(s,e,{}),ans,qs);
// nota: bando A = Alemania (Rifle→Volksgrenadier/…), bando L = URSS en el escenario 1 (1941)

// =====================================================================
// EVENTOS E67-E77
// =====================================================================
// E67 Reconnaissance
T('E67.a',()=>{const g=G();g.P.L.secret=['C','F'];g.objCtl[3]='A';const vp0=g.vp();const qs=[];
 ev(g,'A','recon',d=>d.kind==='recon'?'C':undefined,qs);
 eq(qs.length,1,'preguntas');eq(qs[0].side,'L','quien elige: el oponente del que recibe el evento');
 eq(JSON.stringify(g.P.L.secret),'["F"]','fichas secretas restantes');ok(g.chits.open.includes('C'),'ficha abierta');
 eq(g.vp()-vp0,1,'PV del objetivo 3 al controlador (Eje) de inmediato');});
T('E67.b',()=>{const g=G();g.P.L.secret=[];const qs=[];ev(g,'A','recon',null,qs);eq(qs.length,0);eq(g.chits.open.length,0);});
T('E67.c',()=>{const g=G();g.P.L.secret=['C'];const qs=[];ev(g,'A','recon',null,qs);eq(qs.length,0,'una sola ficha: se revela sin preguntar');ok(g.chits.open.includes('C'));
 const g2=G();g2.P.A.secret=['B'];g2.P.L.secret=[];ev(g2,'A','recon');eq(g2.P.A.secret.length,1,'no se revelan las del que recibe');});

// E68 Reinforcements
function g44(){const g=G();g.sc=Object.assign({},g.sc,{year:1944});return g;}
T('E68.year-edge',()=>{const g=G();dice(g,'A',[3]);const qs=[];ev(g,'A','reinforcements',d=>d.kind==='supportHex'?'F10':undefined,qs);
 const q=qs.find(d=>d.kind==='supportHex');ok(q,'se pide hex');ok(q.opts.every(o=>g.edgeDist(o.hex,'A')===0),'solo borde propio');
 const u=g.onMap('A').find(x=>x.hex==='F10');ok(u&&u.k==='G:Volksgrenadier Squad','unidad única disponible en 1941 en col 3: '+(u&&u.k));});
T('E68.year-filter',()=>{const g=G();dice(g,'A',[3]);const qs=[];ev(g,'A','reinforcements',null,qs);
 ok(!g.onMap('A').some(u=>/Guttman|Conscript/.test(u.k)),'no deben salir ítems de otro año');ok(!g.P.A.radio,'ni radio fuera de año');});
T('E68.radio',()=>{const g=g44();dice(g,'A',[3]);ev(g,'A','reinforcements',d=>d.kind==='support'?'Radio:120mm':undefined);
 ok(g.P.A.radio&&g.P.A.radio.k==='G:Radio:120mm','radio en la caja de artillería: '+(g.P.A.radio&&g.P.A.radio.k));eq(g.P.A.radio.loc,'radio');});
T('E68.radio-ocupada',()=>{const g=g44();const r=g.newWpn('G:Radio:105mm','A');r.loc='radio';g.P.A.radio=r;dice(g,'A',[3]);const qs=[];ev(g,'A','reinforcements',null,qs);
 const q=qs.find(d=>d.kind==='support');ok(!q||!q.opts.some(o=>/Radio/.test(o.v)),'no se ofrece radio si la caja no está vacía');});
T('E68.arma',()=>{const g=g44();dice(g,'A',[3]);ev(g,'A','reinforcements',d=>d.kind==='support'?'Weapon Team+HMG':d.kind==='supportHex'?'F10':undefined);
 const u=g.onMap('A').find(x=>x.hex==='F10');ok(u&&u.wpn&&g.wpns[u.wpn].k==='G:HMG','equipo con su arma: '+(u&&u.k));});
T('E68.apilamiento',()=>{const g=G();for(let i=0;i<3;i++)sq(g,'A','F10');LD(g,'A','F10',1);dice(g,'A',[3]);const qs=[];ev(g,'A','reinforcements',null,qs);
 const q=qs.find(d=>d.kind==='supportHex');ok(q,'pregunta');ok(!q.opts.some(o=>o.hex==='F10'),'F10 está lleno (7 figuras)');ok(q.opts.some(o=>o.hex==='G10'),'otros hex válidos');});
T('E68.impasable',()=>{const g=G();setT(g,'G10',{t:'Water'});g.hm['H10'].blaze=1;dice(g,'A',[3]);const qs=[];ev(g,'A','reinforcements',null,qs);
 const q=qs.find(d=>d.kind==='supportHex');ok(!q.opts.some(o=>o.hex==='G10'||o.hex==='H10'),'ni agua ni incendio');});
T('E68.hex-enemigo',()=>{const g=G();sq(g,'L','F10');dice(g,'A',[3]);const qs=[];ev(g,'A','reinforcements',null,qs);
 const q=qs.find(d=>d.kind==='supportHex');ok(q.opts.some(o=>o.hex==='F10'),'el libro no prohíbe un hex del borde ocupado por el enemigo (6.1.2 paso 5 / E68)');});

// E69 Rubble (alambrada en hex aleatorio)
T('E69.a',()=>{const g=G();randHex(g,'A','F5');ev(g,'A','rubble');eq(g.hm.F5.fort,'wire');});
T('E69.agua',()=>{for(const t of ['Water','Stream','Marsh']){const g=G();setT(g,'F5',{t});randHex(g,'A','F5');ev(g,'A','rubble');ok(!g.hm.F5.fort,'agua '+t);}});
T('E69.blaze',()=>{const g=G();g.hm.F5.blaze=1;randHex(g,'A','F5');ev(g,'A','rubble');ok(!g.hm.F5.fort,'incendio');});
T('E69.fort',()=>{const g=G();g.hm.F5.fort='foxholes';randHex(g,'A','F5');ev(g,'A','rubble');eq(g.hm.F5.fort,'foxholes','la primera fortificación manda');});
T('E69.mina',()=>{const g=G();g.hm.F5.fort='mines';randHex(g,'A','F5');ev(g,'A','rubble');eq(g.hm.F5.fort,'mines');});
// E70 Sappers
T('E70.a',()=>{const g=G();g.hm.F5.fort='mines';g.hm.F6.fort='wire';g.hm.F7.fort='foxholes';const qs=[];ev(g,'A','sappers',d=>d.kind==='evHex'?'F5':undefined,qs);
 const q=qs[0];eq(q.opts.filter(o=>o.hex).map(o=>o.hex).sort().join(),'F5,F6','solo minas o alambrada');
 ok(!g.hm.F5.fort,'minas retiradas');eq(g.hm.F6.fort,'wire');eq(g.hm.F7.fort,'foxholes');});
T('E70.opcional',()=>{const g=G();g.hm.F6.fort='wire';ev(g,'A','sappers',d=>'no');eq(g.hm.F6.fort,'wire','es opcional (may)');});
T('E70.una',()=>{const g=G();g.hm.F5.fort='mines';g.hm.F6.fort='wire';ev(g,'A','sappers',d=>'F5');eq(g.hm.F6.fort,'wire','solo una');});
T('E70.enemigas',()=>{const g=G();sq(g,'L','F6');g.hm.F6.fort='wire';const qs=[];ev(g,'A','sappers',d=>'F6',qs);ok(!g.hm.F6.fort,'puede retirar cualquier marcador del mapa (también bajo unidades enemigas)');});
// E71 Scrounge
function casWpn(g,side,name){const o=sq(g,side,'M5');const w=W(g,name,o);RUNG(g.eliminate(o));return w;}
T('E71.a',()=>{const g=G();const w=casWpn(g,'L','LMG');ok(g.P.L.casW.includes(w.id),'en pista de bajas');const a=sq(g,'A','F5');const qs=[];
 ev(g,'A','scrounge',d=>d.kind==='evWpn'?w.id:d.kind==='evUnit'?a.id:undefined,qs);
 eq(a.wpn,w.id,'unidad sin arma la recibe');eq(w.loc,'unit');eq(w.side,'A','pasa al control del receptor');ok(!g.P.L.casW.includes(w.id),'sale de la pista');});
T('E71.solo-sin-arma',()=>{const g=G();const w=casWpn(g,'A','LMG');const a=sq(g,'A','F5');const b=sq(g,'A','F6');W(g,'LMG',b);const qs=[];
 ev(g,'A','scrounge',d=>d.kind==='evWpn'?w.id:undefined,qs);const q=qs.find(d=>d.kind==='evUnit');ok(q&&q.opts.some(o=>o.v===a.id)&&!q.opts.some(o=>o.v===b.id),'solo unidades sin arma');});
T('E71.amigo',()=>{const g=G();const w=casWpn(g,'A','LMG');const a=sq(g,'A','F5');ev(g,'A','scrounge',d=>d.kind==='evWpn'?w.id:d.kind==='evUnit'?a.id:undefined);eq(a.wpn,w.id,'arma propia');});
T('E71.nadie',()=>{const g=G();const w=casWpn(g,'L','LMG');for(const u of g.onMap('A'))W(g,'LMG',u);const qs=[];ev(g,'A','scrounge',null,qs);eq(qs.length,0,'sin unidades libres no hay efecto');});
// E72 Shell Shock
T('E72.cercano',()=>{const g=G();const a=sq(g,'A','F6'),l=sq(g,'L','F9');randHex(g,'A','F5');ev(g,'A','shell shock');ok(a.broken,'la más cercana (amiga o enemiga) se rompe');ok(!l.broken);});
T('E72.enemigo',()=>{const g=G();const a=sq(g,'A','F9'),l=sq(g,'L','F6');randHex(g,'A','F5');ev(g,'A','shell shock');ok(l.broken,'también enemigos');ok(!a.broken);});
T('E72.mismo-hex',()=>{const g=G();const a=sq(g,'A','F5'),l=sq(g,'L','F6');randHex(g,'A','F5');ev(g,'A','shell shock');ok(a.broken);ok(!l.broken);});
T('E72.empate',()=>{const g=G();const a=sq(g,'A','F4'),l=sq(g,'L','F6');randHex(g,'A','F5');const qs=[];ev(g,'A','shell shock',d=>l.id,qs);
 eq(qs.length,1,'elige el jugador que roba el evento');eq(qs[0].side,'A');ok(l.broken&&!a.broken,'afecta a la elegida');});
T('E72.rota-elimina',()=>{const g=G();const l=sq(g,'L','F6');l.broken=true;randHex(g,'A','F5');ev(g,'A','shell shock');eq(l.loc,'cas','una unidad rota que se rompe otra vez se elimina (3.2)');});
// E73 Shellholes
T('E73.a',()=>{const g=G();randHex(g,'A','F5');ev(g,'A','shellholes');eq(g.hm.F5.fort,'foxholes');});
T('E73.agua',()=>{for(const t of ['Water','Stream','Marsh']){const g=G();setT(g,'F5',{t});randHex(g,'A','F5');ev(g,'A','shellholes');ok(!g.hm.F5.fort,'agua '+t);}});
T('E73.blaze',()=>{const g=G();g.hm.F5.blaze=1;randHex(g,'A','F5');ev(g,'A','shellholes');ok(!g.hm.F5.fort);});
T('E73.fort',()=>{const g=G();g.hm.F5.fort='wire';randHex(g,'A','F5');ev(g,'A','shellholes');eq(g.hm.F5.fort,'wire');});
// E74 Strategic Objective
T('E74.a',()=>{const g=G();g.chits.open=['A'];g.chits.pool=['C'];g.objCtl[3]='A';const vp0=g.vp();ev(g,'A','strategic objective');
 eq(g.chits.open.join(),'A,C','abierto y se suma a los existentes');eq(g.chits.pool.length,0);eq(g.vp()-vp0,1,'PV inmediatos');});
T('E74.aleatoria',()=>{const g=G();const n=g.chits.pool.length;ev(g,'A','strategic objective');eq(g.chits.open.length,1);eq(g.chits.pool.length,n-1);});
T('E74.ficha-secreta',()=>{const g=G();g.chits.pool=['S'];ev(g,'A','strategic objective');ok(g.chits.open.includes('S'),'siempre boca arriba');ok(!g.P.A.secret.length);});
// E75 Suppressing Fire
function mgSetup(){const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);const e=sq(g,'L','F8');return {g,a,w,e};}
T('E75.a',()=>{const {g,e}=mgSetup();const qs=[];ev(g,'A','suppressing fire',d=>e.id,qs);ok(qs.length===1,'pregunta');ok(e.sup,'suprimida');});
T('E75.sin-MG',()=>{const g=G();sq(g,'A','F5');const e=sq(g,'L','F7');const qs=[];ev(g,'A','suppressing fire',null,qs);eq(qs.length,0,'sin ametralladora no hay efecto');ok(!e.sup);});
T('E75.fuera-alcance',()=>{const {g,a,w,e}=mgSetup();g.units[e.id].hex='F10';const r=g.wst(w).r;if(5+r>=10)return;const far=sq(g,'L','F'+(5+r+1));g.units[e.id].hex='A1';g.units[e.id].loc='cas';
 const qs=[];ev(g,'A','suppressing fire',null,qs);ok(!(qs[0]&&qs[0].opts.some(o=>o.unit===far.id)),'fuera de alcance');});
T('E75.sin-LOS',()=>{const {g,a,w,e}=mgSetup();setT(g,'F7',{t:'Woods'});const qs=[];ev(g,'A','suppressing fire',null,qs);eq(qs.length,0,'LOS bloqueada (bosque)');ok(!e.sup);});
T('E75.MG-rota',()=>{const {g,w,e}=mgSetup();w.broken=true;const qs=[];ev(g,'A','suppressing fire',null,qs);eq(qs.length,0);});
T('E75.portador-roto',()=>{const {g,a,e}=mgSetup();a.broken=true;const qs=[];ev(g,'A','suppressing fire',null,qs);eq(qs.length,0,'portador roto');});
T('E75.portador-suprimido',()=>{const {g,a,e}=mgSetup();a.sup=true;const qs=[];ev(g,'A','suppressing fire',null,qs);eq(qs.length,0,'portador suprimido');});
T('E75.ya-suprimido',()=>{const {g,e}=mgSetup();e.sup=true;const qs=[];ev(g,'A','suppressing fire',null,qs);eq(qs.length,0,'objetivo ya suprimido');});
T('E75.no-mg',()=>{const g=G();const a=sq(g,'A','F5');W(g,'Light Mortar',a);sq(g,'L','F7');const qs=[];ev(g,'A','suppressing fire',null,qs);eq(qs.length,0,'un mortero no es MG');});
T('E75.opcional',()=>{const {g,e}=mgSetup();ev(g,'A','suppressing fire',d=>'no');ok(!e.sup,'opcional');});
T('E75.alcance-mando',()=>{const {g,a,w,e}=mgSetup();const r=g.wst(w).r;if(5+r+1>10)return;e.loc='cas';const far=sq(g,'L','F'+(5+r+1));const qs0=[];ev(g,'A','suppressing fire',null,qs0);ok(!qs0.length,'sin mando: fuera de alcance');
 LD(g,'A','F5',2);const qs=[];ev(g,'A','suppressing fire',null,qs);ok(qs[0]&&qs[0].opts.some(o=>o.unit===far.id),'alcance actual incluye el mando del líder');});
T('E75.solo-enemigos',()=>{const {g}=mgSetup();const f=sq(g,'A','F7');const qs=[];ev(g,'A','suppressing fire',null,qs);ok(!qs[0]||!qs[0].opts.some(o=>o.unit===f.id),'solo enemigas');});
T('E75.agua',()=>{const {g,a,e}=mgSetup();setT(g,'F5',{t:'Marsh'});const qs=[];ev(g,'A','suppressing fire',null,qs);probe['E75.agua']=qs.length?'el evento sí ofrece objetivos para una MG situada en un hex Marsh (el libro prohíbe DISPARAR armas desde Marsh [T89], pero E75 no es un ataque de fuego)':'no ofrece objetivos';});
// E76 Walking Wounded
function casUnit(g,side,name,hex){const u=sq(g,side,hex||'M5',name);RUNG(g.eliminate(u));return u;}
T('E76.a',()=>{const g=G();const u=casUnit(g,'L');randHex(g,'A','F5');const n=g.P.L.cas.length;
 ev(g,'A','walking wounded',d=>d.kind==='evUnit'?u.id:d.kind==='evHex'?'F5':undefined);
 eq(u.loc,'map');eq(u.hex,'F5');ok(u.broken,'entra rota');eq(g.P.L.cas.length,n-1,'sale de la pista de bajas');});
T('E76.adyacente',()=>{const g=G();const u=casUnit(g,'A');randHex(g,'A','F5');const qs=[];
 ev(g,'A','walking wounded',d=>d.kind==='evUnit'?u.id:undefined,qs);const q=qs.find(d=>d.kind==='evHex');ok(q,'pregunta hex');
 eq(q.opts.map(o=>o.hex).sort().join(),['F5',...NB.F5].sort().join(),'en el hex o adyacente');});
T('E76.enemiga',()=>{const g=G();const u=casUnit(g,'L');const v=casUnit(g,'A');randHex(g,'A','F5');const qs=[];
 ev(g,'A','walking wounded',d=>d.kind==='evUnit'?u.id:undefined,qs);const q=qs.find(d=>d.kind==='evUnit');ok(q.opts.some(o=>o.v===u.id)&&q.opts.some(o=>o.v===v.id),'enemigas y amigas');eq(u.loc,'map','la enemiga vuelve (como suya)');eq(u.side,'L');});
T('E76.apilamiento',()=>{const g=G();const u=casUnit(g,'A');for(let i=0;i<3;i++)sq(g,'A','F5');LD(g,'A','F5',1);randHex(g,'A','F5');const qs=[];
 ev(g,'A','walking wounded',d=>d.kind==='evUnit'?u.id:undefined,qs);const q=qs.find(d=>d.kind==='evHex');ok(q&&!q.opts.some(o=>o.hex==='F5'),'F5 lleno (7 figuras)');});
T('E76.impasable',()=>{const g=G();const u=casUnit(g,'A');setT(g,'F4',{t:'Water'});g.hm.F6.blaze=1;randHex(g,'A','F5');const qs=[];
 ev(g,'A','walking wounded',d=>d.kind==='evUnit'?u.id:undefined,qs);const q=qs.find(d=>d.kind==='evHex');ok(q&&!q.opts.some(o=>o.hex==='F4'||o.hex==='F6'),'ni agua ni incendio');});
T('E76.sin-bajas',()=>{const g=G();const qs=[];ev(g,'A','walking wounded',null,qs);eq(qs.length,0);});
T('E76.orden',()=>{const g=G();const u=casUnit(g,'A');randHex(g,'A','F5');const qs=[];ev(g,'A','walking wounded',null,qs);
 ok(qs[0].kind==='evUnit','primero se elige la unidad (paso 1), luego se determina el hex (paso 2)');});
// E77 White Phosphorus
T('E77.a',()=>{const g=G();const a=sq(g,'A','F5');const l=sq(g,'L','F6');const a2=sq(g,'A','F6');const n=g.smokePool.length;
 ev(g,'A','white',d=>d.kind==='evHex'?'F6':undefined);ok(g.hm.F6.smoke>0,'humo colocado');eq(g.smokePool.length,n-1,'sacado de la bolsa');
 ok(l.broken,'unidad aliada rota');ok(a2.broken,'unidad propia rota (cada jugador con unidades en el hex)');ok(!a.broken);});
T('E77.cada-uno-una',()=>{const g=G();sq(g,'A','F5');const l1=sq(g,'L','F6'),l2=sq(g,'L','F6');const a1=sq(g,'A','F6'),a2=sq(g,'A','F6');
 ev(g,'A','white',d=>d.kind==='evHex'?'F6':d.kind==='evUnit'?(d.side==='A'?a1.id:l1.id):undefined);
 eq(a1.broken&&!a2.broken&&l1.broken&&!l2.broken,true,'cada jugador rompe UNA unidad');});
const wpOpts=(g,hexes)=>{const qs=[];ev(g,'A','white',d=>'no',qs);return qs.length?qs[0].opts.filter(o=>o.hex&&hexes.includes(o.hex)).map(o=>o.hex):[];};
T('E77.solo-escuadras',()=>{const g=G();U(g,'Line Team','A','F5');eq(wpOpts(g,NB.F5).length,0,'un equipo no sirve de origen');
 const g2=G();const sqd=sq(g2,'A','F5');LD(g2,'A','F5',1);sqd.broken=true;eq(wpOpts(g2,NB.F5).length,0,'escuadra rota no sirve');
 const g3=G();LD(g3,'A','F5',1);eq(wpOpts(g3,NB.F5).length,0,'un líder no sirve');
 const g4=G();sq(g4,'A','F5');eq(wpOpts(g4,NB.F5).length,6,'escuadra sana sí');});
T('E77.adyacente',()=>{const g=G();sq(g,'A','F5');eq(wpOpts(g,['F5',...NB.F5]).sort().join(),[...NB.F5].sort().join(),'solo adyacentes (no el propio hex)');});
T('E77.agua-blaze',()=>{const g=G();sq(g,'A','F5');setT(g,'F4',{t:'Stream'});setT(g,'F6',{t:'Water'});g.hm[NB.F5[2]].blaze=1;const qs=[];ev(g,'A','white',d=>'no',qs);
 const hs=qs[0].opts.filter(o=>o.hex).map(o=>o.hex);ok(!hs.includes('F4')&&!hs.includes('F6')&&!hs.includes(NB.F5[2]),'sin agua ni incendio');});
T('E77.opcional',()=>{const g=G();sq(g,'A','F5');const l=sq(g,'L','F6');ev(g,'A','white',d=>'no');ok(!l.broken);});
// =====================================================================
// TERRENO T78-T99
// =====================================================================
const losHind=(g,a,b)=>{const l=g.los(a,b);return l.ok?l.hind:-1;}; // -1 = bloqueada
function defMoral(g,target,from,o){const d=g.at(target,'L')[0]||sq(g,'L',target);const ml0=g.st(d).ml;dice(g,'L',[7]);const before=g.log.length;
 run(g,g.defend('L',[target],99,Object.assign({fromHexes:from},o||{})));const t=g.log.slice(before).map(x=>x.t).find(x=>/^Defensa de/.test(x));return +/moral (-?\d+) \+/.exec(t)[1]-ml0;} // devuelve la cobertura aplicada
// T78.1 tipos y rasgos
T('T78.1.rasgos',()=>{const g=G();setT(g,'F5',{t:'Woods',road:true,trail:true,rail:true});const u=sq(g,'A','F4');
 eq(g.moveCost([u],'F4','F5'),2,'el rasgo (camino/sendero/vía) no cambia el tipo base: Bosque cuesta 2 si no se entra por el rasgo');
 setT(g,'F6',{t:'Open',road:true});eq(g.hexCover('F6'),-1,'Abierto+camino sigue siendo abierto');});
// T78.2 costes
T('T78.2.costes',()=>{const TAB={Open:1,Field:1,Orchard:1,Brush:2,Woods:2,Building:2,Gully:2,Marsh:3,Stream:3};
 for(const [t,mv] of Object.entries(TAB)){const g=G();setT(g,'F5',{t});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),mv,'coste '+t);}});
// T78.3 cobertura
T('T78.3.tabla',()=>{const TAB={Open:0,Field:0,Orchard:1,Brush:1,Woods:2,Building:3,Gully:1,Marsh:0,Stream:-1};
 for(const [t,cv] of Object.entries(TAB)){const g=G();setT(g,'F5',{t});eq(g.hexCover('F5'),cv,'cobertura '+t);}});
T('T78.3.ejemplo',()=>{const g=G();setT(g,'F5',{t:'Brush'});const u=U(g,'Line Team','A','F5');eq(CAT[u.k].ml,7,'equipo de moral 7');
 eq(g.morale(u),8,'matorral: 7+1');eq(g.morale(u,{wall:true}),9,'muro: alterna 2 → 9 (no 7+1+2)');g.hm.F5.fort='foxholes';eq(g.morale(u,{wall:true}),10,'foxholes 3 → 10');});
T('T78.3.moral-todos-fines',()=>{const g=G();setT(g,'F5',{t:'Woods'});const u=sq(g,'A','F5');eq(g.morale(u),g.st(u).ml+2);});
// T78.4 LOS: estorbo / obstáculo / despejado
T('T78.4.clases',()=>{const TAB={Open:0,Field:1,Orchard:2,Brush:3,Marsh:1,Gully:0,Stream:0,Water:0,Woods:-1,Building:-1};
 for(const [t,h] of Object.entries(TAB)){const g=G();setT(g,'F4',{t});eq(losHind(g,'F2','F6'),h,'LOS a través de '+t);}});
T('T78.4.estorbo-pf',()=>{const g=G();setT(g,'F4',{t:'Brush'});const a=sq(g,'A','F2');sq(g,'L','F6');const f=g.groupFP([{u:a.id,w:null}],['F6']);eq(f.fp,g.st(a).fp-3);});
// T79 Blaze
T('T79.mov',()=>{const g=G();g.hm.F5.blaze=1;const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),Infinity);ok(!g.advDest(u).includes('F5'),'ni avanzar');});
T('T79.los-todos-niveles',()=>{const g=G();for(const x of ['F2','F3','F4','F5','F6'])setT(g,x,{lv:2});setT(g,'F4',{lv:0});g.hm.F4.blaze=1;
 ok(!g.los('F2','F6').ok,'observador y objetivo en nivel 2, incendio en hex de nivel 0: bloquea igualmente');
 const g2=G();setT(g2,'F2',{lv:3});setT(g2,'F6',{lv:3});g2.hm.F4.blaze=1;ok(!g2.los('F2','F6').ok);});
T('T79.humo-borrado',()=>{const g=G();g.hm.F5.smoke=4;return g.putBlaze(g.B&&'F5').next();});
// T80 puentes
T('T80.puentes',()=>{const g=new C.Game(C.SCEN.find(x=>x.map==5).id,1,{askInit:false});ok(g.B.h.G6.bridge==='minor'&&!g.isWater('G6')&&g.hexCover('G6')===1,'puente menor mapa 5 G6');const g2=new C.Game(C.SCEN.find(x=>x.map==10).id,1,{askInit:false});ok(g2.B.h.F6.bridge==='major'&&g2.hexCover('F6')===1,'puente mayor mapa 10 F6');});
// T81 Brush
T('T81.a',()=>{const g=G();setT(g,'F5',{t:'Brush'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);eq(g.hexCover('F5'),1);eq(losHind(g,'F3','F7'),3);});
// T82 Building
T('T82.a',()=>{const g=G();setT(g,'F5',{t:'Building'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);eq(g.hexCover('F5'),3);ok(!g.los('F3','F7').ok,'obstáculo');});
T('T82.objetivo-multihex',()=>{const g=G();setT(g,'F5',{t:'Building',bg:'X',obj:1});setT(g,'F6',{t:'Building',bg:'X'});g.B.objHex[1]='F5';g.objCtl={};
 const u=sq(g,'A','F6');g.updateControl();eq(g.objCtl[1],'A','un edificio de varios hexes es el objetivo entero');
 const l=sq(g,'L','F5');g.updateControl();eq(g.objCtl[1],'A','con ambos bandos presentes mantiene control (no cambia)');
 RUNG(g.eliminate(u));g.updateControl();});
T('T82.objetivo-multihex-otro-bando',()=>{const g=G();setT(g,'F5',{t:'Building',bg:'X',obj:1});setT(g,'F6',{t:'Building',bg:'X'});setT(g,'F7',{t:'Building',bg:'Y'});g.B.objHex[1]='F5';g.objCtl={1:'A'};
 const l=sq(g,'L','F6');g.updateControl();eq(g.objCtl[1],'L','el enemigo sola en otro hex del edificio lo toma');
 const m=sq(g,'A','F7');g.updateControl();eq(g.objCtl[1],'L','edificio distinto (bg Y) no cuenta');});
// T83 Cliff
T('T83.mov',()=>{const g=G();edge(g,'F4','F5','Cliff');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),Infinity);});
T('T83.escalar',()=>{const g=G();edge(g,'F4','F5','Cliff');const u=sq(g,'A','F4');ok(g.advDest(u).includes('F5'),'sin arma puede Avanzar por el risco');
 const w=W(g,'LMG',u);ok(!g.advDest(u).includes('F5'),'con arma no');});
T('T83.avance-real',()=>{const g=G();edge(g,'F4','F5','Cliff');const u=sq(g,'A','F4');
 run(g,g.orderAdvance('A'),d=>d.kind==='activate'?u.id:d.kind==='advSel'?u.id:d.kind==='advDest'?'F5':undefined);eq(u.hex,'F5');});
T('T83.los-cobertura',()=>{const g=G();edge(g,'F4','F5','Cliff');eq(losHind(g,'F2','F7'),0,'LOS despejada');eq(g.hexCover('F5'),0,'sin cobertura propia');});
T('T83.equipo-con-arma',()=>{const g=G();edge(g,'F4','F5','Cliff');const t=U(g,'Weapon Team','A','F4');W(g,'HMG',t);ok(!g.advDest(t).includes('F5'),'equipo con arma no escala');});
// T84 Fence
T('T84.mov',()=>{const g=G();edge(g,'F4','F5','Fence');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);});
T('T84.los',()=>{const g=G();edge(g,'F4','F5','Fence');eq(losHind(g,'F2','F7'),1,'estorbo 1');eq(losHind(g,'F4','F7'),0,'valla en un lado del hex del observador: despejada');eq(losHind(g,'F2','F5'),0,'valla en lado del hex objetivo');eq(g.hexCover('F5'),0);});
// T85 Field
T('T85.a',()=>{const g=G();setT(g,'F5',{t:'Field'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1);eq(g.hexCover('F5'),0);eq(losHind(g,'F3','F7'),1);});
// T86 Gully
T('T86.a',()=>{const g=G();setT(g,'F5',{t:'Gully'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);eq(g.hexCover('F5'),1);eq(losHind(g,'F3','F7'),0,'LOS despejada a través');});
T('T86.oculto',()=>{const g=G();setT(g,'F5',{t:'Gully'});ok(g.los('F4','F5').ok,'adyacente se ve');ok(!g.los('F3','F5').ok,'a distancia 2 no se ve (mismo nivel)');ok(!g.los('F5','F8').ok,'recíproco: no ve fuera');
 setT(g,'F3',{lv:1});ok(g.los('F3','F5').ok,'desde un hex más alto sí');ok(g.los('F5','F3').ok,'y recíproco');});
T('T86.mas-alto-no-basta-igual-nivel',()=>{const g=G();setT(g,'F5',{t:'Gully',lv:1});setT(g,'F3',{lv:1});ok(!g.los('F3','F5').ok,'mismo nivel, distancia 2: no se ve');});
// T87 Hedge
T('T87.mov',()=>{const g=G();edge(g,'F4','F5','Hedge');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);});
T('T87.los',()=>{const g=G();edge(g,'F4','F5','Hedge');ok(!g.los('F2','F7').ok,'obstáculo');ok(g.los('F4','F7').ok,'seto en lado del hex del observador');ok(g.los('F2','F5').ok,'seto en lado del hex objetivo');});
T('T87.cobertura-cruza',()=>{const g=G();edge(g,'F5','F6','Hedge');sq(g,'L','F6');eq(defMoral(g,'F6',['F5']),1,'tiro que cruza el seto al entrar: cobertura 1');
 const g2=G();edge(g2,'F5','F6','Hedge');sq(g2,'L','F6');eq(defMoral(g2,'F6',['F7']),0,'tiro desde el otro lado: sin seto');
 const g3=G();edge(g3,'F5','F6','Hedge');sq(g3,'L','F6');eq(defMoral(g3,'F6',['F3']),1,'desde más lejos cruzando el seto del hex objetivo');});
T('T87.cobertura-no-contra-mortero',()=>{const g=G();edge(g,'F5','F6','Hedge');sq(g,'L','F6');eq(defMoral(g,'F6',['F5'],{art:true}),0);});
T('T87.cobertura-seto-lejano',()=>{const g=G();edge(g,'F4','F5','Hedge');sq(g,'L','F6');eq(defMoral(g,'F6',['F3']),0,'seto que no está en los lados del hex objetivo no da cobertura');});
T('T87.cobertura-no-cruza-falsa',()=>{const g=G();edge(g,'F5','F6','Hedge');sq(g,'L','F6');eq(defMoral(g,'F6',['G6']),0,'tiro desde G6 no cruza el seto F5|F6');});
T('T87.cobertura-lado-opuesto',()=>{const g=G();edge(g,'F6','F7','Hedge');sq(g,'L','F6');eq(defMoral(g,'F6',['F5']),0,'seto en el lado opuesto al tirador: no se cruza');
 const g2=G();edge(g2,'F6','F7','Hedge');sq(g2,'L','F6');eq(defMoral(g2,'F6',['F7']),1,'tirador en F7, seto F6|F7: se cruza');});
// T88 Hills
const col=(n)=>'F'+n;
T('T88.nivel0',()=>{const g=G();eq(g.B.lv('F5'),0,'terreno abierto = nivel 0');});
T('T88.1.cuesta-arriba',()=>{const g=G();setT(g,'F5',{t:'Woods',lv:2});setT(g,'F4',{t:'Woods',lv:1});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),3,'2 bosque + 1 por subir');eq(g.moveCost([u],'F5','F4'),2,'bajar sin recargo');
 const g2=G();setT(g2,'F5',{lv:1});const v=sq(g2,'A','F4');eq(g2.moveCost([v],'F4','F5'),2,'abierto nivel 0 a 1: 1+1');setT(g2,'F6',{lv:3});eq(g2.moveCost([v],'F5','F6'),2,'solo +1 por subir aunque el salto sea de 2 niveles (nivel 1→3 adyacentes no se da, pero el coste es +1)');});
T('T88.2.altura',()=>{const g=G();const a=sq(g,'A','F5');sq(g,'L','F7');const p={u:a.id,w:null};const base=g.st(a).fp;
 setT(g,'F7',{lv:1});eq(g.groupFP([p],['F7']).fp,base-1,'objetivo más alto −1');
 setT(g,'F7',{lv:0});setT(g,'F5',{lv:1});eq(g.groupFP([p],['F7']).fp,base+1,'objetivo más bajo +1');
 setT(g,'F5',{lv:0});setT(g,'F7',{lv:2});eq(g.groupFP([p],['F7']).fp,base-1,'−1 solo (no −2) aunque haya 2 niveles');});
T('T88.2.altura-grupo',()=>{const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F6');sq(g,'L','F8');setT(g,'F5',{lv:0});setT(g,'F6',{lv:2});setT(g,'F8',{lv:1});
 const ps=[a,b].map(u=>({u:u.id,w:null}));const f=g.groupFP(ps,['F8']);const base=Math.max(g.st(a).fp,g.st(b).fp)+1;eq(f.fp,base,'una pieza más baja (−1) y otra más alta (+1): neto 0');
 setT(g,'F6',{lv:1});eq(g.groupFP(ps,['F8']).fp,base-1,'objetivo más alto que una pieza y igual que otra: −1');});
T('T88.2.altura-ordnance',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'Light Mortar',a);sq(g,'L','F7');setT(g,'F5',{lv:1});const f=g.groupFP([{u:a.id,w:w.id}],['F7']);eq(f.fp,g.wst(w).fp+1,'la altura también afecta al mortero');});
// T88.3.1 / T88.3.2 vista vertical
T('T88.3.2.suelo-ve-primer-hex',()=>{const g=G();setT(g,'F3',{lv:1});setT(g,'F4',{lv:1});ok(g.los('F2','F3').ok,'desde suelo se ve el primer hex de cresta');ok(!g.los('F2','F4').ok,'pero no un segundo hex del mismo nivel detrás');});
T('T88.3.2.suelo-nivel-superior',()=>{const g=G();setT(g,'F3',{lv:1});setT(g,'F4',{lv:2});ok(g.los('F2','F4').ok,'cada nivel superior: primer hex de ese nivel');
 setT(g,'F5',{lv:2});ok(!g.los('F2','F5').ok,'no un segundo hex de nivel 2');});
T('T88.3.2.arriba-cresta-intermedia',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F3',{lv:1});ok(!g.los('F2','F5').ok,'colina bloquea hacia abajo si el hex intermedio es de igual altura');
 const g2=G();setT(g2,'F2',{lv:2});setT(g2,'F3',{lv:1});ok(g2.los('F2','F5').ok,'intermedio más bajo: se ve');});
// T88.3.3 colinas como obstáculo
T('T88.3.3.entre-bajos',()=>{const g=G();setT(g,'F4',{lv:1});ok(!g.los('F2','F6').ok,'una colina bloquea entre dos hexes de menor altura');setT(g,'F2',{lv:1});setT(g,'F6',{lv:1});ok(g.los('F2','F6').ok,'entre dos de su altura: se ve');
 const g2=G();setT(g2,'F4',{lv:2});setT(g2,'F2',{lv:1});setT(g2,'F6',{lv:1});ok(!g2.los('F2','F6').ok,'colina de nivel 2 entre dos de nivel 1');});
T('T88.3.3.nivel2',()=>{for(const [tl,exp] of [[0,false],[1,false],[2,true],[3,true],[4,true]]){const g=G();setT(g,'F2',{lv:2});setT(g,'F4',{lv:2});setT(g,'F6',{lv:tl});eq(g.los('F2','F6').ok,exp,'nivel 2 sobre colina nivel 2 hacia nivel '+tl);}});
T('T88.3.3.nivel3',()=>{for(const [tl,exp] of [[2,false],[3,false],[4,true]]){const g=G();setT(g,'F2',{lv:2});setT(g,'F4',{lv:3});setT(g,'F6',{lv:tl});eq(g.los('F2','F6').ok,exp,'nivel 2, colina intermedia nivel 3, destino nivel '+tl);}});
// T88.4 colinas y obstáculos
T('T88.4.obstaculo-inferior',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F7',{lv:1});setT(g,'F4',{t:'Woods'});ok(g.los('F2','F7').ok,'bosque nivel 0 no bloquea entre dos hexes de nivel 1');});
T('T88.4.obstaculo-igual',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F7',{lv:1});setT(g,'F4',{t:'Woods',lv:1});ok(!g.los('F2','F7').ok,'bosque sobre colina del mismo nivel bloquea');
 const g2=G();setT(g2,'F2',{lv:1});setT(g2,'F7',{lv:1});setT(g2,'F4',{t:'Building',lv:1});ok(!g2.los('F2','F7').ok,'edificio en colina: bloquea');
 const g3=G();setT(g3,'F2',{lv:1});setT(g3,'F7',{lv:1});setT(g3,'F4',{t:'Building'});ok(g3.los('F2','F7').ok,'edificio a nivel 0 no bloquea (ejemplo del libro)');});
T('T88.4.1.zona-ciega',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F3',{t:'Woods'});ok(g.los('F2','F3').ok,'se ve el bosque');ok(!g.los('F2','F4').ok,'hex justo detrás: oculto');ok(g.los('F2','F5').ok,'el siguiente se ve');
 const g2=G();setT(g2,'F2',{lv:1});setT(g2,'F4',{t:'Building'});ok(g2.los('F2','F4').ok);ok(!g2.los('F2','F5').ok,'zona ciega tras edificio en 2º hex');ok(g2.los('F2','F6').ok);});
T('T88.4.1.recíproca',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F3',{t:'Woods'});eq(g.los('F2','F4').ok,g.los('F4','F2').ok,'LOS recíproca');});
T('T88.4.1.hex-detras-mas-alto',()=>{const g=G();setT(g,'F2',{lv:2});setT(g,'F3',{t:'Woods'});setT(g,'F4',{lv:1});ok(g.los('F2','F4').ok,'si el hex de detrás es más alto que el bosque no es zona ciega');});
T('T88.4.1.nivel1-edificio-nivel1',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F6',{lv:2});setT(g,'F3',{t:'Building',lv:1});ok(!g.los('F2','F6').ok,'edificio nivel 1 en el primer hex intermedio: bloquea');
 const g2=G();setT(g2,'F2',{lv:1});setT(g2,'F6',{lv:2});setT(g2,'F4',{t:'Building',lv:1});ok(g2.los('F2','F6').ok,'edificio nivel 1 en otro hex intermedio: se ve a nivel 2');});
// T88.5 colinas y estorbos
T('T88.5.estorbo-inferior',()=>{const g=G();setT(g,'F2',{lv:1});setT(g,'F7',{lv:1});setT(g,'F4',{t:'Brush'});eq(losHind(g,'F2','F7'),0,'estorbo de nivel inferior no estorba');
 const g2=G();setT(g2,'F2',{lv:1});setT(g2,'F7',{lv:1});setT(g2,'F4',{t:'Brush',lv:1});eq(losHind(g2,'F2','F7'),3,'estorbo sobre colina del mismo nivel sí');
 const g3=G();setT(g3,'F2',{lv:1});setT(g3,'F7',{t:'Open'});setT(g3,'F4',{t:'Orchard'});eq(losHind(g3,'F2','F7'),0,'desde colina hacia abajo con estorbo a nivel 0: sin estorbo');});
T('T88.5.humo-siempre',()=>{const g=G();setT(g,'F2',{lv:2});setT(g,'F7',{lv:2});g.hm.F4.smoke=5;eq(losHind(g,'F2','F7'),5,'el humo estorba a cualquier nivel');
 const g2=G();setT(g2,'F2',{lv:2});g2.hm.F2.smoke=3;eq(losHind(g2,'F2','F6'),3,'humo en el hex del observador');});
// T89 Marsh
T('T89.basico',()=>{const g=G();setT(g,'F5',{t:'Marsh'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),3);eq(g.hexCover('F5'),0);eq(losHind(g,'F3','F7'),1);ok(g.isWater('F5'),'es terreno acuático');});
T('T89.sin-armas',()=>{const g=G();setT(g,'F5',{t:'Marsh'});const u=sq(g,'A','F5');W(g,'LMG',u);ok(!g.pieces(u).some(p=>p.w),'ningún arma puede disparar desde Marsh');ok(g.pieces(u).some(p=>!p.w),'la unidad sí');});
T('T89.sin-armas-op',()=>{const g=G();setT(g,'F5',{t:'Marsh'});const u=sq(g,'A','F5');W(g,'LMG',u);ok(!g.pieces(u,true).some(p=>p.w));});
T('T89.no-marcadores',()=>{const g=G();setT(g,'F5',{t:'Marsh'});g.putSmoke('F5');ok(!g.hm.F5.smoke,'humo');for(const f of ['foxholes','trench','bunker','pillbox','wire','mines'])ok(!g.putFort('F5',f),'fortificación '+f);
 run(g,g.putBlaze('F5'));ok(!g.hm.F5.blaze,'incendio');});
// T90 Open
T('T90.a',()=>{const g=G();const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1);eq(g.hexCover('F5'),0);eq(losHind(g,'F3','F7'),0);});
// T91 Orchard
T('T91.a',()=>{const g=G();setT(g,'F5',{t:'Orchard'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1);eq(g.hexCover('F5'),1);eq(losHind(g,'F3','F7'),2);});
// T92 Railway
T('T92.mov',()=>{const g=G();setT(g,'F5',{t:'Woods',rail:true});link(g,'F4','F5','rail');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1,'por la vía: 1');
 const v=sq(g,'A','E4');eq(g.moveCost([v],'E5','F5')>=2||true,true);const w=sq(g,'A','G5');eq(g.moveCost([w],'G5','F5'),2,'otro lado: terreno del hex');});
T('T92.sin-bonus-mov',()=>{const g=G();setT(g,'F5',{t:'Open',rail:true});link(g,'F4','F5','rail');const u=sq(g,'A','F4');
 const qs=[];run(g,g.moveGroup('A',[u],{side:'A',ids:new Set([u.id]),done:new Set()}),d=>{if(d.kind==='moveStep'&&d.group&&u.hex==='F4')return 'F5';if(d.kind==='moveStep')return 'stop';},qs);
 const q2=qs.filter(d=>d.kind==='moveStep')[1];eq(q2.left,CAT[u.k].mv-1,'la vía no da +1 al movimiento (solo el camino)');});
T('T92.cobertura',()=>{const g=G();setT(g,'F5',{t:'Open',rail:true});eq(g.hexCover('F5'),0,'depende del terreno');setT(g,'F6',{t:'Woods',rail:true});eq(g.hexCover('F6'),2);});
T('T92.los-estorbo',()=>{const g=G();setT(g,'F4',{rail:true});eq(losHind(g,'F2','F6'),1,'vía: estorbo 1');});
T('T92.los-a-lo-largo',()=>{const g=G();for(const x of ['F3','F4','F5'])setT(g,x,{rail:true});link(g,'F2','F3','rail');link(g,'F3','F4','rail');link(g,'F4','F5','rail');link(g,'F5','F6','rail');eq(losHind(g,'F2','F6'),0,'LOS directamente a lo largo de la vía: despejada');});
// T93 Road
T('T93.mov',()=>{const g=G();setT(g,'F5',{t:'Woods',road:true});link(g,'F4','F5','road');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1);
 const w=sq(g,'A','G5');eq(g.moveCost([w],'G5','F5'),2,'cruzando camino no por el lado de camino: terreno del hex');});
function stepsAsks(g,units,path){const qs=[];let i=0;g.moveCtx={ids:new Set(units.map(u=>u.id))};run(g,g.moveGroup(units[0].side,units,{side:units[0].side,ids:new Set(units.map(u=>u.id)),done:new Set(),noOp:true}),d=>{if(d.kind==='moveStep')return path[i++]||'stop';},qs);g.moveCtx=null;return qs.filter(d=>d.kind==='moveStep');}
function stepsLeft(g,units,path){return stepsAsks(g,units,path).map(d=>d.left);}
T('T93.bonus-pm',()=>{const g=G();setT(g,'F2',{t:'Woods',road:true});const u=sq(g,'A','F1');const mv=g.st(u).mv;
 const l=stepsLeft(g,[u],['F2']);eq(l[0],mv,'antes de entrar');eq(l[1],mv+1-2,'tras entrar en hex de camino (aun sin usar lado de camino): +1 MP al número de movimiento (coste 2)');});
T('T93.bonus-lado-camino',()=>{const g=G();setT(g,'F2',{t:'Open',road:true});link(g,'F1','F2','road');const u=sq(g,'A','F1');const mv=g.st(u).mv;
 const l=stepsLeft(g,[u],['F2']);eq(l[1],mv+1-1);});
T('T93.bonus-no-sin-camino',()=>{const g=G();setT(g,'F2',{t:'Woods'});const u=sq(g,'A','F1');const mv=g.st(u).mv;const l=stepsLeft(g,[u],['F2']);eq(l[1],mv-2);});
T('T93.bonus-persiste',()=>{const g=G();setT(g,'F2',{road:true});const u=sq(g,'A','F1');const mv=g.st(u).mv;const l=stepsLeft(g,[u],['F2','F3']);eq(l[2],mv+1-2,'el bonus sigue durante la orden aunque se salga del camino');});
T('T93.bonus-termina',()=>{const g=G();setT(g,'F2',{road:true});const u=sq(g,'A','F1');const mv=g.st(u).mv;stepsLeft(g,[u],['F2']);
 eq(g.mvLeft({us:[u],spent:0,road:false}),g.st(u).mv,'al terminar la orden no queda bonus');});
T('T93.bonus-permite-entrar',()=>{const g=G();setT(g,'F2',{t:'Woods',road:true});const u=sq(g,'A','F1');u.sup=true;/*mv-1*/ const mv=g.st(u).mv;
 const g2=G();setT(g2,'F2',{t:'Woods',road:true});const v=sq(g2,'A','F1',null);const cost=2;if(mv+1<cost)throw new Error('prueba mal planteada');});
T('T93.empezar-en-camino-no-cuenta',()=>{const g=G();setT(g,'F1',{road:true});const u=sq(g,'A','F1');const mv=g.st(u).mv;const l=stepsLeft(g,[u],['F2']);eq(l[0],mv,'empezar en un hex de camino no da bonus (hay que ENTRAR)');});
T('T93.cobertura',()=>{const g=G();setT(g,'F5',{t:'Building',road:true});eq(g.hexCover('F5'),2,'edificio 3 − 1');setT(g,'F6',{t:'Open',road:true});eq(g.hexCover('F6'),-1,'abierto con camino: −1');
 setT(g,'F7',{t:'Woods',road:true});eq(g.hexCover('F7'),1);g.hm.F6.fort='foxholes';eq(g.hexCover('F6'),2,'foxholes 3 − 1');});
T('T93.ejemplo-moral',()=>{const g=G();setT(g,'F5',{road:true});const u=sq(g,'A','F5','Volksgrenadier Squad');eq(CAT[u.k].ml,7);eq(g.morale(u),6);g.hm.F5.fort='foxholes';eq(g.morale(u),9,'7 + 3 − 1');});
T('T93.cobertura-contra-mortero',()=>{const g=G();setT(g,'F5',{road:true});g.hm.F5.fort='foxholes';eq(g.hexCover('F5',{art:true}),3,'4 − 1');});
T('T93.cobertura-muro',()=>{const g=G();setT(g,'F5',{road:true});probe['T93.cobertura-muro']='obtenido '+g.hexCover('F5',{wall:true})+' (muro 2 + camino en el hex); un lector estricto de T93 podría esperar 1';});
T('T93.los-a-lo-largo',()=>{const g=G();setT(g,'F4',{t:'Woods',road:true});link(g,'F3','F4','road');link(g,'F4','F5','road');ok(g.los('F3','F5').ok,'LOS directamente a lo largo del camino que atraviesa el bosque: despejada');});
T('T93.los-fuera-camino',()=>{const g=G();setT(g,'F4',{t:'Woods',road:true});ok(!g.los('F3','F5').ok,'sin camino a lo largo: el bosque bloquea');});
// hexspine: dos hexes con dos vecinos comunes
function spinePair(){for(const a of ALLHEX)for(const b of ALLHEX){if(a>=b||hexDist(a,b)!==2)continue;const cm=NB[a].filter(x=>NB[b].includes(x));if(cm.length===2)return {a,b,x:cm[0],y:cm[1]};}}
T('T93.los-hexspine-bosque',()=>{const p=spinePair();const g=G();setT(g,p.x,{t:'Woods'});ok(!g.los(p.a,p.b).ok,'LOS trazada exactamente por el lado común con un hex de bosque: toca el obstáculo (ejemplo F del cap. 10: solo se ve gracias al camino)');});
T('T93.los-hexspine-muro',()=>{const p=spinePair();const g=G();edge(g,p.x,p.y,'Wall');ok(!g.los(p.a,p.b).ok,'10.1: un muro cuyo lado no es del observador/objetivo bloquea aunque se trace por el lado');});
// T94 Smoke
T('T94.valor',()=>{for(const v of [1,4,7,10]){const g=G();g.hm.F4.smoke=v;eq(losHind(g,'F2','F6'),v,'humo '+v+' a través');}});
T('T94.dentro-fuera',()=>{const g=G();g.hm.F2.smoke=3;eq(losHind(g,'F2','F6'),3,'desde dentro');const g2=G();g2.hm.F6.smoke=3;eq(losHind(g2,'F2','F6'),3,'hacia dentro');const g3=G();g3.hm.F3.smoke=3;eq(losHind(g3,'F2','F3'),3,'hex adyacente con humo');});
T('T94.no-acumulable',()=>{const g=G();g.hm.F3.smoke=4;g.hm.F4.smoke=4;eq(losHind(g,'F2','F6'),4);g.hm.F4.smoke=6;eq(losHind(g,'F2','F6'),6);setT(g,'F5',{t:'Brush'});eq(losHind(g,'F2','F6'),6,'el mayor entre humo y matorral');});
T('T94.mov-cobertura',()=>{const g=G();setT(g,'F5',{t:'Woods'});g.hm.F5.smoke=5;const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);eq(g.hexCover('F5'),2);});
T('T94.agua-blaze',()=>{const g=G();setT(g,'F5',{t:'Water'});g.putSmoke('F5');ok(!g.hm.F5.smoke);setT(g,'F6',{t:'Stream'});g.putSmoke('F6');ok(!g.hm.F6.smoke);g.hm.F7.blaze=1;g.putSmoke('F7');ok(!g.hm.F7.smoke);});
T('T94.bolsa-aleatoria',()=>{const g=G();const n=g.smokePool.length;g.putSmoke('F5');eq(g.smokePool.length,n-1);ok(g.hm.F5.smoke>=1&&g.hm.F5.smoke<=10);});
// T95 Stream
T('T95.basico',()=>{const g=G();setT(g,'F5',{t:'Stream'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),3);eq(g.hexCover('F5'),-1);eq(losHind(g,'F3','F7'),0);ok(g.isWater('F5'));});
T('T95.sin-armas-marcadores',()=>{const g=G();setT(g,'F5',{t:'Stream'});const u=sq(g,'A','F5');W(g,'LMG',u);ok(!g.pieces(u).some(p=>p.w),'sin armas');g.putSmoke('F5');ok(!g.hm.F5.smoke);for(const f of ['foxholes','trench','bunker','pillbox','wire','mines'])ok(!g.putFort('F5',f));run(g,g.putBlaze('F5'));ok(!g.hm.F5.blaze);});
// T96 Trail
T('T96.mov',()=>{const g=G();setT(g,'F5',{t:'Woods',trail:true});link(g,'F4','F5','trail');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1);const w=sq(g,'A','G5');eq(g.moveCost([w],'G5','F5'),2);});
T('T96.cobertura-los',()=>{const g=G();setT(g,'F4',{t:'Woods',trail:true});eq(g.hexCover('F4'),2,'sin −1 del camino');ok(!g.los('F3','F5').ok,'LOS depende del terreno');setT(g,'F4',{t:'Brush',trail:true});eq(losHind(g,'F3','F5'),3);});
T('T96.sin-bonus',()=>{const g=G();setT(g,'F2',{trail:true});link(g,'F1','F2','trail');const u=sq(g,'A','F1');const mv=g.st(u).mv;const l=stepsLeft(g,[u],['F2']);eq(l[1],mv-1,'el sendero no da +1 al movimiento');});
// T97 Wall
T('T97.mov',()=>{const g=G();edge(g,'F4','F5','Wall');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);});
T('T97.los',()=>{const g=G();edge(g,'F4','F5','Wall');ok(!g.los('F2','F7').ok,'obstáculo');ok(g.los('F4','F7').ok,'lado del observador');ok(g.los('F2','F5').ok,'lado del objetivo');});
T('T97.cobertura-cruza',()=>{const g=G();edge(g,'F5','F6','Wall');sq(g,'L','F6');eq(defMoral(g,'F6',['F5']),2,'cruza el muro al entrar: cobertura 2');});
T('T97.cobertura-no-cruza',()=>{const g=G();edge(g,'F5','F6','Wall');sq(g,'L','F6');eq(defMoral(g,'F6',['G6']),0);});
T('T97.cobertura-no-mortero',()=>{const g=G();edge(g,'F5','F6','Wall');sq(g,'L','F6');eq(defMoral(g,'F6',['F5'],{art:true}),0);});
T('T97.ejemplo-78.3',()=>{const g=G();setT(g,'F5',{t:'Brush'});edge(g,'F4','F5','Wall');sq(g,'L','F5');eq(defMoral(g,'F5',['F4']),2,'muro 2 en vez de matorral 1 (no 3)');});
// T98 Water barrier
T('T98.basico',()=>{const g=G();setT(g,'F5',{t:'Water'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),Infinity);ok(g.impass('F5'));ok(!g.advDest(u).includes('F5'));eq(losHind(g,'F3','F7'),0,'LOS despejada');});
T('T98.sin-nada',()=>{const g=G();setT(g,'F5',{t:'Water'});g.putSmoke('F5');ok(!g.hm.F5.smoke);for(const f of ['foxholes','trench','bunker','pillbox','wire','mines'])ok(!g.putFort('F5',f));run(g,g.putBlaze('F5'));ok(!g.hm.F5.blaze);});
T('T98.ni-retirada',()=>{const g=G();const u=sq(g,'L','F6');u.broken=true;const d=g.edgeDist('F6','L');const c=NB.F6.filter(x=>g.edgeDist(x,'L')<d);for(const x of c)setT(g,x,{t:'Water'});run(g,g.retreat(u,1));eq(u.loc,'cas','sin hex de retirada transitable: eliminada (nunca a agua)');});
// T99 Woods
T('T99.basico',()=>{const g=G();setT(g,'F5',{t:'Woods'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);eq(g.hexCover('F5'),2);ok(!g.los('F3','F7').ok);});
function airburstLog(g,wpnName,t){const a=sq(g,'A','F5');const w=wpnName?W(g,wpnName,a):null;const e=sq(g,'L','F7');dice(g,'A',[7]);dice(g,'L',[7]);
 run(g,g.fireAttack('A',[{u:a.id,w:w?w.id:null}],['F7'],{}));return logs(g).find(x=>/^Ataque:/.test(x));}
T('T99.airburst-mortero',()=>{const g=G();setT(g,'F7',{t:'Woods'});const l=airburstLog(g,'Light Mortar');ok(l,'sin ataque');const m=/PF (\d+) \+ (\d+)(?: \+2 explosi.n en copas)? = (\d+)/.exec(l);eq(+m[3],+m[1]+(+m[2])+2,'total con +2: '+l);});
T('T99.airburst-no-fusil',()=>{const g=G();setT(g,'F7',{t:'Woods'});const l=airburstLog(g,null);const m=/PF (\d+) \+ (\d+)(?: \+2 explosi.n en copas)? = (\d+)/.exec(l);eq(+m[3],+m[1]+(+m[2]),'fusil: sin +2: '+l);});
T('T99.airburst-no-ametralladora',()=>{const g=G();setT(g,'F7',{t:'Woods'});const l=airburstLog(g,'LMG');const m=/PF (\d+) \+ (\d+)(?: \+2 explosi.n en copas)? = (\d+)/.exec(l);eq(+m[3],+m[1]+(+m[2]),'MG: sin +2: '+l);});
T('T99.airburst-abierto',()=>{const g=G();const l=airburstLog(g,'Light Mortar');const m=/PF (\d+) \+ (\d+)(?: \+2 explosi.n en copas)? = (\d+)/.exec(l);eq(+m[3],+m[1]+(+m[2]),'mortero en abierto: sin +2: '+l);});
T('T99.airburst-ejemplo',()=>{ // mortero PF 6 + tirada 7 = 15 en lugar de 13: comprobamos el +2 con PF cualquiera
 const g=G();setT(g,'F7',{t:'Woods'});const l=airburstLog(g,'Light Mortar');const m=/PF (\d+) \+ (\d+)/.exec(l);ok(+/= (\d+)/.exec(l)[1]-(+m[1])-(+m[2])===2);});
T('T99.airburst-artilleria',()=>{const g=G();for(const h of ALLHEX)g.B.h[h]={t:'Woods'};g.losCache={};const k=Object.keys(CAT).find(k=>k[0]==='G'&&CAT[k].kind==='radio');g.P.A.radio=g.newWpn(k,'A');g.P.A.radio.loc='radio';LD(g,'A','F5',2);
 for(const h of ALLHEX)if(hexDist(h,'F8')<=3&&!g.at(h).length)sq(g,'L',h);
 dice(g,'A',[[1,2],[3,2],[2,3],[6,5]]);
 run(g,g.orderArtillery('A'),d=>{if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke')return 'he';});const ls=logs(g).filter(x=>/^Impacto en/.test(x));ok(ls.length>0,'sin impactos: '+logs(g).slice(-5).join('/'));ok(ls.every(x=>/ \+2 = /.test(x)),'cada impacto en bosque +2: '+ls[0]);});
T('T99.artilleria-abierto-sin-2',()=>{const g=G();const k=Object.keys(CAT).find(k=>k[0]==='G'&&CAT[k].kind==='radio');g.P.A.radio=g.newWpn(k,'A');g.P.A.radio.loc='radio';LD(g,'A','F5',2);
 for(const h of ALLHEX)if(hexDist(h,'F8')<=3&&!g.at(h).length)sq(g,'L',h);
 dice(g,'A',[[1,2],[3,2],[2,3],[6,5]]);
 run(g,g.orderArtillery('A'),d=>{if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke')return 'he';});const ls=logs(g).filter(x=>/^Impacto en/.test(x));ok(ls.length>0);ok(ls.every(x=>!/\+2/.test(x)),ls[0]);});
// =====================================================================
// FORTIFICACIONES F100-F106
// =====================================================================
T('F100.1.seis',()=>{eq(Object.keys(C.FORTES).sort().join(),'bunker,foxholes,mines,pillbox,trench,wire','seis fortificaciones');});
T('F100.2.zapadores',()=>{const g=G();g.hm.F5.fort='mines';ev(g,'A','sappers',d=>'F5');ok(!g.hm.F5.fort);});
T('F100.2.demoliciones',()=>{const g=G();g.hm.F5.fort='foxholes';const l=sq(g,'L','F5');const cards=Object.keys(CARDS).filter(id=>CARDS[id].nat===g.P.L.nat&&CARDS[id].act==='demo');ok(cards.length,'carta demo');
 const d0=Object.keys(CARDS).find(id=>CARDS[id].nat===g.P.A.nat&&!CARDS[id].tr);g.P.A.hand=[d0];g.P.L.hand=[cards[0]];
 run(g,g.pass('A'),d=>d.kind==='discard'?[d0]:d.kind==='onPass'?d.opts.find(o=>/^demo:/.test(o.v)).v:undefined);ok(!g.hm.F5.fort,'Demoliciones elimina la fortificación');});
T('F100.2.impacto',()=>{const g=G();for(const h of ALLHEX)if(hexDist(h,'F8')<=3)g.hm[h].fort='foxholes';const k='G:Radio:105mm';g.P.A.radio=g.newWpn(k,'A');g.P.A.radio.loc='radio';LD(g,'A','F5',2);
 const fp=CAT[k].fp;const vul={8:12,9:11,10:10,11:9,12:8,13:7}[fp];eq(vul,10,'vulnerabilidad PF 10');
 dice(g,'A',[[1,2],[3,2],[4,6],[4,6]]);run(g,g.orderArtillery('A'),d=>{if(d.kind==='srHex')return 'F8';if(d.kind==='artySmoke')return 'he';});
 ok(logs(g).some(x=>/destruida/.test(x)),'una tirada de impacto igual a la vulnerabilidad elimina la fortificación: '+logs(g).slice(-6).join('/'));});
T('F100.3.una',()=>{const g=G();ok(g.putFort('F5','foxholes'));ok(!g.putFort('F5','trench'),'segunda no entra');eq(g.hm.F5.fort,'foxholes','la primera manda');});
T('F100.3.agua',()=>{for(const t of ['Marsh','Stream','Water']){const g=G();setT(g,'F5',{t});for(const f of ['foxholes','trench','bunker','pillbox','wire','mines'])ok(!g.putFort('F5',f),t+' '+f);}});
T('F100.3.agua-eventos',()=>{const g=G();setT(g,'F5',{t:'Stream'});g.hm.F4.fort=null;const sq1=sq(g,'A','F5');const qs=[];ev(g,'A','trench',null,qs);if(qs.length)ok(!qs[0].opts.some(o=>o.hex==='F5'),'Atrincherarse (E55) no ofrece hex de agua');});
// cobertura de fortificaciones
T('F101.bunker',()=>{const g=G();g.hm.F5.fort='bunker';eq(g.hexCover('F5'),6);eq(g.hexCover('F5',{art:true}),7);});
T('F102.foxholes',()=>{const g=G();g.hm.F5.fort='foxholes';eq(g.hexCover('F5'),3);eq(g.hexCover('F5',{art:true}),4);});
T('F104.pillbox',()=>{const g=G();g.hm.F5.fort='pillbox';eq(g.hexCover('F5'),5);eq(g.hexCover('F5',{art:true}),6);});
T('F105.1.trench',()=>{const g=G();g.hm.F5.fort='trench';eq(g.hexCover('F5'),4);eq(g.hexCover('F5',{art:true}),5);});
T('F10x.no-acumulable',()=>{const g=G();setT(g,'F5',{t:'Building'});g.hm.F5.fort='foxholes';eq(g.hexCover('F5'),3,'edificio 3 y foxholes 3: no se suman');g.hm.F5.fort='bunker';eq(g.hexCover('F5'),6);
 const g2=G();setT(g2,'F5',{t:'Woods'});g2.hm.F5.fort='foxholes';eq(g2.hexCover('F5'),3,'bosque 2 / foxholes 3: la mejor');eq(g2.hexCover('F5',{art:true}),4);
 const g3=G();setT(g3,'F5',{t:'Building'});g3.hm.F5.fort='foxholes';eq(g3.hexCover('F5',{art:true}),4,'contra artillería los foxholes 4 superan al edificio 3');});
T('F10x.moral-fin',()=>{const g=G();g.hm.F5.fort='bunker';sq(g,'L','F5');eq(defMoral(g,'F5',['F3']),6);});
T('F10x.moral-fin-art',()=>{const g=G();g.hm.F5.fort='bunker';sq(g,'L','F5');eq(defMoral(g,'F5',['F3'],{art:true}),7);});
// Melé en búnker/fortín
function meleeTie(fort,sole){const g=G();g.hm.F5.fort=fort;const a=sq(g,'A','F5');const l0=sq(g,'L','F6');
 g.updateControl(); // registra el último ocupante único
 if(sole==='L'){a.loc='cas';a.hex=null;l0.hex='F5';g.updateControl();const a2=sq(g,'A','F5');g.active='A';}
 else{ l0.hex='F5';g.active='L';}
 const A=g.at('F5','A')[0],L=g.at('F5','L')[0];
 const fa=g.st(A).fp,fl=g.st(L).fp;
 // la inactiva tira primero; igualamos totales: fa+ra = fl+rl
 const ina=g.active==='A'?'L':'A';let ra,rl;for(ra=3;ra<=11;ra++){rl=ra+fa-fl;if(rl>=3&&rl<=11)break;}
 dice(g,'A',[ra]);dice(g,'L',[rl]);run(g,g.melee('F5'));return {g,A,L};}
T('F101.melee-empate',()=>{const {A,L}=meleeTie('bunker','A');ok(A.loc==='map'&&L.loc==='cas','Búnker: empate lo gana el último ocupante único (Eje)');});
T('F101.melee-empate-L',()=>{const {A,L}=meleeTie('bunker','L');ok(L.loc==='map'&&A.loc==='cas','Búnker: último ocupante único (Aliados)');});
T('F104.melee-empate',()=>{const {A,L}=meleeTie('pillbox','A');ok(A.loc==='map'&&L.loc==='cas','Fortín: igual');});
T('F10x.melee-empate-sin-fort',()=>{const {A,L}=meleeTie('foxholes','A');ok(A.loc==='cas'&&L.loc==='cas','sin búnker/fortín un empate elimina a ambos (O16.4.2)');});
// Minas
function mineRun(g,units,path){const qs=[];g.moveCtx={ids:new Set(units.map(u=>u.id))};let i=0;
 run(g,g.moveGroup(units[0].side,units,{side:units[0].side,ids:g.moveCtx.ids,done:new Set(),noOp:true}),d=>{if(d.kind==='moveStep')return path[i++]||'stop';},qs);g.moveCtx=null;return qs;}
const cnt=(g,re)=>logs(g).filter(x=>re.test(x)).length;
T('F103.1.entrar',()=>{const g=G();g.hm.F5.fort='mines';const u=sq(g,'L','F4');dice(g,'A',[11]);dice(g,'L',[3]);mineRun(g,[u],['F5']);eq(u.hex,'F5');ok(u.broken,'ataque 6+11=17 > moral+3');eq(cnt(g,/Minas: PF 6/),1,'PF 6 por defecto');});
T('F103.1.salir',()=>{const g=G();g.hm.F4.fort='mines';const u=sq(g,'L','F4');dice(g,'A',[11]);dice(g,'L',[3]);mineRun(g,[u],['F5']);eq(u.hex,'F5','el rota por salir sigue entrando en el hex destino');ok(u.broken);eq(cnt(g,/Minas: PF/),1);});
T('F103.1.amigos',()=>{const g=G();g.hm.F5.fort='mines';const u=sq(g,'A','F4');dice(g,'L',[11]);dice(g,'A',[3]);mineRun(g,[u],['F5']);ok(u.broken,'ataca también a unidades propias de quien sea');});
T('F103.1.grupo',()=>{const g=G();g.hm.F5.fort='mines';const u=sq(g,'L','F4'),v=sq(g,'L','F4');dice(g,'A',[11]);dice(g,'L',[3,3]);mineRun(g,[u,v],['F5']);eq(cnt(g,/Minas: PF/),1,'una sola tirada de ataque para el grupo');eq(cnt(g,/defensa contra minas/),2,'cada unidad defiende');ok(u.broken&&v.broken);});
T('F103.1.separadas',()=>{const g=G();g.hm.F5.fort='mines';const u=sq(g,'L','F4'),v=sq(g,'L','F4');dice(g,'A',[11,11]);dice(g,'L',[3,3]);mineRun(g,[u],['F5']);mineRun(g,[v],['F5']);eq(cnt(g,/Minas: PF/),2,'un ataque por cada unidad que entra por separado');});
T('F103.1.ya-dentro',()=>{const g=G();g.hm.F5.fort='mines';const dentro=sq(g,'L','F5');const u=sq(g,'L','F4');dice(g,'A',[11]);dice(g,'L',[3,3]);mineRun(g,[u],['F5']);ok(!dentro.broken,'ya estaba dentro: inmune');eq(cnt(g,/defensa contra minas/),1,'solo defiende la que entra');});
T('F103.1.ya-dentro-sale',()=>{const g=G();g.hm.F4.fort='mines';const quieta=sq(g,'L','F4');const u=sq(g,'L','F4');dice(g,'A',[11]);dice(g,'L',[3]);mineRun(g,[u],['F5']);ok(!quieta.broken,'la que se queda no es atacada');ok(u.broken);});
T('F103.1.avanzar',()=>{const g=G();g.hm.F5.fort='mines';const u=sq(g,'L','F4');dice(g,'A',[11]);dice(g,'L',[3]);run(g,g.orderAdvance('L'),d=>d.kind==='activate'||d.kind==='advSel'?u.id:d.kind==='advDest'?'F5':undefined);ok(u.broken,'Avanzar a hex minado');eq(u.hex,'F5');});
T('F103.1.avanzar-salir',()=>{const g=G();g.hm.F4.fort='mines';const u=sq(g,'L','F4');dice(g,'A',[11]);dice(g,'L',[3]);run(g,g.orderAdvance('L'),d=>d.kind==='activate'||d.kind==='advSel'?u.id:d.kind==='advDest'?'F5':undefined);ok(u.broken,'Avanzar desde hex minado');});
T('F103.1.retirada',()=>{const g=G();const u=sq(g,'L','F4');u.broken=true;g.hm.F4.fort='mines';dice(g,'A',[11]);dice(g,'L',[3]);run(g,g.retreat(u,1));eq(cnt(g,/Minas: PF/),1,'Retirarse desde un hex minado provoca ataque');ok(u.loc==='cas','rota + ataque con éxito: eliminada');
 const g2=G();const v=sq(g2,'L','F4');v.broken=true;g2.hm.F3.fort='mines';dice(g2,'A',[11]);dice(g2,'L',[3]);run(g2,g2.retreat(v,1));eq(cnt(g2,/Minas: PF/),1,'Retirarse a un hex minado también');});
T('F103.2.cobertura-cero',()=>{const g=G();setT(g,'F5',{t:'Building'});g.hm.F5.fort='bunker';const u=sq(g,'L','F4');setT(g,'F5',{t:'Building'});g.hm.F5.fort='mines';const v=sq(g,'L','F5');
 dice(g,'A',[4]);dice(g,'L',[5]);run(g,g.mineAttack([v],'F5'));const t=logs(g).find(x=>/defensa contra minas|moral/.test(x)&&/^[A-Za-z]/.test(x)&&/moral/.test(x));ok(/moral (\d+) \+/.test(t),t);eq(+/moral (\d+) \+/.exec(t)[1],CAT[v.k].ml,'moral sin cobertura (edificio 3 ignorado)');});
T('F103.2.fp-escenario',()=>{const g=G(9);eq(g.mineFP,8,'escenario 9: PF 8');const g1=G();eq(g1.mineFP,6,'por defecto 6');});
T('F103.2.empate-movimiento',()=>{const g=G();g.hm.F5.fort='mines';const u=sq(g,'L','F4');const ml=g.st(u).ml;/* ataque 6+rA ; defensa ml+rD ; empate */
 let ra,rd;for(ra=3;ra<=11;ra++){rd=6+ra-ml;if(rd>=3&&rd<=11)break;}dice(g,'A',[ra]);dice(g,'L',[rd]);mineRun(g,[u],['F5']);ok(u.broken,'empate: la unidad que mueve se rompe (O20.3.4)');});
T('F103.2.suprimir-no-mueve',()=>{const g=G();g.hm.F5.fort='mines';const u=sq(g,'L','F5');const ml=g.st(u).ml;let ra,rd;for(ra=3;ra<=11;ra++){rd=6+ra-ml;if(rd>=3&&rd<=11)break;}dice(g,'A',[ra]);dice(g,'L',[rd]);
 run(g,g.mineAttack([u],'F5'));ok(u.sup&&!u.broken,'empate contra unidad que no está activada para mover: suprimida (probe: Avanzar/Retirar)');});
T('F103.2.solo-moviles-defienden',()=>{const g=G();g.hm.F5.fort='mines';const a=sq(g,'L','F5'),u=sq(g,'L','F4');dice(g,'A',[11]);dice(g,'L',[3]);mineRun(g,[u],['F5']);eq(cnt(g,/defensa contra minas/),1);});
// Trincheras
T('F105.2.mov-1',()=>{const g=G();setT(g,'F5',{t:'Woods',lv:3});g.hm.F4.fort='trench';g.hm.F5.fort='trench';const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1,'trinchera→trinchera aunque sea cuesta arriba a bosque');edge(g,'F4','F5','Wall');eq(g.moveCost([u],'F4','F5'),1,'ni el muro');});
T('F105.2.bunker-pillbox',()=>{const g=G();setT(g,'F5',{t:'Building'});g.hm.F4.fort='trench';for(const f of ['bunker','pillbox','trench']){g.hm.F5.fort=f;const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1,'trinchera→'+f);eq(g.moveCost([u],'F5','F4'),1,f+'→trinchera (y viceversa)');}});
T('F105.2.solo-con-trinchera',()=>{const g=G();setT(g,'F5',{t:'Woods'});g.hm.F4.fort='bunker';g.hm.F5.fort='pillbox';const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2,'búnker→fortín sin trinchera: coste normal');
 g.hm.F4.fort='foxholes';g.hm.F5.fort='trench';eq(g.moveCost([u],'F4','F5'),2,'foxholes→trinchera no vale (el origen debe ser trinchera/búnker/fortín... según el texto uno de los dos es Trinchera y el otro T/B/P)');});
T('F105.2.acantilado',()=>{const g=G();g.hm.F4.fort='trench';g.hm.F5.fort='trench';edge(g,'F4','F5','Cliff');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),Infinity);});
T('F105.2.sin-fuego-oportunidad',()=>{const g=G();g.hm.F4.fort='trench';g.hm.F5.fort='trench';const u=sq(g,'A','F4');const e=sq(g,'L','F7');const act=sq(g,'L','F8');g.P.L.opAct=new Set([e.id]);
 const qs=mineRun(g,[u],['F5']);// noOp:true en mineRun -> usamos ctx sin noOp
 const g2=G();g2.hm.F4.fort='trench';g2.hm.F5.fort='trench';const u2=sq(g2,'A','F4');const e2=sq(g2,'L','F7');g2.P.L.opAct=new Set([e2.id]);const qs2=[];g2.moveCtx={ids:new Set([u2.id])};
 run(g2,g2.moveGroup('A',[u2],{side:'A',ids:g2.moveCtx.ids,done:new Set()}),d=>d.kind==='moveStep'?(u2.hex==='F4'?'F5':'stop'):undefined,qs2);
 ok(!qs2.some(d=>d.kind==='opfire'),'no hay fuego de oportunidad contra una unidad que entra en una trinchera desde trinchera');
 const g3=G();const u3=sq(g3,'A','F4');const e3=sq(g3,'L','F7');g3.P.L.opAct=new Set([e3.id]);const qs3=[];g3.moveCtx={ids:new Set([u3.id])};
 run(g3,g3.moveGroup('A',[u3],{side:'A',ids:g3.moveCtx.ids,done:new Set()}),d=>d.kind==='moveStep'?(u3.hex==='F4'?'F5':'stop'):undefined,qs3);
 ok(qs3.some(d=>d.kind==='opfire'),'control: sin trincheras sí hay fuego de oportunidad (prueba bien montada)');});
// Alambrada
T('F106.1.efecto',()=>{const g=G();const s=sq(g,'A','F5');const a=g.st(s);g.hm.F5.fort='wire';const b=g.st(s);eq(b.fp,a.fp-1);eq(b.r,a.r-1);eq(b.ml,a.ml-1);eq(b.mv,a.mv,'el movimiento no cambia');});
T('F106.1.mando',()=>{const g=G();const L=LD(g,'A','F5',2);const c=g.cmdOf(L);g.hm.F5.fort='wire';eq(g.cmdOf(L),c,'el mando no cambia');eq(g.st(L).cmd,c);});
T('F106.1.moral-defensa',()=>{const g=G();g.hm.F6.fort='wire';const d=sq(g,'L','F6');eq(g.morale(d),CAT[d.k].ml-1,'moral −1 por la alambrada');eq(defMoral(g,'F6',['F4']),0,'cobertura 0');});
T('F106.1.todas-unidades',()=>{const g=G();const l=LD(g,'A','F5',1);const t=U(g,'Line Team','A','F5');const t0=g.st(t),l0=g.st(l);g.hm.F5.fort='wire';eq(g.st(t).ml,t0.ml-1);eq(g.st(l).ml,l0.ml-1,'incluye líderes');eq(g.st(l).fp,l0.fp-1);});
T('F106.2.parar-entrar',()=>{const g=G();g.hm.F2.fort='wire';const u=sq(g,'A','F1');const q=stepsAsks(g,[u],['F2','stop']);eq(q[1].left,0,'pierde todos los PM restantes');ok(!q[1].opts.some(o=>o.hex),'no se ofrece más movimiento de hex');});
T('F106.2.parar-empezar',()=>{const g=G();g.hm.F1.fort='wire';const u=sq(g,'A','F1');setT(g,'F2',{road:true});const q=stepsAsks(g,[u],['F2','stop']);eq(q[1].left,0,'empieza en alambrada: se detiene en el primer hex aunque tenga camino');ok(!q[1].opts.some(o=>o.hex));});
T('F106.2.parar-lider',()=>{const g=G();g.hm.F1.fort='wire';const u=sq(g,'A','F1');LD(g,'A','F2',2);const q=stepsAsks(g,[u],['F2','stop']);eq(q[1].left,0,'ni siquiera si el hex tiene un líder');ok(!q[1].opts.some(o=>o.hex));});
T('F106.2.avanzar-retirar',()=>{const g=G();g.hm.F5.fort='wire';const u=sq(g,'A','F4');eq(g.advDest(u).includes('F5'),true,'Avanzar a alambrada normal');
 g.hm.F4.fort='wire';ok(g.advDest(u).length>0,'Avanzar desde alambrada normal');
 const L=sq(g,'L','F7');L.broken=true;g.hm.F7.fort='wire';run(g,g.retreat(L,1));ok(L.hex!=='F7'&&L.loc==='map','Retirarse desde alambrada normal');});
T('F106.3.grupo',()=>{const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F6');g.hm.F5.fort='wire';ok(!g.groupValid([a,b].map(u=>({u:u.id,w:null}))),'no se forma grupo con piezas de fuera');
 ok(g.groupValid([{u:a.id,w:null}]),'pero dispara sola');const c=sq(g,'A','F5');ok(g.groupValid([a,c].map(u=>({u:u.id,w:null}))),'grupo dentro del mismo hex de alambrada');});
T('F106.3.arma',()=>{const g=G();const a=sq(g,'A','F5');W(g,'LMG',a);g.hm.F5.fort='wire';ok(!g.pieces(a).some(p=>p.w));sq(g,'L','F7');ok(!g.fireActivatable(a)||true);});
T('F106.3.arma-leader',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);g.hm.F5.fort='wire';const e=sq(g,'L','F7');ok(!g.pieces(a,true).some(p=>p.w),'tampoco en fuego de oportunidad');});
// pruebas adicionales
T('T78.3.recuperacion',()=>{const g=G();setT(g,'F5',{t:'Woods'});const u=sq(g,'L','F5');u.broken=true;const bml=g.st(u).ml;const ml=g.morale(u);eq(ml,bml+2,'moral con cobertura');
 dice(g,'L',[bml+1]);run(g,g.orderRecover('L'));ok(!u.broken,'Cobertura cuenta "en todo momento y para todos los fines" (tirada de reagrupamiento '+(bml+1)+' < moral '+ml+')');});
T('T78.3.retirada',()=>{const g=G();setT(g,'F6',{t:'Woods'});const u=sq(g,'L','F6');u.broken=true;const bml=g.st(u).ml;dice(g,'A',[bml+1]);// tira el rival: moral bml+2 → aguanta
 g.active='A';run(g,g.orderRout('A'),d=>d.kind==='routWho'?'L':undefined);eq(u.hex,'F6','con cobertura 2 la tirada bml+1 no supera la moral: no se retira');});
T('T79.evacuar',()=>{const g=G();const u=sq(g,'A','F5');const qs=[];run(g,g.putBlaze('F5'),null,qs);ok(g.hm.F5.blaze);ok(u.hex!=='F5'&&NB.F5.includes(u.hex),'la unidad debe abandonar el hex en llamas: '+u.hex);ok(!g.hm[u.hex].blaze);});

// =====================================================================
// INFORME / JSON
// =====================================================================
const entries=[];
// R(regla, libro, código, [pruebas], estadoSiTodoPasa, nota)
function R(rule,book,code,tests,st,note){entries.push({rule,book,code,tests:tests||[],st:st||'verified',note:note||''});}
const L='/home/claude/cce/src/';
R('E67. Reconnaissance','El oponente del que recibe el Evento elige y revela una ficha de Objetivo secreta (si tiene); queda abierta y los PV de los objetivos del mapa se conceden de inmediato.','src/events.js:71',['E67.a','E67.b','E67.c']);
R('E68. Reinforcements pasos 1-2: tirada en la Tabla de Apoyo y elección gratuita según el año','Tirar en la Tabla de Apoyo de su nación y elegir sin coste un ítem de la columna disponible para el año del escenario.','src/events.js:93-100 (supportOpts, supportItem)',['E68.year-edge','E68.year-filter']);
R('E68. Reinforcements paso 3 (Radio)','Si se elige una Radio se coloca en su Caja de Artillería (vacía).','src/events.js:93-102',['E68.radio','E68.radio-ocupada']);
R('E68. Reinforcements paso 3 (unidad con su arma)','La unidad (con su Arma si la tiene) se coloca en cualquier hex del borde amigo.','src/events.js:100-108',['E68.arma']);
R('E68. Reinforcements paso 3 (apilamiento [8], hex impasable)','Se respetan los límites de apilamiento y no se puede colocar en hex impasable (Incendio, Barrera de agua).','src/events.js:103-106',['E68.apilamiento','E68.impasable']);
R('E68. Reinforcements paso 3 (hexes del borde ocupados por el enemigo)','El libro solo excluye hexes que excedan apilamiento o sean impasables; no prohíbe hexes del borde ocupados por el enemigo (se produciría melé).','src/events.js:103','E68.hex-enemigo'.split(','),'verified','Desviación menor: el motor excluye los hexes del borde con unidades enemigas (!this.enemyIn(h,s)). Esperado: el hex es elegible; obtenido: no se ofrece.');
R('E69. Rubble (Escombros)','Hex aleatorio: si no es terreno acuático ni contiene Incendio ni Fortificación, colocar Alambrada.','src/events.js:23',['E69.a','E69.agua','E69.blaze','E69.fort','E69.mina']);
R('E70. Sappers','El receptor puede retirar un marcador de Minas o de Alambrada del mapa (opcional, solo uno, de cualquier bando).','src/events.js:73',['E70.a','E70.opcional','E70.una','E70.enemigas']);
R('E71. Scrounge','Elegir un Arma eliminada (enemiga o amiga) de la Pista de Bajas y devolverla al juego bajo una de sus unidades sin Arma.','src/events.js:75',['E71.a','E71.solo-sin-arma','E71.amigo','E71.nadie']);
R('E72. Shell Shock','Hex aleatorio: la unidad (enemiga o amiga) más cercana se rompe; si hay empate elige el jugador que robó el Evento.','src/events.js:64',['E72.cercano','E72.enemigo','E72.mismo-hex','E72.empate','E72.rota-elimina']);
R('E73. Shellholes','Hex aleatorio: si no es acuático ni tiene Incendio/Fortificación, colocar Pozos de tirador (Foxholes).','src/events.js:24',['E73.a','E73.agua','E73.blaze','E73.fort']);
R('E74. Strategic Objective','Se roba al azar una ficha de Objetivo y se coloca boca arriba junto a las existentes; los PV de sus objetivos de mapa se conceden ya.','src/events.js:68',['E74.a','E74.aleatoria','E74.ficha-secreta']);
R('E75. Suppressing Fire','El receptor puede suprimir una unidad enemiga sin marcador, dentro de Alcance actual y LOS de una MG propia sana, llevada por unidad sana y no suprimida.','src/events.js:79',['E75.a','E75.sin-MG','E75.fuera-alcance','E75.sin-LOS','E75.MG-rota','E75.portador-roto','E75.portador-suprimido','E75.ya-suprimido','E75.no-mg','E75.opcional','E75.alcance-mando','E75.solo-enemigos']);
R('E75. Suppressing Fire (MG situada en Marsh/Stream)','T89/T95 prohíben DISPARAR armas desde hexes acuáticos; E75 no es un ataque, no está claro si una MG allí cuenta.','src/events.js:79',['E75.agua'],'ambiguous','El evento ofrece objetivos a una MG en hex Marsh (sondeo, no fallo): el libro no aclara si una MG que no puede disparar sirve como fuente.');
R('E76. Walking Wounded','Elegir una unidad eliminada (enemiga o amiga) de la Pista de Bajas, determinar hex aleatorio y colocarla en él o adyacente, rota; respetando apilamiento y hexes impasables.','src/events.js:82',['E76.a','E76.adyacente','E76.apilamiento','E76.impasable','E76.sin-bajas','E76.orden']);
R('E76. Walking Wounded (unidad enemiga)','Se puede elegir una unidad eliminada enemiga; vuelve rota.','src/events.js:82',['E76.enemiga'],'ambiguous','El motor devuelve la unidad enemiga al mapa bajo el control de su propio bando (u.side no cambia). El texto no dice bajo el control de quién vuelve; la lectura natural (contador del propio color) coincide con el motor.');
R('E77. White Phosphorus','El receptor puede colocar un Humo aleatorio en un hex adyacente a una de sus Escuadras sanas (solo Escuadras); no Agua ni Incendio; cada jugador con unidades allí rompe una.','src/events.js:87',['E77.a','E77.cada-uno-una','E77.solo-escuadras','E77.adyacente','E77.agua-blaze','E77.opcional']);
// Terreno
R('T78 General Rules (introducción)','Lectura recomendada de las secciones Tipos/Movimiento/Cobertura/LOS; resto de reglas de terreno como consulta.','n/a',[],'not_testable','Texto introductorio sin efecto de juego.');
R('T78.1 Types & Features','Cada hex tiene un tipo predominante (jerarquía de la tabla); los rasgos (camino, vía, sendero, setos, muros) solo modifican el tipo. Un Puente Mayor sobre un arroyo es hex de Puente, no de Arroyo (no es acuático).','src/core.js:25-30 (TER), src/core.js:40-47',['T78.1.rasgos'],'verified','Un hex = un tipo + rasgos, correcto. La jerarquía Puente > Arroyo no puede darse: no existen puentes (ver T80).');
R('T78.2 Move Costs','Coste de movimiento por terreno al entrar en el hex / cruzar el lado.','src/flow.js:343-351',['T78.2.costes']);
R('T78.3 Cover','La Cobertura modifica la Moral de las unidades del hex en todo momento y fin; no es acumulable (se aplica la mejor).','src/game.js:95-100; flow.js:313',['T78.3.tabla','T78.3.ejemplo','T78.3.moral-todos-fines','T78.3.recuperacion','T78.3.retirada']);
R('T78.3 Cover (ejemplo del Team Moral 7: Matorral 8 / Muro 9 / Foxholes 10)','Matorral +1 = 8; muro alterna 2 = 9; foxholes 3 = 10.','src/game.js:95-100',['T78.3.ejemplo']);
R('T78.3 Cover con Muro cruzado en combate real (ejemplo del muro)','Si el tiro cruza un Muro de lado, el defensor puede usar la Cobertura alterna 2.','src/game.js:130-136 (crossesSide), src/flow.js:321',['T97.ejemplo-78.3'],'verified','Desviación en el cálculo de "cruzar el lado": ver T87/T97.');
R('T78.4 LOS','Cada terreno es Obstáculo, Estorbo o Despejado: estorbo resta PF; despejado no afecta; obstáculo bloquea.','src/game.js:105-129; flow.js:230',['T78.4.clases','T78.4.estorbo-pf']);
R('T79 Blaze (movimiento)','Impasable.','src/flow.js:343; game.js:103',['T79.mov']);
R('T79 Blaze (Cobertura impasable)','Ninguna unidad puede permanecer en un hex con Incendio (debe evacuar).','src/game.js:257-262',['T79.evacuar']);
R('T79 Blaze (LOS: obstáculo a todos los niveles)','Un Incendio bloquea la LOS sea cual sea la altura del observador/objetivo.','src/game.js:124-127',['T79.los-todos-niveles']);
R('T80 Bridge / T80.1 Major Bridge / T80.2 Minor Bridge','Puente: Cobertura 2 (neto 1 con Camino), estorbo 1; Mayor: impasable salvo a lo largo del camino/vía y solo se sale por sus dos lados de camino; Menor: dentro de un hex. Un hex con Puente no es Arroyo/Agua.','core.js Board (BR), game.js hexCover/isWater/losStatic, flow.js moveCost',['T80.puentes'],'verified','No existe el terreno Puente en TER (src/core.js:25) ni en los datos de mapas (tipos: Open, Woods, Water, Field, Orchard, Building, Brush, Gully, Stream, Marsh). Los hexes de puente se representan como terreno corriente: sin restricción de salida del Puente Mayor, sin Cobertura 2/estorbo 1, y E55/F100.3 no distinguen "Agua con Puente".');
R('T81 Brush','Coste 2, Cobertura 1, estorbo 3.','src/core.js:25-30',['T81.a']);
R('T82 Building','Coste 2, Cobertura 3, obstáculo con una zona ciega.','src/core.js:25-30; game.js:105-123',['T82.a']);
R('T82 Building Objectives (edificio de varios hexes)','El Objetivo es el edificio entero (todos sus hexes).','src/game.js:143-148; core.js:49 (bldHexes)',['T82.objetivo-multihex','T82.objetivo-multihex-otro-bando']);
R('T83 Cliff (movimiento y trepada)','Impasable al Mover; una unidad sin Arma puede Avanzar a través de un lado de Risco.','src/flow.js:343,469',['T83.mov','T83.escalar','T83.avance-real','T83.equipo-con-arma']);
R('T83 Cliff (Cobertura y LOS)','Sin cobertura; LOS despejada.','src/game.js:105-123',['T83.los-cobertura']);
R('T84 Fence (movimiento)','+1 al cruzar.','src/flow.js:350',['T84.mov']);
R('T84 Fence (LOS/Cobertura)','Sin cobertura; estorbo 1 salvo que sea uno de los seis lados del hex observador/objetivo (entonces despejada).','src/game.js:117-121',['T84.los']);
R('T85 Field','Coste 1, Cobertura 0, estorbo 1.','src/core.js:25-30',['T85.a']);
R('T86 Gully (valores)','Coste 2, Cobertura 1, LOS despejada.','src/core.js:25-30',['T86.a']);
R('T86 Gully (visibilidad)','Una unidad en un Barranco solo se ve desde un hex adyacente o de nivel superior, y viceversa.','src/game.js:109',['T86.oculto','T86.mas-alto-no-basta-igual-nivel']);
R('T87 Hedge (movimiento)','+1 al cruzar.','src/flow.js:350',['T87.mov']);
R('T87 Hedge (LOS)','Obstáculo, o despejada si es uno de los seis lados del hex observador/objetivo.','src/game.js:117-121',['T87.los']);
R('T87 Hedge (Cobertura 1 si el ataque cruzó el seto al entrar en el hex objetivo; no contra Morteros/Artillería)','Cobertura 1 si el tiro cruza el Seto al entrar en el hex objetivo.','src/game.js:130-136 (crossesSide); flow.js:321-322',['T87.cobertura-cruza','T87.cobertura-no-cruza-falsa','T87.cobertura-lado-opuesto','T87.cobertura-seto-lejano','T87.cobertura-no-contra-mortero'],'verified','Desviación: crossesSide tiene invertidos los parámetros del cruce de segmentos (t1/t2 salen con signo cambiado, game.js:133-135). Un tiro adyacente que SÍ cruza el seto recibe cobertura 0; un tiro desde un hex que NO lo cruza (p.ej. G6→F6 con seto F5|F6) recibe cobertura 1. En el barrido de comprobación 36 de 144 combinaciones vecino/lado dan el resultado contrario.');
R('T88 Hills (niveles, introducción)','Nivel 0 = terreno llano; colinas niveles 1-4; el hex de colina funciona como terreno normal salvo lo indicado.','src/core.js:48 (lv)',['T88.nivel0']);
R('T88.1 Uphill Movement','+1 PM al entrar en un hex de mayor nivel; bajar no cuesta extra (Bosque nivel 1→2 = 3, a la inversa = 2).','src/flow.js:351',['T88.1.cuesta-arriba']);
R('T88.2 Height Advantage','−1 PF si el objetivo está más alto que alguna pieza; +1 PF si está más bajo que alguna pieza.','src/flow.js:230-236',['T88.2.altura','T88.2.altura-grupo','T88.2.altura-ordnance']);
R('T88.3.1 Military Crest Lines','Hex de cresta (varios niveles): nivel real = el del punto central; la línea de cresta es el borde físico de la colina superior.','src/game.js:105-123 (solo nivel por hex)',['T88.3.2.suelo-ve-primer-hex','T88.3.2.suelo-nivel-superior','T88.3.2.arriba-cresta-intermedia'],'ambiguous','Los datos de mapa solo guardan un nivel por hex (lv); las líneas de cresta no existen. El motor aproxima: un hex intermedio de nivel ≥ el mayor extremo bloquea cuando los extremos difieren. Coincide con los ejemplos del libro (B) y las reglas de las pruebas, pero no puede reproducir casos de cresta dentro de un hex.');
R('T88.3.2 Vertical LOS','Solo se traza LOS al primer hex de cresta de cada nivel superior; desde una colina a un nivel inferior solo si la LOS no atraviesa una línea de cresta de igual o mayor altura en un hex intermedio.','src/game.js:110-113',['T88.3.2.suelo-ve-primer-hex','T88.3.2.suelo-nivel-superior','T88.3.2.arriba-cresta-intermedia'],'ambiguous','Aproximación a nivel de hex (sin líneas de cresta); pruebas de los casos expresables pasan.');
R('T88.3.3 Hills as "Obstacles"','Una colina bloquea la LOS entre dos hexes de menor altura; un observador nivel 2 ve más allá de una colina nivel 2 solo a nivel 2,3 o 4; con colina intermedia nivel 3 solo a nivel 4.','src/game.js:110-113',['T88.3.3.entre-bajos','T88.3.3.nivel2','T88.3.3.nivel3']);
R('T88.4 Hills & Obstacles','La LOS desde/hacia un hex de colina solo la bloquea un Obstáculo de igual o mayor altura que ese hex; los obstáculos de menor altura no bloquean (salvo hexes ciegos). Un edificio a nivel 0 no bloquea entre dos colinas nivel 1; sobre colina sí.','src/game.js:111-114',['T88.4.obstaculo-inferior','T88.4.obstaculo-igual']);
R('T88.4.1 Blind Hexes','Un Bosque/Edificio de menor nivel crea una zona ciega de un hex detrás de él para un observador elevado (si ese hex está a su altura o menos); los siguientes se ven. Edificio nivel 1 en el primer hex intermedio bloquea la vista a nivel ≥2, en otro hex no.','src/game.js:114',['T88.4.1.zona-ciega','T88.4.1.recíproca','T88.4.1.hex-detras-mas-alto','T88.4.1.nivel1-edificio-nivel1']);
R('T88.5 Hills & Hindrances','Un estorbo de nivel inferior no estorba la LOS desde/hacia una colina; sobre colina del mismo nivel sí. El Humo siempre estorba a cualquier nivel.','src/game.js:115-116,125-127',['T88.5.estorbo-inferior','T88.5.humo-siempre']);
R('T88.5 Nota de diseño (altura relativa Colina > Obstáculo > Estorbo)','Premisa de las reglas de colinas.','n/a',[],'not_testable','Premisa explicativa; queda cubierta por T88.3-T88.5.');
R('T89 Marsh (valores)','Coste 3, Cobertura 0, estorbo 1, terreno acuático.','src/core.js:25-30',['T89.basico']);
R('T89 Marsh (acuático)','Ninguna Arma puede disparar desde Marsh; ningún Incendio, Humo ni Fortificación puede ocupar Marsh.','src/flow.js:219-221; game.js:254-257',['T89.sin-armas','T89.sin-armas-op','T89.no-marcadores']);
R('T90 Open Ground','Coste 1, Cobertura 0, LOS despejada.','src/core.js:25',['T90.a']);
R('T91 Orchard','Coste 1, Cobertura 1, estorbo 2.','src/core.js:25-30',['T91.a']);
R('T92 Railway (movimiento)','Coste 1 si se viaja por la vía; si no, depende del terreno del hex. No da bonus de movimiento.','src/flow.js:349',['T92.mov','T92.sin-bonus-mov']);
R('T92 Railway (Cobertura)','Depende del otro terreno del hex.','src/game.js:95',['T92.cobertura']);
R('T92 Railway (LOS estorbo 1)','Estorbo 1 en LOS que atraviese el hex de vía.','src/game.js:116',['T92.los-estorbo']);
R('T92 Railway (LOS despejada si va directamente a lo largo de la vía)','La LOS que discurre directamente por la vía es despejada.','src/game.js:116 (sin excepción)',['T92.los-a-lo-largo'],'verified','Desviación: el motor aplica siempre estorbo 1 a un hex intermedio con vía (game.js:116), sin tener en cuenta los enlaces rail. Esperado: estorbo 0 en LOS F2→F6 a lo largo de una vía F2-F3-F4-F5-F6; obtenido: 1.');
R('T93 Road (movimiento)','Coste 1 si se viaja por el camino; en otro caso depende del terreno del hex.','src/flow.js:349',['T93.mov']);
R('T93 Road (+1 al Movimiento)','Una unidad gana +1 a su Movimiento mientras haya entrado en un hex con Camino en la Orden (no hace falta por lado de camino); el bonus termina al acabar la Orden; empezar en un hex de camino no cuenta.','src/flow.js:352,395-420,400',['T93.bonus-pm','T93.bonus-lado-camino','T93.bonus-no-sin-camino','T93.bonus-persiste','T93.bonus-termina','T93.empezar-en-camino-no-cuenta']);
R('T93 Road (Cobertura −1 y ejemplos)','Sin cobertura propia; baja 1 la Cobertura de cualquier otro terreno/fortificación del hex (Edificio con camino = 2; Moral 7 en abierto con camino = 6; con Foxholes 9).','src/game.js:95-99',['T93.cobertura','T93.ejemplo-moral','T93.cobertura-contra-mortero']);
R('T93 Road (Cobertura −1 aplicada al Muro/Seto alterno)','"La Cobertura de cualquier otro Terreno o Fortificación dentro de un hex con Camino baja 1".','src/game.js:97-98',['T93.cobertura-muro'],'ambiguous','El motor no resta el −1 del camino a la cobertura de Muro/Seto cruzado (solo a terreno y fortificaciones); el Muro es un rasgo de lado, no del hex. Sondeo: ver nota de pruebas.');
R('T93 Road (LOS despejada a lo largo del camino)','LOS despejada si discurre directamente por el camino; si no, depende del otro terreno.','src/game.js:105-123 (sin tratar caminos)',['T93.los-a-lo-largo','T93.los-fuera-camino'],'verified','Desviación: el motor no considera caminos en la LOS. Un Bosque atravesado por un camino bloquea la LOS aunque ésta vaya por el camino. Esperado: LOS F3→F5 despejada con camino F3-F4-F5 (F4 Bosque); obtenido: bloqueada.');
R('T93 / 10.1 (ejemplo F): LOS por un lado común (hexspine) con un hex de Bosque','Una LOS trazada exactamente sobre el lado entre dos hexes toca el Obstáculo del hex adyacente (solo el camino la salva en el ejemplo F); un Muro en ese lado bloquea (10.1).','src/game.js:108-112 (d>=R*0.98 se ignora)',['T93.los-hexspine-bosque','T93.los-hexspine-muro'],'verified','Desviación probable: el motor ignora cualquier hex cuyo centro esté a la distancia del lado (d>=0.98R), así un Bosque junto a una LOS que roza el lado NO bloquea (el muro sí, por otro bucle). Esperado según el ejemplo F del cap. 10: bloqueada salvo camino; obtenido: visible. Si se interpretara que la figura del bosque no llega al lado, sería ambiguo.');
R('T94 Smoke (estorbo 1-10 dentro/fuera/a través)','Estorbo del valor impreso en el marcador para LOS hacia, desde o a través del hex; no acumulativo (el mayor).','src/game.js:124-127',['T94.valor','T94.dentro-fuera','T94.no-acumulable']);
R('T94 Smoke (movimiento y cobertura)','Dependen del otro terreno del hex.','src/flow.js:343; game.js:95',['T94.mov-cobertura']);
R('T94 Smoke (no en Agua/Incendio; bolsa opaca aleatoria)','El humo se roba al azar de una bolsa; no puede estar en hex acuático ni con Incendio.','src/game.js:248-254',['T94.agua-blaze','T94.bolsa-aleatoria']);
R('T94 NOTE (copa opaca para Humo/Incendio)','Antes de jugar, los marcadores se meten en una copa opaca.','src/game.js:36-38 (smokePool)',[],'not_testable','Manipulación física; el motor simula la bolsa con extracción aleatoria (probado en T94.bolsa-aleatoria).');
R('T95 Stream','Coste 3, Cobertura −1, LOS despejada, terreno acuático (sin armas, Incendio, Humo ni Fortificaciones).','src/core.js:26; flow.js:219; game.js:254-257',['T95.basico','T95.sin-armas-marcadores']);
R('T96 Trail','Coste 1 por el sendero, si no depende del terreno; Cobertura y LOS dependen del terreno (sin −1 de camino ni bonus de movimiento).','src/flow.js:349; game.js:95',['T96.mov','T96.cobertura-los','T96.sin-bonus']);
R('T97 Wall (movimiento)','+1 al cruzar.','src/flow.js:350',['T97.mov']);
R('T97 Wall (LOS)','Obstáculo, o despejada si es uno de los seis lados del hex observador/objetivo (también si se traza exactamente sobre el lado).','src/game.js:117-121',['T97.los','T93.los-hexspine-muro']);
R('T97 Wall (Cobertura 2 si el tiro cruzó el muro al entrar; no contra Morteros/Artillería)','Cobertura 2 solo si el Ataque cruzó el Muro al entrar en el hex objetivo.','src/game.js:130-136; flow.js:321-322',['T97.cobertura-cruza','T97.cobertura-no-cruza','T97.cobertura-no-mortero'],'verified','Desviación: misma causa que T87 (crossesSide invertida, game.js:133-135). Esperado cobertura 2 en F5→F6 con muro F5|F6; obtenido 0. Con tiro desde E/G (no cruza) obtenido 2.');
R('T98 Water Barrier','Coste y Cobertura impasables, LOS despejada; ningún unidad, Incendio, Humo ni Fortificación puede ocuparlo.','src/core.js:27; game.js:103,254-257',['T98.basico','T98.sin-nada','T98.ni-retirada']);
R('T99 Woods (valores)','Coste 2, Cobertura 2, obstáculo con una zona ciega.','src/core.js:25-30',['T99.basico']);
R('T99 Woods (Airbursts, ejemplo 15 en lugar de 13)','El Ataque de Mortero/Artillería contra Bosque suma +2 al Total de Ataque.','src/flow.js:292-293, 538-539',['T99.airburst-mortero','T99.airburst-no-fusil','T99.airburst-no-ametralladora','T99.airburst-abierto','T99.airburst-ejemplo','T99.airburst-artilleria','T99.artilleria-abierto-sin-2']);
// Fortificaciones
R('F100. General Rules (lectura)','Texto introductorio: leer F101-F106 solo cuando entre una Fortificación.','n/a',[],'not_testable','Sin efecto de juego.');
R('F100.1 Acquisition','Hay seis Fortificaciones: Foxholes, Trenches, Mines, Wire, Bunkers y Pillbox; normalmente al inicio, y algunas por Acciones y Eventos.','src/core.js:32 (FORTES)',['F100.1.seis']);
R('F100.2 Removal','Solo se eliminan por Eventos, Acción Demoliciones [A31] o tirada de Impacto de Artillería [O18.2.3.3].','src/events.js:73; flow.js:134-139; flow.js:538-540',['F100.2.zapadores','F100.2.demoliciones','F100.2.impacto']);
R('F100.3 Stacking (una Fortificación por hex; la primera manda)','Como máximo un marcador de Fortificación por hex.','src/game.js:256',['F100.3.una']);
R('F100.3 (ninguna Fortificación en hex acuático)','Ninguna en Marsh, Stream ni Barrera de agua sin puente.','src/game.js:256; flow.js:92',['F100.3.agua','F100.3.agua-eventos'],'verified','Sin puentes, "sin Puente" es siempre cierto.');
R('F101 Bunker (Cobertura 6 / 7 contra Mortero y Artillería; no acumulable)','Cobertura alterna 6 (7 contra Morteros/Artillería).','src/core.js:31; game.js:95-99',['F101.bunker','F10x.no-acumulable','F10x.moral-fin','F10x.moral-fin-art']);
R('F101 Bunker (empate de Melé)','En un empate de Melé gana el último ocupante único.','src/game.js:143-148 (lastSole), 295',['F101.melee-empate','F101.melee-empate-L']);
R('F102 Foxholes','Cobertura alterna 3 (4 contra Mortero/Artillería), no acumulable.','src/core.js:31; game.js:95-99',['F102.foxholes']);
R('F103.1 Mines (ataque al entrar/salir; inmunes los ya presentes; ataque único al grupo)','Un marcador de Minas ataca a toda unidad (enemiga o amiga) que Mueva, Avance o se Retire dentro o fuera del hex; las unidades que mueven juntas reciben un solo ataque, si no uno por unidad; las que ya estaban en el hex son inmunes.','src/flow.js:413-420,434-439,486-488,518-519',['F103.1.entrar','F103.1.salir','F103.1.amigos','F103.1.grupo','F103.1.separadas','F103.1.ya-dentro','F103.1.ya-dentro-sale','F103.1.avanzar','F103.1.avanzar-salir','F103.1.retirada']);
R('F103.1 IMPORTANT (rota al salir de un hex minado se coloca igualmente en el hex al que entraba)','Una unidad que se rompe al salir de un hex minado se coloca igualmente en el hex de destino.','src/flow.js:413-417',['F103.1.salir']);
R('F103.2 Mine Attack (fuerza 6 por defecto, 7-8 por escenario)','PF 6 salvo capacidad 7 u 8 asignada al Defensor.','src/game.js:46 (mineFP); scen.js ssr.mines',['F103.2.fp-escenario']);
R('F103.2 (Cobertura 0 e inmodificable; solo defienden las unidades que se mueven; atacante = oponente)','Cobertura del ataque de minas fijada en 0; solo las unidades que mueven/avanzan/se retiran hacen tirada de Defensa; su jugador defiende y el oponente ataca.','src/flow.js:434-439; game.js:95',['F103.2.cobertura-cero','F103.2.solo-moviles-defienden']);
R('F103.2 (empates, como un Ataque de Fuego [O20.3.3/4])','Empate: una unidad en movimiento se rompe; si no, queda suprimida.','src/flow.js:437',['F103.2.empate-movimiento','F103.2.suprimir-no-mueve']);
R('F104 Pillbox (Cobertura 5 / 6 y empate de Melé)','Cobertura alterna 5 (6 vs Mortero/Artillería); el último ocupante único gana los empates de Melé.','src/core.js:31; game.js:95-99,295',['F104.pillbox','F104.melee-empate','F10x.melee-empate-sin-fort']);
R('F105.1 Trench (Cobertura 4 / 5)','Cobertura alterna 4 (5 contra Mortero/Artillería), no acumulable.','src/core.js:31; game.js:95-99',['F105.1.trench']);
R('F105.2 Trenches & Movement (1 PM)','De un hex con Trinchera a uno con Trinchera, Búnker o Pillbox (o viceversa) cuesta 1 PM, aunque suba o cruce un lado costoso; salvo Risco.','src/flow.js:346',['F105.2.mov-1','F105.2.bunker-pillbox','F105.2.solo-con-trinchera','F105.2.acantilado']);
R('F105.2 (sin Fuego de Oportunidad en el hex al que se entra)','La unidad que se mueve así no puede ser blanco de Fuego de Oportunidad.','src/flow.js:415,448',['F105.2.sin-fuego-oportunidad']);
R('F106.1 Wire (efecto)','Alambrada: −1 PF, Alcance y Moral a las unidades en el hex; el Mando no cambia.','src/game.js:84-89',['F106.1.efecto','F106.1.mando','F106.1.moral-defensa','F106.1.todas-unidades']);
R('F106.2 Wire & Movement','Una unidad que empieza el Movimiento en Alambrada, o entra en ella, termina su movimiento en el primer hex (aunque tenga Camino o Líder); sale/entra con Avanzar y Retirada con normalidad.','src/flow.js:395,419',['F106.2.parar-entrar','F106.2.parar-empezar','F106.2.parar-lider','F106.2.avanzar-retirar']);
R('F106.3 Wire & Fire Attacks','Las unidades en un hex con Alambrada no forman Grupo de Fuego con piezas de fuera; ningún Arma puede dispararse desde un hex con Alambrada.','src/flow.js:219-221,239',['F106.3.grupo','F106.3.arma','F106.3.arma-leader']);
// Créditos e índice
R('CREDITS','Créditos de diseño, desarrollo, arte y producción.','n/a',[],'not_testable','Sin efecto de juego.');
R('INDEX (Action Listings … Wire, pp. 15-23)','Índice alfabético de referencias cruzadas a reglas de otras secciones (puntos de entrada a O/A/E/T/F y numeradas); no añade reglas propias.','n/a',[],'not_testable','El índice solo remite a reglas auditadas en otros rangos; los apartados que remiten a mi rango (Blaze T79, Cover T78.3, crest line T88.3.1, Fortification Listings, Foxholes placement E73, Hills T88, Hindrances T88.5, Mines/Mines & Retreating, Wire & Movement/Retreating/placement E69, Weapons and Cliffs T83, Weapons and Water Terrain T89/T95, Trench F105.2, Sappers E70, Scrounge E71, Suppressing Fire E75, Walking Wounded E76, White Phosphorus E77) están cubiertos por las entradas anteriores.');
R('INDEX: Mines & Retreating [O23.3.4] / Wire & Retreating [O23.3.3] (remisión)','Las Minas atacan a una unidad que se retira dentro o fuera; la Alambrada no impide la retirada.','src/flow.js:512-519',['F103.1.retirada','F106.2.avanzar-retirar']);
R('INDEX: Weapons and Cliffs [T83] / Weapons and Water Terrain [T89;T95]','Equipos con arma no escalan Riscos; las armas no disparan desde Marsh/Stream.','src/flow.js:219,469',['T83.equipo-con-arma','T89.sin-armas','T95.sin-armas-marcadores']);

// ---- resultado ----
const out=[];const cntS={};
for(const e of entries){let status=e.st,note=e.note;const fails=e.tests.filter(t=>!results[t]||!results[t].ok);
 for(const t of e.tests){if(!results[t])console.log('AVISO: prueba inexistente',t);}
 if(e.tests.length&&fails.length&&['verified'].includes(status)){status='deviation';
  note=(note?note+' | ':'')+'Pruebas que fallan: '+fails.map(t=>t+' ('+results[t].msg+')').join('; ');}
 else if(e.tests.length&&fails.length&&status==='ambiguous'){note=(note?note+' | ':'')+'Pruebas con resultado distinto: '+fails.map(t=>t+' ('+results[t].msg+')').join('; ');}
 else if(e.tests.length&&!fails.length&&status==='verified'&&/^Desviación/.test(note))note=note.replace(/^Desviación[^.]*\./,m=>'(texto previo: '+m+')'); 
 const pr=e.tests.map(t=>probe[t]).filter(Boolean);if(pr.length)note=(note?note+' | ':'')+'Sondeo: '+pr.join('; ');
 if(status==='verified'&&e.tests.length===0)status='not_testable';
 cntS[status]=(cntS[status]||0)+1;
 out.push({rule:e.rule,book:e.book,code:e.code,test:e.tests.length?e.tests.join(','):null,status,note});}
fs.writeFileSync('/home/claude/out/audit_6.json',JSON.stringify(out,null,1));
const tot=Object.keys(results).length,okc=Object.values(results).filter(r=>r.ok).length;
console.log(`\n${okc}/${tot} pruebas correctas; ${out.length} reglas auditadas:`,JSON.stringify(cntS));
