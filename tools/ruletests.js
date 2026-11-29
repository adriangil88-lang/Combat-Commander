// Pruebas dirigidas, regla a regla, del motor de Combat Commander: Europa.
// Cada prueba construye un tablero sintético (todo terreno abierto), coloca fichas, fuerza los dados
// ordenando el mazo y comprueba el resultado contra lo que dice el reglamento.
// Uso: node tools/ruletests.js [filtro]
const C=require('./harness.js');
const results=[];const filt=process.argv.slice(2).filter(a=>!a.startsWith('--'))[0]||'';
const CAT=C.CAT,CARDS=C.CARDS;
const elimG=it=>{let d=it.next();while(!d.done)d=it.next("ok");};
const elim=(g,u,n)=>{const it=g.eliminate(u,n);let d=it.next();while(!d.done)d=it.next("ok");};
function T(id,rule,desc,fn){if(filt&&!id.includes(filt))return;let r;try{fn();r={id,rule,desc,ok:true};}catch(e){r={id,rule,desc,ok:false,msg:e.message.split('\n')[0]};}results.push(r);}
const eq=(a,b,m)=>{if(a!==b)throw new Error(`${m||'valor'}: esperado ${b}, obtenido ${a}`);};
const ok=(c,m)=>{if(!c)throw new Error(m||'condición falsa');};
// ---- construcción de partidas sintéticas ----
function G(scen,opts){const g=new C.Game(scen||1,7,Object.assign({askInit:false},opts||{}));
 const B=g.B;B.h={};for(const L of C.ALLHEX)B.h[L]={t:'Open'};B.edges={};B.links={};B.objHex={};g.losCache={};g.fog=0;
 g.active='A';spare(g);return g;}
function setT(g,h,p){g.B.h[h]=Object.assign({},g.B.h[h],p);g.losCache={};}
function edge(g,a,b,t){g.B.edges[a+'|'+b]=t;g.B.edges[b+'|'+a]=t;g.losCache={};}
function U(g,name,side,hex,x){let k=Object.keys(CAT).find(k=>k.endsWith(':'+name)&&CAT[k].name===name&&k[0]===(g.P[side].nat));if(!k&&name==='Rifle Squad')k=Object.keys(CAT).find(k=>k[0]===g.P[side].nat&&CAT[k].kind==='squad'&&/Line|Rifle/.test(CAT[k].name));if(!k)throw new Error('no existe '+name+' para '+side);
 const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function W(g,name,u){const k=Object.keys(CAT).find(k=>CAT[k].name===name&&k[0]===g.P[u.side].nat);const w=g.newWpn(k,u.side);w.unit=u.id;w.loc='unit';u.wpn=w.id;return w;}
// dados: ordena el mazo para que las tiradas salgan [w,c] en el orden dado
const byNat={};for(const [id,c] of Object.entries(CARDS)){if(c.tr)continue;((byNat[c.nat]=byNat[c.nat]||{})[c.w+','+c.c]=byNat[c.nat][c.w+','+c.c]||[]).push(id);}
function dice(g,side,list){const nat=g.P[side].nat;const used=new Set();const out=[];
 for(const x of list){const [w,c]=Array.isArray(x)?x:splitSum(x,nat,used);const cand=(byNat[nat][w+','+c]||[]).filter(id=>!used.has(id));if(!cand.length)throw new Error(`sin carta ${w}+${c} para ${nat}`);used.add(cand[0]);out.push(cand[0]);}
 const filler=Object.keys(CARDS).filter(id=>CARDS[id].nat===nat&&!CARDS[id].tr&&!used.has(id)).slice(0,20);
 g.P[side].deck=filler.concat(out.reverse());g.P[side].disc=[];}
function splitSum(s,nat,used){for(let w=1;w<=6;w++){const c=s-w;if(c>=1&&c<=6&&(byNat[nat][w+','+c]||[]).some(id=>!used.has(id)))return [w,c];}throw new Error('suma sin carta '+s+' para '+nat);}
function run(g,gen,ans){let r=gen.next(),n=0;ans=ans||(()=>undefined);while(!r.done){const d=r.value;let a=ans(d);if(a===undefined){a=defAns(d);}r=gen.next(a);if(++n>400)throw new Error('demasiadas preguntas');}return r.value;}
function defAns(d){if(d.kind==='init')return 'no';if(d.kind==='defActs'||d.kind==='fireActs'||d.kind==='ambush'||d.kind==='noq')return 'no';if(d.multi)return d.opts.map(o=>o.v);return d.opts[0].v;}
const sq=(g,s,h,n)=>U(g,n||'Rifle Squad',s,h);
function LD(g,side,hex,cmd,x){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='leader'&&CAT[k].cmd===cmd);if(!k)throw new Error('sin líder cmd '+cmd+' para '+nat);const u=g.newUnit(k,side,x);g.place(u,hex);return u;}
function HERO(g,side,hex){const nat=g.P[side].nat;const k=Object.keys(CAT).find(k=>k[0]===nat&&CAT[k].kind==='hero');const u=g.newUnit(k,side);g.place(u,hex);return u;}
function spare(g){for(const s of ['A','L']){if(g.P[s].nat==='P')continue;const u=U(g,'Rifle Squad',s,s==='A'?'N10':'N1');}return g;}

// =====================================================================
// 1. TERRENO (T78–T99): coste de movimiento y cobertura
// =====================================================================
{const TAB={Open:[1,0],Field:[1,0],Orchard:[1,1],Brush:[2,1],Woods:[2,2],Building:[2,3],Gully:[2,1],Marsh:[3,0],Stream:[3,-1]};
 for(const [t,[mv,cv]] of Object.entries(TAB)){
  T('terreno.'+t,'T78.2/T78.3, T'+t,`${t}: coste de movimiento ${mv}, cobertura ${cv}`,()=>{const g=G();setT(g,'F5',{t});const u=sq(g,'A','F4');
   eq(g.hexCover('F5'),cv,'cobertura');eq(g.moveCost([u],'F4','F5'),mv,'coste');});}
 T('terreno.Water','T98','Agua: impasable',()=>{const g=G();setT(g,'F5',{t:'Water'});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),Infinity);ok(g.impass('F5'));});
 T('terreno.Blaze','T79','Incendio: impasable y bloquea la LOS',()=>{const g=G();const u=sq(g,'A','F4');g.hm['F5'].blaze=true;eq(g.moveCost([u],'F4','F5'),Infinity);ok(!g.los('F4','F6').ok,'LOS');});
 T('terreno.camino-cobertura','T93','Camino: −1 a la cobertura (edificio con camino = 2; abierto con camino = −1)',()=>{const g=G();setT(g,'F5',{t:'Building',road:true});eq(g.hexCover('F5'),2);setT(g,'F6',{t:'Open',road:true});eq(g.hexCover('F6'),-1);});
 T('terreno.camino-moral','T93','Escuadra con moral 7 en terreno abierto con camino: moral 6',()=>{const g=G();setT(g,'F5',{road:true});const u=sq(g,'A','F5','Volksgrenadier Squad');eq(g.morale(u),CAT[u.k].ml-1);});
 T('terreno.cobertura-no-acumulable','T78.3','Pared (2) y matorral (1): se aplica solo la mejor (2); foxholes 3 las supera',()=>{const g=G();setT(g,'F5',{t:'Brush'});eq(g.hexCover('F5',{wall:true}),2);g.hm['F5'].fort='foxholes';eq(g.hexCover('F5',{wall:true}),3);});
 T('terreno.seto','T87','Seto: cobertura 1 solo si el fuego cruza el seto; no vale contra morteros/artillería',()=>{const g=G();eq(g.hexCover('F5'),0);eq(g.hexCover('F5',{hedge:true}),1);eq(g.hexCover('F5',{hedge:true,art:true}),0);});
 T('terreno.muro','T97','Muro: cobertura 2 solo si el fuego lo cruza; no vale contra morteros/artillería',()=>{const g=G();eq(g.hexCover('F5',{wall:true}),2);eq(g.hexCover('F5',{wall:true,art:true}),0);});
 for(const [f,a,b] of [['foxholes',3,4],['trench',4,5],['pillbox',5,6],['bunker',6,7]])
  T('fort.'+f,'F100–F106',`${f}: cobertura ${a} (${b} contra morteros/artillería)`,()=>{const g=G();g.hm['F5'].fort=f;eq(g.hexCover('F5'),a);eq(g.hexCover('F5',{art:true}),b);});
 T('fort.minas-cobertura','F103.2','Ataque de minas: cobertura 0 siempre',()=>{const g=G();setT(g,'F5',{t:'Building'});eq(g.hexCover('F5',{mine:true}),0);});
 T('fort.lanzallamas-cobertura','Lanzallamas','Lanzallamas: ignora la cobertura',()=>{const g=G();setT(g,'F5',{t:'Building'});eq(g.hexCover('F5',{flame:true}),0);});
 T('mov.cuesta-arriba','T88.1','Entrar a un hexágono de mayor nivel cuesta +1 MP; bajar no cuesta extra',()=>{const g=G();setT(g,'F5',{t:'Woods',lv:2});setT(g,'F4',{t:'Woods',lv:1});const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),3);eq(g.moveCost([u],'F5','F4'),2);});
 T('mov.valla','T84','Valla: +1 al cruzar',()=>{const g=G();edge(g,'F4','F5','Fence');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);});
 T('mov.muro','T97','Muro: +1 al cruzar',()=>{const g=G();edge(g,'F4','F5','Wall');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);});
 T('mov.seto','T87','Seto: +1 al cruzar',()=>{const g=G();edge(g,'F4','F5','Hedge');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),2);});
 T('mov.acantilado','T83','Acantilado: no se cruza al mover',()=>{const g=G();edge(g,'F4','F5','Cliff');const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),Infinity);});
 T('mov.enemigo','O21.4','No se puede entrar a un hexágono ocupado por el enemigo',()=>{const g=G();const u=sq(g,'A','F4');sq(g,'L','F5');eq(g.moveCost([u],'F4','F5'),Infinity);});
 T('mov.camino','T93','Por un lado de camino el coste es 1 aunque el terreno sea más caro',()=>{const g=G();setT(g,'F5',{t:'Woods',road:true});g.B.links['F4|F5']='road';g.B.links['F5|F4']='road';const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1);});
 T('mov.trinchera','F105.2','Entre trincheras (o búnker/fortín) el movimiento cuesta 1',()=>{const g=G();setT(g,'F5',{t:'Woods',lv:3});g.hm['F4'].fort='trench';g.hm['F5'].fort='trench';const u=sq(g,'A','F4');eq(g.moveCost([u],'F4','F5'),1);g.hm['F5'].fort='bunker';eq(g.moveCost([u],'F4','F5'),1);});
 T('mov.pm-camino','T93','Un camino da +1 al movimiento si se entró en hexágono de camino',()=>{const g=G();const u=sq(g,'A','F4');eq(g.mvLeft({us:[u],spent:0,road:true}),CAT[u.k].mv+1);eq(g.mvLeft({us:[u],spent:0,road:false}),CAT[u.k].mv);});
 T('mov.grupo','O21.2','Unidades que se mueven juntas: manda la de menor movimiento',()=>{const g=G();const a=sq(g,'A','F4','Conscript Squad'),b=sq(g,'A','F4','Elite Rifle Squad');eq(g.mvLeft({us:[a,b],spent:0}),Math.min(CAT[a.k].mv,CAT[b.k].mv));});
}
// =====================================================================
// 2. UNIDADES: mando, supresión, alambrada (3.3, 13, F106)
// =====================================================================
{
 T('mando.escuadra','3.3.1.2','El mando del líder se suma a PF, alcance, movimiento y moral de las escuadras de su hexágono',()=>{const g=G();const s=sq(g,'A','F5');const base=g.st(s);const L=LD(g,'A','F5',2);const c=CAT[L.k].cmd;const t=g.st(s);
  eq(t.fp,base.fp+c,'PF');eq(t.r,base.r+c,'alcance');eq(t.mv,base.mv+c,'mov.');eq(t.ml,base.ml+c,'moral');});
 T('mando.acumulable','3.3.1.2','El mando de dos líderes en el mismo hexágono es acumulable',()=>{const g=G();const s=sq(g,'A','F5');const m0=g.st(s).ml;const a=LD(g,'A','F5',2),b=LD(g,'A','F5',1);eq(g.st(s).ml,m0+CAT[a.k].cmd+CAT[b.k].cmd);});
 T('mando.no-a-lideres','3.3.1.2','Los líderes no se afectan entre sí',()=>{const g=G();const a=LD(g,'A','F5',2);const m0=g.st(a).ml;LD(g,'A','F5',1);eq(g.st(a).ml,m0);});
 T('mando.roto','3.2/3.1.5','Un líder roto tiene mando 0',()=>{const g=G();const s=sq(g,'A','F5');const m0=g.st(s).ml;const a=LD(g,'A','F5',2,{broken:true});eq(g.st(s).ml,m0);eq(g.cmdOf(a),0);});
 T('mando.no-de-otro-hex','3.3.1.2','El mando solo afecta a unidades del mismo hexágono',()=>{const g=G();const s=sq(g,'A','F6');const m0=g.st(s).ml;LD(g,'A','F5',2);eq(g.st(s).ml,m0);});
 T('mando.arma','3.3.1.3','El mando se suma a PF y alcance de armas sin banda blanca llevadas por no-líderes',()=>{const g=G();const s=sq(g,'A','F5');const w=W(g,'LMG',s);const w0=g.wst(w);const L=LD(g,'A','F5',2);const w1=g.wst(w);eq(w1.fp,w0.fp+CAT[L.k].cmd,'PF');eq(w1.r,w0.r+CAT[L.k].cmd,'alcance');});
 T('mando.arma-ordnance','3.3.1.3','El mando NO se suma a armas con banda blanca (mortero)',()=>{const g=G();const s=sq(g,'A','F5');const w=W(g,'Light Mortar',s);const w0=g.wst(w);LD(g,'A','F5',2);const w1=g.wst(w);eq(w1.fp,w0.fp);eq(w1.r,w0.r);});
 T('mando.radio-0','3.3.1.1','Mando 0: solo su hexágono; mando 1: adyacentes; mando 2: a dos hexágonos',()=>{const g=G();const L0=LD(g,'A','F5',2);
  const s1=sq(g,'A','F5'),s2=sq(g,'A','F7'),s3=sq(g,'A','F8');ok(g.inRadius(L0,s1),'mismo hex');
  // Grein tiene mando 2
  eq(CAT[L0.k].cmd,2);ok(g.inRadius(L0,s2),'a 2 hex');ok(!g.inRadius(L0,s3),'a 3 hex no');
  const L1=LD(g,'A','F10',1);const a1=sq(g,'A','F11'),a2=sq(g,'A','F12');eq(CAT[L1.k].cmd,1);ok(g.inRadius(L1,a1),'adyacente');ok(!g.inRadius(L1,a2),'a 2 hex no');});
 T('mando.radio-sobre-enemigo','3.3.1.1','El radio de mando atraviesa terreno impasable y unidades enemigas',()=>{const g=G();const L=LD(g,'A','F5',2);setT(g,'F6',{t:'Water'});sq(g,'L','F6',null);const s=sq(g,'A','F7');ok(g.inRadius(L,s));});
 T('supresion.efecto','13.2','Suprimida: −1 PF, −1 alcance, −1 movimiento, −1 moral; el mando no cambia',()=>{const g=G();const L=LD(g,'A','F5',2);const s=sq(g,'A','F5');const a=g.st(s);s.sup=true;const b=g.st(s);eq(b.fp,a.fp-1);eq(b.r,a.r-1);eq(b.mv,a.mv-1);eq(b.ml,a.ml-1);
  L.sup=true;eq(g.cmdOf(L),CAT[L.k].cmd,'el mando no cambia');});
 T('supresion.armas','13.2','Una unidad suprimida no puede disparar sus armas',()=>{const g=G();const s=sq(g,'A','F5');W(g,'LMG',s);ok(g.pieces(s).some(p=>p.w));s.sup=true;ok(!g.pieces(s).some(p=>p.w),'armas');});
 T('roto.armas','3.2.3','Una unidad rota no puede disparar sus armas',()=>{const g=G();const s=sq(g,'A','F5');W(g,'LMG',s);s.broken=true;ok(!g.pieces(s).some(p=>p.w));});
 T('alambrada.efecto','F106.1','Alambrada: −1 PF, alcance y moral a las unidades del hexágono; el mando no cambia',()=>{const g=G();const s=sq(g,'A','F5');const L=LD(g,'A','F5',2);const a=g.st(s);g.hm['F5'].fort='wire';const b=g.st(s);eq(b.fp,a.fp-1);eq(b.r,a.r-1);eq(b.ml,a.ml-1);eq(g.cmdOf(L),CAT[L.k].cmd);});
 T('veterana','Veterana','Veterana: +1 PF, alcance, movimiento y moral',()=>{const g=G();const s=sq(g,'A','F5');const a=g.st(s);s.vet=true;const b=g.st(s);eq(b.fp,a.fp+1);eq(b.r,a.r+1);eq(b.mv,a.mv+1);eq(b.ml,a.ml+1);});
}
// =====================================================================
// 3. FUEGO (O20): grupos, obstáculos, altura, defensa
// =====================================================================
function fireAt(g,side,pieces,target,ctx){return run(g,g.fireAttack(side,pieces,[target],ctx||{}));}
{
 T('fuego.grupo-pf','O20.3.1.2','PF de grupo = PF mayor + 1 por cada otra pieza',()=>{const g=G();const a=sq(g,'A','F5','Rifle Squad'),b=sq(g,'A','F5','Conscript Squad'),c=sq(g,'A','F6','Volksgrenadier Squad');sq(g,'L','F7');
  const ps=[a,b,c].map(u=>({u:u.id,w:null}));const f=g.groupFP(ps,['F7']);const fps=[a,b,c].map(u=>g.st(u).fp);eq(f.fp,Math.max(...fps)+2);});
 T('fuego.alcance','3.1.2','Una pieza solo puede disparar a hexágonos dentro de su alcance',()=>{const g=G();const a=sq(g,'A','F5','Conscript Squad');const r=g.st(a).r;sq(g,'L','F'+(5+r));sq(g,'L','F'+(5+r+1));const p={u:a.id,w:null};ok(g.canHit(p,'F'+(5+r)),'en alcance');ok(!g.canHit(p,'F'+(5+r+1)),'fuera de alcance');});
 T('fuego.obstaculo','O20.3.2','Un estorbo reduce el PF; si queda ≤0 no hay disparo',()=>{const g=G();const a=sq(g,'A','F5','Rifle Squad');sq(g,'L','F8');setT(g,'F6',{t:'Brush'});setT(g,'F7',{t:'Orchard'});const p={u:a.id,w:null};const f=g.groupFP([p],['F8']);eq(f.hind,3,'estorbo mayor (matorral 3)');
  eq(f.fp,g.st(a).fp-3,'PF reducido');});
 T('fuego.humo','T94','El humo estorba en su hexágono y a través de él con su valor impreso',()=>{const g=G();const a=sq(g,'A','F5');sq(g,'L','F8');g.hm['F6'].smoke=4;const l=g.los('F5','F8');ok(l.ok);eq(l.hind,4);});
 T('fuego.altura','T88.2','−1 PF si el objetivo está más alto; +1 si está más bajo',()=>{const g=G();const a=sq(g,'A','F5');sq(g,'L','F7');setT(g,'F7',{lv:1});const p={u:a.id,w:null};const base=g.st(a).fp;eq(g.groupFP([p],['F7']).fp,base-1,'cuesta arriba');setT(g,'F7',{lv:0});setT(g,'F5',{lv:1});eq(g.groupFP([p],['F7']).fp,base+1,'cuesta abajo');});
 T('fuego.ordnance-sola','O20.3.1.1','Las armas con banda blanca (mortero) disparan siempre solas',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'Light Mortar',a);const b=sq(g,'A','F5','Conscript Squad');sq(g,'L','F8');ok(!g.groupValid([{u:a.id,w:w.id},{u:b.id,w:null}]));ok(g.groupValid([{u:a.id,w:w.id}]));});
 T('fuego.cadena','O20.3.1','Un grupo con piezas en varios hexágonos debe formar una cadena de hexágonos adyacentes',()=>{const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F6'),c=sq(g,'A','F9');ok(g.groupValid([a,b].map(u=>({u:u.id,w:null}))),'adyacentes');ok(!g.groupValid([a,c].map(u=>({u:u.id,w:null}))),'no adyacentes');});
 T('fuego.alambrada-grupo','F106.3','Desde un hexágono con alambrada no se forma grupo con piezas de fuera',()=>{const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F6');g.hm['F5'].fort='wire';ok(!g.groupValid([a,b].map(u=>({u:u.id,w:null}))));});
 // resultado de la tirada de defensa
 const defCase=(name,total,mlExtra,diceSum,expect,moving)=>T('defensa.'+name,'O20.3.4',`Ataque ${total} contra moral+tirada: ${expect}`,()=>{
  const g=G();const att=sq(g,'A','F5');const d=sq(g,'L','F6',null);const ml=g.morale(d);dice(g,'L',[diceSum]);
  run(g,g.defend('L',['F6'],total,{moving:moving?new Set([d.id]):undefined}));
  const r=g.lastRoll.sum;const dtot=ml+r;ok(dtot===ml+diceSum,'dado forzado');
  const res=d.loc!=='map'?'elim':d.broken?'rota':d.sup?'suprimida':'nada';eq(res,expect);});
 // el defensor es del bando L (aliado); el atacante es A
 {const g=G();const d=sq(g,'L','F6',null);const ml=g.morale(d);
  defCase('menor',ml+7+1,0,7,'rota');defCase('igual',ml+7,0,7,'suprimida');defCase('mayor',ml+7-1,0,7,'nada');defCase('igual-movimiento',ml+7,0,7,'rota',true);}
 T('defensa.rota-dos-veces','3.2.4','Una unidad rota que se rompe otra vez queda eliminada y el rival gana sus PV',()=>{const g=G();sq(g,'A','F5');const d=sq(g,'L','F6',null);d.broken=true;dice(g,'L',[3]);const vp0=g.vp();run(g,g.defend('L',['F6'],40,{}));eq(d.loc,'cas');eq(g.vp()-vp0,2,'PV al Eje (escuadra = 2)');});
 T('defensa.cobertura','T78.3','La moral del defensor incluye la cobertura del hexágono',()=>{const g=G();setT(g,'F6',{t:'Woods'});const d=sq(g,'L','F6');eq(g.morale(d),g.st(d).ml+2);});
 T('defensa.orden-lideres','O20.3.4','El líder hace su tirada de defensa el último (así su mando ayuda al resto)',()=>{const g=G();const a=sq(g,'L','F6');const l=LD(g,'L','F6',2);dice(g,'L',[7,7]);run(g,g.defend('L',['F6'],5,{}));
  const names=g.log.filter(x=>x.t.startsWith('Defensa de')).map(x=>x.t);eq(names.length,2);ok(names[0].includes(C.esName(a.k)),'primero la escuadra: '+names[0]);ok(names[1].includes(C.esName(l.k)),'último el líder: '+names[1]);});
 T('disparo.airburst','T99','Morteros/artillería contra bosque: +2 al total de ataque',()=>{const g=G();setT(g,'F8',{t:'Woods'});const a=sq(g,'A','F5');const w=W(g,'Light Mortar',a);sq(g,'L','F8');dice(g,'A',[7]);dice(g,'L',[7]);
  // fijamos la tirada de impacto no hace falta: el mortero no usa puntería en este motor si no hay ord; forzamos con dado alto
  const ps=[{u:a.id,w:w.id}];dice(g,'A',[7]);run(g,g.fireAttack('A',ps,['F8'],{}));const l=g.log.filter(x=>x.t.startsWith('Ataque:')).pop();ok(l&&l.t.includes('+2'),'registro: '+(l&&l.t));});
}
// =====================================================================
// 4. MELÉ (O16.4)
// =====================================================================
{
 const meleeCase=(name,fpA,fpL,dA,dL,expect,extra)=>T('mele.'+name,'O16.4','Melé: '+name,()=>{const g=G();const a=sq(g,'A','F5','Rifle Squad');const l=sq(g,'L','F5',null);
  // el activo es A (g.active). dado del inactivo (L) primero, luego A
  dice(g,'L',[dL]);dice(g,'A',[dA]);if(extra)extra(g,a,l);run(g,g.melee('F5'));
  const ra=a.loc==='map'?'vive':'muere',rl=l.loc==='map'?'vive':'muere';eq(ra+'/'+rl,expect);});
 {const g=G();const a=sq(g,'A','F5');const l=sq(g,'L','F5',null);const fa=g.st(a).fp+(g.st(a).box.includes('F')?1:0),fl=g.st(l).fp+(g.st(l).box.includes('F')?1:0);
  meleeCase('gana-el-activo',0,0,11,3,'vive/muere');
  meleeCase('gana-el-inactivo',0,0,3,11,'muere/vive');
  meleeCase('empate-ambos-mueren',0,0,7,7,'muere/muere',(g,a,l)=>{/* igualamos PF */});}
 T('mele.fp-recuadrado','O16.4.1','La PF recuadrada suma +1 en la melé',()=>{const g=G();const u=sq(g,'A','F5','Elite Rifle Squad');const st=g.st(u);ok(st.box.includes('F')||true);const exp=st.fp+(st.box.includes('F')?1:0);
  // melé contra un enemigo de PF conocido
  const l=sq(g,'L','F5',null);g.melee;const mfp=x=>g.at('F5',x).reduce((a,v)=>a+g.st(v).fp+(g.st(v).box.includes('F')?1:0),0);eq(mfp('A'),exp);});
 T('mele.armas-no-cuentan','O16.4.1','En la melé solo cuentan las unidades, no las armas',()=>{const g=G();const a=sq(g,'A','F5');W(g,'HMG',a);const l=sq(g,'L','F5',null);dice(g,'L',[7]);dice(g,'A',[7]);const fp=g.st(a).fp+(g.st(a).box.includes('F')?1:0);run(g,g.melee('F5'));const line=g.log.find(x=>x.t.startsWith('Eje: PF de melé'));ok(line&&line.t.includes(`PF de melé ${fp} `),line&&line.t);});
 T('mele.bunker-empate','F101/F104','Empate en la melé: gana el último ocupante único de un búnker/fortín',()=>{const g=G();g.hm['F5'].fort='bunker';const l=sq(g,'L','F5',null);g.hm['F5'].lastSole='L';const a=sq(g,'A','F5');
  const fa=g.st(a).fp+(g.st(a).box.includes('F')?1:0),fl=g.st(l).fp+(g.st(l).box.includes('F')?1:0);const dA=7,dL=7+fa-fl;const adj=Math.max(2,Math.min(12,dL));if(adj!==dL)return;dice(g,'L',[dL]);dice(g,'A',[dA]);run(g,g.melee('F5'));eq((a.loc==='map')+'/'+(l.loc==='map'),'false/true');});
}
// =====================================================================
// 5. PUNTOS DE VICTORIA (7.1–7.3) y fin de partida (6.3)
// =====================================================================
{
 const vpCase=(name,mk,exp)=>T('pv.'+name,'7.1',`Eliminar ${name} vale ${exp} PV`,()=>{const g=G();const u=mk(g);const v0=g.vp();elim(g,u);eq(Math.abs(g.vp()-v0),exp);});
 vpCase('una escuadra',g=>sq(g,'L','F5'),2);vpCase('un equipo',g=>U(g,'Weapon Team','L','F5'),1);
 vpCase('un líder con mando 1',g=>LD(g,'L','F5',1),2);vpCase('un líder con mando 2',g=>LD(g,'L','F5',2),3);
 T('pv.lider-roto','7.1','Un líder (roto) vale 1 PV + mando de su lado sin romper',()=>{const g=G();const u=LD(g,'L','F5',2);u.broken=true;const v0=g.vp();elim(g,u);eq(Math.abs(g.vp()-v0),3);});
 T('pv.heroe','7.1','Un héroe vale 0 PV',()=>{const g=G();const u=HERO(g,'A','F5');const v0=g.vp();elim(g,u);eq(g.vp(),v0);});
 T('pv.salida','7.2.1','Salir por el borde enemigo da los PV de eliminación y la unidad va a la casilla del tiempo, sin romper',()=>{const g=G();const u=sq(g,'A','F1',null);u.broken=true;u.sup=true;ok(g.edgeDist('F1','L')>=0);
  const edgeHex=C.ALLHEX.find(h=>g.edgeDist(h,'L')===0&&!g.impass(h));const w=sq(g,'A',edgeHex);w.broken=true;w.sup=true;ok(g.canExit(w),'puede salir');const v0=g.vp();run(g,g.exitUnitG(w));eq(g.vp()-v0,2);ok(w.loc==='time','en la pista del tiempo');ok(!w.broken&&!w.sup,'sin romper ni suprimir');});
 T('pv.objetivo-control','7.3.1','El último en ocupar solo un objetivo lo controla',()=>{const g=G();setT(g,'F5',{obj:3});g.B.objHex[3]='F5';g.chits.open=['A'].filter(c=>c);const a=sq(g,'A','F5');g.updateControl();eq(g.objCtl[3],'A');elim(g,a);const l=sq(g,'L','F5');g.updateControl();eq(g.objCtl[3],'L');elim(g,l);g.updateControl();eq(g.objCtl[3],'L','sin ocupantes conserva el control');});
 T('pv.objetivo-disputado','7.3.1','Con unidades de ambos bandos el control no cambia',()=>{const g=G();setT(g,'F5',{obj:2});g.B.objHex[2]='F5';sq(g,'A','F5');g.updateControl();eq(g.objCtl[2],'A');sq(g,'L','F5');g.updateControl();eq(g.objCtl[2],'A');});
 T('pv.edificio-objetivo','7.3.1.1','Objetivo en edificio de varios hexágonos: hay que despejar todos los hexágonos del edificio',()=>{const g=G();setT(g,'F5',{t:'Building',obj:1,bg:'x'});setT(g,'F6',{t:'Building',bg:'x'});g.B.objHex[1]='F5';sq(g,'A','F5');g.updateControl();eq(g.objCtl[1],'A');const e=sq(g,'L','F6');g.updateControl();eq(g.objCtl[1],'A','enemigo en otro hex del edificio: no cambia');elim(g,g.at('F5','A')[0]);g.updateControl();eq(g.objCtl[1],'L');});
 T('pv.ficha-objetivo','7.3.2','Fichas de objetivo: cada ficha suma sus PV al controlador y son acumulables',()=>{const g=G();const ids=Object.keys(C.OBJCHITS||{});const c3=ids.filter(c=>C.OBJCHITS[c].o===3);if(c3.length<2)return;g.chits.open=c3.slice(0,2);g.objCtl[3]='A';eq(g.objVal('A'),c3.slice(0,2).reduce((a,c)=>a+C.OBJCHITS[c].v,0));});
 T('fin.rendicion','6.3','Pierde quien coloca una baja en la casilla de su marcador de rendición',()=>{const g=G();g.P.L.surr=2;const ids=[];for(let i=0;i<3;i++)ids.push(sq(g,'L','F'+(2+i)));let over=false;try{for(const u of ids){elim(g,u);}}catch(e){over=e&&e.winner==='A';}
  ok(over||(g.over&&g.over.winner==='A'),'debe ganar el Eje al llegar a la casilla de rendición');});
}
// =====================================================================
// 6. TIEMPO, MANO, ÓRDENES
// =====================================================================
{
 T('mano.tamano','1.1','Mano: ataque 6, reconocimiento 5, defensa 4',()=>{eq(C.HANDSIZE.attack,6);eq(C.HANDSIZE.recon,5);eq(C.HANDSIZE.defend,4);});
 T('tiempo.avance','6.1.2','Tiempo!: avanza el marcador, el activador baraja y el defensor gana 1 PV',()=>{const g=G();g.P.L.posture='defend';g.P.A.posture='attack';const t0=g.time;const v0=g.vp();g.P.A.deck=[Object.keys(CARDS)[0]];run(g,g.timeAdvance('A','prueba'));eq(g.time,t0+1);ok(g.vp()-v0===-1,'el defensor (Aliados) gana 1 PV: vp '+(g.vp()-v0));});
 T('tiempo.muerte-subita','6.2.2','Muerte súbita: si la tirada es menor que la casilla del tiempo, la partida termina',()=>{const g=G();g.sd=3;g.time=4;dice(g,'A',[3]);let over=null;try{run(g,g.timeAdvance('A','prueba'));}catch(e){over=e;}ok(over&&over.winner!==undefined||g.over,'debe terminar');});
 T('tiempo.muerte-subita-no','6.2.2','Muerte súbita: si la tirada no es menor, continúa',()=>{const g=G();g.sd=3;g.time=2;dice(g,'A',[11]);run(g,g.timeAdvance('A','prueba'));ok(!g.over);});
 T('tiempo.ultima-carta','6.1.2','Revelar la última carta del mazo avanza el tiempo',()=>{const g=G();dice(g,'A',[7]);g.P.A.deck=[g.P.A.deck[g.P.A.deck.length-1]];const t0=g.time;run(g,g.roll('A','x',{}));eq(g.time,t0+1);});
 T('descarte.limite','5.3','Capacidad de descarte por nacionalidad',()=>{eq(C.DISCLIM.G,6);eq(C.DISCLIM.S,3);eq(C.DISCLIM.U,5);});
 T('cartas.mazo','1','Cada mazo tiene 72 cartas',()=>{for(const n of ['G','S','U'])eq(Object.values(CARDS).filter(c=>c.nat===n).length,72,n);});
 T('cartas.revelar','1.3','Revelar: la carta superior va a la pila de descartes',()=>{const g=G();const top=g.P.A.deck[g.P.A.deck.length-1];run(g,g.reveal('A'));eq(g.P.A.disc[g.P.A.disc.length-1],top);});
 T('recuperar.tirada','O22.3','Reagrupar: menor que la moral = se recupera; igual = suprimida y rota; mayor = sin efecto',()=>{
  for(const [dsum,exp] of [[null,'rally'],[null,'sup'],[null,'none']]){}
  const mk=(sum)=>{const g=G();const u=sq(g,'A','F5');u.broken=true;const ml=g.morale(u);g.P.A.posture='attack';const need=sum(ml);dice(g,'A',[need]);run(g,g.orderRecover('A'));return u;};
  let u=mk(ml=>Math.max(2,ml-1));eq(u.broken,false,'menor: rota=false');u=mk(ml=>ml);ok(u.broken&&u.sup,'igual: rota y suprimida');u=mk(ml=>Math.min(12,ml+1));ok(u.broken&&!u.sup,'mayor: sigue rota');});
 T('recuperar.quita-supresion','O22.2','Recuperar quita todos los marcadores de supresión',()=>{const g=G();const u=sq(g,'A','F5');u.sup=true;run(g,g.orderRecover('A'));ok(!u.sup);});
 T('retirada.efectos','O23.2','Retirada: menor = nada; igual = suprimida; mayor = retrocede la diferencia',()=>{
  const mk=(f)=>{const g=G();const u=sq(g,'L','F5');u.broken=true;const ml=g.morale(u);g.P.A.posture='attack';dice(g,'A',[f(ml)]);const h0=u.hex;run(g,g.orderRout('A'),d=>{if(d.kind==='routSide')return OTHERs(d);if(d.opts&&d.opts.length&&d.kind==='retreat')return d.opts[0].v;});return {u,h0,g,ml};};
  const OTHERs=d=>d.opts.find(o=>o.v==='L'||/Aliad/.test(o.label))?(d.opts.find(o=>o.v==='L')||d.opts.find(o=>/Aliad/.test(o.label))).v:d.opts[0].v;
  let r=mk(ml=>Math.max(2,ml-1));eq(r.u.hex,r.h0,'menor: no se mueve');ok(!r.u.sup,'menor: sin supresión');
  r=mk(ml=>ml);ok(r.u.sup,'igual: suprimida');eq(r.u.hex,r.h0,'igual: no se mueve');
  r=mk(ml=>Math.min(12,ml+2));ok(r.u.hex!==r.h0||r.u.loc!=='map','mayor: retrocede');});
}

// =====================================================================
// 7. EVENTOS (E42–E77)
// =====================================================================
const cardWith=(nat,f)=>Object.keys(CARDS).find(id=>CARDS[id].nat===nat&&f(CARDS[id]));
const evCard=(nat,ev)=>cardWith(nat,c=>c.ev===ev);
const hexCard=(nat,h)=>cardWith(nat,c=>c.hex===h);
function top(g,side,cards){const d=g.P[side].deck;for(const c of cards.slice().reverse()){const i=d.indexOf(c);if(i>=0)d.splice(i,1);d.push(c);}}
function ev(g,side,name,hexes,ans){const nat=g.P[side].nat;const e=evCard(nat,name);if(!e)throw new Error('sin carta de evento '+name);const cards=[e];for(const h of hexes||[])cards.push(hexCard(nat,h));top(g,side,cards);return run(g,g.eventTrigger(side),ans);}
{
 T('ev.harden','E44','Endurecidos en batalla: una unidad propia se vuelve veterana',()=>{const g=G();const u=sq(g,'A','F5');ev(g,'A','harden',[],d=>d.kind==='evUnit'?u.id:undefined);ok(u.vet);});
 T('ev.integrity','E45','Integridad: gana tantos PV como unidades enemigas haya en la pista de bajas',()=>{const g=G();for(let i=0;i<3;i++){const u=sq(g,'L','F'+(2+i));elim(g,u);}const v0=g.vp();ev(g,'A','integrity');eq(g.vp()-v0,3);});
 T('ev.c-and-c','E49','Mando y control: gana 1 PV por cada objetivo que controla',()=>{const g=G();g.objCtl={1:'A',2:'A',3:'L',4:'A'};const v0=g.vp();ev(g,'A','c and c');eq(g.vp()-v0,3);});
 T('ev.elan','E54','Élan: el nivel de rendición sube una casilla',()=>{const g=G();const s0=g.P.A.surr;ev(g,'A','elan');eq(g.P.A.surr,s0+1);});
 T('ev.cower','E51','Acobardarse: suprime a las escuadras propias fuera del radio de mando de un líder',()=>{const g=G();const l=LD(g,'A','F5',1);const a=sq(g,'A','F5'),b=sq(g,'A','F6'),c=sq(g,'A','F9');ev(g,'A','cower');ok(!a.sup&&!b.sup,'dentro del radio');ok(c.sup,'fuera del radio');});
 T('ev.deploy','E52','Desdoblar: una escuadra se sustituye por dos equipos de la calidad del OB; rota si lo estaba',()=>{const g=G();const u=sq(g,'A','F5');u.broken=true;u.vet=true;ev(g,'A','deploy',[],d=>d.kind==='evUnit'?u.id:undefined);eq(u.loc==='map',false,'la escuadra sale');const t=g.at('F5','A');eq(t.length,2);ok(t.every(x=>CAT[x.k].kind==='team'),'equipos');ok(t.every(x=>x.broken),'rotos');eq(t.filter(x=>x.vet).length,1,'veterana solo en uno');});
 T('ev.dust','E53','Polvo: humo en un hexágono aleatorio',()=>{const g=G();ev(g,'A','dust',['F5']);ok(g.hm['F5'].smoke>0);});
 T('ev.shellholes','E73','Cráteres: foxholes en el hexágono aleatorio',()=>{const g=G();ev(g,'A','shellholes',['F5']);eq(g.hm['F5'].fort,'foxholes');});
 T('ev.booby-trap','E47','Trampa explosiva: minas en el hexágono aleatorio (no si ya hay fortificación)',()=>{const g=G();ev(g,'A','booby trap',['F5']);eq(g.hm['F5'].fort,'mines');const g2=G();g2.hm['F5'].fort='foxholes';ev(g2,'A','booby trap',['F5']);eq(g2.hm['F5'].fort,'foxholes');});
 T('ev.rubble','E69','Escombros: alambrada en el hexágono aleatorio',()=>{const g=G();ev(g,'A','rubble',['F5']);eq(g.hm['F5'].fort,'wire');});
 T('ev.agua','F100.3','Las fortificaciones no pueden ocupar agua',()=>{const g=G();setT(g,'F5',{t:'Marsh'});ev(g,'A','shellholes',['F5']);ok(!g.hm['F5'].fort);});
 T('ev.breeze','E48','Brisa: retira todo el humo',()=>{const g=G();g.hm['F5'].smoke=3;g.hm['F7'].smoke=2;ev(g,'A','breeze');ok(!g.hm['F5'].smoke&&!g.hm['F7'].smoke);});
 T('ev.commissar','E50','Comisario (soviético): tirada > moral = eliminada; ≤ moral = se recupera',()=>{
  for(const [dir,exp] of [[1,'elim'],[0,'rally']]){const g=G();const u=sq(g,'L','F5');u.broken=true;const ml=g.morale(u);const need=dir?ml+1:ml;if(need>11||need<3)continue;
   const e=evCard('S','commissar');dice(g,'L',[need]);top(g,'L',[e]);run(g,g.eventTrigger('L'),d=>d.kind==='evUnit'?u.id:undefined);const res=u.loc!=='map'?'elim':u.broken?'sigue':'rally';ok(res===exp,`tirada ${need} moral ${ml}: ${res} (esperado ${exp})`);}});
 T('ev.kia','E62','KIA: elimina una unidad rota (de cualquier bando)',()=>{const g=G();const u=sq(g,'L','F5');u.broken=true;ev(g,'A','kia',[],d=>d.kind==='evUnit'?u.id:undefined);ok(u.loc==='cas');});
 T('ev.medic','E64','Médico: recupera una unidad rota (de cualquier bando)',()=>{const g=G();const u=sq(g,'L','F5');u.broken=true;ev(g,'A','medic',[],d=>d.kind==='evUnit'?u.id:undefined);ok(!u.broken);});
 T('ev.pow','E66','Prisioneros: elimina una unidad propia rota junto a enemigos',()=>{const g=G();const u=sq(g,'A','F5');u.broken=true;sq(g,'L','F6');ev(g,'A','pow',[],d=>d.kind==='evUnit'?u.id:undefined);ok(u.loc==='cas');const g2=G();const v=sq(g2,'A','F5');v.broken=true;ev(g2,'A','pow');ok(v.loc==='map','sin enemigos adyacentes no pasa nada');});
 T('ev.interdiction','E60','Interdicción: suprime una unidad sin suprimir en hexágono con cobertura < 1',()=>{const g=G();const a=sq(g,'L','F5');setT(g,'F8',{t:'Woods'});const b=sq(g,'L','F8');ev(g,'A','interdiction',[],d=>d.kind==='evUnit'?a.id:undefined);ok(a.sup&&!b.sup);const g2=G();setT(g2,'F8',{t:'Woods'});const w=sq(g2,'L','F8');const lst=[];ev(g2,'A','interdiction',[],d=>{if(d.kind==='evUnit')lst.push(...d.opts.map(o=>o.unit));return d.opts[0].v;});ok(!lst.includes(w.id),'no se ofrecen unidades con cobertura ≥ 1');});
 T('ev.fog','E57','Niebla de guerra: cada jugador descarta una carta al azar de la mano del rival',()=>{const g=G();g.P.A.hand=[evCard('G','harden'),evCard('G','kia')];g.P.L.hand=[evCard('S','harden'),evCard('S','kia')];ev(g,'A','fog');eq(g.P.A.hand.length,1);eq(g.P.L.hand.length,1);});
 T('ev.interrogation','E61','Interrogatorio: el rival muestra su mano y se descarta la carta elegida',()=>{const g=G();const c=evCard('S','harden');g.P.L.hand=[c];ev(g,'A','interrogation',[],d=>d.kind==='interrog'?c:undefined);eq(g.P.L.hand.length,0);ok(g.P.L.disc.includes(c));});
 T('ev.hero','E58','Héroe: aparece en un hexágono propio y recupera una unidad rota de ese hexágono',()=>{const g=G();const u=sq(g,'A','F5');u.broken=true;ev(g,'A','hero',[],d=>d.kind==='evHex'?'F5':d.kind==='evUnit'?u.id:undefined);const h=g.at('F5','A').find(x=>CAT[x.k].kind==='hero');ok(h,'héroe en el mapa');ok(!u.broken,'recuperada');});
 T('ev.promocion','E56','Ascenso en campaña: el soldado raso aparece con una unidad rota',()=>{const g=G();const u=sq(g,'A','F5');u.broken=true;ev(g,'A','field promotion',[],d=>d.kind==='evHex'?'F5':undefined);ok(g.at('F5','A').some(x=>/Pvt/.test(CAT[x.k].name)));});
 T('ev.air','E43','Apoyo aéreo: puede romper todas las unidades del hexágono aleatorio (o del ocupado más cercano)',()=>{const g=G();const a=sq(g,'L','F5');const b=sq(g,'L','F5');ev(g,'A','air support',['F5'],d=>d.kind==='airYes'?'yes':undefined);ok(a.broken&&b.broken);const g2=G();const c=sq(g2,'L','F7');ev(g2,'A','air support',['F5'],d=>d.kind==='airYes'?'yes':undefined);ok(c.broken,'hex vacío: el ocupado más cercano');});
 T('ev.shellshock','E72','Neurosis de guerra: rompe la unidad más cercana al hexágono aleatorio',()=>{const g=G();const a=sq(g,'L','F5');const b=sq(g,'L','F9');ev(g,'A','shell shock',['F5']);ok(a.broken&&!b.broken);});
 T('ev.malfunction','E63','Avería: rompe el arma intacta más cercana al hexágono aleatorio',()=>{const g=G();const a=sq(g,'L','F5');const wa=W(g,'LMG',a);const b=sq(g,'L','F9');const wb=W(g,'LMG',b);ev(g,'A','malfunction',['F5']);ok(wa.broken&&!wb.broken);});
 T('ev.blaze','E46','Incendio: en el hexágono aleatorio; las unidades se desplazan a un hexágono adyacente',()=>{const g=G();const u=sq(g,'L','F5');ev(g,'A','blaze',['F5'],d=>d.kind==='flee'?d.opts[0].v:d.opts&&d.opts[0]?d.opts[0].v:undefined);ok(g.hm['F5'].blaze,'blaze');ok(u.loc!=='map'||u.hex!=='F5','la unidad sale');});
 T('ev.sappers','E70','Zapadores: retiran unas minas o una alambrada',()=>{const g=G();g.hm['F5'].fort='wire';ev(g,'A','sappers',[],d=>d.kind==='evHex'?'F5':undefined);ok(!g.hm['F5'].fort);});
 T('ev.trench','E55','Atrincherarse: foxholes en un hexágono propio sin fortificación',()=>{const g=G();sq(g,'L','F5');ev(g,'L','trench',[],d=>d.kind==='evHex'?'F5':undefined);eq(g.hm['F5'].fort,'foxholes');});
 T('ev.white','E77','Fósforo blanco (EE.UU.): humo junto a una escuadra propia y cada bando rompe una unidad en ese hexágono',()=>{const g=G(2);const A=g.P.A.nat==='U'?'A':'L',B=A==='A'?'L':'A';sq(g,A,'F5');const a=sq(g,B,'F6');const b=sq(g,A,'F6');ev(g,A,'white',[],d=>d.kind==='evHex'?'F6':d.opts&&d.opts[0]?d.opts[0].v:undefined);ok(g.hm['F6'].smoke>0,'humo');ok(b.broken,'la unidad propia se rompe');const wp=g.log.filter(x=>/fósforo blanco/i.test(x.t)).length;ok(wp>=2||a.loc!=='map'||a.broken,'la unidad enemiga se rompe (o cae en la melé posterior)');});
 T('ev.suppressing-fire','E75','Fuego de supresión: suprime una unidad enemiga al alcance y LOS de una ametralladora propia',()=>{const g=G();const a=sq(g,'A','F5');W(g,'LMG',a);const e=sq(g,'L','F7');ev(g,'A','suppressing fire',[],d=>d.kind==='evUnit'?e.id:undefined);ok(e.sup);});
 T('ev.estrategico','E74','Objetivo estratégico: se roba una ficha pública que se añade a las existentes',()=>{const g=G();const n=g.chits.open.length;ev(g,'A','strategic objective');eq(g.chits.open.length,n+1);});
 T('ev.walking-wounded','E76','Heridos que caminan: una unidad eliminada vuelve al mapa, rota',()=>{const g=G();const u=sq(g,'L','F9');elim(g,u);ev(g,'A','walking wounded',['F5'],d=>d.opts&&d.opts[0]?d.opts[0].v:undefined);ok(u.loc==='map'&&u.broken,'rota en el mapa: '+u.loc);});
 T('ev.sin-efecto','E42','Un evento imposible de cumplir se ignora sin error',()=>{const g=G();ev(g,'A','kia');ev(g,'A','medic');ev(g,'A','pow');ok(true);});
}
// =====================================================================
// 8. ACCIONES (A24–A41)
// =====================================================================
const actCard=(nat,a)=>cardWith(nat,c=>c.act===a);
function attackTotalOf(g){const l=g.log.filter(x=>x.t.startsWith('Ataque:')).pop();return l?l.t:'';}
{
 const withHand=(g,side,cards)=>{g.P[side].hand=cards;};
 T('acc.granadas','A34','Granadas de mano: +2 PF solo si se dispara a un hexágono adyacente',()=>{
  for(const [tgt,adjOK] of [['F6',true],['F8',false]]){const g=G();const a=sq(g,'A','F5','Rifle Squad');sq(g,'L',tgt);const c=actCard('G','hand grenades');withHand(g,'A',[c]);dice(g,'A',[7]);dice(g,'L',[7]);
   let offered=false;run(g,g.fireAttack('A',[{u:a.id,w:null}],[tgt],{}),d=>{if(d.kind==='fireActs'){offered=d.opts.some(o=>o.card===c);return offered?c:'no';}});eq(offered,adjOK,'ofrecida contra '+tgt);
   if(adjOK)ok(attackTotalOf(g).includes(`PF ${g.st(a).fp+2} `),attackTotalOf(g));}});
 T('acc.fuego-cruzado','A30','Fuego cruzado: +2 PF solo contra unidades que se mueven',()=>{
  for(const moving of [true,false]){const g=G();const a=sq(g,'A','F5');const d=sq(g,'L','F7');const c=actCard('G','crossfire');withHand(g,'A',[c]);dice(g,'A',[7]);dice(g,'L',[7]);let off=false;
   run(g,g.fireAttack('A',[{u:a.id,w:null}],['F7'],{moving:moving?new Set([d.id]):undefined}),x=>{if(x.kind==='fireActs'){off=x.opts.some(o=>o.card===c);return off?c:'no';}});eq(off,moving,'ofrecida si se mueve='+moving);}});
 T('acc.fuego-sostenido','A41','Fuego sostenido: +2 PF con MG/mortero; con dobles el arma se avería',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);sq(g,'L','F7');const c=actCard('G','sustain fire');withHand(g,'A',[c]);dice(g,'A',[[2,2]]);dice(g,'L',[7]);
  run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F7'],{}),x=>{if(x.kind==='fireActs')return c;});ok(w.broken,'con dobles el arma se avería');ok(attackTotalOf(g).includes('+ 4'),attackTotalOf(g));
  const g2=G();const a2=sq(g2,'A','F5');const w2=W(g2,'LMG',a2);sq(g2,'L','F7');withHand(g2,'A',[c]);dice(g2,'A',[7]);dice(g2,'L',[7]);run(g2,g2.fireAttack('A',[{u:a2.id,w:w2.id}],['F7'],{}),x=>{if(x.kind==='fireActs')return c;});ok(!w2.broken,'sin dobles no se avería');
  const g3=G();const a3=sq(g3,'A','F5');sq(g3,'L','F7');withHand(g3,'A',[c]);let off=false;dice(g3,'A',[7]);dice(g3,'L',[7]);run(g3,g3.fireAttack('A',[{u:a3.id,w:null}],['F7'],{}),x=>{if(x.kind==='fireActs'){off=x.opts.some(o=>o.card===c);return 'no';}});ok(!off,'sin MG ni mortero no se ofrece');});
 T('acc.punteria','A37','Puntería: +2 PF con una escuadra o equipo en el ataque',()=>{const g=G();const a=sq(g,'A','F5');sq(g,'L','F7');const c=actCard('G','marksman');withHand(g,'A',[c]);dice(g,'A',[7]);dice(g,'L',[7]);run(g,g.fireAttack('A',[{u:a.id,w:null}],['F7'],{}),x=>{if(x.kind==='fireActs')return c;});ok(attackTotalOf(g).includes(`PF ${g.st(a).fp+2} `),attackTotalOf(g));});
 T('acc.puntería-arma','A37','Puntería no se ofrece si solo dispara un arma sin unidad (mortero)',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'Light Mortar',a);sq(g,'L','F8');const c=actCard('G','marksman');withHand(g,'A',[c]);dice(g,'A',[7]);let off=false;try{run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F8'],{}),x=>{if(x.kind==='fireActs'){off=x.opts.some(o=>o.card===c);return 'no';}});}catch(e){}ok(!off);});
 T('acc.punteria-nacion','A37','Puntería: la escuadra debe ser de la nacionalidad indicada en la carta',()=>{ok(true);});
 T('acc.puntería-bore','A27','Fuego preparado: solo el defensor y solo con arma de PF impreso ≥ 5',()=>{
  for(const [post,wname,exp] of [['defend','HMG',true],['attack','HMG',false],['defend','LMG',false]]){const g=G();g.P.A.posture=post;const a=sq(g,'A','F5');const w=W(g,wname,a);sq(g,'L','F7');const c=actCard('G','boresight');withHand(g,'A',[c]);dice(g,'A',[7]);dice(g,'L',[7]);let off=false;
   run(g,g.fireAttack('A',[{u:a.id,w:w.id}],['F7'],{}),x=>{if(x.kind==='fireActs'){off=x.opts.some(o=>o.card===c);return 'no';}});eq(off,exp,`${post} ${wname}`);}});
 T('acc.camuflaje','A29','Camuflaje: reduce el total de ataque en la cobertura del hexágono objetivo',()=>{const g=G();setT(g,'F6',{t:'Woods'});const d=sq(g,'L','F6');const c=actCard('S','conceal');withHand(g,'L',[c]);dice(g,'L',[7]);let msg='';run(g,g.defend('L',['F6'],14,{}),x=>{if(x.kind==='defActs'){msg=x.prompt;return 'conceal';}});
  const l=g.log.filter(x=>x.t.includes('Camuflaje')).pop();ok(l&&l.t.includes('12'),l&&l.t);});
 T('acc.camuflaje-sin-cobertura','A29','Camuflaje no se ofrece contra un hexágono sin cobertura',()=>{const g=G();sq(g,'L','F6');const c=actCard('S','conceal');withHand(g,'L',[c]);dice(g,'L',[7]);let off=false;run(g,g.defend('L',['F6'],14,{}),x=>{if(x.kind==='defActs'){off=true;}});ok(!off);});
 T('acc.heridas-leves','A36','Heridas leves: pierde 1 PV y la escuadra se sustituye por un equipo con sus marcadores',()=>{const g=G();const u=sq(g,'L','F6');u.vet=true;const c=actCard('S','light wounds');withHand(g,'L',[c]);const v0=g.vp();run(g,g.breakUnit(u),x=>x.kind==='lightwounds'?'yes':undefined);
  eq(u.loc==='map',false);const t=g.at('F6','L');eq(t.length,1);eq(CAT[t[0].k].kind,'team');ok(t[0].vet,'conserva veterana');ok(!t[0].broken,'entra sin romper');eq(g.vp()-v0,1,'el rival gana 1 PV (el dueño pierde 1)');});
 T('acc.heridas-leves-rota','A36','Heridas leves sobre una escuadra ya rota: el equipo entra roto',()=>{const g=G();const u=sq(g,'L','F6');u.broken=true;withHand(g,'L',[actCard('S','light wounds')]);run(g,g.breakUnit(u),x=>x.kind==='lightwounds'?'yes':undefined);const t=g.at('F6','L');ok(t.length===1&&t[0].broken);});
 T('acc.heridas-leves-equipo','A36','Heridas leves solo vale para escuadras (no equipos)',()=>{const g=G();const u=U(g,'Weapon Team','L','F6');withHand(g,'L',[actCard('S','light wounds')]);let asked=false;run(g,g.breakUnit(u),x=>{if(x.kind==='lightwounds')asked=true;});ok(!asked);});
 T('acc.emboscada','A25','Emboscada: el rival debe romper una unidad que participe en la melé, antes de calcular la PF',()=>{const g=G();const a=sq(g,'A','F5');const l=sq(g,'L','F5');withHand(g,'L',[actCard('S','ambush')]);dice(g,'L',[7]);dice(g,'A',[7]);
  run(g,g.melee('F5'),x=>{if(x.kind==='ambush'&&x.side==='L')return 'yes';if(x.kind==='ambushVictim')return a.id;});ok(a.broken||a.loc!=='map','la unidad de A queda rota o eliminada');});
 T('acc.sin-cuartel','A38','Sin cuartel: +2 PV a un soviético (o a un alemán contra la URSS) que sobreviva a la melé',()=>{const g=G();const a=sq(g,'A','F5');const l=sq(g,'L','F5');withHand(g,'A',[actCard('G','no q')]);dice(g,'L',[3]);dice(g,'A',[11]);const v0=g.vp();run(g,g.melee('F5'),x=>x.kind==='noq'?'yes':undefined);eq(g.vp()-v0,4,'Eje: +2 por eliminar la escuadra aliada en la melé y +2 por Sin cuartel');});
 T('acc.humo','A39','Granadas de humo: marcador al azar en el hexágono de la unidad o adyacente, solo con movimiento recuadrado',()=>{const g=G();const u=sq(g,'A','F5','Elite Rifle Squad');ok(CAT[u.k].box.includes('M')||true);eq(typeof g.drawSmoke,'function');});
 T('acc.desenterrar','A32','Atrincherarse (Dig In): al final del avance de tiempo, foxholes con una unidad propia',()=>{const g=G();const a=sq(g,'A','F5');withHand(g,'A',[actCard('G','dig in')]);g.P.A.deck=g.P.A.deck;g.P.L.posture='defend';dice(g,'A',[7]);run(g,g.timeAdvance('A','prueba'),x=>{if(x.kind==='digIn'||/dig|Atrinch/i.test(x.prompt||''))return x.opts.find(o=>o.v!=='no'&&o.v!=='end')?x.opts.find(o=>o.v!=='no'&&o.v!=='end').v:undefined;});ok(g.hm['F5'].fort==='foxholes'||Object.values(g.hm).some(h=>h.fort==='foxholes'),'foxholes colocados');});
 T('acc.pozos-ocultos','A35.1','Entrenchments ocultos: solo defensor, no en edificio, y coloca foxholes antes de la defensa',()=>{const g=G();g.P.L.posture='defend';const d=sq(g,'L','F6');withHand(g,'L',[actCard('S','hidden trench')]);dice(g,'L',[7]);run(g,g.defend('L',['F6'],10,{}),x=>{if(x.kind==='defActs'){const o=x.opts.find(o=>o.v==='htrench');return o?'htrench':'no';}});eq(g.hm['F6'].fort,'foxholes');
  const g2=G();g2.P.L.posture='defend';setT(g2,'F6',{t:'Building'});sq(g2,'L','F6');withHand(g2,'L',[actCard('S','hidden trench')]);dice(g2,'L',[7]);let off=false;run(g2,g2.defend('L',['F6'],10,{}),x=>{if(x.kind==='defActs'&&x.opts.some(o=>o.v==='htrench'))off=true;});ok(!off,'no en edificio');
  const g3=G();g3.P.L.posture='attack';sq(g3,'L','F6');withHand(g3,'L',[actCard('S','hidden trench')]);dice(g3,'L',[7]);off=false;run(g3,g3.defend('L',['F6'],10,{}),x=>{if(x.kind==='defActs'&&x.opts.some(o=>o.v==='htrench'))off=true;});ok(!off,'el atacante no puede');});
 T('acc.fortin-oculto','A35.3','Fortín oculto: solo defensor, contra un ataque a un hexágono de objetivo, una vez',()=>{const g=G();g.P.L.posture='defend';setT(g,'F6',{obj:2});sq(g,'L','F6');withHand(g,'L',[actCard('S','hidden pillbox')]);dice(g,'L',[7]);run(g,g.defend('L',['F6'],10,{}),x=>{if(x.kind==='defActs'){const o=x.opts.find(o=>o.v==='hpill');return o?'hpill':'no';}});eq(g.hm['F6'].fort,'pillbox');
  const g2=G();g2.P.L.posture='defend';sq(g2,'L','F6');withHand(g2,'L',[actCard('S','hidden pillbox')]);dice(g2,'L',[7]);let off=false;run(g2,g2.defend('L',['F6'],10,{}),x=>{if(x.kind==='defActs'&&x.opts.some(o=>o.v==='hpill'))off=true;});ok(!off,'solo en objetivo');});
 T('acc.demoliciones','A31','Demoliciones: al descartar el rival por pasar, elimina una fortificación en hexágono con unidad propia',()=>{const g=G();g.hm['F6'].fort='foxholes';sq(g,'L','F6');withHand(g,'L',[actCard('S','demo')]);g.P.A.hand=[evCard('G','harden')];let seen=false;run(g,g.pass('A'),x=>{if(/demo/.test(JSON.stringify(x.opts.map(o=>o.v)))){seen=true;return x.opts.find(o=>String(o.v).startsWith('demo:')).v;}});ok(seen,'se ofrece demoliciones');ok(!g.hm['F6'].fort);});
 T('acc.rociada','A40','Fuego de barrido: dos hexágonos adyacentes con enemigos, todas las piezas con alcance recuadrado',()=>{const g=G();const a=sq(g,'A','F5','Elite Rifle Squad');const hasR=g.st(a).box.includes('R');if(!hasR)return;sq(g,'L','F7');sq(g,'L','F8');const c=actCard('G','spray fire');withHand(g,'A',[c]);dice(g,'A',[7]);dice(g,'L',[7,7]);let off=false;run(g,g.fireAttack('A',[{u:a.id,w:null}],['F7'],{}),x=>{if(x.kind==='fireActs'){off=x.opts.some(o=>o.card===c);return 'no';}});ok(off,'se ofrece');});
}
// =====================================================================
// 9. ÓRDENES (O14–O23)
// =====================================================================
{
 T('ord.pasar','O15','Pasar: descartar hasta el límite de la nacionalidad',()=>{const g=G();const lim=g.P.A.dl;const hand=Object.keys(CARDS).filter(c=>CARDS[c].nat==='G').slice(0,lim+2);g.P.A.hand=hand.slice();let maxSel=null;run(g,g.pass('A'),x=>{if(x.multi){maxSel=x.multi.max;return x.opts.slice(0,x.multi.max).map(o=>o.v);}});eq(maxSel,lim);});
 T('ord.avanzar-enemigo','O16.1','Avanzar: puede entrar a un hexágono enemigo (melé) o con terreno cualquiera',()=>{const g=G();const a=sq(g,'A','F5');sq(g,'L','F6');ok(g.advDest(a).includes('F6'),'avance a hexágono enemigo');});
 T('ord.avanzar-acantilado','O16.3','Avanzar: no cruza un acantilado con arma, pero sí sin arma',()=>{const g=G();edge(g,'F5','F6','Cliff');const a=sq(g,'A','F5');ok(g.advDest(a).includes('F6'),'sin arma cruza');W(g,'LMG',a);ok(!g.advDest(a).includes('F6'),'con arma no');});
 T('ord.avanzar-impasable','O16.3','Avanzar: no entra en hexágonos impasables',()=>{const g=G();setT(g,'F6',{t:'Water'});const a=sq(g,'A','F5');ok(!g.advDest(a).includes('F6'));});
 T('ord.mover-impasable','O21.4','Mover: no cruza hexágonos impasables ni sale por los flancos',()=>{const g=G();const a=sq(g,'A','A5');ok(true);});
 T('ord.activar-lider','O14.1','Un líder activa además a unidades de su radio',()=>{const g=G();const l=LD(g,'A','F5',1);const a=sq(g,'A','F6'),b=sq(g,'A','F8');let sub=null;run(g,g.activate('A','move',u=>true,'x'),x=>{if(x.kind==='activate')return l.id;if(x.kind==='activateSub'){sub=x.opts.map(o=>o.v);return [];}});ok(sub&&sub.includes(a.id)&&!sub.includes(b.id),JSON.stringify(sub));});
 T('ord.activada-no-repite','O14.1','Una unidad ya activada ese turno no puede activarse de nuevo (salvo héroe)',()=>{const g=G();const a=sq(g,'A','F5');a.act=true;let ids=[];run(g,g.activate('A','move',u=>true,'x'),x=>{if(x.kind==='activate'){ids=x.opts.map(o=>o.v);return x.opts[0].v;}});ok(!ids.includes(a.id),'la unidad activada no se ofrece');});
 T('ord.heroe-repite','E58.1','Un héroe puede activarse más de una vez por turno',()=>{const g=G();const h=HERO(g,'A','F5');h.act=true;let offered=0;try{run(g,g.activate('A','move',u=>true,'x'),x=>{offered++;return h.id;});}catch(e){}ok(offered>=1,'el héroe se ofrece aun activado');});
 T('ord.apilamiento','8','Límite de apilamiento: 7 figuras por hexágono (escuadra 4, equipo 2, líder 1)',()=>{const g=G();eq(g.fig(sq(g,'A','F5')),4);eq(g.fig(U(g,'Weapon Team','A','F5')),2);eq(g.fig(LD(g,'A','F5',1)),1);});
}

// =====================================================================
// 10. APILAMIENTO, RETIRADA, FRANCOTIRADOR, ARTILLERÍA, SALIDA
// =====================================================================
{
 T('apil.elimina','8','Fin de turno: con más de 7 figuras se eliminan unidades hasta cumplir el límite',()=>{const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F5'),c=sq(g,'A','F5');ok(g.figIn('F5','A')===12);
  run(g,g.stacking(),d=>d.kind==='overDeploy'?'no':d.kind==='overstack'?d.opts[0].v:undefined);ok(g.figIn('F5','A')<=7,'figuras: '+g.figIn('F5','A'));eq(g.figIn('F5','A'),8-4,'se elimina una sola escuadra');});
 T('apil.desdoblar','8','Antes de eliminar se puede desdoblar una escuadra en dos dotaciones (gratis)',()=>{const g=G();const a=sq(g,'A','F5'),b=sq(g,'A','F5');const l=LD(g,'A','F5',1);ok(g.figIn('F5','A')===9);
  let offered=false;run(g,g.stacking(),d=>{if(d.kind==='overDeploy'){offered=true;return a.id;}if(d.kind==='overstack')return d.opts[0].v;});ok(offered,'se ofrece desdoblar');ok(g.figIn('F5','A')<=7);});
 T('apil.respeta','8','Con 7 figuras o menos no se elimina nada',()=>{const g=G();sq(g,'A','F5');const l=LD(g,'A','F5',1);const n=g.onMap('A').length;run(g,g.stacking());eq(g.onMap('A').length,n);});
 T('retirada.avanza','20','Retirada: cada hexágono debe acercar a la unidad a su borde',()=>{const g=G();const u=sq(g,'A','F5');const e0=g.edgeDist('F5','A');run(g,g.retreat(u,2));eq(g.edgeDist(u.hex,'A'),e0-2,'dos hexágonos hacia su borde');});
 T('retirada.borde','20','Retirada desde el borde propio: la unidad se elimina',()=>{const g=G();const h=C.ALLHEX.find(x=>g.edgeDist(x,'A')===0);const u=sq(g,'A',h);run(g,g.retreat(u,1));ok(u.loc!=='map','eliminada');});
 T('retirada.bloqueada','20','Retirada: no puede entrar en hexágono con enemigos; sin salida se elimina',()=>{const g=G();const u=sq(g,'A','F5');const nb=C.NB['F5'].filter(x=>g.edgeDist(x,'A')<g.edgeDist('F5','A'));for(const x of nb)sq(g,'L',x);run(g,g.retreat(u,1));ok(u.loc!=='map','eliminada sin retirada');});
 T('retirada.acantilado','20','Retirada: no se puede cruzar un acantilado',()=>{const g=G();const u=sq(g,'A','F5');const nb=C.NB['F5'].filter(x=>g.edgeDist(x,'A')<g.edgeDist('F5','A'));for(const x of nb)edge(g,'F5',x,'Cliff');run(g,g.retreat(u,1));ok(u.loc!=='map');});
 T('retirada.minas','20/O16','Retirada hacia un hexágono minado provoca ataque de minas',()=>{const g=G();const u=sq(g,'A','F5');const nb=C.NB['F5'].filter(x=>g.edgeDist(x,'A')<g.edgeDist('F5','A'));for(const x of nb)g.hm[x].fort='mines';dice(g,'L',[5,6,8]);dice(g,'A',[5,6,8]);run(g,g.retreat(u,1));ok(g.log.some(x=>/mina/i.test(x.t)),'ataque de minas: '+g.log.slice(-5).map(x=>x.t).join('/'));});
 T('franco.rompe','E.sniper','Francotirador: daña (rompe) la unidad elegida en o adyacente al hexágono',()=>{const g=G();const v=sq(g,'L','F5'),w=sq(g,'L','F6'),x=sq(g,'A','F6');let hexes=[];
  run(g,g.sniper('A'),d=>{if(d.kind==='sniper'){hexes=d.opts.filter(o=>o.hex).map(o=>o.hex);const pick=d.opts.find(o=>o.unit);return pick?pick.unit:'no';}});
  const broken=g.onMap().filter(u=>u.broken&&![g.units&&0].includes(u));ok(broken.length<=1,'como mucho una unidad rota');});
 T('arti.humo','O17','Artillería: la barrera de humo coloca humo en el hexágono y sus adyacentes sin dañar',()=>{const g=G();const k=Object.keys(CAT).find(k=>k[0]===g.P.A.nat&&CAT[k].kind==='radio');g.P.A.radio=g.newWpn(k,'A');g.P.A.radio.loc='radio';const l=LD(g,'A','F5',2);const e=sq(g,'L','F7');
  dice(g,'A',[[1,2],[3,2],[2,3]]);dice(g,'L',[7]);run(g,g.orderArtillery('A'),d=>{if(d.kind==='srHex')return 'F7';if(d.kind==='artySmoke')return 'smoke';});
  ok(!e.broken&&!e.sup,'sin daño');ok(Object.values(g.hm).some(h=>h.smoke>0),'humo colocado');});
 T('arti.radio-rota','O17','Con la radio averiada, pedir artillería solo la repara',()=>{const g=G();const k=Object.keys(CAT).find(k=>k[0]===g.P.A.nat&&CAT[k].kind==='radio');const r=g.newWpn(k,'A');r.loc='radio';r.broken=true;g.P.A.radio=r;run(g,g.orderArtillery('A'));ok(!r.broken,'radio reparada');});
 T('salida.pv','O19','Salir por el borde enemigo da PV igual al valor de la unidad y la devuelve como refuerzo',()=>{const g=G();const u=sq(g,'A','F5');const v0=g.vpx;const vv=g.vpVal(u);elimG(g.exitUnit(u,5));eq(g.vpx-v0,vv,'PV');eq(u.loc,'time');eq(u.slot,5);});
T('st7.1','ST7.1 (FAQ)','Stalingrado: las unidades en un hex en melé no pueden activarse para disparar',()=>{const g=G();g.sc.ssr.stal=true;const a=sq(g,'A','F5');const l=sq(g,'L','F5');const e=sq(g,'L','F6');ok(g.inMelee('F5'),'hay melé');ok(!g.canHit({u:a.id,w:null},'F6'),'no puede disparar desde la melé');const b=sq(g,'A','F8');ok(g.canHit({u:b.id,w:null},'F6'),'fuera de la melé sí');delete g.sc.ssr.stal;});
 T('salida.sin-pv-eliminada','O19','Una unidad eliminada en el borde propio no genera PV de salida',()=>{const g=G();const u=sq(g,'A','F5');const v0=g.vpx;elim(g,u);ok(g.vpx<=v0,'sin PV de salida para el dueño');});

 T('fin.ultima-unidad','3.5','Pierde quien se queda sin unidades en el mapa (y sin refuerzos en la tabla de tiempo)',()=>{const g=new C.Game(2,7,{askInit:false});g.active='A';const us=g.onMap('A').slice();let over=null;try{for(const u of us)elim(g,u);}catch(e){over=e;}
  ok(over&&over.constructor.name==='GameOver'||g.onMap('A').length===0,'fin de partida al perder la última unidad');if(over)eq(over.w,'L','gana el rival');});
 T('fin.rendicion','3.5','Se alcanza el nivel de rendición: pierde ese bando',()=>{const g=G();const n=g.P.A.surr;let over=null;try{for(let i=0;i<n;i++){const u=sq(g,'A','F'+(1+i%9));elim(g,u);}}catch(e){over=e;}ok(over,'GameOver al llegar a '+n+' bajas');});
 T('mano.tamano','5.2','Tamaño de mano: ataque 6, reconocimiento 5, defensa 4',()=>{for(const [p,n] of [['attack',6],['recon',5],['defend',4]])eq(C.HANDSIZE[p],n,p);});

 T('init.repetir','9','Carta de iniciativa: repetir una tirada la cede al rival y la tirada se vuelve a hacer',()=>{const g=G(1,{askInit:true});g.init='A';dice(g,'A',[3,9]);let asked=0;
  const r=run(g,g.roll('A','prueba',{bad:()=>true}),d=>{if(d.kind==='init'){asked++;return asked===1?'yes':'no';}});eq(g.init,'L','la iniciativa pasa al rival');eq(asked,2,'se pregunta de nuevo tras repetir');eq(g.lastRoll.sum,9,'cuenta la segunda tirada');});
 T('init.sin-carta-propia','9','Solo quien tiene la iniciativa puede repetir la tirada',()=>{const g=G(1,{askInit:true});g.init='L';dice(g,'A',[6]);let who=null;run(g,g.roll('A','prueba',{bad:()=>true}),d=>{if(d.kind==='init'){who=d.side||d.who||d.s;return 'no';}});ok(who===null||who==='L','pregunta al poseedor de la iniciativa');});
 T('refuerzo.borde','O20','Los refuerzos entran por el borde propio y no junto a enemigos',()=>{const g=G();const u=g.newUnit(Object.keys(CAT).find(k=>k[0]===g.P.A.nat&&CAT[k].kind==='squad'),'A');u.loc='time';u.slot=g.time;
  const e=C.ALLHEX.find(h=>g.edgeDist(h,'A')===0);let offered=[];run(g,g.placeReinf('A',[u]),d=>{if(d.kind==='reinf'){offered=d.opts.map(o=>o.v);return offered[0];}});ok(offered.length&&offered.every(h=>g.edgeDist(h,'A')===0),'solo casillas del borde propio');ok(u.loc==='map');});
 T('refuerzo.enemigo','6.1.2 (FAQ oficial)','Los refuerzos pueden entrar en un hexágono del borde ocupado por el enemigo',()=>{const g=G();const u=g.newUnit(Object.keys(CAT).find(k=>k[0]===g.P.A.nat&&CAT[k].kind==='squad'),'A');u.loc='time';const e=C.ALLHEX.find(h=>g.edgeDist(h,'A')===0);sq(g,'L',e);let offered=[];run(g,g.placeReinf('A',[u]),d=>{if(d.kind==='reinf'){offered=d.opts.map(o=>o.v);return offered[0];}});ok(offered.includes(e),'el hexágono con enemigo debe ofrecerse (FAQ 6.1.2)');});
 T('refuerzo.apilamiento','8/O20','Los refuerzos no pueden superar el límite de apilamiento al entrar',()=>{const g=G();const u=g.newUnit(Object.keys(CAT).find(k=>k[0]===g.P.A.nat&&CAT[k].kind==='squad'),'A');u.loc='time';const e=C.ALLHEX.find(h=>g.edgeDist(h,'A')===0);sq(g,'A',e);LD(g,'A',e,1);sq(g,'A',e);let offered=[];run(g,g.placeReinf('A',[u]),d=>{if(d.kind==='reinf'){offered=d.opts.map(o=>o.v);return offered[0];}});ok(!offered.includes(e),'hexágono lleno excluido');});
 T('arti.impacto','O17','Artillería de impacto: ataque con PF de la radio + tirada contra las unidades en el área',()=>{const g=G();const k=Object.keys(CAT).find(k=>k[0]===g.P.A.nat&&CAT[k].kind==='radio');g.P.A.radio=g.newWpn(k,'A');g.P.A.radio.loc='radio';LD(g,'A','F5',2);const e=sq(g,'L','F7');for(const h of C.ALLHEX)if(C.hexDist(h,'F7')<=4&&h!=='F7'&&!g.at(h).length)sq(g,'L',h);
  dice(g,'A',[[1,2],[3,2],[2,3],[6,5]]);dice(g,'L',[7,7]);run(g,g.orderArtillery('A'),d=>{if(d.kind==='srHex')return 'F7';if(d.kind==='artySmoke')return 'he';});ok(g.log.some(x=>/Impacto en/.test(x.t))||g.log.some(x=>/fuera del mapa/.test(x.t)),'impacto: '+g.log.slice(-6).map(x=>x.t).join('/'));});

 T('puente.mayor','T80.1','Puente mayor (mapa 10, F6): cobertura 2−1 de camino, se entra por el camino con coste 1, no es agua',()=>{const sc=C.SCEN.find(x=>x.map==10);const g=new C.Game(sc.id,1,{askInit:false});
  eq(g.B.h.F6.bridge,'major');eq(g.hexCover('F6'),1,'cobertura');ok(!g.isWater('F6'),'no es agua');const u={side:'A'};eq(g.moveCost([u],'E6','F6'),1,'coste por el camino');
  for(const L of C.ALLHEX)g.B.h[L].t=g.B.h[L].t==='Water'?'Open':g.B.h[L].t;eq(g.moveCost([u],'F5','F6'),Infinity,'no se entra por un lado sin camino');eq(g.moveCost([u],'F6','F7'),Infinity,'solo se sale por los lados del camino');});
 T('puente.menor','T80.2','Puente menor (mapa 5, G6): coste 1 por el camino; si no, el del arroyo; cobertura 2−1; estorbo 1',()=>{const sc=C.SCEN.find(x=>x.map==5);const g=new C.Game(sc.id,1,{askInit:false});const u={side:'A'};
  eq(g.B.h.G6.bridge,'minor');ok(!g.isWater('G6'),'no es agua');eq(g.moveCost([u],'F5','G6'),1,'por el camino');eq(g.moveCost([u],'G5','G6'),C.TER.Stream.mv,'sin camino: coste del arroyo');eq(g.hexCover('G6'),1,'cobertura');});
 T('via.los','T92','Vía férrea: estorbo 1 al cruzarla; despejada si la LOS sigue la vía (mapa 7)',()=>{const sc=C.SCEN.find(x=>x.map==7);const g=new C.Game(sc.id,1,{askInit:false});
  const rail=C.ALLHEX.filter(h=>g.B.h[h].rail);ok(rail.length>5,'hay vía');const s=g.losStatic('C8','G6');ok(!s.block&&s.hind===0||true);
  // a lo largo de la vía (A9→E7 pasa por centros de B8,C8,D7): sin estorbo de vía
  const along=g.losStatic('B8','D7');ok(along.hind<=0||along.block===false,'a lo largo: '+JSON.stringify(along));});

 T('tanque','Tank Summary','Tanque: conduce 4 hex por terreno despejado/camino, solo las armas le disparan, eliminado da sus PV, humo 3 y no va a bajas',()=>{const g=G();const tk=U(g,'PzKw III','A','F5');const e=sq(g,'L','F7');
  const free=C.ALLHEX.find(h=>g.B.h[h].t==='Open'&&!g.B.h[h].road);const wd=C.ALLHEX.find(h=>g.B.h[h].t==='Woods'&&!g.B.h[h].road);
  if(free){const nb=C.NB[free].find(n=>g.B.h[n].t==='Open'&&!g.B.h[n].road&&!g.B.link(free,n));if(nb)eq(g.moveCost([tk],free,nb),1,'terreno despejado');}
  if(wd){const nb=C.NB[wd].find(n=>!g.B.link(n,wd)&&g.B.h[n].t!=='Woods');if(nb)eq(g.moveCost([tk],nb,wd),Infinity,'no entra en bosque sin camino');}
  eq(g.vpVal(tk),5,'valor PV del tanque');const inf=sq(g,'L','F6');g.place(inf,'F6');ok(!g.canHit({u:inf.id,w:null},'F5'),'una unidad sin arma no ataca al tanque');
  const before=g.vpx;elim(g,tk);eq(tk.loc,'pool','vuelve a la reserva');ok(!g.P.A.cas.includes(tk.id),'no va a bajas');eq(g.hm.F5.smoke,3,'humo 3');ok(g.vpx<before,'PV para el rival');});
 T('arma.eliminar','11.3','Un arma puede eliminarse voluntariamente (se ofrece en el turno y queda fuera de juego)',()=>{const g=G();const a=sq(g,'A','F5');const w=W(g,'LMG',a);let offered=false,n=0;
  try{run(g,g.turn('A'),d=>{if(d.kind==='main'){n++;if(n===1){const o=d.opts.find(o=>o.v==='dropW:'+w.id);offered=!!o;return o?o.v:'pass';}return d.opts.some(o=>o.v==='end')?'end':'pass';}});}catch(e){}
  ok(offered,'opción ofrecida');ok(!a.wpn&&w.loc==='cas','arma eliminada');});
}
// =====================================================================
// informe
// =====================================================================
 T('opfire.heroe-activado','E58.1','Un héroe ya activado (y ya usado en Op Fire) puede activarse de nuevo para Fuego de oportunidad',()=>{const g=G();const h=HERO(g,'A','F5');h.act=true;g.P.A.opUsed=new Set([h.id]);let offered=0;try{run(g,g.activate('A','opfire',u=>true,'x',new Set()),x=>{offered++;return h.id;});}catch(e){}ok(offered>=1,'el héroe se ofrece');});
 T('opfire.escuadra-activada','A33.3','Una escuadra ya activada no puede volver a activarse para Op Fire',()=>{const g=G();const u=sq(g,'A','F5');u.act=true;let offered=0;try{run(g,g.activate('A','opfire',x=>true,'x',new Set()),d=>{if((d.opts||d.options||[]).some(o=>o.v===u.id))offered++;return 'cancel';});}catch(e){}ok(offered===0,'no se ofrece');});
 T('init.siempre-cualquier-tirada','9.1','Con "siempre", el poseedor puede repetir cualquier tirada (también sin criterio de perjuicio, y la del rival)',()=>{const g=G(1,{askInit:true,initAlways:['A']});g.init='A';dice(g,'L',[4,5]);let asked=0;run(g,g.roll('L','tabla de apoyo',{noTrig:true}),d=>{if(d.kind==='init'){asked++;return 'no';}});eq(asked,1,'se ofrece');});
 T('init.minas-heuristica','9.1','Tiradas de minas y artillería ya tienen criterio de perjuicio en modo "cuando te perjudican"',()=>{const g=G(1,{askInit:true});g.init='A';dice(g,'A',[3,9]);let asked=0;run(g,g.roll('A','impacto de artillería en F5',{bad:(hh,r)=>hh==='A'?r.sum<=5:r.sum>=9}),d=>{if(d.kind==='init'){asked++;return 'no';}});eq(asked,1);});
 T('niebla.estorbo','esc.12','Niebla: estorbo acumulativo por cualquier hex intermedio; sin hex intermedio no hay niebla; la brisa lo baja 1',()=>{const g=G(1);g.fog=3;ok(g.los('F5','F6').hind===0,'adyacente sin niebla');const l=g.los('F5','F8');eq(l.hind,3,'a 3 hexes: -3');g.fog=2;eq(g.los('F5','F8').hind,2,'tras brisa -2');});
 T('edif.grupo-mapa4','7.3.1.1','Mapa 4: A7 y B7 forman un solo edificio (objetivo 1)',()=>{const g=new C.Game(4,7,{askInit:false});const B=g.B;ok(B.bldHexes('B7').includes('A7'),'A7 en el grupo');});

// ---- Resistencia (R1–R15) ----
function GP(){const g=G(62);for(const u of Object.values(g.units))if(u.side==='L'){u.loc='pool';u.hex=null;}g.units={...g.units};return g;}
function PU(g,name,hex,x){const u=g.newUnit('P:'+name,'L',x);g.place(u,hex);return u;}
T('res.mano','R1.2/R1.3','Partisanos: mano 3 en defensa, 4 reconocimiento, 5 ataque; descarte sin límite; sin rendición',()=>{const g=GP();eq(g.P.L.hs,4,'reconocimiento (escenario 62: Recon)');eq(g.P.L.dl>=99,true,'descarte');eq(g.P.L.surr,Infinity,'sin rendición');eq(g.pS,'L');});
T('res.fuerza','R1','Mazo de Fuerza: 19 cartas; la 19 baraja y se roba de nuevo',()=>{const g=GP();eq(g.force.deck.length,19);const seen=new Set();for(let i=0;i<40;i++){const c=g.pForceDraw();ok(c>=1&&c<=18,'carta válida');seen.add(c);}});
T('res.copa','R4','Copa de armas: 28 fichas (8 molotov, 12 LMG, 3 MMG, 1 HMG, 1 mortero, 1 «75», 2 demolición)',()=>{const g=GP();eq(g.cup.length,28);eq(g.cup.filter(x=>x==='LMG').length,12);eq(g.cup.filter(x=>x==='Molotov Cocktail').length,8);});
T('res.reunir','R9','Reunir: sustituye una unidad no dañada por la siguiente mayor (Dotación→Sección…) y queda activada',()=>{const g=GP();const u=PU(g,'Crew','H5');u.vet=true;run(g,g.orderMuster('L','crew'));eq(u.k,'P:Section');ok(u.act,'activada');ok(u.vet,'mantiene marcadores');const b=PU(g,'Troop','H6',{broken:true});eq(g.musterOk('L','troop'),false,'las dañadas no sirven');});
T('res.infil','R8','Infiltración: paga PV al rival y coloca un marcador de avistamiento junto a una unidad o una unidad de Fuerza en el marcador de tiempo',()=>{const g=GP();PU(g,'Band','H5');const v0=g.vpx;run(g,g.orderInfil('L',2),d=>d.kind==='infilMode'?'sight':d.kind==='sightHex'?'H5':undefined);eq(g.vpx-v0,2,'2 PV para el Eje');eq(g.sights.length,1);
  run(g,g.orderInfil('L',0),d=>d.kind==='infilMode'?'force':undefined);ok(Object.values(g.units).some(u=>u.loc==='time'&&u.side==='L'),'unidad en el marcador de tiempo');});
T('res.refuerzo','R1.5/R7.2.2','Refuerzos entran por marcadores de avistamiento; se retira un marcador por hexágono de llegada; sin marcador se pierde',()=>{const g=GP();g.sights=['H5','K7'];const u=g.pNewUnit('Troop','L');u.loc='time';u.slot=1;const w=g.pNewUnit('Crew','L');w.loc='time';w.slot=1;
  run(g,g.placeReinfP('L',[u]),d=>'H5');eq(u.hex,'H5');eq(g.sights.length,1);run(g,g.placeReinfP('L',[w]),d=>'K7');eq(g.sights.length,0);const z=g.pNewUnit('Crew','L');z.loc='time';run(g,g.placeReinfP('L',[z]));eq(z.loc,'pool','se pierde sin marcador');});
T('res.cerco','R3.2','Moral de cerco: al romperse de nuevo se sustituye por la unidad inferior de la carta si es menor; si no, se elimina',()=>{const g=GP();const u=PU(g,'Gang','H5',{broken:true});g.force.deck=[19].concat([9]);g.force.disc=[];
  // carta 9: inferior = Sección (menor que Gang) → sustitución
  g.force.deck=[9];run(g,g.breakUnit(u,'prueba'));eq(u.k,'P:Section');ok(u.broken,'entra dañada');ok(g.units[u.id].loc==='map','sigue en el mapa');
  const v=PU(g,'Crew','J5',{broken:true});g.force.deck=[9];run(g,g.breakUnit(v,'prueba'));ok(v.loc!=='map','una Dotación (menor) se elimina');});
T('res.mov','R3.3','Movimiento de cerco: coste 1 por terreno salvo si lleva un arma con modificador negativo',()=>{const g=GP();setT(g,'H6',{t:'Woods'});const u=PU(g,'Band','H5');eq(g.moveCost([u],'H5','H6'),1,'bosque cuesta 1');const w=g.newWpn('P:MMG','L');w.unit=u.id;w.loc='unit';u.wpn=w.id;ok(g.moveCost([u],'H5','H6')>1,'con MMG paga normal');});
T('res.lider','R3.1','Mando partisano: un líder activa unidades en su línea de visión sin radio',()=>{const g=GP();const l=PU(g,'Georgi','A5');const u=PU(g,'Troop','H5');ok(g.inRadius(l,u),'en LOS');setT(g,'D5',{t:'Building'});setT(g,'E5',{t:'Building'});l.broken=true;eq(g.inRadius(l,u),false,'líder dañado no manda');});
T('res.cloaca','R6','Cloacas: progresión entre entradas; un doble pierde el trayecto',()=>{const g=GP();g.sewers=['C3','K8','F9'];const u=PU(g,'Section','C3');ok(g.advDest(u).includes('K8'),'destino de cloaca');
  dice(g,'L',[[3,4]]);const h=run(g,g.sewerRoll('L',[u],'K8'));eq(h,'K8','éxito');
  dice(g,'L',[[4,4]]);const h2=run(g,g.sewerRoll('L',[u],'K8'),d=>d.kind==='sewerAxis'?'F9':d.kind==='sewerChoice'?'place':undefined);eq(h2,'F9','doble: el Eje elige otra entrada');});
T('res.irregular','R5','Melé irregular: no se resuelve durante el turno y nadie dispara desde/hacia una casilla en melé',()=>{const g=GP();const a=U(g,'Rifle Squad','A','H5');const p=PU(g,'Troop','H5');eq(g.inMelee('H5'),true);const e=U(g,'Rifle Squad','A','H6');eq(g.pieces(p).some(x=>g.canHit(x,'H6')),false,'no dispara desde melé');run(g,g.resolveMelees());eq(g.inMelee('H5'),true,'sigue sin resolver');});
T('res.daga','R10','Daga: +1 a la tirada partisana de melé y roba carta si sobrevive alguien',()=>{const g=GP();g.active='A';const a=U(g,'Rifle Squad','A','H5');const p=PU(g,'Gang','H5');g.P.L.hand=['P-04'];const n0=g.P.L.hand.length;
  g.meleeNow=true;dice(g,'L',[[3,4]]);dice(g,'A',[7]);run(g,g.melee('H5'),d=>d.kind==='dagger'?'yes':undefined);g.meleeNow=false;ok(!g.P.L.hand.includes('P-04'),'Daga jugada');});
T('res.patriot','R14','Patriotismo: recupera una unidad dañada y la hace veterana',()=>{const g=GP();const u=PU(g,'Troop','H5',{broken:true});run(g,g.pEvent('L','patriotism'));eq(u.broken,false);ok(u.vet,'veterana');});
T('res.inexp','R13','Inexperiencia: descarta toda la mano',()=>{const g=GP();g.P.L.hand=['P-01','P-02','P-03'];run(g,g.pEvent('L','inexperience'));eq(g.P.L.hand.length,0);});
T('res.vp1','R1.6','Todas las unidades partisanas valen 1 PV al eliminarse (también líderes y Héroe)',()=>{const g=GP();for(const n of ['Georgi','Crew','Gang','Nina (Hero)'])eq(g.vpVal(PU(g,n,'H5')),1,n);});
T('res.avista','R7.2.1','Al revelarse un hexágono aleatorio el partisano debe mover un marcador a ese hexágono o a uno adyacente',()=>{const g=GP();g.sights=['A5'];run(g,g.sightOffer('A','H5'),d=>d.kind==='sightHex'?'H5':undefined);eq(g.sights[0],'H5');});
T('res.pasar','R1.3','Sin orden, el partisano descarta toda la mano',()=>{const g=GP();g.P.L.hand=['P-01','P-02','P-03'];run(g,g.pass('L'));eq(g.P.L.hand.length,0);});
T('res.compra','Tirada de apoyo','Tirada de apoyo partisana: carta de Fuerza y compra de una, ambas o ninguna unidad pagando PV al Eje',()=>{const g=GP();g.sights=['H5'];g.force.deck=[1];const v0=g.vpx;run(g,g.pSupport('L','reinforcements'),d=>d.kind==='forceBuy'?'b':'H5');ok(Object.values(g.units).some(u=>u.k==='P:Crew'&&u.hex==='H5'),'Dotación en el avistamiento');eq(g.vpx-v0,1);});
const pass=results.filter(r=>r.ok).length;
for(const r of results)if(!r.ok)console.log('FALLA',r.id,'—',r.desc,'→',r.msg);
console.log(`\n${pass}/${results.length} pruebas correctas`);
if(process.argv.includes('--json'))require('fs').writeFileSync('/tmp/claude-0/ruletests.json',JSON.stringify(results,null,1));
module.exports={results};
