// Auditoría 4: reglamento líneas 2299-2829 (O21 Mover, O22 Recuperar, O23 Retirada, A24-A34 Acciones / Fuego de oportunidad)
// Las expectativas salen del LIBRO, no del código. Uso: node tools/audit_4.js [filtro]
const C=require('./harness.js');
const fs=require('fs');
const results=[];const filt=process.argv.slice(2)[0]||'';
const CAT=C.CAT,CARDS=C.CARDS,NB=C.NB;
function T(id,a,b){const fn=b||a;if(filt&&!id.includes(filt))return;let r;try{fn();r={id,ok:true};}catch(e){r={id,ok:false,msg:e.message.split('\n')[0]};}results.push(r);}
const eq=(a,b,m)=>{if(a!==b)throw new Error(`${m||'valor'}: esperado ${b}, obtenido ${a}`);};
const ok=(c,m)=>{if(!c)throw new Error(m||'condición falsa');};
// ---- bloque auxiliar (copiado de ruletests.js) ----
function G(scen,opts){const g=new C.Game(scen||1,7,Object.assign({askInit:false},opts||{}));
 const B=g.B;B.h={};for(const L of C.ALLHEX)B.h[L]={t:'Open'};B.edges={};B.links={};B.objHex={};g.losCache={};g.fog=0;
 g.active='A';spare(g);return g;}
function setT(g,h,p){g.B.h[h]=Object.assign({},g.B.h[h],p);g.losCache={};}
function edge(g,a,b,t){g.B.edges[a+'|'+b]=t;g.B.edges[b+'|'+a]=t;g.losCache={};}
function U(g,name,side,hex,x){let k=Object.keys(CAT).find(k=>k.endsWith(':'+name)&&CAT[k].name===name&&k[0]===(g.P[side].nat));if(!k&&name==='Rifle Squad')k=Object.keys(CAT).find(k=>k[0]===g.P[side].nat&&CAT[k].kind==='squad'&&/Line|Rifle/.test(CAT[k].name));if(!k)throw new Error('no existe '+name+' para '+side);
 const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function W(g,name,u){const k=Object.keys(CAT).find(k=>CAT[k].name===name&&k[0]===g.P[u.side].nat);const w=g.newWpn(k,u.side);w.unit=u.id;w.loc='unit';u.wpn=w.id;return w;}
const byNat={};for(const [id,c] of Object.entries(CARDS)){if(c.tr)continue;((byNat[c.nat]=byNat[c.nat]||{})[c.w+','+c.c]=byNat[c.nat][c.w+','+c.c]||[]).push(id);}
function dice(g,side,list){const nat=g.P[side].nat;const used=new Set();const out=[];
 for(const x of list){const [w,c]=Array.isArray(x)?x:splitSum(x,nat,used);const cand=(byNat[nat][w+','+c]||[]).filter(id=>!used.has(id));if(!cand.length)throw new Error(`sin carta ${w}+${c} para ${nat}`);used.add(cand[0]);out.push(cand[0]);}
 const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!used.has(id)).slice(0,20);
 g.P[side].deck=filler.concat(out.reverse());g.P[side].disc=[];}
function splitSum(s,nat,used){for(let w=1;w<=6;w++){const c=s-w;if(c>=1&&c<=6&&(byNat[nat][w+','+c]||[]).some(id=>!used.has(id)))return [w,c];}throw new Error('suma sin carta '+s+' para '+nat);}
const sq=(g,s,h,n)=>U(g,n||'Rifle Squad',s,h);
function LD(g,side,hex,cmd,x){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='leader'&&CAT[k].cmd===cmd);if(!k)throw new Error('sin líder cmd '+cmd+' para '+nat);const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function spare(g){for(const s of ['A','L']){U(g,'Rifle Squad',s,s==='A'?'N10':'N1');}return g;}
// ---- conductor de partidas ----
function dflt(d){if(d.kind==='moveSel')return 'end';if(d.kind==='moveStep')return 'stop';
 if(['init','defActs','fireActs','ambush','noq','hiddenFort','opfire','onPass','digin'].includes(d.kind))return 'no';
 if(d.multi)return d.opts.map(o=>o.v);return d.opts[0].v;}
function play(g,gen,H){const tr=[];g._tr=tr;let r=gen.next(),n=0;while(!r.done){const d=r.value;tr.push(d);let a=H&&H[d.kind]?H[d.kind](d,tr.length-1):undefined;if(a===undefined)a=dflt(d);r=gen.next(a);if(++n>600)throw new Error('demasiadas preguntas: '+d.kind);}return tr;}
const seq=(l)=>{let i=0;return ()=>i<l.length?l[i++]:undefined;};
const kinds=tr=>tr.map(d=>d.kind);
const logHas=(g,re)=>g.log.some(x=>re.test(x.t));
const logCount=(g,re)=>g.log.filter(x=>re.test(x.t)).length;
const firstCard=(nat,f)=>Object.keys(CARDS).find(id=>CARDS[id].nat===nat&&f(CARDS[id]));
const FIRE_S='S-60',FIRE_G='G-50';   // Soviet "no q"/orden Fuego; German "smoke grenades"/orden Fuego (acción irrelevante en fuego)
ok(CARDS[FIRE_S].ord==='fire'&&CARDS[FIRE_G].ord==='fire','cartas de fuego');
const stepSeq=(hexes)=>{const s=seq(hexes);return d=>s(d);};
// mueve la unidad u (activada por sí misma) siguiendo la ruta
function mv(g,u,path,H,side){H=Object.assign({activate:seq([u.id]),moveSel:seq([u.id]),moveStep:seq(path)},H||{});return play(g,g.orderMove(side||'A'),H);}

// =====================================================================
// O21 MOVER
// =====================================================================
T('mv.coste','',()=>{const g=G();setT(g,'F4',{t:'Woods'});setT(g,'F3',{t:'Marsh'});const u=sq(g,'A','F5');const st=[];
 mv(g,u,[],{moveStep:d=>{st.push({left:d.left,spent:d.spent,o:d.opts.map(x=>x.v)});return st.length===1?'F4':undefined;}});
 eq(st[0].left,4,'PM iniciales (Rifle Squad Mov 4)');eq(st[1].spent,2,'Bosque cuesta 2');eq(st[1].left,2,'PM restantes');
 ok(!st[1].o.includes('F3'),'Pantano (3) no debe poder entrarse con 2 PM');
 const open=NB['F4'].find(n=>n!=='F3'&&n!=='F5');ok(st[1].o.includes(open),'un hex abierto (1) sí');});
T('mv.exacto','',()=>{const g=G();setT(g,'F4',{t:'Woods'});setT(g,'F3',{t:'Woods'});const u=sq(g,'A','F5');const st=[];
 mv(g,u,[],{moveStep:d=>{st.push(d.opts.map(x=>x.v));return st.length===1?'F4':st.length===2?'F3':undefined;}});
 ok(st[1].includes('F3'),'con 2 PM restantes se puede entrar a Bosque (2): basta tener al menos el coste');eq(u.hex,'F3');});
T('mv.costes-adicionales','',()=>{const g=G();const u=sq(g,'A','F5');
 edge(g,'F5','F4','Wall');eq(g.moveCost([u],'F5','F4'),2,'muro +1');
 edge(g,'F5','F6','Cliff');eq(g.moveCost([u],'F5','F6'),Infinity,'acantilado');
 setT(g,'E5',{t:'Woods',lv:1});const nb=NB['F5'].find(n=>g.B.lv(n)===1)||'';
 setT(g,'F4',{t:'Woods',lv:1});edge(g,'F5','F4','Wall');eq(g.moveCost([u],'F5','F4'),4,'bosque 2 + muro 1 + subir 1');});
T('mv.sin-pm-para-un-hex','',()=>{const g=G();const u=sq(g,'A','F5');W(g,'Light Mortar',u);// Mov 4-2=2; todos los vecinos cuestan 3
 for(const n of NB['F5'])setT(g,n,{t:'Marsh'});eq(g.st(u).mv,2);ok(!g.canStep(u),'no puede mover ni un hex');
 const tr=mv(g,sq(g,'A','A1'),[]);// la ficha F5 no aparece entre activables
 const act=tr.find(d=>d.kind==='activate');ok(!act.opts.some(o=>o.v===u.id),'no activable para Mover');
 ok(g.advDest(u).length>0,'sí puede Avanzar');});
T('mv.enemigo','',()=>{const g=G();const u=sq(g,'A','F5');sq(g,'L','F4');const st=[];mv(g,u,[],{moveStep:d=>{st.push(d.opts.map(x=>x.v));}});ok(!st[0].includes('F4'),'hex enemigo no entrable');ok(NB['F5'].filter(n=>n!=='F4').every(n=>st[0].includes(n)),'los demás vecinos sí');});
T('mv.salida','',()=>{ // salir solo por el borde enemigo (Aliados en fila 1 es su borde amigo; el Eje sale por fila 1)
 const test=(hex,exp,msg)=>{const g=G();const u=sq(g,'A',hex);let ex;mv(g,u,[],{moveStep:d=>{ex=d.opts.some(x=>x.v==='exit');}});eq(ex,exp,msg);};
 test('F1',true,'borde enemigo: puede salir');test('F10',false,'borde amigo: no');test('A5',false,'borde izquierdo: no');test('O5',false,'borde derecho: no');});
T('mv.puente','',()=>{const sc=C.SCEN.find(x=>x.map==10);const g=new C.Game(sc.id,1,{askInit:false});const u={side:'A'};if(g.B.h.F6.bridge!=='major')throw new Error('sin puente mayor en mapa 10 F6');for(const L of C.ALLHEX)if(g.B.h[L].t==='Water')g.B.h[L].t='Open';if(g.moveCost([u],'E6','F6')!==1||g.moveCost([u],'F6','F7')!==Infinity||g.moveCost([u],'F5','F6')!==Infinity)throw new Error('restricción de puente mayor incorrecta');});
// --- transferencia de arma
T('mv.transfer','',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'LMG',u);const o=sq(g,'A','F5','Conscript Squad');let o1,spent2,act2;
 mv(g,u,['tr:'+u.id+':'+o.id],{moveStep:d=>{if(!o1){o1=d.opts.map(x=>x.v);return;}}});
 // repetimos con captura
 const g2=G();const u2=sq(g2,'A','F5');W(g2,'LMG',u2);const o2=sq(g2,'A','F5','Conscript Squad');const ss=[];
 mv(g2,u2,[],{moveStep:d=>{ss.push({o:d.opts.map(x=>x.v),spent:d.spent,left:d.left});return ss.length===1?'tr:'+u2.id+':'+o2.id:undefined;}});
 ok(ss[0].o.includes('tr:'+u2.id+':'+o2.id),'transferencia ofrecida');eq(ss[1].spent,1,'cuesta 1 PM');
 ok(!!o2.wpn&&!u2.wpn,'el arma cambia de unidad');ok(!o2.act,'el receptor no se activa');});
T('mv.transfer-no-si-ya-tiene','',()=>{const g=G();const u=sq(g,'A','F5');W(g,'LMG',u);const o=sq(g,'A','F5','Conscript Squad');W(g,'LMG',o);let opts;
 mv(g,u,[],{moveStep:d=>{opts=d.opts.map(x=>x.v);}});ok(!opts.some(v=>String(v).startsWith('tr:')),'el receptor ya tiene arma');});
T('mv.transfer-requiere-pm','',()=>{const g=G();const u=sq(g,'A','F5');W(g,'LMG',u);sq(g,'A','F1','Conscript Squad');let last;
 const ps=seq(['F4','F3','F2','F1']);mv(g,u,[],{moveStep:d=>{last=d;return ps();}});// 4 PM gastados
 eq(last.left,0,'sin PM');ok(!last.opts.some(x=>String(x.v).startsWith('tr:')),'sin PM no se puede transferir');});
T('mv.transfer-solo-apilada','',()=>{const g=G();const u=sq(g,'A','F5');W(g,'LMG',u);sq(g,'A','F4','Conscript Squad');let opts;
 mv(g,u,[],{moveStep:d=>{opts=d.opts.map(x=>x.v);}});ok(!opts.some(v=>String(v).startsWith('tr:')),'solo a unidad apilada');});
// --- mover juntos
T('mv.grupo-minimo','',()=>{const g=G();const L=LD(g,'A','F5',1);const a=sq(g,'A','F5','Conscript Squad'),b=sq(g,'A','F5','Rifle Squad');
 const ss=[];play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:seq([a.id]),moveGroup:d=>[b.id],moveStep:d=>{ss.push({left:d.left,spent:d.spent});return ss.length===1?'F4':undefined;}});
 eq(ss[0].left,3+1,'Conscript Mov 3 +1 mando = 4 (la menor del grupo)');eq(a.hex,b.hex,'terminan juntas');eq(a.hex,'F4');
 eq(ss[1].spent,1);eq(ss[1].left,3-1,'fuera del hex del líder la Mov vuelve a 3: quedan 2 (ejemplo del libro, punto H)');});
T('mv.grupo-solo-mismo-hex','',()=>{const g=G();const L=LD(g,'A','F5',2);const a=sq(g,'A','F5'),b=sq(g,'A','F6');let mates;
 play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:seq([a.id]),moveGroup:d=>{mates=d.opts.map(o=>o.v);return [];}});
 ok(mates.includes(L.id),'el líder del mismo hex puede ir con ella');ok(!mates.includes(b.id),'unidad de otro hex no puede ir en grupo');});
T('mv.grupo-uno-a-uno','',()=>{const g=G();const L=LD(g,'A','F5',1);const a=sq(g,'A','F5'),b=sq(g,'A','F6');let ids;
 play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:seq([a.id]),moveGroup:()=>[],moveStep:d=>{ids=d.opts.filter(o=>o.unit&&String(o.v).startsWith('u')).map(o=>o.v);}});
 eq(ids.length,0,'durante el movimiento de una unidad no se puede empezar a mover otra');});
T('mv.grupo-rota-detiene','',()=>{const g=G();const L=LD(g,'A','F5',1);const a=sq(g,'A','F5','Conscript Squad'),b=sq(g,'A','F5','Rifle Squad');const ss=[];
 play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:seq([a.id]),moveGroup:d=>[b.id],moveStep:d=>{ss.push(d);if(ss.length===1){b.broken=true;return 'F4';}}});
 eq(ss[1].opts.filter(o=>o.hex).length,0,'al romperse una unidad el grupo no puede seguir');});
// --- fuego de oportunidad
function opSetup(){const g=G();const m=sq(g,'A','F6');const d=sq(g,'L','F3');g.P.L.hand=[FIRE_S];dice(g,'L',[6,6,6]);dice(g,'A',[10,10,10]);return {g,m,d};}
T('of.procedimiento','',()=>{const {g,m,d}=opSetup();const tr=mv(g,m,['F5','stop'],{opfire:seq(['card','fire']),activate:seq([m.id,d.id])});
 eq(kinds(tr).filter(k=>k==='opfire').length,2,'dos preguntas (carta y disparo)');ok(!g.P.L.hand.includes(FIRE_S),'carta jugada');ok(g.P.L.opAct.has(d.id));
 ok(logHas(g,/Ataque: PF 5 \+ 6 = 11/),'ataque de PF 5');
 const k=kinds(tr);const i=k.indexOf('opfire');ok(k.indexOf('moveStep')<i,'la pregunta de Op Fire llega tras la entrada del hex');});
T('of.sin-carta-ni-unidades','',()=>{const g=G();const m=sq(g,'A','F6');sq(g,'L','F3');const tr=mv(g,m,['F5','stop']);eq(kinds(tr).filter(k=>k==='opfire').length,0,'sin carta de Fuego no hay Op Fire');});
T('of.fuera-de-alcance','',()=>{const g=G();const m=sq(g,'A','F9');sq(g,'L','F3');g.P.L.hand=[FIRE_S];const tr=mv(g,m,['F8','stop']);eq(kinds(tr).filter(k=>k==='opfire').length,0,'sin alcance/LOS no se puede activar');});
T('of.reactivado','',()=>{const {g,m,d}=opSetup();const o=[];const tr=mv(g,m,['F5','F4','stop'],{opfire:dd=>{o.push(dd.opts.map(x=>x.v));return o.length===1?'card':o.length===2?'fire':o.length===3?'fire':undefined;},activate:seq([m.id,d.id])});
 ok(o[2]&&o[2].includes('fire')&&!o[2].includes('card'),'segundo hex: sigue activada, dispara sin carta');eq(logCount(g,/Ataque: PF/),2,'dos ataques en la misma orden');});
T('of.una-por-gasto','',()=>{const {g,m,d}=opSetup();setT(g,'F5',{t:'Stream'});const tr=mv(g,m,['F5','stop'],{opfire:seq(['card','fire']),activate:seq([m.id,d.id])});
 const k=kinds(tr);const i=k.lastIndexOf('moveStep');eq(k.slice(0,i).filter(x=>x==='opfire').length,2);eq(logCount(g,/Ataque: PF/),1,'Arroyo (3 PM) es un solo gasto: un solo ataque');
 eq(m.hex,'F5');});
T('of.otra-unidad-mismo-hex','',()=>{const g=G();const L=LD(g,'A','F6',1);const m1=sq(g,'A','F6'),m2=sq(g,'A','F6');const d=sq(g,'L','F3');g.P.L.hand=[FIRE_S];dice(g,'L',[6,6,6]);dice(g,'A',[10,9,8,7,6,5,10,9]);const o=[];
 play(g,g.orderMove('A'),{activate:d0=>d0.opts.some(x=>x.v===d.id)?d.id:L.id,moveSel:seq([m1.id,m2.id]),moveGroup:()=>[],moveStep:seq(['F5','stop','F5','stop']),opfire:dd=>{o.push(dd.opts.map(x=>x.v));return o.length===1?'card':o.length===2?'fire':o.length===3?'fire':undefined;}});
 eq(logCount(g,/Ataque: PF/),2,'otra unidad entra en el mismo hex: otro ataque permitido');});
T('of.segunda-orden-mover','',()=>{const g=G();const m=sq(g,'A','F6'),m2=sq(g,'A','F7');const d=sq(g,'L','F3');g.P.L.hand=[FIRE_S,'S-61'];dice(g,'L',[6,6,6]);dice(g,'A',[10,10,10]);
 mv(g,m,['F5','stop'],{opfire:seq(['card','fire']),activate:seq([m.id,d.id])});
 const tr=play(g,g.orderMove('A'),{activate:seq([m2.id]),moveSel:seq([m2.id]),moveStep:seq(['F6','stop'])});
 eq(kinds(tr).filter(k=>k==='opfire').length,0,'las unidades que ya hicieron Op Fire no pueden volver a activarse en el mismo turno');});
T('of.ordnance','',()=>{const g=G();const m=sq(g,'A','F6');const d=sq(g,'L','F3');const mo=W(g,'Light Mortar',d);g.P.L.hand=[FIRE_S];dice(g,'L',[6,6]);dice(g,'A',[10,10]);
 ok(g.pieces(d).some(p=>p.w),'fuego normal sí incluye el mortero');ok(!g.pieces(d,true).some(p=>p.w),'Op Fire no incluye Ordnance');
 const tr=mv(g,m,['F5','stop'],{opfire:seq(['card','fire']),activate:seq([m.id,d.id])});ok(!kinds(tr).includes('firePieces'),'sólo dispara la unidad');
 ok(!logHas(g,new RegExp(C.esName(mo.k))),'el mortero no dispara');});
T('of.lider-activa','',()=>{const g=G();const m=sq(g,'A','F6');const Ld=LD(g,'L','F4',1);const d=sq(g,'L','F3');g.P.L.hand=[FIRE_S];dice(g,'L',[6,6]);dice(g,'A',[10,10]);
 mv(g,m,['F5','stop'],{opfire:seq(['card','fire']),activate:dd=>dd.actKind==='opfire'?Ld.id:m.id,activateSub:dd=>dd.opts.map(o=>o.v)});
 ok(g.P.L.opAct.has(Ld.id)&&g.P.L.opAct.has(d.id),'líder + subordinado de su radio activados como en una Orden de Fuego');});
T('of.afecta-a-todos','',()=>{const g=G();const L=LD(g,'A','F6',1);const m=sq(g,'A','F6');const d=sq(g,'L','F3');g.P.L.hand=[FIRE_S];dice(g,'L',[6,6]);dice(g,'A',[3,3,3,3]);
 // el líder se queda en F5 con la escuadra? mueven juntos
 play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:seq([m.id]),moveGroup:()=>[L.id],moveStep:seq(['F5','stop']),opfire:seq(['card','fire']),activate2:null});
 }); // se cubre mejor en of.afecta-a-todos2
T('of.afecta-a-todos2','',()=>{const g=G();const m=sq(g,'A','F6');const o=sq(g,'A','F5','Conscript Squad');const d=sq(g,'L','F3');g.P.L.hand=[FIRE_S];dice(g,'L',[6]);dice(g,'A',[11,10,9]);
 mv(g,m,['F5','stop'],{opfire:seq(['card','fire']),activate:seq([m.id,d.id])});
 eq(logCount(g,/Defensa de/),2,'el disparo afecta a las dos unidades del hex objetivo, no sólo a la que se mueve');});
T('of.no-en-fuego-ni-avance','',()=>{const g=G();const m=sq(g,'A','F6');sq(g,'L','F3');g.P.L.hand=[FIRE_S];
 const tr=play(g,g.orderAdvance('A'),{activate:seq([m.id]),advSel:seq([m.id]),advDest:seq(['F5'])});ok(!kinds(tr).includes('opfire'),'Avanzar no admite Op Fire (sólo Mover)');
 const g2=G();sq(g2,'A','F6');sq(g2,'L','F4');g2.P.L.hand=[FIRE_S];const tr2=play(g2,g2.orderFire('A'));ok(!kinds(tr2).includes('opfire'),'Fuego no admite Op Fire');});
T('of.no-contra-retirada','',()=>{const g=G();const u=sq(g,'L','F5');u.broken=true;const e=sq(g,'A','F6');g.P.A.hand=[FIRE_G];const ml=g.morale(u);dice(g,'A',[Math.min(12,ml+2)]);
 const tr=play(g,g.orderRout('A'),{routWho:d=>'L'});ok(!kinds(tr).includes('opfire'),'no hay Op Fire contra unidades que se retiran');ok(u.hex!=='F5');});
// --- A33 excepciones: ordnance ya cubierta; A33.1 prerrequisito
T('of.fuego-orden-propia','',()=>{const g=G();const m=sq(g,'A','F6');sq(g,'L','F3');g.P.L.hand=[FIRE_S];
 const tr=play(g,g.orderMove('A'),{activate:seq([m.id]),moveSel:seq([m.id]),moveStep:seq(['stop'])});eq(kinds(tr).filter(k=>k==='opfire').length,0,'sin entrar en ningún hex no hay gasto de PM ni Op Fire');});
// --- O21.6 temporización
T('mv.timing','',()=>{const g=G();const m=sq(g,'A','F6');const d=sq(g,'L','F3');g.P.A.hand=['G-50'];g.P.L.posture='defend';g.P.L.hand=[FIRE_S,'S-32'];
 const tr=mv(g,m,['F5','stop'],{});const k=kinds(tr);const i=k.indexOf('hiddenFort'),j=k.indexOf('opfire');
 ok(i>=0&&j>i,'primero Minas/Alambrada y Op Fire del inactivo ('+k.join(',')+')');
 const ms=tr.filter(x=>x.kind==='moveStep');ok(ms[1].opts.some(o=>String(o.v).startsWith('sg:')),'sólo después puede jugar el activo Granadas de humo');
 ok(k.lastIndexOf('moveStep')>j,'el activo juega después de que el inactivo termine');});
// --- A26 Fuego de asalto
function afSetup(){const g=G();const L=LD(g,'A','F6',1);const a=sq(g,'A','F6','SS Squad'),b=sq(g,'A','F6','Pionier Squad');const e=sq(g,'L','F4');g.P.A.hand=['G-01'];dice(g,'A',[7]);dice(g,'L',[11,10]);return {g,L,a,b,e};}
T('af.grupo','',()=>{const {g,L,a,b,e}=afSetup();const out=[];
 play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:d=>{out.push(d.opts.map(o=>o.v));return out.length===1?'af':undefined;},fireTarget:()=> 'F4',firePieces:d=>d.opts.map(o=>o.v)});
 ok(out[0].includes('af'),'Fuego de asalto ofrecido con unidad de FP recuadrado y enemigo en alcance');
 const exp=Math.max(g.st(a).fp,g.st(b).fp)+1;ok(logHas(g,new RegExp('Ataque: PF '+exp+' ')),'grupo: FP mayor +1 (esperado PF '+exp+')');ok(!g.P.A.hand.includes('G-01'));});
T('af.no-sin-FP-recuadrado','',()=>{const g=G();const L=LD(g,'A','F6',1);sq(g,'A','F6','Rifle Squad');sq(g,'L','F4');g.P.A.hand=['G-01'];let o;
 play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:d=>{o=d.opts.map(x=>x.v);return 'end';}});ok(!o.includes('af'),'Rifle Squad (MR) no tiene FP recuadrado');});
T('af.no-sin-objetivo','',()=>{const g=G();const L=LD(g,'A','F10',1);sq(g,'A','F10','SS Squad');sq(g,'L','F1');g.P.A.hand=['G-01'];let o;
 play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:d=>{o=d.opts.map(x=>x.v);return 'end';}});ok(!o.includes('af'),'enemigo fuera de alcance');});
T('af.despues-de-mover','',()=>{const g=G();const L=LD(g,'A','F6',1);const a=sq(g,'A','F6','SS Squad');sq(g,'L','F2');g.P.A.hand=['G-01'];dice(g,'A',[7]);dice(g,'L',[11]);let o;
 play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:seq([a.id]),moveGroup:()=>[],moveStep:d=>{if(d.spent===0)return 'F5';if(!o)o=d.opts.map(x=>x.v);return d.opts.some(x=>x.v==='af')?'af':'stop';},fireTarget:()=>'F2',moveGroup:()=>[]});
 ok(o.includes('af'),'se puede anunciar después de mover');ok(logHas(g,/Fuego de asalto/));});
T('af.solo-activadas','',()=>{const g=G();const a=sq(g,'A','F6','SS Squad');sq(g,'A','F7','SS Squad');sq(g,'L','F4');g.P.A.hand=['G-01'];dice(g,'A',[7]);dice(g,'L',[11]);let cnt;
 play(g,g.orderMove('A'),{activate:seq([a.id]),moveSel:d=>{return d.opts.some(o=>o.v==='af')?'af':'end';},fireTarget:()=>'F4',firePieces:d=>{cnt=d.opts.length;return d.opts.map(o=>o.v);}});
 ok(cnt===undefined,'sólo la unidad activada para Mover participa (no se pregunta por más piezas)');});
// --- A27 Fuego preparado, A29-A30, A34 vía fireActionOpts
function fa(g,side,ps,targets,ctx){return g.fireActionOpts(side,ps,targets,{played:new Set(),spray:null,mods:[]},ctx||{});}
const pcs=(...us)=>us.map(u=>({u:u.id,w:null}));
T('a27.defensor-hmg','',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'HMG',u);sq(g,'L','F3');g.P.A.hand=['G-42'];g.P.A.posture='defend';
 ok(fa(g,'A',[{u:u.id,w:w.id}],['F3']).some(o=>o.act==='boresight'),'defensor con HMG (PF 8): sí');
 g.P.A.posture='attack';ok(!fa(g,'A',[{u:u.id,w:w.id}],['F3']).some(o=>o.act==='boresight'),'atacante: no');
 g.P.A.posture='recon';ok(!fa(g,'A',[{u:u.id,w:w.id}],['F3']).some(o=>o.act==='boresight'),'reconocimiento: no');});
T('a27.pf-impreso-5','',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'LMG',u);LD(g,'A','F5',2);sq(g,'L','F3');g.P.A.hand=['G-42'];g.P.A.posture='defend';
 ok(g.wst(w).fp>=5,'PF modificado 6');ok(!fa(g,'A',[{u:u.id,w:w.id}],['F3']).some(o=>o.act==='boresight'),'LMG PF impreso 4 (<5), aunque el mando lo suba a 6: no');});
T('a27.efecto','',()=>{const g=G();const u=sq(g,'A','F5');const w=W(g,'HMG',u);sq(g,'L','F3');g.P.A.hand=['G-42'];g.P.A.posture='defend';dice(g,'A',[7]);dice(g,'L',[11]);
 run(g,g.fireAttack('A',[{u:u.id,w:w.id}],['F3'],{}),d=>d.kind==='fireActs'?'G-42':undefined);
 ok(logHas(g,/Ataque: PF 10 /),'PF 8 +2 = 10');});
function run(g,gen,ans){let r=gen.next(),n=0;while(!r.done){const d=r.value;let a=ans?ans(d):undefined;if(a===undefined)a=dflt(d);r=gen.next(a);if(++n>400)throw new Error('demasiadas preguntas');}return r.value;}
T('a30.crossfire','',()=>{const g=G();const u=sq(g,'L','F5');const m=sq(g,'A','F4');g.P.L.hand=['S-19'];
 ok(fa(g,'L',pcs(u),['F4'],{moving:new Set([m.id])}).some(o=>o.act==='crossfire'),'contra unidad en movimiento');
 ok(!fa(g,'L',pcs(u),['F4'],{}).some(o=>o.act==='crossfire'),'contra unidad que no se mueve: no');
 ok(!fa(g,'L',pcs(u),['F4'],{moving:new Set(['xx'])}).some(o=>o.act==='crossfire'),'unidad en el hex que no mueve: no');});
T('a30.efecto','',()=>{const {g,m,d}=opSetup();g.P.L.hand=[FIRE_S,'S-19'];let acts;
 mv(g,m,['F5','stop'],{opfire:seq(['card','fire']),activate:seq([m.id,d.id]),fireActs:dd=>{acts=dd.opts.map(o=>o.v);return acts.includes('S-19')?'S-19':'no';}});
 ok(logHas(g,/Ataque: PF 7 \+ 6 = 13/),'PF 5 +2 crossfire en Op Fire');});
T('a34.granadas','',()=>{const g=G();const u=sq(g,'A','F5');sq(g,'L','F4');sq(g,'L','F2');g.P.A.hand=['G-04'];
 ok(fa(g,'A',pcs(u),['F4']).some(o=>o.act==='hand grenades'),'objetivo adyacente');ok(!fa(g,'A',pcs(u),['F2']).some(o=>o.act==='hand grenades'),'objetivo a distancia 3: no');
 const u2=sq(g,'A','F6');ok(!fa(g,'A',pcs(u2),['F4']).some(o=>o.act==='hand grenades'),'a distancia 2: no');
 const u3=sq(g,'A','F3');sq(g,'L','F2');ok(fa(g,'A',pcs(u2,u3),['F4']).some(o=>o.act==='hand grenades'),'grupo multi-hex: basta una pieza adyacente');});
T('a34.efecto-acumulable','',()=>{const g=G();const u=sq(g,'A','F5');sq(g,'L','F4');g.P.A.hand=['G-04','G-05'];dice(g,'A',[7]);dice(g,'L',[11]);
 run(g,g.fireAttack('A',pcs(u),['F4'],{}),d=>d.kind==='fireActs'?d.opts.find(o=>o.v!=='no').v:undefined);
 ok(logHas(g,/Ataque: PF 9 /),'PF 5 +2 +2 (A24.1 acumulativas) = 9');});
// --- A29 Camuflaje
function concealT(setup,total,roll,expect,co){const g=G();const d=sq(g,'L','F6');const att=sq(g,'A','F5');setup&&setup(g,d);g.P.L.hand=['S-27'];dice(g,'L',[roll]);let asked=0;
 run(g,g.defend('L',['F6'],total,co||{fromHexes:['F5']}),dd=>{if(dd.kind==='defActs'){asked++;return 'conceal';}});return {g,d,asked};}
T('a29.cobertura-bosque','',()=>{ // Soviet Rifle moral 8 en bosque (cob. 2) = 10; ataque 14, tirada 2: 12 <14 rota; con Camuflaje 12 => empate => suprimida
 const base=(()=>{const g=G();const d=sq(g,'L','F6');setT(g,'F6',{t:'Woods'});dice(g,'L',[3]);run(g,g.defend('L',['F6'],15,{fromHexes:['F5']}));return d;})();ok(base.broken,'sin Camuflaje: rota');
 const {d,asked}=concealT((g)=>setT(g,'F6',{t:'Woods'}),15,3,null);ok(asked>0,'se ofrece antes de la tirada de defensa');ok(d.sup&&!d.broken,'el total baja en 2 (cobertura): 15-2=13 vs 10+3=13 empate => suprimida');});
T('a29.mortero-foxholes','',()=>{const {g,d}=concealT((g)=>{g.hm['F6'].fort='foxholes';},20,3,null,{art:true,fromHexes:['F5']});
 ok(logHas(g,/el ataque baja a 16/),'cobertura de Foxholes 3 +1 contra mortero = 4: '+g.log.filter(x=>/baja/.test(x.t)).map(x=>x.t).join('|'));});
T('a29.camino','',()=>{const {g}=concealT((g)=>{setT(g,'F6',{t:'Woods',road:true});},20,3,null);ok(logHas(g,/el ataque baja a 19/),'Bosque 2 -1 camino = 1');});
T('a29.spray','',()=>{const g=G();const d=sq(g,'L','F6');const e=sq(g,'L','F7');setT(g,'F6',{t:'Open'});setT(g,'F7',{t:'Woods'});g.P.L.hand=['S-27'];dice(g,'L',[7,7]);
 run(g,g.defend('L',['F6','F7'],20,{fromHexes:['F5'],spray:'F7'}),dd=>dd.kind==='defActs'?'conceal':undefined);ok(logHas(g,/baja a 18/),'Fuego de barrido: puede usarse la cobertura de cualquiera de los hex (2)');});
T('a28.confusion','',()=>{const g=G();const u=sq(g,'A','F5');sq(g,'L','F4');g.P.A.hand=['G-47'];ok(CARDS['G-47'].act==='none');
 ok(fa(g,'A',pcs(u),['F4']).length===0,'ninguna acción de fuego');
 const m=sq(g,'A','F6','SS Squad');ok(g.moveActionOpts('A',{ids:new Set([m.id])}).length===0,'ninguna acción de movimiento');});
// --- A31 Demolitions
T('a31.demo','',()=>{const g=G();const u=sq(g,'A','F5');g.hm['F5'].fort='foxholes';g.hm['F9'].fort='trench';sq(g,'L','F4');g.P.A.hand=['G-65'];g.P.L.hand=['S-60','S-61'];let o;
 play(g,g.pass('L'),{discard:d=>[d.opts[0].v],onPass:d=>{o=d.opts.map(x=>x.v);return 'demo:F5';}});
 ok(o&&o.includes('demo:F5'),'ofrecida al descartar el rival');ok(!o.includes('demo:F9'),'sólo hex con unidad propia');ok(!g.hm['F5'].fort,'fortificación eliminada');});
T('a31.demo-sin-descartes','',()=>{const g=G();sq(g,'A','F5');g.hm['F5'].fort='foxholes';g.P.A.hand=['G-65'];g.P.L.hand=['S-60'];const tr=play(g,g.pass('L'),{discard:()=>[]});ok(!kinds(tr).includes('onPass'),'sin descartes no hay Demoliciones');});
T('a31.demo-evento','',()=>{const g=G();sq(g,'A','F5');g.hm['F5'].fort='foxholes';g.P.A.hand=['G-65','G-04'];g.P.L.hand=[];
 const tr=play(g,g.runEvent('L','interrogation',{}),{interrog:d=>d.opts.find(o=>o.v==='G-04').v});ok(!kinds(tr).includes('onPass'),'el descarte involuntario por Evento no cuenta');eq(g.P.A.hand.length,1);});
// --- A32 Dig In
T('a32.digin','',()=>{const g=G();sq(g,'A','F5');sq(g,'A','F6');g.hm['F6'].fort='wire';sq(g,'A','F7');g.hm['F7'].blaze=1;sq(g,'A','F8');setT(g,'F8',{t:'Marsh'});sq(g,'A','F9');g.P.A.hand=['G-33'];let o;
 play(g,g.digIn('A'),{digin:d=>{o=d.opts.map(x=>x.v);return 'F5';}});ok(o.includes('F5')&&o.includes('F9'),'hex con unidad propia');ok(!o.includes('F6')&&!o.includes('F7')&&!o.includes('F8'),'no con fortificación/Blaze/Agua');
 eq(g.hm['F5'].fort,'foxholes');});
T('a32.digin-solo-avance-tiempo','',()=>{const g=G();sq(g,'A','F5');g.P.A.hand=['G-33'];g.P.L.hand=[];const tr=play(g,g.timeAdvance('A','x'),{});ok(kinds(tr).includes('digin'),'se ofrece al final del avance del tiempo');
 eq(kinds(tr)[kinds(tr).length-1],'digin','es lo último');
 // y no en otras fases
 const g2=G();sq(g2,'A','F5');g2.P.A.hand=['G-33'];const m=sq(g2,'A','F6');const tr2=mv(g2,m,['F5','stop']);ok(!kinds(tr2).includes('digin'),'no durante Mover');});
T('a32.digin-orden','',()=>{const g=G();sq(g,'A','F5');sq(g,'L','F6');g.P.A.hand=['G-33'];g.P.L.hand=['S-33'];g.active='A';const sides=[];play(g,g.timeAdvance('A','x'),{digin:d=>{sides.push(d.side);return 'no';}});
 eq(sides[0],'L','el jugador inactivo actúa primero (A24.2)');});
// --- A25 Emboscada
T('a25.emboscada','',()=>{const g=G();const a=sq(g,'A','F5');const l=sq(g,'L','F5');g.active='A';g.P.L.hand=['S-54'];g.P.A.hand=[];const asks=[];dice(g,'A',[8]);dice(g,'L',[8]);
 play(g,g.melee('F5'),{ambush:d=>{asks.push(d.side);return 'yes';},ambushVictim:d=>{asks.push('v'+d.side);return d.opts[0].v;}});
 eq(asks[0],'L','el inactivo juega primero');eq(asks[1],'vA','la víctima la elige el rival (A) entre sus unidades de la melé');ok(logHas(g,/queda dañado \(emboscada\)/),'unidad dañada por la Emboscada');
 const m=g.log.findIndex(x=>/Emboscada/.test(x.t)),f=g.log.findIndex(x=>/PF de melé/.test(x.t));ok(m>=0&&f>m,'efectos antes del cálculo del PF de melé');
 ok(logHas(g,new RegExp('PF de melé '+CAT[a.k].bfp)),'el PF de melé usa la cara dañada ('+CAT[a.k].bfp+')');});
T('a25.ambos-eliminados','',()=>{const g=G();const a=sq(g,'A','F5');const l=sq(g,'L','F5');a.broken=true;l.broken=true;g.active='A';g.P.L.hand=['S-54'];g.P.A.hand=['G-56'];
 play(g,g.melee('F5'),{ambush:d=>'yes',ambushVictim:d=>d.opts[0].v});ok(a.loc!=='map'&&l.loc!=='map','ambos eliminados por Emboscada');ok(!logHas(g,/PF de melé/),'no se llega a tirar la melé');});
// =====================================================================
// O22 RECUPERAR
// =====================================================================
T('rec.activacion','',()=>{const g=G();const u=sq(g,'A','F5');eq(typeof g.orderLegal('A','recover'),'string','sin rotas/suprimidas: no');
 u.sup=true;eq(g.orderLegal('A','recover'),true,'sólo suprimida: sí');u.sup=false;u.broken=true;eq(g.orderLegal('A','recover'),true,'rota: sí');
 play(g,g.orderRecover('A'));ok(g.orderLegal('A','recover')!==true,'no más de un Recuperar por turno');ok(g.orderLegal('A','rout')!==true||true);
 ok(!u.act,'las unidades no se activan');ok(g.orderLegal('A','move')===true,'unidad afectada puede activarse después');});
T('rec.rout-bloquea','',()=>{const g=G();const u=sq(g,'A','F5');u.broken=true;const e=sq(g,'L','F6');e.broken=true;
 g.P.A.rr=true;ok(g.orderLegal('A','recover')!==true,'activado por Retirada antes en el turno => no Recuperar');
 const g2=G();const u2=sq(g2,'A','F5');u2.broken=true;const e2=sq(g2,'L','F6');e2.broken=true;g2.P.L.rr=true;eq(g2.orderLegal('A','recover'),true,'la activación del rival no afecta');});
T('rec.supresion','',()=>{const g=G();const a=sq(g,'A','F5');a.sup=true;const b=sq(g,'A','F6');b.broken=true;b.sup=true;const ml=g.morale(b);dice(g,'A',[Math.min(12,ml+3)]);
 play(g,g.orderRecover('A'));ok(!a.sup&&!b.sup,'se retiran todos los marcadores (también de rotas)');ok(b.broken,'rota sin efecto con tirada mayor');});
function recT(delta,k){const g=G();const u=sq(g,'A','F5');u.broken=true;const ml=g.morale(u);dice(g,'A',[ml+delta]);play(g,g.orderRecover('A'));return {u,ml};}
T('rec.tirada','',()=>{let r=recT(-2);ok(!r.u.broken&&!r.u.sup,'menor: se recupera (moral '+r.ml+', tirada '+(r.ml-2)+')');r=recT(0);ok(r.u.broken&&r.u.sup,'igual: suprimida y rota');r=recT(2);ok(r.u.broken&&!r.u.sup,'mayor: nada');
 r=recT(-1);ok(!r.u.broken,'menor por 1');r=recT(1);ok(r.u.broken&&!r.u.sup,'mayor por 1');});
T('rec.moral7','',()=>{const g=G();const u=sq(g,'A','F5','Rifle Squad');u.broken=true;eq(g.morale(u),7);// ejemplo del libro: 5 recupera, 7 suprime, 9 nada
 for(const [r,exp] of [[5,'rally'],[7,'sup'],[9,'none']]){const g=G();const u=sq(g,'A','F5');u.broken=true;dice(g,'A',[r]);play(g,g.orderRecover('A'));const res=!u.broken?'rally':u.sup?'sup':'none';eq(res,exp,'tirada '+r);}});
T('rec.cobertura-mando','',()=>{const g=G();const u=sq(g,'A','F5');setT(g,'F5',{t:'Woods'});const L=LD(g,'A','F5',2);u.broken=true;eq(g.morale(u),7+2+2,'moral = base + cobertura + mando');dice(g,'A',[10]);play(g,g.orderRecover('A'),{});ok(!u.broken,'tirada 10 < 11 se recupera');});
T('rec.lider-primero','',()=>{const g=G();const u=sq(g,'A','F5');const L=LD(g,'A','F5',2,{broken:true});u.broken=true;// bml líder 9; escuadra 7 (+2 si el líder se recupera)
 dice(g,'A',[6,8]);play(g,g.orderRecover('A'));ok(!L.broken,'líder se recupera (6<7)');ok(!u.broken,'escuadra con mando 2 (moral 9) y tirada 8 se recupera');});
T('rec.orden-a-elegir','',()=>{const g=G();const u=sq(g,'A','F5');const v=sq(g,'A','F8');u.broken=true;v.broken=true;dice(g,'A',[11,11]);
 const tr=play(g,g.orderRecover('A'),{});ok(tr.length>0,'el jugador debe poder elegir el orden de las unidades rotas (no se pregunta nada)');});
T('rec.evento-no-tira','',()=>{const g=G();const u1=sq(g,'A','A5');u1.broken=true;const c2=firstCard('G',c=>!c.tr&&/^[A-G]/.test(c.hex)&&+c.hex.slice(1)>=3&&+c.hex.slice(1)<=8);const hx=CARDS[c2].hex;const i1=sq(g,'A',hx);
 const c1=firstCard('G',c=>c.tr==='s');const f=Object.keys(CARDS).filter(id=>CARDS[id].nat==='G'&&!CARDS[id].tr&&id!==c2).slice(0,20);g.P.A.deck=f.concat([c2,c1]);
 play(g,g.orderRecover('A'),{sniper:d=>i1.id});ok(i1.broken,'el francotirador la rompió durante el Recuperar');eq(logCount(g,/tira \(reagrupar/),1,'sólo tira la unidad rota al anunciar la orden');});
// =====================================================================
// O23 RETIRADA
// =====================================================================
function routT(roll,opts){opts=opts||{};const g=G();const u=sq(g,'L',opts.hex||'F5');u.broken=true;if(opts.sup)u.sup=true;if(opts.setup)opts.setup(g,u);const ml=g.morale(u);dice(g,'A',[ml+roll]);const h0=u.hex;
 const tr=play(g,g.orderRout('A'),{routWho:()=>'L',retreat:d=>d.opts[0].v});return {g,u,h0,ml,tr};}
T('rout.activacion','',()=>{const g=G();const u=sq(g,'A','F5');eq(typeof g.orderLegal('A','rout'),'string','nadie roto');
 u.broken=true;eq(g.orderLegal('A','rout'),true,'propia rota');const g2=G();sq(g2,'L','F5').broken=true;eq(g2.orderLegal('A','rout'),true,'rival roto');
 const g3=G();sq(g3,'A','F5').broken=true;sq(g3,'L','F6').broken=true;g3.P.A.rr=true;eq(g3.orderLegal('A','rout'),true,'queda el rival');g3.P.L.rr=true;ok(g3.orderLegal('A','rout')!==true,'máximo dos Retiradas por turno (una a cada jugador)');
 const g4=G();sq(g4,'L','F6').broken=true;g4.P.L.rr=true;ok(g4.orderLegal('A','rout')!==true,'jugador ya activado no puede elegirse');});
T('rout.elige-jugador','',()=>{const g=G();sq(g,'A','F5').broken=true;sq(g,'L','F6').broken=true;const tr=play(g,g.orderRout('A'),{routWho:d=>'L'});const q=tr.find(d=>d.kind==='routWho');ok(q&&q.opts.length===2,'puede elegir cualquiera');ok(g.P.L.rr&&!g.P.A.rr,'sólo se activa al elegido');
 ok(g.lastRoll&&g.lastRoll.side==='A','tira el jugador activo aunque el elegido sea el rival');});
T('rout.activa-no-unidades','',()=>{const {g,u}=routT(-2);ok(!u.act,'la unidad no queda activada');});
T('rout.menor','',()=>{const {u,h0,g}=routT(-1);eq(u.hex,h0,'sin efecto');ok(u.broken&&!u.sup,'sigue rota, sin supresión');});
T('rout.igual','',()=>{const {u,h0}=routT(0);ok(u.sup&&u.broken,'suprimida');eq(u.hex,h0);});
T('rout.igual-ya-suprimida','',()=>{const {u,h0}=routT(0,{sup:true});ok(u.sup&&u.broken,'sigue suprimida');eq(u.hex,h0);});
T('rout.mayor','',()=>{const {u,g}=routT(2);eq(g.edgeDist(u.hex,'L'),g.edgeDist('F5','L')-2,'retrocede 2 hex');ok(u.broken,'sigue rota');});
T('rout.ejemplo-moral7','',()=>{for(const [r,exp] of [[9,2],[7,'sup'],[5,0]]){const g=G();const u=sq(g,'A','F5');u.broken=true;if(g.morale(u)!==7)throw new Error('moral '+g.morale(u));dice(g,'L',[r]);const e0=g.edgeDist('F5','A');
  play(g,g.orderRout('L'),{routWho:()=>'A',retreat:dd=>dd.opts[0].v});
  if(exp==='sup')ok(u.sup&&u.hex==='F5','tirada 7: suprimida');else eq(Math.abs(e0-g.edgeDist(u.hex,'A')),exp,'tirada '+r);}});
T('rout.cobertura-mando','',()=>{const {g,u,ml}=routT(1,{setup:(g,u)=>{setT(g,'F5',{t:'Woods'});}});eq(ml,CAT[u.k].bml+2,'moral incluye cobertura');eq(g.edgeDist(u.hex,'L'),g.edgeDist('F5','L')-1);});
T('rout.retira-el-dueno','',()=>{const g=G();const u=sq(g,'L','E5');u.broken=true;dice(g,'A',[g.morale(u)+1]);const tr=play(g,g.orderRout('A'),{routWho:()=>'L'});const r=tr.find(d=>d.kind==='retreat');ok(!!r,'se pregunta el hex de retirada');eq(r.side,'L','lo elige el propietario (no quien dio la orden)');});
T('rout.evento-no-tira','',()=>{const g=G();const u1=sq(g,'L','A5');u1.broken=true;const c2=firstCard('G',c=>!c.tr&&/^[A-G]/.test(c.hex)&&+c.hex.slice(1)>=3&&+c.hex.slice(1)<=8);const hx=CARDS[c2].hex;const i1=sq(g,'L',hx);
 const c1=firstCard('G',c=>c.tr==='s');const f=Object.keys(CARDS).filter(id=>CARDS[id].nat==='G'&&!CARDS[id].tr&&id!==c2).slice(0,20);g.P.A.deck=f.concat([c2,c1]);
 play(g,g.orderRout('A'),{routWho:()=>'L',sniper:d=>i1.id,retreat:d=>d.opts[0].v});ok(i1.broken&&i1.loc==='map'&&i1.hex===hx,'rota por el francotirador, sin retirada');eq(logCount(g,/tira \(retirada/),1,'sólo la unidad rota al anunciar');});
T('rout.orden-a-elegir','',()=>{const g=G();const u=sq(g,'L','F5');const v=sq(g,'L','F8');u.broken=v.broken=true;dice(g,'A',[3,3]);const tr=play(g,g.orderRout('A'),{routWho:()=>'L'});
 ok(tr.some(d=>d.kind!=='routWho'&&d.kind!=='init'),'el jugador activo debe poder elegir el orden');});
// retirada: reglas
const retr=(g,u,n,H)=>play(g,g.retreat(u,n),H);
T('ret.mas-cerca','',()=>{const g=G();const u=sq(g,'L','F5');const d0=g.edgeDist('F5','L');retr(g,u,1,{retreat:d=>{ok(d.opts.every(o=>g.edgeDist(o.v,'L')<d0),'todas las opciones más cerca del borde');return undefined;}});eq(g.edgeDist(u.hex,'L'),d0-1);});
T('ret.terreno-ignorado','',()=>{const g=G();for(const h of C.ALLHEX)setT(g,h,{t:'Woods'});const u=sq(g,'L','F6');u.broken=true;const d0=g.edgeDist('F6','L');retr(g,u,3,{});eq(g.edgeDist(u.hex,'L'),d0-3,'bmv 1 y bosque (2) pero retira 3 hex: no se cuentan PM');});
T('ret.borde','',()=>{const g=G();const u=sq(g,'L','F1');retr(g,u,1,{});ok(u.loc!=='map','en el borde propio se elimina');
 const g2=G();const u2=sq(g2,'L','F2');retr(g2,u2,3,{});ok(u2.loc!=='map','se sale del mapa a mitad de retirada');});
T('ret.enemigo-forzado','',()=>{const g=G();const u=sq(g,'L','F5');for(const n of NB['F5'].filter(n=>g.edgeDist(n,'L')<g.edgeDist('F5','L')))sq(g,'A',n);retr(g,u,1,{});ok(u.loc!=='map','se rinde ante el enemigo');});
T('ret.con-alternativa','',()=>{const g=G();const u=sq(g,'L','E5');const nb=NB['E5'].filter(n=>g.edgeDist(n,'L')<g.edgeDist('E5','L'));ok(nb.length>=2,'E5 tiene alternativas');sq(g,'A',nb[0]);retr(g,u,1,{});ok(u.loc==='map'&&u.hex!==nb[0]&&nb.includes(u.hex),'elige otro hex libre');});
T('ret.acantilado','',()=>{const g=G();const u=sq(g,'L','F5');for(const n of NB['F5'].filter(n=>g.edgeDist(n,'L')<g.edgeDist('F5','L')))edge(g,'F5',n,'Cliff');retr(g,u,1,{});ok(u.loc!=='map');});
T('ret.impasable','',()=>{const g=G();const u=sq(g,'L','F5');for(const n of NB['F5'].filter(n=>g.edgeDist(n,'L')<g.edgeDist('F5','L')))setT(g,n,{t:'Water'});retr(g,u,1,{});ok(u.loc!=='map');});
T('ret.alambrada','',()=>{const g=G();for(const h of C.ALLHEX)g.hm[h].fort='wire';const u=sq(g,'L','F6');u.broken=true;const d0=g.edgeDist('F6','L');retr(g,u,3,{});ok(u.loc==='map','sigue viva');eq(g.edgeDist(u.hex,'L'),d0-3,'entra y sale de alambrada sin detenerse');});
T('ret.minas','',()=>{const g=G();const u=sq(g,'L','F6');u.broken=true;g.hm['F6'].fort='mines';for(const n of NB['F6'])g.hm[n].fort='mines';dice(g,'A',[3,3,3,3]);dice(g,'L',[11,11,11,11]);
 retr(g,u,1,{});eq(logCount(g,/minas de/i),2,'ataque al salir y al entrar ('+g.log.filter(x=>/mina/i.test(x.t)).length+')');});

T('af.los','',()=>{const g=G();const L=LD(g,'A','F8',1);sq(g,'A','F8','SS Squad');setT(g,'F6',{t:'Building'});sq(g,'L','F4');g.P.A.hand=['G-01'];let o;
 play(g,g.orderMove('A'),{activate:seq([L.id]),moveSel:d=>{o=d.opts.map(x=>x.v);return 'end';}});ok(!o.includes('af'),'sin LOS (edificio en medio) no se puede jugar');});
T('mv.salida-pv','',()=>{const g=G();const u=sq(g,'A','F1');const v0=g.vpx;mv(g,u,['exit'],{exitSlot:d=>d.opts[0].v});ok(u.loc!=='map','sale del mapa');eq(g.vpx-v0,2,'PV por salir por el borde enemigo (escuadra = 2)');});
T('of.segunda-control','',()=>{const g=G();const m=sq(g,'A','F6'),m2=sq(g,'A','F7');const d=sq(g,'L','F3'),d2=sq(g,'L','F4');g.P.L.hand=[FIRE_S,'S-61'];dice(g,'L',[6,6,6]);dice(g,'A',[10,9,8]);
 mv(g,m,['F5','stop'],{opfire:seq(['card','fire']),activate:seq([m.id,d.id])});
 const tr=play(g,g.orderMove('A'),{activate:seq([m2.id]),moveSel:seq([m2.id]),moveStep:seq(['F6','stop'])});
 ok(kinds(tr).filter(k=>k==='opfire').length>=1,'control: otra unidad aún no activada sí puede reaccionar en la segunda orden');});
T('of.empate-movimiento','',()=>{ // un blanco en movimiento que empata se ROMPE; uno quieto sólo se suprime (O20.3.4 / A33)
 for(const [moving,exp] of [[true,'rota'],[false,'sup']]){const g=G();const d=sq(g,'A','F6');const ml=g.morale(d);dice(g,'A',[5]);run(g,g.defend('A',['F6'],ml+5,{moving:moving?new Set([d.id]):undefined}));
  ok(exp==='rota'?d.broken&&!d.sup:d.sup&&!d.broken,(moving?'en movimiento':'quieto')+': esperado '+exp);}});
// =====================================================================
// Informe JSON regla por regla
const F='src/flow.js',Gm='src/game.js';
const R=[];
function E(rule,book,code,tests,status,note){R.push({rule,book,code,tests:tests||[],status:status||'verified',note:note||''});}
E('O21.1 Movement Costs (coste de entrada, hexsides, ascenso)','Para entrar en un hex se gastan MP igual al coste del terreno, más extras por hexsides (muro) o subir de nivel.',F+':343-351 (moveCost)',['mv.coste','mv.costes-adicionales'],'verified','Bosque 2, Muro +1, subir +1 comprobados; los costes por terreno concretos son de T78+ (otro rango).');
E('O21.1 IMPORTANT: no entrar sin MP restantes >= coste total','Una unidad no puede entrar en un hex si no le quedan al menos tantos MP como el coste total.',F+':400 (opts: c<=left+roadB)',['mv.coste','mv.exacto'],'verified','Coste igual a los MP restantes se permite; mayor, no se ofrece.');
E('O21.1 Unidades sin MP para mover un hex esperan a Avanzar/Retirada','Unidades que no pueden mover ni un hex (rotas, con arma pesada) deben esperar a una orden de Avanzar o Retirada.',F+':353 (canStep), :355-356 (activate con canStep)',['mv.sin-pm-para-un-hex'],'verified','No activables para Mover; sí para Avanzar.');
E('O21.1.1 Weapon Transfer','Una unidad activada puede pasar su Arma a una amiga apilada gastando 1 MP; el receptor no necesita estar activado pero no puede tener ya Arma.',F+':402-403 y :409',['mv.transfer','mv.transfer-no-si-ya-tiene','mv.transfer-requiere-pm','mv.transfer-solo-apilada'],'verified','Cuesta 1 PM al grupo; sin PM no se ofrece; receptor no se activa.');
E('O21.2 Moving Together (movimiento completo antes de empezar otra; excepción de grupo del mismo hex)','Una unidad completa su movimiento antes que otra; las activadas que empiezan en el mismo hex pueden moverse juntas, siempre unidas.',F+':355-376 (orderMove), :395-423 (moveGroup)',['mv.grupo-solo-mismo-hex','mv.grupo-uno-a-uno'],'verified','');
E('O21.2 La unidad de menor Movimiento modificado manda; si una se rompe el grupo se detiene','La menor Mov modificada del grupo limita al conjunto; una unidad rota normalmente detiene al grupo entero (ejemplo punto H: la Mov vuelve a 4 al dejar el hex del líder).',F+':352 (mvLeft usa st(u).mv por hex actual)',['mv.grupo-minimo','mv.grupo-rota-detiene'],'verified','');
E('O21.3 Opportunity Fire & Movement','El inactivo puede hacer Op Fire contra las unidades que mueven cada vez que entran en un hex nuevo.',F+':440-473 (reactToMove, tras cada entrada en moveGroup :411-419)',['of.procedimiento','of.sin-carta-ni-unidades','of.fuera-de-alcance'],'verified','Se pregunta tras cada hex entrado; ver también A33.');
E('O21.4 Restricción: no entrar en hex ocupado por el enemigo','Una unidad en movimiento nunca puede entrar en un hex ocupado por el enemigo.',F+':345 (moveCost -> Infinity)',['mv.enemigo'],'verified','');
E('O21.4 Restricción: no cruzar un lado de Acantilado (T83)','No se puede cruzar un hexside de Cliff al mover.',F+':343-344',['mv.costes-adicionales'],'verified','');
E('O21.4 Restricción: no entrar/salir de un hex de Puente mayor salvo por sus lados de Carretera/Ferrocarril (T80.1)','Entrar o salir de un Major Bridge hex solo se permite por sus hexsides de Road/Rail.','flow.js moveCost (T80.1); puentes añadidos en core.js (mapa 10 F6 mayor, mapa 5 G6 menor)',['mv.puente'],'verified','Ni el motor ni build/maps.json (tipos de lado: Hedge/Wall/Fence/Cliff; terrenos: Open,Woods,Building,Field,Brush,Orchard,Marsh,Water,Gully,Stream) representan puentes; los hex de Arroyo/Agua con camino no tienen tratamiento especial (ninguno existe en los mapas).');
E('O21.4 Restricción: salir del mapa sólo por el borde enemigo; no por izquierdo, derecho ni amigo','Salir por los bordes izquierdo/derecho/amigo está prohibido; por el borde enemigo se ganan PV [7.2.1].',F+':354 (canExit), :401, :427-430',['mv.salida','mv.salida-pv'],'verified','Salir por el borde enemigo otorga 2 PV a una escuadra.');
E('O21.5 Movement Etiquette','Costumbre de anunciar el gasto acumulado y que el inactivo diga ¡Stop!.','n/a (interfaz)',[],'ui_only','El motor ofrece la ventana de reacción tras cada hex (ver of.procedimiento); el anuncio verbal no es mecánica de juego.');
E('O21.6 Timing & Movement','Tras cada gasto de MP el inactivo juega todas sus Acciones (Minas, Alambrada, Op Fire) antes que el activo (p.ej. Granadas de humo).',F+':421 (reactToMove antes del siguiente moveStep), :404 (acciones del activo)',['mv.timing'],'verified','Orden de preguntas: hiddenFort, opfire, y sólo después moveStep con Granadas de humo.');
E('O22.1 Recover Activation','Se activa al jugador (no a las unidades) si tiene al menos una unidad rota/suprimida y no ha sido activado por Recuperar/Retirada ese turno.',F+':188 (orderLegal), :493 (rr=true)',['rec.activacion','rec.rout-bloquea'],'verified','No más de un Recuperar por turno; las unidades no quedan activadas y pueden recibir otra orden.');
E('O22.2 Recover Procedure: retirar todas las supresiones','Primero se retiran los marcadores de Supresión de todas las unidades amigas.',F+':494-495',['rec.supresion'],'verified','');
E('O22.2 Tirada de reagrupamiento sólo para las unidades rotas al anunciar la orden; las rotas por Eventos no tiran','Se tira por cada unidad que estaba rota al anunciar la orden; unidades rotas por Eventos durante la orden no tiran.',F+':496-497 (br calculado antes de tirar)',['rec.evento-no-tira'],'verified','Francotirador durante la tirada rompe a otra unidad: no tira.');
E('O22.2 El jugador activo elige el orden en que se afectan las unidades rotas','Con más de una unidad rota, el jugador elige el orden.',F+':496 (sort fijo: líderes primero) y :497 (sin ask)',['rec.orden-a-elegir'],'deviation','Esperado: el jugador elige el orden de las tiradas. Obtenido: el motor ordena automáticamente (líderes primero, luego orden de lista) y no pregunta. Heurística casi siempre óptima, pero elimina la elección (p.ej. no se puede tirar antes con una unidad para decidir otra cosa).');
E('O22.3 Rally Roll (menor=reagrupa, igual=suprime y sigue rota, mayor=sin efecto)','Tirada < Moral: se recupera; = Moral: Suprimida y rota; > Moral: sin efecto.',F+':498-500',['rec.tirada','rec.moral7'],'verified','Ejemplo del libro (moral 7: 5/7/9) reproducido.');
E('O22.3 Moral actual incluye Mando y Cobertura','La moral usada ya incluye modificadores de Mando y Cobertura.',Gm+':100 (morale) usada en '+F+':497',['rec.cobertura-mando'],'verified','Bosque +2 y líder cmd 2.');
E('O22.3 Conviene tirar primero por los líderes rotos (su recuperación sube el Mando)','Si el líder se recupera, su Mando aumenta la moral de las otras unidades del hex.',F+':496',['rec.lider-primero'],'verified','El motor lo hace siempre (ver nota de orden en O22.2).');
E('O23.1 Rout Activation','Se elige a un jugador (uno mismo o el rival) con al menos una unidad rota y no activado antes en el turno por Recuperar/Retirada.',F+':189, :501-503',['rout.activacion','rout.elige-jugador'],'verified','Máx. dos Retiradas por turno (una por jugador); ask routWho sólo si ambos son elegibles.');
E('O23.1 IMPORTANT: las unidades rotas no se activan; sólo el jugador','Las unidades rotas no quedan activadas; una unidad que tuvo Rout Roll puede activarse para la siguiente orden.',F+':501-510 (no toca u.act)',['rout.activa-no-unidades'],'verified','');
E('O23.2 Rout Roll: tira el jugador activo por cada unidad rota del elegido','El jugador activo (el que anunció la orden) tira por cada unidad rota del jugador elegido.',F+':506 (roll(s,...) con s activo)',['rout.elige-jugador'],'verified','');
E('O23.2 Unidades rotas por Eventos durante la Retirada no tienen Rout Roll','Las unidades que se rompen por Eventos durante la orden no tiran.',F+':505 (br precalculado)',['rout.evento-no-tira'],'verified','');
E('O23.2 El jugador activo elige el orden de las unidades rotas','Con más de una unidad rota, el jugador activo elige el orden.',F+':505 (sin ask)',['rout.orden-a-elegir'],'deviation','Esperado: el jugador activo decide el orden de las tiradas. Obtenido: se procesan en orden de lista del motor, sin preguntar (impacto menor: afecta a quién retira primero hacia hexes/minas).');
E('O23.2 Efectos (menor=nada, igual=Suprimida si no lo estaba, mayor=Retirada por la diferencia)','< Moral: sin efecto; = Moral: Suprimida; > Moral: retirada de (tirada-moral) hexes.',F+':507-510',['rout.menor','rout.igual','rout.igual-ya-suprimida','rout.mayor','rout.ejemplo-moral7','rout.cobertura-mando'],'verified','Ejemplo del libro (moral 7: 9=2 hex, 7=suprime, 5=nada) reproducido; moral incluye cobertura.');
E('O23.3 Retreating (cada hex más cerca del borde amigo; el dueño retira sus unidades)','Retirada de N hexes; siempre retira el dueño; cada hex debe tener menos hexes intermedios al borde amigo.',F+':512-519',['ret.mas-cerca','rout.retira-el-dueno'],'verified','edgeDist cuenta filas/columnas hasta el borde (Game.edgeDist game.js:151).');
E('O23.3 Unidad ya adyacente a su borde amigo se elimina','Si ya está junto al borde amigo, la unidad se elimina (se retira fuera del mapa).',F+':513',['ret.borde'],'verified','');
E('O23.3.1 Terrain: los MP no cuentan en la Retirada','Durante la Retirada se ignoran los costes de terreno.',F+':512-519 (no usa moveCost)',['ret.terreno-ignorado'],'verified','');
E('O23.3.2 Opportunity Fire: no se permite contra unidades en Retirada','No hay Op Fire contra unidades que se retiran.',F+':512-519 (retreat no llama a reactToMove)',['of.no-contra-retirada'],'verified','');
E('O23.3.3 Wire: se puede entrar y salir de Alambrada sin detenerse','La retirada puede entrar y salir de Alambrada sin pararse.',F+':512-519 (sin g.stop)',['ret.alambrada'],'verified','');
E('O23.3.4 Mines: atacan a las unidades en retirada al entrar y/o salir','Las minas atacan normalmente a las unidades en retirada tanto al entrar como al salir.',F+':518',['ret.minas'],'verified','Dos ataques (salir del hex minado + entrar en el siguiente).');
E('O23.3.5 Elimination (borde propio, hex enemigo, hex impasable, acantilado)','La unidad se elimina si debe retirarse fuera del borde, a hex enemigo (se rinde), a hex impasable o cruzando un Acantilado.',F+':513-517',['ret.borde','ret.enemigo-forzado','ret.impasable','ret.acantilado','ret.con-alternativa'],'verified','Sólo se elimina si no hay hex libre más cercano; si hay alternativa se elige otro (interpretación razonable de "forced").');
E('A24.1 Actions (cualquier momento desde la mano, condiciones, acumulables)','Las Acciones se anuncian con una carta cuando se cumple su condición; varias en la misma situación son acumulativas.',F+':278-285 (fireActionOpts en bucle)',['a34.efecto-acumulable'],'verified','Dos Granadas de mano = +4.');
E('A24.2 Timing (el inactivo juega todas sus Acciones antes que el activo)','Si ambos quieren actuar, el inactivo juega todas primero.',F+':421, '+Gm+':279, '+Gm+':204',['mv.timing','a25.emboscada','a32.digin-orden'],'verified','Movimiento, Emboscada y Atrincherarse siguen el orden inactivo->activo.');
E('A24.3 Activation (las Acciones no activan salvo Op Fire)','Salvo Op Fire, las Acciones no activan unidades; una unidad ya activada puede ser objetivo de cualquier Acción.',F+':385-394, :164-170',['af.solo-activadas','a31.demo','of.procedimiento'],'verified','Op Fire activa (opAct); Demoliciones/Dig In no activan.');
E('Nota: acciones de Fuego listadas en la parte superior de las cartas ("Order/Action Fire")','Una carta con Fuego como Orden sirve también como Acción de Fuego (Op Fire).',F+':454 (fc = cartas con ord==="fire")',['of.procedimiento'],'verified','');
E('A25 Ambush','Sólo antes de tirar dados en una Melé; el inactivo juega todas primero; el rival rompe una de sus unidades participantes; efectos antes del PF de melé.',Gm+':278-281',['a25.emboscada'],'verified','');
E('A25 IMPORTANT/Nota: ambos jugadores pueden anunciar Ambush y es posible la eliminación total de ambos bandos','Ambos pueden jugar Ambush y es posible que los dos bandos queden eliminados por Emboscadas antes de las tiradas de melé.',Gm+':279-281',['a25.ambos-eliminados'],'deviation','Esperado (1 unidad rota por bando, ambos con Emboscada): ambos eliminados. Obtenido: el inactivo juega su Emboscada, elimina la única unidad del activo, y el activo ya no puede jugar la suya porque el bucle exige unidades propias en el hex (game.js:279 `!this.at(h,s).length` -> break). Las Emboscadas se resuelven una a una en vez de anunciarse todas y resolverse después.');
E('A26 Assault Fire (requisitos)','Sólo si al menos una unidad (o su Arma) activada para Mover tiene PF recuadrado y un enemigo en Alcance y LOS.',F+':378-381',['af.grupo','af.no-sin-FP-recuadrado','af.no-sin-objetivo','af.los'],'verified','');
E('A26 Assault Fire (efecto: un ataque con grupo de piezas recuadradas activadas; antes/durante/después de mover)','Un Fire Attack con cualquier número de piezas activadas con PF recuadrado, formando grupo; puede anunciarse antes, durante o después del movimiento.',F+':385-393, :404',['af.grupo','af.despues-de-mover','af.solo-activadas'],'verified','PF de grupo = mayor +1 por pieza extra.');
E('A27 Bore Sighting (sólo Defensor, Arma con PF impreso >=5)','Sólo el Defensor del escenario (no Ataque ni Reconocimiento) y con un Arma de PF impreso >=5 antes de modificaciones.',F+':308 (boresight)',['a27.defensor-hmg','a27.pf-impreso-5'],'verified','LMG con mando (PF 6 modificado, impreso 4) no la puede usar.');
E('A27 Bore Sighting (efecto +2 PF)','+2 al PF del ataque.',F+':284-285',['a27.efecto'],'verified','');
E('A28 Command Confusion (no puede jugarse como Acción)','La carta no puede jugarse como Acción; sólo vale su Orden.',F+':301-312 (act "none" nunca ofrecida)',['a28.confusion'],'verified','Se verifica que una carta con act "none" no genera ninguna Acción (ni de fuego ni de movimiento).');
E('A29 Concealment (momento y efecto)','Sólo justo antes de una Defense Roll; reduce el total del ataque en la Cobertura del hex objetivo, con todos los modificadores (camino, mortero vs Foxholes).',F+':325-331',['a29.cobertura-bosque','a29.mortero-foxholes','a29.camino'],'verified','Bosque 2; Foxholes 3+1 contra mortero = 4; Bosque con camino = 1.');
E('A29 Concealment con Fuego de barrido: puede usarse la Cobertura de cualquiera de los dos hexes','Con Spray Fire se puede usar la Cobertura de cualquiera de los hexes objetivo.',F+':325 (max de las coberturas)',['a29.spray'],'verified','El motor usa la mayor (la óptima para el jugador).');
E('A29 Concealment con Cobertura <=0','Se reduce el ataque en la Cobertura (que puede ser 0 o negativa por camino).',F+':325 (sólo se ofrece si cv>0)',[],'ambiguous','El motor no ofrece Camuflaje cuando la Cobertura es 0 o negativa (jugarla sería inútil o perjudicial); el libro no lo prohíbe pero el efecto sería nulo o negativo. Sin impacto práctico salvo camuflaje invernal.');
E('A30 Crossfire','Sólo justo antes de una Fire Attack Roll y sólo contra unidades en movimiento; +2 PF.',F+':305, :284',['a30.crossfire','a30.efecto'],'verified','No se ofrece contra unidades que no se mueven ni contra hex sin unidades en movimiento.');
E('A31 Demolitions (momento)','Sólo cuando el rival descarta una o más cartas por pasar [O15]; los descartes involuntarios por Evento (E57/E61) no cuentan.',F+':162-171',['a31.demo','a31.demo-sin-descartes','a31.demo-evento'],'verified','');
E('A31 Demolitions (efecto)','Elimina una Fortificación en cualquier hex con una unidad amiga.',F+':166, :171',['a31.demo'],'verified','Sólo hexes con unidad propia.');
E('A32 Dig In (momento)','Sólo al final de un Game Time Advancement [6.1.2].',Gm+':204 y :219-223',['a32.digin-solo-avance-tiempo','a32.digin-orden'],'verified','Se ofrece al final de timeAdvance; no en otras fases; el inactivo primero.');
E('A32 Dig In (efecto y restricciones)','Coloca Foxholes en un hex con unidad amiga; no Agua, ni Blaze, ni otra Fortificación.',Gm+':219-223',['a32.digin'],'verified','Marsh/Stream/Water se consideran Agua (T98, F100.3).');
E('A33 / A33.1 Prerrequisito (sólo durante una Move Order rival, justo tras el gasto de MP)','Una Acción de Fuego sólo durante la Move Order del oponente y justo después de gastar MP al entrar en un hex.',F+':440-473',['of.procedimiento','of.fuego-orden-propia','of.no-en-fuego-ni-avance'],'verified','No hay Op Fire en Fuego ni Avanzar ni sin entrar en hex.');
E('A33.2 Op Fire Procedure (jugar Acción de Fuego y activar unidades como Orden de Fuego y/o disparar con unidades ya activadas)','El inactivo puede jugar la Acción de Fuego y activar unidades (como en O14.1/O20.1) y/o hacer un ataque con unidades activadas antes en la misma Move Order.',F+':455-472, activate '+F+':203-217',['of.procedimiento','of.lider-activa','of.reactivado','of.afecta-a-todos2'],'verified','El ataque afecta a todas las unidades del hex objetivo.');
E('A33.3 (1) Ordnance no puede usar Op Fire (la unidad sí)','Un Arma Ordnance no puede hacer Op Fire; la unidad que la lleva sí puede disparar normalmente.',F+':219-221 (pieces(u,op) excluye ord)',['of.ordnance'],'verified','');
E('A33.3 Qué armas son Ordnance','Ordnance = Arma con barra blanca.','data (CAT ord:true) '+F+':220',[],'ambiguous','El motor marca como ord:true también Flamethrower, Satchel Charge y Panzerfaust (no pueden hacer Op Fire ni formar grupo ni se benefician de mando). El texto de reglas (líneas 2299-2829) no lista qué armas llevan barra blanca; no verificable aquí.');
E('A33.3 (2) Siguen activadas durante toda esa Move Order (sólo); no reactivables en el mismo turno','Las unidades activadas para Op Fire pueden disparar a lo largo de toda esa Move Order, pero no pueden activarse otra vez en una segunda Move Order del mismo turno.',F+':357 (opAct/opUsed), :446-448',['of.reactivado','of.segunda-orden-mover','of.segunda-control'],'verified','');
E('A33.3 (3) Un único ataque por gasto de MP (Arroyo = un gasto)','Como mucho un Fire Attack por gasto de MP del activo; entrar en un Arroyo (3 MP) es un solo gasto; otra unidad que entre después permite otro ataque.',F+':451-471 (fired, :466)',['of.una-por-gasto','of.otra-unidad-mismo-hex'],'verified','');
E('A33 Ejemplo de la página 16 (Mov 5 con Biermann, vuelve a 4)','Ejemplo de movimiento y Op Fire con coste acumulado y Mov dependiente del hex del líder.',F+':352',['mv.grupo-minimo','mv.exacto','of.empate-movimiento'],'verified','Se reproducen los puntos F/H (Mov dependiente del líder; coste exacto permitido) y que un blanco en movimiento que empata se rompe.');
E('A34 Hand Grenades','Sólo antes de una Fire Attack Roll y si alguna pieza dispara a un hex adyacente (en grupos multi-hex basta una); +2 PF.',F+':304, :284',['a34.granadas','a34.efecto-acumulable'],'verified','');

const byId=Object.fromEntries(results.map(r=>[r.id,r]));
const out=R.map(e=>{let st=e.status,note=e.note;const ts=e.tests.map(t=>byId[t]||{id:t,ok:false,msg:'prueba inexistente'});const bad=ts.filter(t=>!t.ok);
 if(st==='verified'&&bad.length){st='deviation';note='FALLO DE PRUEBA: '+bad.map(b=>b.id+' — '+b.msg).join(' | ')+'. '+note;}
 else if((st==='deviation'||st==='not_implemented')&&bad.length===0&&e.tests.length){console.log('AVISO: '+e.rule+' marcada '+st+' pero sus pruebas pasan');}
 else if(st==='deviation'||st==='not_implemented'){note=note+' [prueba: '+bad.map(b=>b.id+' — '+b.msg).join(' | ')+']';}
 return {rule:e.rule,book:e.book,code:e.code,test:e.tests.length?e.tests.join(', '):null,status:st,note};});
fs.mkdirSync('/home/claude/out',{recursive:true});
fs.writeFileSync('/home/claude/out/audit_4.json',JSON.stringify(out,null,1));
const cnt={};for(const o of out)cnt[o.status]=(cnt[o.status]||0)+1;
const bad2=results.filter(r=>!r.ok);
for(const r of bad2)console.log(`FALLA ${r.id} — ${r.msg}`);
console.log(`${results.length-bad2.length}/${results.length} pruebas correctas, ${bad2.length} fallos`);
console.log('Reglas:',out.length,JSON.stringify(cnt));
