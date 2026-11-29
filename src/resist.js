// ===== Resistencia (Combat Commander: Resistance!) — reglas de la facción partisana R1–R15 =====
'use strict';
// Mazo de Fuerza (19 cartas): [unidad superior, unidad inferior («Dispersar»), PV superior, PV inferior, arma aleatoria con la superior]
const PFORCE=[['Nikolai','Crew',2,1],['Yevgeny','Crew',2,1],['Nadia','Crew',2,1],['Yuri','Crew',2,1],['Katrina','Crew',2,1],
 ['Dimitri','Section',2,1],['Josef','Section',2,1],['Viktor','Section',2,1],['Maria','Section',3,1],['Georgi','Troop',3,1],
 ['Crew','Troop',1,1,1],['Crew','Troop',1,1,1],['Crew','Band',1,1,1],['Crew','Band',1,1,1],['Crew','Gang',1,1,1],
 ['Crew','Mikhail',1,2,1],['Crew','Vassili',1,2,1],['Crew','Nina (Hero)',1,3,1]];
const PVP={Nikolai:1,Yevgeny:1,Nadia:1,Yuri:1,Katrina:1,Dimitri:1,Josef:1,Viktor:1,Maria:1,Georgi:1,Mikhail:1,Vassili:1,'Nina (Hero)':1,Crew:1,Section:1,Troop:1,Band:1,Gang:1}; // R1.6: todas valen 1 PV (incluso el Héroe)
const PBUY={Nikolai:2,Yevgeny:2,Nadia:2,Yuri:2,Katrina:2,Dimitri:2,Josef:2,Viktor:2,Maria:3,Georgi:3,Mikhail:2,Vassili:2,'Nina (Hero)':3,Crew:1,Section:1,Troop:1,Band:1,Gang:1}; // coste impreso en la carta de Fuerza (Tirada de apoyo)
const PUP={Crew:'Section',Section:'Troop',Troop:'Band',Band:'Gang'};
const PWCUP=[['Molotov Cocktail',8],['LMG',12],['MMG',3],['HMG',1],['Light Mortar',1],["French '75",1],['Satchel Charge',2]];
const PMAXSIGHT=24; // reserva de marcadores: el reglamento no la indica
Object.assign(Game.prototype,{
 isPart(u){return !!u&&u.side===this.pS;},
 pInit(){this.force={deck:[],disc:[]};for(let i=1;i<=19;i++)this.force.deck.push(i);this.shuffle(this.force.deck);
  this.cup=[];this.pCupFill();this.sights=[];this.sightOff=0;this.sewers=[];this.sewerOff=0;},
 pCupFill(){this.cup=[];for(const [n,c] of PWCUP)for(let i=0;i<c;i++)this.cup.push(n);this.shuffle(this.cup);},
 pDrawWpn(){if(!this.cup.length)this.pCupFill();return this.cup.pop();},
 pRetWpn(k){const n=k.split(':')[1];if(this.cup)this.cup.push(n);},
 // ---- mazo de Fuerza (R1) ----
 pForceDraw(){const F=this.force;for(;;){if(!F.deck.length){F.deck=F.disc;F.disc=[];this.shuffle(F.deck);this.L('Se baraja el mazo de Fuerza partisano.','minor');}
  const i=F.deck.pop();if(i===19){F.deck.push(...F.disc,19);F.disc=[];this.shuffle(F.deck);this.L('Carta de Fuerza «Barajar y robar de nuevo».','minor');continue;}F.disc.push(i);return i;}},
 // ---- marcadores de avistamiento (R7) ----
 sightCount(){return this.sights.length+this.sightOff;},
 *sightOffer(s,h){ // R7.2.1: cada vez que se revela un hexágono aleatorio por un disparador, el partisano DEBE mover un marcador del mapa a ese hexágono o a uno adyacente
  if(!this.pS||!this.sights.length)return;const x=this.pS;
  const srcs=[...new Set(this.sights)];const dest=[h,...NB[h]].filter(y=>!this.impass(y));if(!dest.length)return;
  const a=srcs.length===1?'at:'+srcs[0]:yield this.ask(x,'sightSrc',`Hexágono aleatorio ${h}: debes mover un marcador de avistamiento a ese hexágono o a uno adyacente. ¿Cuál mueves?`,srcs.map(sh=>({v:'at:'+sh,label:`Marcador de ${sh}`,hex:sh})),{hex:h});
  const d=dest.length===1?dest[0]:yield this.ask(x,'sightHex',`¿Dónde colocas el marcador de avistamiento? (${h} o adyacente)`,dest.map(y=>({v:y,label:y,hex:y})),{hex:h});
  const sh=a.slice(3);this.sights.splice(this.sights.indexOf(sh),1);this.sights.push(d);this.L(`Marcador de avistamiento: de ${sh} a ${d}.`,'good');},
 *pPlaceSights(s){ // R7.1/Posture: marcadores automáticos + compra de 2/4/6/8 extra por 1/2/3/4 PV; se colocan en la zona de despliegue
  if(this.sc.ssr.sightAuto==='obj'){this.sights=Object.values(this.B.objHex).slice();this.sightOff=0;this.L(`${SIDENAME[s]}: marcadores de avistamiento en los cinco hexágonos de objetivo (${this.sights.join(', ')}).`,'good');return;}
  const hsz=()=>this.sc.ssr.sightZone?this.sightZoneHexes(this.sc.ssr.sightZone):(this.sc.ssr.sightDepth?ALLHEX.filter(h=>this.edgeDist(h,s)<this.sc.ssr.sightDepth):this.deployHexes(s,{})).filter(h=>!this.impass(h)).filter(h=>!(this.sc.ssr.brushOnly&&this.sc.ssr.brushOnly[s])||this.B.h[h].t==='Brush'||!ALLHEX.some(x=>this.B.h[x].t==='Brush'&&this.edgeDist(x,s)<(this.sc.ssr.sightDepth||99))); // E72: a 6 hexágonos del borde
  const bonus=this.sightOff;if(bonus<=0&&!this.sc.ssr.noSightBuy){/* sin marcadores indicados: según postura */}
  let n=this.sightOff;if(!n)n=({defend:2,recon:3,attack:4})[this.P[s].posture]||2;this.sightOff=0;
  const buy=yield this.ask(s,'sightBuy','¿Compras marcadores de avistamiento adicionales? (2/4/6/8 por 1/2/3/4 PV)',[0,2,4,6,8].map(k=>({v:String(k),label:k?`${k} marcadores (${k/2} PV para el Eje)`:'Ninguno'})),{deploy:true});
  const k=+buy;if(k){this.addVP(OTHER[s],k/2,'marcadores de avistamiento');n+=k;}
  for(let i=0;i<n;i++){const hs=hsz();if(!hs.length)break;const h=yield this.ask(s,'sightHex',`Coloca un marcador de avistamiento (${n-i} por colocar) en tu zona de despliegue.`,hs.map(y=>({v:y,label:y,hex:y})),{deploy:true});this.sights.push(h);}
  this.L(`${SIDENAME[s]} coloca ${this.sights.length} marcadores de avistamiento.`,'good');},
 // ---- creación de unidades de la Fuerza ----
 pNewUnit(name,side,wpnName){const u=this.newUnit('P:'+name,side);if(wpnName){const w=this.newWpn('P:'+wpnName,side);u.wpn=w.id;w.unit=u.id;w.loc='unit';}return u;},
 // ---- Orden de Infiltración (R8) ----
 *orderInfil(s,cost){if(cost)this.addVP(OTHER[s],cost,`infiltración (${cost} PV)`);
  const opts=[];const near=this.onMap(s).length&&this.sightCount()<PMAXSIGHT;
  if(near)opts.push({v:'sight',label:'Colocar un marcador de avistamiento en o junto a una unidad partisana'});
  opts.push({v:'force',label:'Robar una carta de Fuerza y colocar una de sus dos unidades en el marcador de tiempo'});
  const a=opts.length===1?opts[0].v:yield this.ask(s,'infilMode','Infiltración: elige qué hacer.',opts);
  if(a==='sight'){const hs=[...new Set(this.onMap(s).flatMap(u=>[u.hex,...NB[u.hex]]))].filter(h=>!this.impass(h));
   const h=yield this.ask(s,'sightHex','Infiltración: coloca el marcador de avistamiento en o junto a una unidad partisana.',hs.map(y=>({v:y,label:y,hex:y})),{});
   this.sights.push(h);this.L(`Marcador de avistamiento en ${h}.`,'good');return;}
  const i=this.pForceDraw();const [t,b,tv,bv,w]=PFORCE[i-1]; // R8.2: se ignora el coste en PV de la unidad
  const v=yield this.ask(s,'forcePick',`Carta de Fuerza PF-${i}: elige la unidad que se infiltra.`,[{v:'t',label:`${esName('P:'+t)}${w?' con arma aleatoria':''}`},{v:'b',label:esName('P:'+b)}],{});
  const nm=v==='t'?t:b;const u=this.pNewUnit(nm,s,v==='t'&&w?this.pDrawWpn():null);u.loc='time';u.slot=Math.min(12,this.time+1);
  const sl=[];for(let t=this.time+1;t<=12;t++)sl.push(t);if(sl.length>1)u.slot=yield this.ask(s,'infilSlot','Elige la casilla del marcador de tiempo donde se coloca la unidad (entra cuando el marcador de tiempo llegue a ella).',sl.map(t=>({v:t,label:'Casilla '+t})),{});
  this.L(`${SIDENAME[s]} infiltra ${esName(u.k)}${u.wpn?' con '+esName(this.wpns[u.wpn].k):''}: llegará en la casilla ${u.slot} del marcador de tiempo.`,'good');},
 *pSupport(s,mode){ // Tirada de apoyo partisana: carta de Fuerza; puede comprar una, ambas o ninguna unidad (coste impreso, PV para el Eje)
  const i=this.pForceDraw();const [t,b,tv,bv,w]=PFORCE[i-1];const opts=[{v:'none',label:'Ninguna'},{v:'t',label:`${esName('P:'+t)}${w?' con arma aleatoria':''} (${PBUY[t]} PV)`},{v:'b',label:`${esName('P:'+b)} (${PBUY[b]} PV)`},{v:'both',label:`Ambas (${PBUY[t]+PBUY[b]} PV)`}];
  const a=yield this.ask(s,'forceBuy',`Tirada de apoyo: carta de Fuerza PF-${i}. ¿Qué compras?`,opts,{});if(a==='none')return;
  const us=[];if(a==='t'||a==='both')us.push(this.pNewUnit(t,s,w?this.pDrawWpn():null));if(a==='b'||a==='both')us.push(this.pNewUnit(b,s));
  this.addVP(OTHER[s],(a==='both'?PBUY[t]+PBUY[b]:a==='t'?PBUY[t]:PBUY[b]),'compra de refuerzos');yield* this.placeReinfP(s,us);},
 // ---- Orden de Reunir (R9) ----
 *orderMuster(s,type){const T=type[0].toUpperCase()+type.slice(1);const nm='P:'+T;
  const c=this.onMap(s).filter(u=>u.k===nm&&!u.broken&&!u.act);if(!c.length)return;
  const v=yield this.ask(s,'musterPick',`Reunir: elige la unidad (${esName(nm)}) que se sustituye por la siguiente más grande (${PUP[T]}).`,c.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex})),{});
  const u=this.units[v];u.k='P:'+PUP[T];u.act=true;this.L(`${esName(nm)} de ${u.hex} se refuerza y pasa a ser ${esName(u.k)} (activada).`,'good');
  yield* this.updateControlG();},
 musterOk(s,type){const T=type[0].toUpperCase()+type.slice(1);return this.onMap(s).some(u=>u.k==='P:'+T&&!u.broken&&!u.act);},
 // ---- refuerzos por avistamiento (R1.5, R7.2.2) ----
 *placeReinfP(x,rs){const used=new Set();
  for(const u of rs){const hs=[...new Set(this.sights)].filter(h=>!this.impass(h)&&this.figIn(h,x)+this.fig(u)<=this.STK);
   if(!hs.length){this.L(`${esName(u.k)} se pierde: no hay marcador de avistamiento con sitio.`,'elim');u.loc='pool';if(u.wpn){const w=this.wpns[u.wpn];w.loc='pool';w.unit=null;u.wpn=null;}continue;}
   const h=hs.length===1?hs[0]:yield this.ask(x,'reinf',`Refuerzo: coloca ${this.uname(u)}${u.wpn?' con '+esName(this.wpns[u.wpn].k):''} en un marcador de avistamiento.`,hs.map(y=>({v:y,label:y,hex:y})),{unit:u.id});
   this.place(u,h);used.add(h);this.L(`${SIDENAME[x]} recibe refuerzos: ${this.uname(u)} en ${h}.`);
   this.sights.splice(this.sights.indexOf(h),1);} // R7.2.2: se retira un marcador de cada hexágono donde llega un refuerzo
  yield* this.updateControlG();},
 // ---- Moral de cerco (R3.2) ----
 pEncircle(u){const i=this.pForceDraw();const [t,b]=PFORCE[i-1];const c=CAT[u.k];const nb=CAT['P:'+b];const sizeOf=k=>({Gang:6,Band:5,Troop:4,Section:3,Crew:2}[k.replace('P:','')]||1);
  this.L(`Moral de cerco: carta de Fuerza PF-${i}; unidad inferior ${esName('P:'+b)}.`,'minor');
  if(sizeOf(u.k)<=sizeOf('P:'+b)||(CAT['P:'+b].kind!=='squad'&&Object.values(this.units).some(x=>x.k==='P:'+b&&(x.loc==='map'||x.loc==='time')))){return false;}
  this.L(`${this.uname(u)} en ${u.hex} se dispersa y es sustituida por ${esName('P:'+b)} (dañada).`,'brk');
  u.k='P:'+b;u.broken=true;return true;},
 // ---- Melé irregular (R5) ----
 inMelee(h){return !!h&&(this.irr||this.sc.ssr.stal)&&this.at(h,'A').length>0&&this.at(h,'L').length>0;},
 // ---- Cloacas (R6) ----
 sightZoneHexes(z){const B=this.B;const ok=h=>!this.impass(h)&&!this.isWater(h);const bl=h=>B.h[h].t==='Building';const isObj=h=>!!B.h[h].obj;
  if(z==='bldgNoObj')return ALLHEX.filter(h=>ok(h)&&bl(h)&&!isObj(h));
  if(z==='bldgAdj')return ALLHEX.filter(h=>ok(h)&&(bl(h)||NB[h].some(n=>bl(n))));
  return ALLHEX.filter(ok);},
 isSewer(h){return !!this.sewers&&this.sewers.includes(h);},
 sewerDest(u){if(!this.sewerSide()||u.side!==this.sewerSide()||!this.isSewer(u.hex)||CAT[u.k].tank)return [];if(u.wpn&&CAT[this.wpns[u.wpn].k].mvp<0)return [];return this.sewers.filter(h=>h!==u.hex&&!this.impass(h));},
 *pPlaceSewers(s){const all=ALLHEX.filter(h=>!this.impass(h)&&!this.isWater(h));const bl=all.filter(h=>this.B.h[h].t==='Building');let pool=bl.length?bl:all;if(this.sc.ssr.sewerRand&&!this.sewerRandDone){this.sewerRandDone=1;pool=this.shuffle(all.slice()).slice(0,this.sc.ssr.sewerRand);this.sewerPool=pool;}else if(this.sewerPool)pool=this.sewerPool;
  while(this.sewerOff>0){const hs=pool.filter(h=>!this.sewers.includes(h));if(!hs.length)break;const h=yield this.ask(s,'sewerPlace',`Coloca una entrada de cloaca (${this.sewerOff} por colocar).`,hs.map(y=>({v:y,label:y,hex:y})),{deploy:true});this.sewers.push(h);this.sewerOff--;this.L(`Entrada de cloaca en ${h}.`,'good');}},
 *sewerRoll(s,grp,h){const r=yield* this.roll(s,'tirada de cloaca',{noTrig:true});
  if(r.w!==r.c){this.L(`Cloaca: ${r.w}+${r.c}; el trayecto tiene éxito.`);return h;}
  const o=OTHER[s];const alt=this.sewers.filter(x=>x!==h&&!this.impass(x));this.L(`Cloaca: doble ${r.w}; el trayecto se tuerce.`,'brk');
  const to=alt.length?yield this.ask(o,'sewerAxis','Cloaca (doble): elige otra entrada de cloaca donde pueden aparecer los partisanos.',alt.map(y=>({v:y,label:y,hex:y})),{}):null;
  if(this.sc.ssr.stalSewer)return to||h;/* Stalingrado: con dobles elige el alemán dónde salen */
  if(!to){for(const u of grp){u.loc='time';u.slot=Math.min(12,this.time+1);u.hex=null;}return null;}
  const a=yield this.ask(s,'sewerChoice',`Los partisanos pueden aparecer en ${to} o pasar a la siguiente casilla del marcador de tiempo.`,[{v:'place',label:`Colocarlos en ${to}`},{v:'time',label:'Llevarlos a la siguiente casilla del marcador de tiempo'}],{hex:to});
  if(a==='time'){for(const u of grp){u.loc='time';u.slot=Math.min(12,this.time+1);u.hex=null;}this.L('Los partisanos esperan en el marcador de tiempo.','brk');return null;}
  return to;},
 // ---- Eventos y acciones partisanas ----
 *pEvent(s,ev){const P=this.P[s];
  if(ev==='inexperience'){this.L(`${SIDENAME[s]} descarta toda su mano (Inexperiencia).`,'brk');while(P.hand.length)P.disc.push(P.hand.pop());return true;}
  if(ev==='patriotism'){const c=this.onMap(s).filter(u=>u.broken);if(!c.length)return true;
   const v=yield this.ask(s,'evUnit','Patriotismo: elige una unidad dañada para recuperarla.',c.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex})));
   const u=this.units[v];u.broken=false;if(!u.vet)u.vet=true;this.L(`${esName(u.k)} se recupera${u.vet?' y es veterana':''}.`,'good');return true;}
  if(ev==='discretion'){const us=this.onMap(s);const opts=[{v:'no',label:'Ninguno'}];for(const u of us)opts.push({v:'u:'+u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex});for(const sh of [...new Set(this.sights)])opts.push({v:'s:'+sh,label:`Marcador de avistamiento en ${sh}`,hex:sh});
   if(opts.length===1)return true;
   const a=yield this.ask(s,'discSrc','Discreción: puedes mover una de tus unidades o un marcador de avistamiento a un hexágono adyacente.',opts,{});if(a==='no')return true;
   const from=a[0]==='u'?this.units[a.slice(2)].hex:a.slice(2);
   const dest=NB[from].filter(h=>!this.impass(h)&&!this.hm[h].blaze&&(a[0]!=='u'||this.figIn(h,s)+this.fig(this.units[a.slice(2)])<=this.STK));if(!dest.length)return true;
   const h=yield this.ask(s,'discHex','Discreción: elige el hexágono adyacente.',dest.map(y=>({v:y,label:y,hex:y})),{});
   if(a[0]==='u'){const u=this.units[a.slice(2)];this.moveSilent(u,h);}else{this.sights.splice(this.sights.indexOf(from),1);this.sights.push(h);}
   this.L(`Discreción: ${a[0]==='u'?esName(this.units[a.slice(2)].k):'marcador de avistamiento'} pasa a ${h}.`,'good');yield* this.updateControlG();return true;}
  return false;},
 moveSilent(u,h){const c=u.hex;u.hex=h;if(u.wpn)this.wpns[u.wpn].hex=h;},
 // ---- Melé de Resistencia ----
 pMeleeRoll(s,h){return 0;}
});
