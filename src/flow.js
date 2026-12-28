// ===== Secuencia de juego, órdenes y combate =====
'use strict';
Object.assign(Game.prototype,{
 // ---------------- preparación ----------------
 *main(){
  yield* this.setup();
  this.started=true;
  let first=this.sc.first;
  if(first==='coin'){first=this.rand()<0.5?'A':'L';this.L(`Cara o cruz: empieza ${SIDENAME[first]}.`);}
  if(this.sc.ssr.lipkiFirst){const a=yield this.ask('A','lipki','Escenario 1: los Aliados juegan primero, salvo que cedas la carta de iniciativa a los Aliados; en ese caso empiezas tú. ¿Qué haces?',
    [{v:'keep',label:'Conservar la iniciativa (empiezan los Aliados)'},{v:'give',label:'Ceder la iniciativa y empezar yo'}]);
   if(a==='give'){this.init='L';first='A';this.L('El Eje cede la iniciativa a los Aliados y juega primero.');}}
  this.active=first;
  for(;;){this.turnNo++;yield* this.turn(this.active);this.active=OTHER[this.active];}
 },
 *setup(){let sc=this.sc;this.inSetup=true;
  if(sc.ssr.rubble)for(const h of sc.ssr.rubble)this.hm[h].rub=1;
  if(sc.ssr.hexCtl){this.hctl={};for(const h of sc.ssr.hexCtl.hexes)this.hctl[h]=sc.ssr.hexCtl.start;}
  if(sc.ssr.gunEmpl){for(const L of ALLHEX)delete this.B.h[L].obj;this.B.objHex={};this.chits.pool=[];this.objCtl={};const pl=this.shuffle('ABCDEFGHJKLMNPQ'.split(''));this.hcVp={};sc.ssr.hexCtl.hexes.forEach((h,i)=>{this.hcVp[h]=OBJCHITS[pl[i]].v;});this.L('EMPLAZAMIENTOS DE CAÑÓN: se pone una ficha de objetivo boca abajo en cada búnker (nadie las mira).');}
  if(sc.ssr.stal)this.usn=null;
  if(sc.ssr.nightBP){this.stars=[];this.sc=Object.assign({},sc,{ssr:Object.assign({},sc.ssr,{discard:{A:99,L:99}})});sc=this.sc;this.L('Reglas de Noche: descarte ilimitado (N5.1), movimiento +1 (N5.2), obstáculo nocturno (N5.3), bengalas (N6).','obj');}
  if(sc.ssr.normandy){const bl=ALLHEX.filter(h=>this.B.h[h].t==='Building'&&!this.B.h[h].bridge);const seen=new Set();let multi=0;
   for(const h of bl){if(seen.has(h))continue;let n=0;const st=[h];seen.add(h);while(st.length){const x=st.pop();n++;for(const y of NB[x])if(!seen.has(y)&&bl.includes(y)){seen.add(y);st.push(y);}}if(n>=2)multi++;}
   const rural=multi<2;/* N2 Caminos rurales: mapas con menos de dos edificios de varios hexes */
   this.sc=Object.assign({},sc,{ssr:Object.assign({},sc.ssr,{bocage:1,scouts:1,radioSmokeBreak:{A:1,L:1},noRoadCover:rural||sc.ssr.noRoadCover})});sc=this.sc;
   this.L(`Reglas de Normandía: setos +1 (N1)${rural?'; caminos rurales: los caminos no reducen la cobertura (N2)':''}; barrera de humo limitada (N3); exploradores (N4).`,'obj');}
  this.L(`Escenario ${sc.id}: ${sc.name}. ${sc.date}.`,'big');
  // objetivos
  for(const o of sc.obj.open){let c=o;if(o==='rand'){c=this.drawChit();}else this.chits.pool.splice(this.chits.pool.indexOf(o),1);if(c)this.chits.open.push(c);}
  const ctl=s=>sc.control==='deploy'?[]:(sc.control[s]==='all'?[1,2,3,4,5]:sc.control[s]);
  for(const s of ['A','L'])for(const n of ctl(s))this.objCtl[n]=s;
  // PV base: los PV del escenario ya incluyen los objetivos públicos fijos
  const fixedOpen=this.chits.open.filter((c,i)=>sc.obj.open[i]!=='rand');
  const save=this.chits.open;this.chits.open=fixedOpen;this.vpx=sc.vp-(this.objVal('A')-this.objVal('L'));this.chits.open=save;
  if(sc.ssr.hexCtl&&sc.ssr.hexCtl.inVp){let hv=0;for(const h in this.hctl){const V=this.hcVp?this.hcVp[h]:sc.ssr.hexCtl.vp;hv+=this.hctl[h]==='A'?V:this.hctl[h]==='L'?-V:0;}this.vpx-=hv;}/* el marcador de PV impreso ya incluye los hexes controlados al inicio */
  for(const s of ['A','L'])if(/^[A-Z]$/.test(sc.obj[s]||'')){const c=sc.obj[s];const i=this.chits.pool.indexOf(c);if(i>=0)this.chits.pool.splice(i,1);this.P[s].secret.push(c);}
  for(const s of ['A','L'])if(sc.obj[s]==='rand'){const c=this.drawChit();if(!c)continue;if(OBJCHITS[c].open){this.chits.open.push(c);this.L(`El objetivo secreto de ${SIDENAME[s]} (${c}) no tiene lado secreto y se revela.`);}else this.P[s].secret.push(c);}
  this.L(`Objetivos públicos: ${this.chits.open.join(', ')||'ninguno'}.`,'obj');
  // fuerzas
  const later={A:[],L:[]};this.toDeploy={A:[],L:[]};
  if(sc.ssr.medway){const ms=this.rand()<0.5?'A':'L';this.L(`Línea de detención del Medway: se elige al azar a ${SIDENAME[ms]} para colocar las fortificaciones junto al agua.`);const ob2={A:sc.ob.A.slice(),L:sc.ob.L.slice()};for(const f of [['trench',2],['foxholes',4],['wire',2]])ob2[ms].push([f[0],f[1],{adjW:1}]);sc=Object.assign({},sc,{ob:ob2});this.sc=sc;}
  for(const s of ['A','L']){const nat=this.P[s].nat;
   for(const [k0,n,o0] of sc.ob[s]){const o=o0||{};
    for(let i=0;i<n;i++){
     if(k0==='Partisan Sighting'){this.sightOff++;continue;}if(k0==='Sewer Entrance'){this.sewerOff++;continue;}
     if(FORTES[k0]){this.toDeploy[s].push({fort:k0,o});continue;}
     const k=/^[GSUBFIP]:/.test(k0)?k0:nat+':'+k0;const c=CAT[k];
     if(c.kind==='radio'){const w=this.newWpn(k,s);if(o.t){this.P[s].radioWait={w,slot:o.t};w.loc='time';}else{this.P[s].radio=w;w.loc='radio';}continue;}
     if(c.kind==='weapon'){const w=this.newWpn(k,s,{captured:!!o.captured,o});if(o.hid){w.loc='hidden';continue;}if(o.t){w.slot=o.t;w.loc='timew';}this.toDeploy[s].push({w:w.id,o});continue;}
     const u=this.newUnit(k,s,{o});
     if(o.hid){u.loc='hidden';continue;}
     if(o.t){u.loc='time';u.slot=o.t;if(o.at)u.at=o.at;}else this.toDeploy[s].push({u:u.id,o});}}}
  if(this.pS&&!sc.ssr.noPWeapons){const r=yield* this.roll(this.pS,'tirada de OB: armas partisanas (R4)',{noTrig:true});const n=Math.max(r.w,r.c);for(let i=0;i<n;i++){const w=this.newWpn('P:'+this.pDrawWpn(),this.pS,{o:{}});this.toDeploy[this.pS].push({w:w.id,o:{}});}this.L(`Armas partisanas robadas de la copa: ${n}.`,'good');}
  if(sc.ssr.reinfChoose){const x=sc.ssr.reinfChoose;const t=yield this.ask(x,'reinfSlot','¿En qué casilla del marcador de tiempo entran tus refuerzos?',[2,3,4,5,6,7,8,9,10,11,12].filter(t=>t>this.time).map(t=>({v:t,label:'Casilla '+t})));
   this.reinfSlot=t;for(const u of Object.values(this.units))if(u.side===x&&u.slot==='choose')u.slot=t;for(const w of Object.values(this.wpns))if(w.side===x&&w.slot==='choose')w.slot=t;this.L(`Los refuerzos de ${SIDENAME[x]} llegarán en la casilla ${t}.`);}
  // planeadores (29)
  if(sc.ssr.gliders){const pool=this.shuffle('ABCDEFGHJKLMNPQ'.split(''));this.gl={};for(const L of ALLHEX)delete this.B.h[L].obj;this.B.objHex={};
   sc.ssr.gliders.forEach((h0,i)=>{let h=h0;const a=1+Math.floor(this.rand()*6),b=1+Math.floor(this.rand()*6);if(a!==b){const n=dirNeighbor(h,a);if(n&&!this.impass(n))h=n;}
    const n=i+1;this.B.objHex[n]=h;this.B.h[h].obj=n;this.gl[n]={chit:pool[i],rev:false};this.L(`Planeador ${n} aterriza en ${h}.`);});}
  // armas que llegan como refuerzo se asignan a unidades que también llegan
  for(const s of ['A','L']){const ws=Object.values(this.wpns).filter(w=>w.side===s&&w.loc==='timew');
   for(const w of ws){const cand=Object.values(this.units).filter(u=>u.side===s&&u.loc==='time'&&u.slot===w.slot&&!u.wpn&&!this.isLeader(u));
    const u=cand.find(u=>!w.o.to||u.k.endsWith(w.o.to))||cand[0]||Object.values(this.units).find(u=>u.side===s&&u.loc==='time'&&u.slot===w.slot&&!u.wpn);
    if(u){u.wpn=w.id;w.unit=u.id;w.loc='unit';}
    this.toDeploy[s]=this.toDeploy[s].filter(x=>x.w!==w.id);}}
  // reservas (102)
  if(sc.ssr.reserves){const a=yield this.ask('A','reserves','Reservas: elige cuántas unidades alemanas entran más tarde y en qué casilla del marcador de tiempo.',
    [[7,1],[6,2],[5,3],[4,4],[3,5],[2,6],[1,7]].map(([n,t])=>({v:n+'@'+t,label:`${n} unidades en la casilla ${t}`})));
   const [n,t]=a.split('@').map(Number);this.reserveN=n;this.reserveT=t;}
  if(sc.ssr.vigorous){const a=yield this.ask('A','vigorous','ASALTO VIGOROSO: ¿cedes el control de la iniciativa a los Aliados? Si lo haces, tus refuerzos entran en la casilla 4; si no, en la 5.',[{v:'give',label:'Ceder la iniciativa (refuerzos en la casilla 4)'},{v:'keep',label:'Conservar la iniciativa (refuerzos en la casilla 5)'}]);
   const t=a==='give'?4:5;if(a==='give'){this.init='L';this.L('El Eje cede la iniciativa a los Aliados.');}
   for(const u of Object.values(this.units))if(u.side==='A'&&u.loc==='time')u.slot=t;for(const w of Object.values(this.wpns))if(w.side==='A'&&w.loc==='timew')w.slot=t;
   this.sc=Object.assign({},this.sc,{ssr:Object.assign({},this.sc.ssr,{reinfFx:(this.sc.ssr.reinfFx||[]).concat([{t,side:'A',surr:2}])})});this.L(`Los refuerzos del Eje llegarán en la casilla ${t}.`);}
  // minas de PF 8 (9)
  if(sc.ssr.mineOption){const a=yield this.ask('A','mineopt','Las minas tienen PF 8. ¿Prefieres bajarla a 7 y empezar con la carta G-32 (Artillería denegada) en la mano?',[{v:'no',label:'Mantener PF 8'},{v:'yes',label:'PF 7 y carta G-32'}]);
   if(a==='yes'){this.mineFP=7;this.startCards={A:['G-32']};}}
  if(sc.ssr.sewerFixed)this.sewers=sc.ssr.sewerFixed.slice();
  // fortificaciones fijas
  if(sc.ssr.screenSmoke)for(const h in sc.ssr.screenSmoke)this.hm[h].smoke=sc.ssr.screenSmoke[h];
  if(sc.fixedForts)for(const f in sc.fixedForts)for(const h of sc.fixedForts[f])this.hm[h].fort=f;
  // despliegue
  const D=sc.deploy;
  const order=D.mode==='seq'?[D.first,OTHER[D.first]]:D.mode==='alt'?['alt']:D.mode==='ratten'?['ratten']:['L','A'];
  for(const s of order){
   if(s==='alt'){yield* this.deployAlt();continue;}
   if(s==='ratten'){yield* this.rattenDeploy();continue;}
   yield* this.deploySide(s,false);
   if(sc.ssr.mineAdj===s)yield* this.mineAdjDeploy(s);
   if(this.pS===s&&this.sewerOff)yield* this.pPlaceSewers(s);
   if(this.pS===s)yield* this.pPlaceSights(s);
   if(sc.ssr.bombard&&s==='L'&&!this.bombDone){this.bombDone=1;for(const x of ['L','A'])for(let i=0;i<sc.ssr.bombard;i++){const h=yield* this.randomHexQuiet(x);if(this.isWater(h))continue;delete this.hm[h].fort;this.hm[h].fort='foxholes';}
    this.reshuffle('A');this.reshuffle('L');this.L('Bombardeo matutino: diez cráteres (pozos de tirador) en hexágonos al azar.');}}
  for(const s of ['L','A'])yield* this.deploySide(s,true);
  this.cellsLive=true;this.cellBase=new Set();for(const c of (this.cells||[]))for(const u of this.onMap('A'))if(u.hex===c.hex||NB[c.hex].includes(u.hex))this.cellBase.add(c.hex+'|'+u.id);/* el despliegue no cuenta como «entrar» */
  if(sc.control==='deploy'){yield* this.updateControlG();}
  if(sc.ssr.frozen){const ws=Object.values(this.wpns).filter(w=>w.side==='A'&&w.loc==='unit');const w=ws[Math.floor(this.rand()*ws.length)];if(w){w.broken=true;this.L(`Ultracongelados: ${esName(w.k)} empieza averiada.`);}}
  yield* this.updateControlG();
  // cartas iniciales
  const sc2=Object.assign({},sc.ssr.startCard||{},this.startCards||{});
  for(const s of ['A','L']){const P=this.P[s];const want=[].concat(sc2[s]||[]);
   for(const id0 of want){const id=id0.replace(/^R-/,'S-');const i=P.deck.indexOf(id);if(i>=0){P.deck.splice(i,1);P.hand.push(id);}}
   while(P.hand.length<P.hs){P.hand.push(P.deck.pop());}}
  this.inSetup=false;
  if(sc.ssr.creep){yield* this.creepBarrage();}
  if(sc.ssr.smokeBarrage){yield* this.smokeBarrage(sc.ssr.smokeBarrage);}
  this.L(`Mano inicial: ${SIDENAME.A} ${this.P.A.hand.length} cartas, ${SIDENAME.L} ${this.P.L.hand.length} cartas.`);
 },
 *preBombard(){const all=this.sc.ssr.preBombard.all;this.L('BOMBARDEO PREVIO: se barajan ambos mazos y se roban 5 hexes al azar de cada uno.','fire');this.reshuffle('A');this.reshuffle('L');
  const hx=[];for(const x of ['A','L'])for(let i=0;i<5;i++){yield* this.randomHex(x);hx.push(this.lastHex.hex);}
  yield* this.info(['A','L'],`BOMBARDEO PREVIO: caen sobre ${[...new Set(hx)].join(', ')}. Se destruyen los búnkeres de esos hexes y se rompen las unidades ${all?'':'alemanas '}en ellos y en los adyacentes.`);
  const area=new Set();for(const h of hx){area.add(h);for(const n of NB[h])area.add(n);}
  for(const h of hx)if(this.hm[h].fort==='bunker'){delete this.hm[h].fort;this.L(`El búnker de ${h} es destruido por el bombardeo.`,'elim');}
  for(const h of area)for(const u of this.at(h).slice())if((all||u.side==='A')&&u.loc==='map'&&!u.broken){yield* this.breakUnit(u);}
  yield* this.updateControlG();},
 *landing(items){const ss=this.sc.ssr.landing;this.toDeploy.L=this.toDeploy.L.filter(i=>!i.u);const cup=this.shuffle(items.filter(i=>i.u).map(i=>i.u));this.landCup=cup;for(const id of cup)this.units[id].loc='cup';
  this.L(`EL DESEMBARCO: las unidades estadounidenses se meten en una bolsa; se sacan ${ss.n} al azar y se colocan en las playas.`,'act');yield* this.info(['L'],`EL DESEMBARCO: se sacan ${ss.n} unidades al azar de la bolsa y las colocas en los hexes de playa.`);
  yield* this.landDraw('L',Math.min(ss.n,cup.length));yield* this.scaleCliff('L');},
 *landDraw(s,n){const ss=this.sc.ssr.landing,cup=this.landCup;for(let i=0;i<n;i++){const fr=ss.hexes.filter(h=>!this.at(h).length&&!this.impass(h));if(!cup.length||!fr.length)break;const id=cup.shift();
   const h=fr.length===1?fr[0]:yield this.ask(s,'landHex',`Desembarco: ¿en qué hex de playa colocas ${this.uname(this.units[id])}?`,fr.map(x=>({v:x,label:x,hex:x})),{unit:id});this.place(this.units[id],h);this.L(`${this.uname(this.units[id])} desembarca en ${h}.`,'move');}},
 *scaleCliff(s){const c=yield* this.reveal(s);const n=CARDS[c].w+1;yield* this.info([s],`ESCALADA DEL ACANTILADO: dado blanco ${CARDS[c].w} + 1 = ${n}. Avanzas ${n} unidades del pie al borde superior y se sacan otras tantas de la bolsa a las playas.`);this.L(`ESCALADA DEL ACANTILADO: dado blanco ${CARDS[c].w} + 1 = ${n}.`,'act');
  for(let k=0;k<n;k++){const pr=[];for(const u of this.onMap(s))if(!u.broken&&!u.sup)for(const t of NB[u.hex])if(this.B.edge(u.hex,t)==='Cliff'&&this.edgeDist(t,s)>this.edgeDist(u.hex,s)&&!this.impass(t)&&this.figIn(t,s)+this.fig(u)<=this.STK)pr.push([u,t]);if(!pr.length)break;
   const us=[...new Set(pr.map(p=>p[0]))];const uid=us.length===1?us[0].id:yield this.ask(s,'cliffUnit','Escalada: elige una unidad en la base del acantilado para que avance a lo alto.',us.map(x=>({v:x.id,label:`${this.uname(x)} en ${x.hex}`,unit:x.id,hex:x.hex})));
   const u=this.units[uid],ds=pr.filter(p=>p[0]===u).map(p=>p[1]);const d=ds.length===1?ds[0]:yield this.ask(s,'cliffHex',`¿A qué hex de lo alto del acantilado avanza ${this.uname(u)}?`,ds.map(x=>({v:x,label:x,hex:x})),{unit:u.id});
   this.L(`${this.uname(u)} escala el acantilado de ${u.hex} a ${d}.`,'move');this.place(u,d);}
  yield* this.landDraw(s,n);yield* this.updateControlG();yield* this.resolveMelees();},
 *waveAsk(s,msg,pool){const o=pool.map(it=>({v:it.u||it.w,label:it.u?this.uname(this.units[it.u]):esName(this.wpns[it.w].k)}));const v=o.length===1?o[0].v:yield this.ask(s,'waveSel',msg,o);return pool.find(it=>(it.u||it.w)===v);},
 *waveSetup(s,items){const ss=this.sc.ssr.waveSpec||{};const kd=it=>it.u?CAT[this.units[it.u].k].kind:'weapon';const isTank=it=>it.u&&CAT[this.units[it.u].k].tank;
  const pool=k=>items.filter(it=>!it._wv&&kd(it)===k&&!isTank(it)&&!(it.u&&this.units[it.u].o&&this.units[it.u].o.at)&&!(it.w&&this.wpns[it.w].o&&this.wpns[it.w].o.hex));const taken=[];
  const put=(it,t)=>{it._wv=1;if(it.u){const u=this.units[it.u];u.loc='time';u.slot=t;}else{const w=this.wpns[it.w];w.loc='timew';w.slot=t;}taken.push(it);this.L(`${SIDENAME[s]}: ${it.u?this.uname(this.units[it.u]):esName(this.wpns[it.w].k)} en la casilla ${t} del Registro de Tiempo (oleadas).`,'act');};
  const slot=function*(g,msg){return +(yield g.ask(s,'waveSlot',msg,[{v:'1',label:'Casilla 1'},{v:'3',label:'Casilla 3'}]));};
  for(const t of [1,3]){let it=yield* this.waveAsk(s,`2.ª y 3.ª oleadas: elige un Líder para la casilla ${t} (al menos 1 Líder y 1 Escuadra en cada una).`,pool('leader'));if(it)put(it,t);
   it=yield* this.waveAsk(s,`Elige una Escuadra para la casilla ${t}.`,pool('squad'));if(it)put(it,t);}
  {const it=yield* this.waveAsk(s,'Elige la tercera Escuadra de las oleadas.',pool('squad'));if(it)put(it,yield* slot(this,'¿En qué casilla entra esa Escuadra?'));}
  for(let i=0;i<2;i++){const it=yield* this.waveAsk(s,'Elige un Arma para las oleadas.',pool('weapon'));if(it)put(it,yield* slot(this,'¿En qué casilla entra esa Arma?'));}
  for(let i=0;i<2;i++){const it=yield* this.waveAsk(s,'Elige un Equipo para las oleadas.',pool('team'));if(it)put(it,yield* slot(this,'¿En qué casilla entra ese Equipo?'));}
  this.toDeploy[s]=this.toDeploy[s].filter(it=>!taken.includes(it));},
 *smokeBarrage(s){this.L('CORTINA DE HUMO: 10 hexes al azar.','act');yield* this.info([s],'CORTINA DE HUMO: se ponen marcadores de Humo en 10 hexes al azar con tu mazo de Destino.');for(let i=0;i<10;i++){const h=yield* this.randomHex(s);this.putSmoke(h);}this.reshuffle(s);},
 *creepBarrage(){const tgt=ALLHEX.filter(h=>this.at(h,'A').length);this.L('BARRERA RODANTE: tirada de Impacto de Artillería de 12 FP contra cada hex ocupado por el Eje (sin disparadores de dados).','fire');yield* this.info(['A','L'],`BARRERA RODANTE: impacto de 12 FP sobre ${tgt.length} hexes ocupados por el Eje. Si el ataque supera el doble de la defensa, la unidad queda KO y vuelve en la casilla 4 del Registro de Tiempo.`);this.inTrig++;try{for(const x of tgt){if(!this.at(x,'A').length)continue;const ro=yield* this.roll('L','barrera rodante en '+x,{noTrig:true});const tot=12+ro.sum+(this.B.h[x].t==='Woods'?2:0);this.L(`Barrera en ${x}: 12 + ${ro.sum}${this.B.h[x].t==='Woods'?' +2':''} = ${tot}.`,'fire');for(const side of ['A','L'])if(this.at(x,side).length)yield* this.defend(side,[x],tot,{art:true,fromHexes:[],creep:true});}}finally{this.inTrig--;}
  for(const s of ['A','L'])this.reshuffle(s);yield* this.updateControlG();},
 deployHexes(s,item){const D=this.sc.deploy[s];const sc=this.sc;
  let hs=ALLHEX.filter(h=>!this.impass(h));
  if(D.hexes)hs=hs.filter(h=>D.hexes.some(x=>x===h||adj(x,h)));
  else if(D.zone){hs=hs.filter(h=>this.zoneOf(h)===D.zone||(item&&item.fort&&item.o&&item.o.nml&&this.zoneOf(h)==='NML'));}
  else if(D.nearObj)hs=hs.filter(h=>D.nearObj.some(n=>this.B.objHex[n]&&hexDist(h,this.B.objHex[n])<=D.r));
  else if(D.depth!==undefined||D.extra)hs=hs.filter(h=>this.edgeDist(h,s)<D.depth||(D.extra&&D.extra.includes(h)));
  if(this.sc.ssr.noWpnHex&&this.sc.ssr.noWpnHex.side===s&&item&&item.w)hs=hs.filter(h=>h!==this.sc.ssr.noWpnHex.hex);
  if(this.sc.ssr.brushOnly&&this.sc.ssr.brushOnly[s]){const f=hs.filter(h=>this.B.h[h].t==='Brush');if(f.length)hs=f;}
  if(this.sc.ssr.roadDeploy&&this.sc.ssr.roadDeploy[s]&&item&&item.u){const f=hs.filter(h=>this.B.h[h].road);if(f.length)hs=f;}
  if(D.contig&&item&&item.u){const own=this.onMap(s).map(u=>u.hex);if(own.length){const f=hs.filter(h=>own.some(x=>x===h||adj(x,h)));if(f.length)hs=f;}}
  if(D.cols&&item&&item.u)hs=hs.filter(h=>D.cols.includes(h[0]));
  if(D.single&&item&&item.u)hs=hs.filter(h=>!this.at(h,s).length);
  if(item&&item.fort&&item.o&&item.o.adjW){const ob5=this.B.objHex['5'];const wt=h=>TER[this.B.h[h].t].water;hs=ALLHEX.filter(h=>!this.impass(h)&&!wt(h)&&h!==ob5&&NB[h].some(wt));}
  if(item&&item.fort&&item.o&&item.o.fdepth)hs=ALLHEX.filter(h=>!this.impass(h)&&this.edgeDist(h,s)<item.o.fdepth);
  if(sc.ssr.gunEmpl&&s==='A'&&item&&item.u){const SQ=['squad','team'],K=CAT[this.units[item.u].k].kind,bk=sc.ssr.hexCtl.hexes;
   if(SQ.includes(K)&&!CAT[this.units[item.u].k].tank){const E=bk.filter(h=>!this.impass(h)&&!this.at(h,'A').some(x=>SQ.includes(CAT[x.k].kind)));
    const un=this.toDeploy.A.filter(it=>it.u&&this.units[it.u].loc!=='map'&&SQ.includes(CAT[this.units[it.u].k].kind)).length;
    const rows=ALLHEX.filter(h=>!this.impass(h)&&'ABCDEFG'.includes(h[0]));hs=[...new Set(un<=E.length?E:E.concat(rows))];}
   else if(K==='leader'){const q=hs.filter(h=>'ABCDEFG'.includes(h[0])&&this.at(h,'A').some(x=>SQ.includes(CAT[x.k].kind)));if(q.length)hs=q;}}
  if(item&&item.u&&this.units[item.u].o.fo)hs=ALLHEX.filter(h=>!this.impass(h)&&!this.at(h,'A').length);
  if(item&&item.u&&this.units[item.u].o.at)hs=[this.units[item.u].o.at];
  {const u0=item&&item.u?this.units[item.u]:null,o0=u0?u0.o:(item&&item.o)||{};
   if(D.near)hs=hs.filter(h=>hexDist(h,D.near[0])<=D.near[1]);
   if(D.nearAny)hs=hs.filter(h=>D.nearAny.some(([x,r])=>hexDist(h,x)<=r));
   if(D.far)hs=hs.filter(h=>hexDist(h,D.far[0])>=D.far[1]);
   if(D.exact)hs=hs.filter(h=>D.exact.includes(h));
   if(D.rows)hs=hs.filter(h=>D.rows.includes(+h.slice(1)));
   if(D.cl)hs=hs.filter(h=>D.cl.includes(h[0]));
   if(D.notCols)hs=hs.filter(h=>!D.notCols.includes(h[0]));
   if(D.lvEq!==undefined)hs=hs.filter(h=>this.B.lv(h)===D.lvEq);
   if(D.lvMin!==undefined)hs=hs.filter(h=>this.B.lv(h)>=D.lvMin);
   if(D.lv0)hs=hs.filter(h=>this.B.lv(h)===0);
   if(D.nearBld)hs=hs.filter(h=>this.B.h[h].t==='Building'||NB[h].some(n=>this.B.h[n].t==='Building'));
   if(D.line&&item&&!item.fort){const ref=D.line.side;const sg=h=>this.lineSide(h,D.line.pts);const r=sg(ref);hs=hs.filter(h=>{const v=sg(h);return v===0||v===r;});}
   if(u0&&D.terr)hs=hs.filter(h=>D.terr.includes(this.B.h[h].t));
   if(u0&&D.onRoad)hs=hs.filter(h=>this.B.h[h].road);
   if(u0&&D.noRoad)hs=hs.filter(h=>!this.B.h[h].road);
   if(u0&&D.noRoadAdj)hs=hs.filter(h=>!this.B.h[h].road&&!NB[h].some(n=>this.B.h[n].road));
   if(u0&&D.spread){const ld=this.isLeader(u0);hs=hs.filter(h=>{const nb=NB[h].filter(n=>this.at(n,s).length);if(ld)return true;return !nb.some(n=>this.at(n,s).some(x=>!this.isLeader(x)))&&!this.at(h,s).length;});}
   if(u0&&o0.bridge)hs=ALLHEX.filter(h=>this.B.h[h].bridge&&!this.enemyIn(h,s));
   if(u0&&o0.pick)hs=hs.filter(h=>o0.pick.includes(h));
   if(u0&&o0.rows)hs=hs.filter(h=>o0.rows.includes(+h.slice(1)));
   if(u0&&o0.cols)hs=hs.filter(h=>o0.cols.includes(h[0]));
   if(u0&&o0.obj)hs=hs.filter(h=>o0.obj.some(n=>this.B.objHex[n]&&(h===this.B.objHex[n]||this.B.bldHexes(this.B.objHex[n]).includes(h))));
   if(item&&item.fort&&this.sc.ssr.noFortHill)hs=hs.filter(h=>this.B.lv(h)<=0);
   if(item&&item.fort&&D.fortTerr)hs=hs.filter(h=>D.fortTerr.includes(this.B.h[h].t));
   if(item&&item.fort&&this.sc.ssr.fortCols)hs=hs.filter(h=>this.sc.ssr.fortCols.includes(h[0]));
   if(item&&item.fort&&D.fortNoRail)hs=hs.filter(h=>!this.B.h[h].rail);
   if(u0&&D.bldRoadBunk)hs=hs.filter(h=>this.B.h[h].t==='Building'||this.B.h[h].road||this.hm[h].fort==='bunker');
   if(item&&item.fort&&D.fortRows)hs=hs.filter(h=>D.fortRows.includes(+h.slice(1)));
  }
  if(item&&!item.fort)hs=hs.filter(h=>!this.enemyIn(h,s)&&!(this.bridge&&this.bridge.n>0&&h===this.bridge.hex&&!(item.u&&s==='A'&&/Pionier/.test(this.units[item.u].k))));
  if(D.chain&&item&&item.u){const mine=this.onMap(s);if(mine.length)hs=hs.filter(h=>mine.some(u=>u.hex===h||adj(u.hex,h)));}
  if(item&&item.fort){hs=hs.filter(h=>!this.isWater(h)&&!this.hm[h].fort);if(item.o.nearBuilding)hs=hs.filter(h=>this.B.h[h].t==='Building'||NB[h].some(n=>this.B.h[n].t==='Building'));}
  if(item&&item.u&&this.units[item.u].o.sherman&&this.shermanHex)hs=[this.shermanHex];
  else if(item&&item.u&&this.units[item.u].o.sherman)hs=hs.filter(h=>this.B.h[h].t==='Open'&&!this.B.lv(h));
  if(item&&item.u){const u=this.units[item.u];hs=hs.filter(h=>this.figIn(h,s)+this.fig(u)<=this.STK);}
  return hs;},
 lineSide(h,pts){const [x,y]=hexPx(h);let best=1e9,sg=0;const P=pts.map(q=>hexPx(q));
  for(let i=0;i+1<P.length;i++){const [d]=segDist(x,y,P[i][0],P[i][1],P[i+1][0],P[i+1][1]);if(d<best){best=d;const cr=(P[i+1][0]-P[i][0])*(y-P[i][1])-(P[i+1][1]-P[i][1])*(x-P[i][0]);sg=cr>0?1:-1;}}
  return best<MAPGEO.dy*0.45?0:sg;},
 zoneOf(h){const [ax,ay]=hexPx('A2'),[bx,by]=hexPx('O9');const [x,y]=hexPx(h);const [d]=segDist(x,y,ax,ay,bx,by);
  if(d<MAPGEO.dy*0.5)return 'NML';const cr=(bx-ax)*(y-ay)-(by-ay)*(x-ax);return cr>0?'SW':'NE';},
 *deploySide(s,late){
  if(this.sc.ssr.mosley&&s==='L'&&!late&&!this.cellsDone){this.cellsDone=1;yield* this.mosleySetup();}
  const items=this.toDeploy[s].filter(it=>{const o=it.o||{};const isLate=!!(o.late||(o.fo)||(this.sc.ssr.hiddenGun&&it.hiddenGun));return late?isLate:!isLate;});
  if(!items.length)return;
  // dotación + IG18 oculto (4)
  if(!late&&this.sc.ssr.hiddenGun&&s==='A'&&!this.hgDone){this.hgDone=1;const gun=items.find(it=>it.w&&this.wpns[it.w].k==='G:IG 18 Gun');const wt=items.find(it=>it.u&&this.units[it.u].k==='G:Weapon Team');
   if(gun&&wt){gun.hiddenGun=wt.hiddenGun=1;this.toDeploy[s]=this.toDeploy[s];return yield* this.deploySide(s,false);}}
  // reservas (102): las primeras N unidades no líderes elegidas van al tiempo
  if(this.reserveN&&s==='A'&&!late){const cand=items.filter(it=>it.u);
   const sel=yield this.ask('A','reservePick',`Elige ${this.reserveN} unidad(es) que entrarán en la casilla ${this.reserveT}.`,cand.map(it=>({v:it.u,label:this.uname(this.units[it.u]),unit:it.u})),{multi:{min:this.reserveN,max:this.reserveN}});
   for(const id of sel){const u=this.units[id];u.loc='time';u.slot=this.reserveT;}this.toDeploy.A=this.toDeploy.A.filter(it=>!sel.includes(it.u));this.reserveN=0;return yield* this.deploySide(s,late);}
  {const H=this.sc.ssr.hiddenTT&&this.sc.ssr.hiddenTT[s];this.hidDone=this.hidDone||{};
   if(H&&!late&&!this.hidDone[s]){this.hidDone[s]=1;const cand=items.filter(it=>it.u&&this.units[it.u].loc!=='time');
    if(cand.length){const sel=yield this.ask(s,'reservePick',`Unidades ocultas: elige hasta ${H.n} unidad(es) que empiezan en el Registro de Tiempo en vez de en el mapa.`,cand.map(it=>({v:it.u,label:this.uname(this.units[it.u]),unit:it.u})),{multi:{min:0,max:H.n}});
     if(sel.length){let t=H.t;if(Array.isArray(t))t=yield this.ask(s,'reinfSlot','¿En qué casilla del Registro de Tiempo entran?',t.map(x=>({v:x,label:String(x)})),{});
      for(const id of sel){const u=this.units[id];u.loc='time';u.slot=t;u.hid=1;}this.toDeploy[s]=this.toDeploy[s].filter(it=>!sel.includes(it.u));this.L(`${SIDENAME[s]} oculta ${sel.length} unidad(es) en la casilla ${t} del Registro de Tiempo.`);return yield* this.deploySide(s,late);}}}}
  if(this.sc.ssr.preBombard&&s==='L'&&!late&&!this.pbDone){this.pbDone=1;yield* this.preBombard();}
  if(this.sc.ssr.landing&&s==='L'&&!late&&!this.lnDone){this.lnDone=1;yield* this.landing(items);return yield* this.deploySide(s,late);}
  if(this.sc.ssr.waves===s&&!late&&!this.wvDone){this.wvDone=1;yield* this.waveSetup(s,items);return yield* this.deploySide(s,late);}
  if(this.sc.ssr.flotsam===s&&!late&&!this.flDone){this.flDone=1;const wi=items.filter(it=>it.w&&['MMG','HMG','Satchel Charge','Flamethrower'].some(n=>this.wpns[it.w].k.endsWith(n)));if(wi.length>2){const sh=this.shuffle(wi.slice()),out=sh.slice(2);for(const it of out)this.wpns[it.w].loc='flotsam';this.toDeploy[s]=this.toDeploy[s].filter(it=>!out.includes(it));yield* this.info([s],`RESTOS FLOTANTES: conservas 2 de tus 5 armas al azar; las otras ${out.length} se apartan y podrás recuperarlas con un evento Rebuscar.`);this.L(`Restos flotantes: ${SIDENAME[s]} conserva 2 de sus 5 armas; las otras ${out.length} se apartan.`,'act');return yield* this.deploySide(s,late);}}
  {const HZ=this.sc.ssr.hidZone;if(HZ&&s===HZ.side&&!late&&!this.hzDone){this.hzDone=1;
   const cand=items.filter(it=>(it.w&&HZ.w.some(n=>this.wpns[it.w].k.endsWith(n)))||(it.u&&HZ.u.some(n=>this.units[it.u].k.endsWith(n))));
   if(cand.length){const sel=yield this.ask(s,'hidSet','Posiciones ocultas: elige las piezas que apartas del despliegue; podrás ponerlas en juego gratis durante la partida.',cand.map(it=>({v:it.u||it.w,label:it.u?this.uname(this.units[it.u]):esName(this.wpns[it.w].k)})),{multi:{min:0,max:cand.length}});
    for(const id of sel){if(this.units[id])this.units[id].loc='hidden';else this.wpns[id].loc='hidden';}
    this.toDeploy[s]=this.toDeploy[s].filter(it=>!sel.includes(it.u)&&!sel.includes(it.w));if(sel.length)this.L(`${SIDENAME[s]} aparta ${sel.length} pieza(s) en posiciones ocultas.`);return yield* this.deploySide(s,late);}}}
  const D=this.sc.deploy[s];
  // aleatorio (7)
  if(D.randomDrop&&!late){yield* this.randomDrop25(s,items);return;}
  if(D.paraDrop&&!late){yield* this.paraDrop(s,items);return;}
  if(this.sc.ssr.paraLand&&s==='A'&&!late){const us=items.filter(i=>i.u&&this.units[i.u].loc!=='time').map(i=>this.units[i.u]);const sq=us.filter(u=>!this.isLeader(u));
   for(const it of items.filter(i=>i.w)){const w=this.wpns[it.w];const c=sq.filter(u=>!u.wpn);if(!c.length)continue;const v=c.length===1?c[0].id:yield this.ask(s,'deployW',`Despliegue: ¿qué unidad lleva ${esName(w.k)}? (antes de aterrizar)`,c.map(u=>({v:u.id,label:this.uname(u),unit:u.id})),{wpn:w.id,deploy:true});const u=this.units[v];u.wpn=w.id;w.unit=u.id;w.loc='unit';}
   yield* this.paraLandGroup(s,us);this.toDeploy[s]=this.toDeploy[s].filter(i=>!(i.u||i.w)||(i.u&&this.units[i.u].loc==='time')||(i.w&&this.wpns[i.w].loc==='timew'));yield* this.updateControlG();return;}
  if(D.random&&!late){for(const it of items.filter(i=>i.u)){const u=this.units[it.u];for(let k=0;k<20;k++){const h=yield* this.randomHexQuiet(s);const opts=[h,...NB[h]].filter(x=>!this.impass(x)&&this.figIn(x,s)+this.fig(u)<=this.STK);
     if(opts.length){this.place(u,opts[Math.floor(this.rand()*opts.length)]);break;}}}
   this.L(s==='L'&&this.pS===s?'Los partisanos se despliegan en o junto a un hexágono al azar por unidad.':'Los soviéticos se despliegan al azar.');this.reshuffle(s);}
  if(this.sc.ssr.mustObj&&this.sc.ssr.mustObj.side===s&&!late&&!this.moDone){this.moDone=1;for(const n of this.sc.ssr.mustObj.objs){const cand=items.filter(i=>i.u&&this.units[i.u].loc!=='map'&&this.units[i.u].loc!=='time'&&CAT[this.units[i.u].k].kind==='squad'&&!CAT[this.units[i.u].k].tank);if(!cand.length)break;const oh=this.B.objHex[n];if(!oh)continue;
   const hs=this.B.bldHexes(oh).filter(h=>!this.impass(h));if(!hs.length)continue;
   const id=cand.length===1?cand[0].u:yield this.ask(s,'mustObjUnit',`Objetivo ${n}: elige la escuadra que debe desplegar en él.`,cand.map(i=>({v:i.u,label:this.uname(this.units[i.u]),unit:i.u})),{deploy:true});
   const h=hs.length===1?hs[0]:yield this.ask(s,'mustObjHex',`Objetivo ${n}: coloca ${this.uname(this.units[id])}.`,hs.map(x=>({v:x,label:x,hex:x})),{unit:id,deploy:true});this.place(this.units[id],h);}}
  const units=items.filter(i=>i.u&&this.units[i.u].loc!=='map'&&this.units[i.u].loc!=='time');
  units.sort((a,b)=>(a.o&&a.o.pick?0:1)-(b.o&&b.o.pick?0:1));
  for(const it of units){const u=this.units[it.u];const hs=this.deployHexes(s,it);if(!hs.length){this.L(`Sin hexágono para ${this.uname(u)}.`);continue;}
   const h=yield this.ask(s,'deploy',`Despliegue (${SIDENAME[s]}): coloca ${this.uname(u)}.`,hs.map(h=>({v:h,label:h,hex:h})),{unit:u.id,deploy:true});
   if(h==='auto'){continue;}this.place(u,h);if(u.o.sherman)this.shermanHex=h;}
  for(const it of items.filter(i=>i.w)){const w=this.wpns[it.w];
   let cand=this.onMap(s).filter(u=>!u.wpn&&(w.o.pair?(u.o&&u.o.pair===w.o.pair):!(u.o&&(u.o.pair||u.o.noOb))));if(w.o.to)cand=cand.filter(u=>u.k.endsWith(w.o.to))||cand;if(w.o.sherman)cand=cand.filter(u=>u.hex===this.shermanHex);
   if(w.o.to&&!cand.length)cand=this.onMap(s).filter(u=>!u.wpn&&!(u.o&&(u.o.pair||u.o.noOb)));
   if(w.o.hex){const c3=cand.filter(u=>u.hex===w.o.hex);if(c3.length)cand=c3;}
   if(this.sc.ssr.mudGun===w.k&&this.sc.ssr.mudDeploy){const c2=cand.filter(u=>this.sc.ssr.mudDeploy.includes(u.hex));if(c2.length)cand=c2;}
   if(!cand.length){this.L(`Nadie puede llevar ${esName(w.k)}.`);continue;}
   const v=yield this.ask(s,'deployW',`Despliegue: ¿qué unidad lleva ${esName(w.k)}?`,cand.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex})),{wpn:w.id,deploy:true});
   const u=this.units[v];u.wpn=w.id;w.unit=u.id;w.loc='unit';if(w.o.sherman)w.sherman=1;if(w.o.lock)w.lock=w.o.lock;if(w.o.panzerfaust)w.pzf=1;}
  for(const it of items.filter(i=>i.fort)){if(it.o.sherman){if(this.shermanHex)this.hm[this.shermanHex].fort='bunker';continue;}
   const hs=this.deployHexes(s,it);if(!hs.length)continue;
   const h=yield this.ask(s,'deployF',`Despliegue: coloca ${FORTES[it.fort].toLowerCase()}.`,hs.map(h=>({v:h,label:h,hex:h})),{fort:it.fort,deploy:true});this.hm[h].fort=it.fort;}
  yield* this.updateControlG();},
 *rattenDeploy(){ // Rattenkrieg (40): 24 hexes de Escombros y Grupos en o junto a hexes aleatorios
  const rub=[];for(const x of ['A','L'])for(let i=0;i<12;i++){const h=yield* this.randomHexQuiet(x);if(!rub.includes(h)){rub.push(h);this.hm[h].ratRubble=1;}}
  this.L(`Rattenkrieg: marcadores de Escombros en ${rub.length} hexes aleatorios (${rub.join(', ')}).`);
  const groups={};for(const x of ['A','L'])for(const it of this.toDeploy[x]){const g=(it.o||{}).grp;if(g){(groups[g]=groups[g]||{s:x,items:[]}).items.push(it);}}
  for(const n of Object.keys(groups).map(Number).sort((a,b)=>a-b)){const G=groups[n],x=G.s;
   const r=[yield* this.randomHexQuiet(x),yield* this.randomHexQuiet(x)];r.sort((a,b)=>this.edgeDist(a,x)-this.edgeDist(b,x));const base=r[0];
   const us=G.items.filter(i=>i.u).map(i=>this.units[i.u]);const fg=us.reduce((a,u)=>a+this.fig(u),0);
   let opts=[base,...NB[base]].filter(q=>!this.impass(q)&&!this.enemyIn(q,x)&&this.figIn(q,x)+fg<=this.STK);
   if(!opts.length)opts=ALLHEX.filter(q=>!this.impass(q)&&!this.enemyIn(q,x)&&this.figIn(q,x)+fg<=this.STK&&hexDist(q,base)<=3);
   if(!opts.length){this.L(`Grupo ${n}: sin hex disponible.`);continue;}
   const h=yield this.ask(x,'deploy',`Rattenkrieg (${SIDENAME[x]}): coloca el Grupo ${n} en o junto a ${base}.`,opts.map(q=>({v:q,label:q,hex:q})),{unit:us[0].id,deploy:true});
   for(const u of us)this.place(u,h);
   for(const it of G.items.filter(i=>i.w)){const w=this.wpns[it.w];const c=us.filter(u=>!u.wpn).sort((a,b)=>(CAT[a.k].kind==='leader'?1:0)-(CAT[b.k].kind==='leader'?1:0))[0];
    if(c){c.wpn=w.id;w.unit=c.id;w.loc='unit';}}
   for(const it of G.items.filter(i=>i.fort))this.hm[h].fort=it.fort;
   this.L(`Grupo ${n} (${SIDENAME[x]}) desplegado en ${h} (hex aleatorio ${base}).`);}
  for(const x of ['A','L'])this.toDeploy[x]=this.toDeploy[x].filter(it=>!(it.o&&it.o.grp));
  this.reshuffle('A');this.reshuffle('L');},
 *deployAlt(){ // despliegue alterno (101)
  let s=this.sc.deploy.first;const left={A:this.toDeploy.A.slice(),L:this.toDeploy.L.slice()};
  while(left.A.length||left.L.length){if(!left[s].length){s=OTHER[s];continue;}
   const it=left[s].shift();const one={A:[],L:[]};one[s]=[it];const save=this.toDeploy;this.toDeploy=one;yield* this.deploySide(s,false);this.toDeploy=save;s=OTHER[s];}},
 *randomHexQuiet(s){const P=this.P[s];if(!P.deck.length)this.reshuffle(s);const c=P.deck.pop();P.disc.push(c);return CARDS[c].hex;},
 // ---------------- turno ----------------
 isHero(u){return CAT[u.k].kind==='hero'||!!(this.sc.ssr.heroLike&&u.k.endsWith(this.sc.ssr.heroLike));},
 *turn(s){const P=this.P[s];P.ordersUsed=0;this.heroUsed=false;
  if(this.bridge&&this.bridge.n>0&&s==='A'&&this.turnNo>1){const b=this.bridge;if(this.at(b.hex,'A').some(u=>/Pionier/.test(u.k)&&!u.broken)){b.n--;this.L(`Reparación del puente: se retira un marcador de Suprimido de ${b.hex} (quedan ${b.n}).`,'obj');if(b.n===0){this.objCtl[b.obj]='A';this.L(`¡Puente reparado! El Eje controla el objetivo ${b.obj} y ${b.hex} es accesible para todos.`,'obj');}}}
  if(this.sc.ssr.ordersByLeaders===s){P.orders=this.onMap(s).filter(u=>CAT[u.k].kind==='leader').length;}this.P.A.rr=false;this.P.L.rr=false;this.P.A.opAct=new Set();this.P.L.opAct=new Set();this.P.A.opUsed=new Set();this.P.L.opUsed=new Set();
  for(const u of Object.values(this.units))u.act=false;
  this.L(`— Turno ${this.turnNo}: ${SIDENAME[s]} (${NATNAME[P.nat]}) —`,'turn');
  if((this.irr||this.sc.ssr.stal)&&s==='A'){this.meleeNow=true;try{yield* this.resolveMelees();}finally{this.meleeNow=false;}yield* this.updateControlG();} // R5.2: las melés se resuelven al inicio del turno del Eje
  let passed=false;
  for(;;){if(P.ordersUsed>=P.orders)break;
   const opts=[];for(const c of P.hand){const o=CARDS[c].ord;const why=this.orderLegal(s,o);opts.push({v:'o:'+c,card:c,label:`${ORDES[o]}`,disabled:why!==true,why:why===true?'':why});if(this.sc.ssr.mob===s&&o==='confuse'&&!opts.some(x=>x.v.startsWith('m:'))&&P.hand.filter(k=>CARDS[k].ord==='confuse').length>=2&&this.orderLegal(s,'advance')===true)opts.push({v:'m:'+c,card:c,label:'Avance (Turba: 2 Confusiones en el mando)'});
   if(this.sc.ssr.ranger===s&&o==='confuse'&&CARDS[c].act==='none'&&this.orderLegal(s,'advance')===true)opts.push({v:'r:'+c,card:c,label:'Avanzar (Tácticas de Ranger)'});}
   const legalAny=opts.some(o=>!o.disabled);
   const hero=this.sc.ssr.heroFree===s&&!this.heroUsed&&this.onMap(s).find(u=>CAT[u.k].kind==='hero');
   if(hero){if(this.canStep(hero))opts.push({v:'heroMove',label:`Orden gratuita: mover a ${esName(hero.k)}`});if(this.fireActivatable(hero))opts.push({v:'heroFire',label:`Orden gratuita: fuego de ${esName(hero.k)}`});}
   if(P.ordersUsed===0)opts.push({v:'pass',label:`Pasar y descartar (hasta ${P.dl})`});else opts.push({v:'end',label:'Terminar el turno'});
   for(const u of Object.values(this.units))if(u.side===s&&u.loc==='hidden')opts.push({v:'hid:'+u.id,label:`Poner en juego (fuerza oculta, gratis): ${this.uname(u)}`,unit:u.id});
   for(const w of Object.values(this.wpns))if(w.side===s&&w.loc==='hidden')opts.push({v:'hid:'+w.id,label:`Poner en juego (fuerza oculta, gratis): ${esName(w.k)}`});
   for(const w of Object.values(this.wpns))if(w.side===s&&w.loc==='unit'&&this.units[w.unit]&&this.units[w.unit].loc==='map')opts.push({v:'dropW:'+w.id,label:`Eliminar voluntariamente ${esName(w.k)}${w.broken?' (averiada)':''} de ${esName(this.units[w.unit].k)} en ${this.units[w.unit].hex} (regla 11.3)`,unit:w.unit,minor:true});
   const a=yield this.ask(s,'main',P.ordersUsed===0?`Tu turno: juega una carta como orden (${P.orders} como máximo) o pasa.`:`Órdenes dadas: ${P.ordersUsed}/${P.orders}. ¿Otra orden?`,opts,{main:true});
   if(a==='pass'){yield* this.pass(s);passed=true;break;}
   if(a==='end')break;
   if(typeof a==='string'&&a.startsWith('hid:')){const id=a.slice(4);
    if(this.units[id]){const u=this.units[id];const HZ=this.sc.ssr.hidZone;const hs=HZ&&HZ.side===s?ALLHEX.filter(h=>+h.slice(1)>=HZ.rowMin&&!this.impass(h)&&!this.isWater(h)&&this.hexCover(h)>=1&&!this.enemyIn(h,s)&&this.figIn(h,s)+this.fig(u)<=this.STK):[...new Set(this.onMap(s).map(x=>x.hex))].filter(h=>this.figIn(h,s)+this.fig(u)<=this.STK);
     if(!hs.length){u.loc='pool';this.L(`Sin hexágono amigo para ${this.uname(u)}.`);continue;}
     const h=yield this.ask(s,'hidHex',`Fuerza oculta: coloca ${this.uname(u)} en un hexágono ocupado por tus unidades.`,hs.map(h=>({v:h,label:h,hex:h})),{unit:u.id});this.place(u,h);this.L(`${SIDENAME[s]} pone en juego ${this.uname(u)} en ${h} (fuerza oculta).`,'good');}
    else{const w=this.wpns[id];const us=this.onMap(s).filter(x=>!x.wpn&&!CAT[x.k].tank);
     if(!us.length){this.L(`Nadie puede recibir ${esName(w.k)}.`);continue;}
     const v=yield this.ask(s,'hidWpn',`Fuerza oculta: ¿qué unidad recibe ${esName(w.k)}?`,us.map(x=>({v:x.id,label:`${this.uname(x)} en ${x.hex}`,unit:x.id,hex:x.hex})),{wpn:w.id});const x=this.units[v];x.wpn=w.id;w.unit=x.id;w.loc='unit';this.L(`${SIDENAME[s]} pone en juego ${esName(w.k)} con ${this.uname(x)} (fuerza oculta).`,'good');}
    continue;}
   if(typeof a==='string'&&a.startsWith('dropW:')){const w=this.wpns[a.slice(6)];if(w&&w.loc==='unit'){const u=this.units[w.unit];this.L(`${SIDENAME[s]} elimina voluntariamente ${esName(w.k)} de ${esName(u.k)}.`,'minor');this.elimWpn(w);}continue;}
   if(a==='heroMove'||a==='heroFire'){this.heroUsed=true;this.heroOnly=this.onMap(s).find(u=>CAT[u.k].kind==='hero').id;this.L(`Medalla de Honor: orden gratuita para ${esName(this.units[this.heroOnly].k)}.`,'order');
    try{yield* this.doOrder(s,a==='heroMove'?'move':'fire');}finally{this.heroOnly=null;}yield* this.resolveMelees();yield* this.updateControlG();continue;}
   if(a.startsWith('m:')){const cs=P.hand.filter(k=>CARDS[k].ord==='confuse').slice(0,2);if(cs.length<2)continue;for(const k of cs)this.playCard(s,k);P.ordersUsed++;this.L(`${SIDENAME[s]} juega 2 Confusiones en el mando a la vez como una orden de Avance (Turba).`,'order');this.noMeleeAdv=true;try{yield* this.doOrder(s,'advance');}finally{this.noMeleeAdv=false;}yield* this.resolveMelees();yield* this.updateControlG();continue;}
   const c=a.slice(2);const o=a.startsWith('r:')?'advance':CARDS[c].ord;if(this.orderLegal(s,o)!==true)continue;
   this.playCard(s,c);P.ordersUsed++;this.L(`${SIDENAME[s]} juega la orden ${ORDES[o]} (${c}).`,'order');
   yield* this.doOrder(s,o);yield* this.resolveMelees();yield* this.updateControlG();}
  yield* this.stacking();
  {const da=this.sc.ssr.discardAny&&this.sc.ssr.discardAny[s];
   if(da&&P.ordersUsed>0&&P.hand.length){const sel=yield this.ask(s,'discard',`Regla especial: puedes descartar hasta ${da} carta(s) aunque hayas dado órdenes.`,P.hand.map(c=>({v:c,card:c,label:this.cardName(c)})),{multi:{min:0,max:Math.min(da,P.hand.length)}});
    for(const c of sel)this.playCard(s,c);if(sel.length)this.L(`${SIDENAME[s]} descarta ${sel.length} carta(s) (regla especial).`,'order');}}
  // reponer mano
  while(P.hand.length<P.hs)yield* this.drawCard(s);
  if(this.audit)this.audit('turnend',{s,hand:P.hand.length,hs:P.hs,ordersUsed:P.ordersUsed,orders:P.orders,passed});
 },
 *pass(s){const P=this.P[s];
  let sel=[];if(this.pS===s)sel=P.hand.slice();else if(P.hand.length){sel=yield this.ask(s,'discard',`Pasar: elige hasta ${P.dl} cartas para descartar.`,P.hand.map(c=>({v:c,card:c,label:this.cardName(c)})),{multi:{min:0,max:Math.min(P.dl,P.hand.length)}});}
  if(this.audit)this.audit('pass',{s,n:sel.length,dl:P.dl,ordersUsed:P.ordersUsed,pS:this.pS===s});
  for(const c of sel)this.playCard(s,c);this.L(`${SIDENAME[s]} pasa y descarta ${sel.length} carta(s).`,'order');
  if(sel.length){const o=OTHER[s];
   for(;;){const dm=this.hasAct(o,'demo').concat(this.sc.ssr.bangalore===o?this.P[o].hand.filter(c=>CARDS[c].ord==='confuse'&&CARDS[c].act!=='demo'):[]),hu=this.P[o].posture==='defend'?this.hasAct(o,'hidden unit'):[];
    const opts=[{v:'no',label:'No'}];
    const tankAt=h=>this.at(h,OTHER[o]).filter(u=>CAT[u.k].tank);
    const fh=ALLHEX.filter(h=>(this.hm[h].fort||tankAt(h).length)&&this.at(h,o).length);
    if(dm.length)for(const h of fh)opts.push({v:'demo:'+h,label:`Demoliciones: eliminar ${this.hm[h].fort?FORTES[this.hm[h].fort].toLowerCase():'tanque'} en ${h}`,hex:h});
    if(hu.length)opts.push({v:'hu',label:'Unidad oculta'});
    if(opts.length===1)break;
    const a=yield this.ask(o,'onPass',`${SIDENAME[s]} ha pasado descartando cartas. ¿Respondes con una acción?`,opts,{cards:dm.concat(hu)});
    if(a==='no')break;
    if(a.startsWith('demo:')&&this.audit)this.audit('demo',{s:o,hex:a.slice(5),fort:this.hm[a.slice(5)].fort||null,tank:this.at(a.slice(5),OTHER[o]).some(u=>CAT[u.k].tank),mine:this.at(a.slice(5),o).length,passer:s,discarded:sel.length});if(a.startsWith('demo:')){const h=a.slice(5);this.playCard(o,dm[0]);this.L(`${SIDENAME[o]} juega Demoliciones en ${h}.`,'act');if(this.hm[h].fort)delete this.hm[h].fort;else for(const t of tankAt(h))yield* this.eliminate(t);}
    else{this.playCard(o,hu[0]);this.L(`${SIDENAME[o]} juega Unidad oculta.`,'act');yield* this.supportItem(o,'hidden');}}}
 },
 *stacking(){for(const s of [OTHER[this.active],this.active]){
  for(const h of [...new Set(this.onMap(s).map(u=>u.hex))]){let lim=this.STK;if(this.sc.ssr.sherman&&this.hm[h].fort==='bunker'&&this.onMap(s).some(u=>u.hex===h&&u.wpn&&this.wpns[u.wpn].k==='U:Pack Howitzer'))lim=4;
   {const sl=this.sc.ssr.stackLim&&this.sc.ssr.stackLim[h];if(sl&&(!sl.bunker||this.hm[h].fort==='bunker'))lim=Math.min(lim,sl.n);}
   let dep=false;
   while(this.figIn(h,s)>lim){const us=this.at(h,s);
    const sq=us.filter(u=>CAT[u.k].kind==='squad'&&!CAT[u.k].tank&&u.side!==this.pS);
    if(!dep&&sq.length){const a=yield this.ask(s,'overDeploy',`Apilamiento excesivo en ${h}. Antes de eliminar unidades puedes desdoblar un pelotón en dos dotaciones (gratis).`,[{v:'no',label:'No desdoblar'}].concat(sq.map(u=>({v:u.id,label:'Desdoblar '+this.uname(u),unit:u.id}))),{hex:h});
     dep=true;if(a!=='no'){this.deploySquad(this.units[a]);continue;}}const v=yield this.ask(s,'overstack',`Apilamiento excesivo en ${h} (${this.figIn(h,s)} figuras, máximo ${lim}). Elige una unidad a eliminar.`,us.map(u=>({v:u.id,label:this.uname(u),unit:u.id})),{hex:h});
    const u=this.units[v];this.L(`${esName(u.k)} se elimina por apilamiento.`,'elim');yield* this.eliminate(u);}}}},
 foOk(s,u){const f=this.sc.ssr.fo&&this.sc.ssr.fo[s];return !f||u.k.endsWith(f);},
 orderLegal(s,o){const P=this.P[s];
  if(o==='confuse'){const f=this.sc.ssr.fo&&this.sc.ssr.fo[s];if(f&&(P.foCtl===undefined?this.sc.ssr.foCtl:P.foCtl)>0)return this.orderLegal(s,'artillery request');return 'No se puede jugar como orden';}
  if(o.startsWith('muster_'))return this.musterOk(s,o.slice(7))||'No hay unidades de ese tipo para reunir';
  if(/^infil\d$/.test(o))return true;
  if(o==='fire')return this.onMap(s).some(u=>(!u.act||this.isHero(u))&&this.fireActivatable(u))||'Ninguna unidad tiene objetivo';
  if(o==='move'&&this.sc.ssr.moveConfusedT0===s&&this.time===0)return 'Sin órdenes de Mover en la casilla 0';
  if(o==='move')return this.onMap(s).some(u=>(!u.act||this.isHero(u))&&this.canStep(u))||'Nadie puede mover';
  if(o==='advance')return this.onMap(s).some(u=>(!u.act||this.isHero(u))&&this.advDest(u).length)||'Nadie puede avanzar';
  if(o==='recover')return (!P.rr&&this.onMap(s).some(u=>u.broken||u.sup))||'Nada que recuperar';
  if(o==='rout')return ['A','L'].some(x=>!this.P[x].rr&&this.onMap(x).some(u=>u.broken))||'No hay unidades dañadas';
  if(o==='artillery denied')return !!this.P[OTHER[s]].radio||(this.sc.ssr.nightBP&&this.stars&&this.stars.length>0)||'El rival no tiene radio';
  if(o==='artillery request'&&this.sc.ssr.nightBP&&!this.sc.ssr.noStar&&!P.radio){return this.onMap(s).some(u=>this.isLeader(u)&&!u.broken)||'No tienes un líder sin romper para pedir una bengala';}
  if(o==='artillery request'){const r=P.radio;if(!r)return 'No tienes radio';if(r.broken)return true;return this.onMap(s).some(u=>CAT[u.k].kind!=='squad'&&CAT[u.k].kind!=='team'&&!u.broken&&this.foOk(s,u)&&(!u.act||CAT[u.k].kind==='hero'))||(this.sc.ssr.fo&&this.sc.ssr.fo[s]?'Solo el Observador Avanzado puede pedir artillería':'Ningún líder disponible');}
  return true;},
 *doOrder(s,o){this.elimCause=null;
  this.curOrder=o;
  if(o==='fire')yield* this.orderFire(s);
  else if(o==='move')yield* this.orderMove(s);
  else if(o==='advance')yield* this.orderAdvance(s);
  else if(o==='recover')yield* this.orderRecover(s);
  else if(o==='rout')yield* this.orderRout(s);
  else if(/^infil\d$/.test(o))yield* this.orderInfil(s,+o[5]);
  else if(o.startsWith('muster_'))yield* this.orderMuster(s,o.slice(7));
  else if(o==='artillery denied'){const r=this.P[OTHER[s]].radio;if(this.sc.ssr.nightBP&&this.stars&&this.stars.length&&(!r||(yield this.ask(s,'denyStar','Artillería denegada: ¿eliminas una bengala o atacas la radio?',[{v:'star',label:'Eliminar una bengala'},{v:'radio',label:'Atacar la radio'}]))==='star')){const h=this.stars.length===1?this.stars[0]:yield this.ask(s,'starRemove','Elige la bengala que se elimina.',this.stars.map(x=>({v:x,label:'Bengala en '+x,hex:x})));this.stars.splice(this.stars.indexOf(h),1);this.L(`Artillería denegada: la bengala de ${h} se elimina.`,'brk');}else if(r.broken){const X=OTHER[s],ss=this.sc.ssr;if(ss.radioKeep&&ss.radioKeep[X]){this.L(`La radio de ${SIDENAME[X]} no puede ser eliminada (regla especial).`,'minor');}else if(ss.radioNext&&ss.radioNext[X]){r.broken=false;this.P[X].radio=null;this.P[X].radioWait={w:r,slot:Math.min(12,this.time+1)};r.loc='time';this.L(`La radio de ${SIDENAME[X]} queda eliminada y volverá en la casilla ${this.time+1} del marcador de tiempo.`,'elim');}else{this.L(`La radio de ${SIDENAME[X]} queda eliminada.`,'elim');this.P[X].radio=null;}}else{r.broken=true;this.L(`La radio de ${SIDENAME[OTHER[s]]} queda inutilizada.`,'brk');}}
  else if(o==='artillery request')yield* this.orderArtillery(s);
  else if(o==='confuse'){const P=this.P[s];if(P.foCtl===undefined)P.foCtl=this.sc.ssr.foCtl;P.foCtl--;this.L(`${SIDENAME[s]} juega Confusión de Mando como Petición de Artillería (marcador de control: ${P.foCtl}).`,'act');yield* this.orderArtillery(s);}},
 // ---------------- activación ----------------
 inRadius(l,u){if(this.pS&&l.side===this.pS&&CAT[l.k].kind==='leader')return !l.broken&&(l.hex===u.hex||this.los(l.hex,u.hex).ok); // R3.1 mando por línea de visión
  return hexDist(l.hex,u.hex)<=this.cmdOf(l);},
 *activate(s,kind,elig,prompt,opSet){
  if(this.heroOnly&&!opSet){const h=this.units[this.heroOnly];h.act=true;return [h];}
  const isAct=u=>opSet?(opSet.has(u.id)||(!this.isHero(u)&&((this.P[s].opUsed&&this.P[s].opUsed.has(u.id))||u.act))):(u.act&&!this.isHero(u));
  const pool=this.onMap(s).filter(u=>!isAct(u));
  const first=pool.filter(u=>elig(u)||(this.isLeader(u)&&pool.some(o=>o!==u&&!this.isLeader(o)&&this.inRadius(u,o)&&elig(o))));
  if(!first.length)return [];
  const v=yield this.ask(s,'activate',prompt,first.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex})).concat(opSet?[{v:'cancel',label:'Cancelar'}]:[]),{actKind:kind});
  if(v==='cancel')return [];
  const L=this.units[v];const res=[L];
  if(this.isLeader(L)){const subOk=o=>kind==='fire'?!o.broken:elig(o); // O14.1/O20.1: «algunas o ninguna» de las unidades en el radio; basta con que UNA activada tenga objetivo
   const cdn=h=>this.at(h,s).some(x=>this.isLeader(x)&&CAT[x.k].nat==='B');const ch=this.sc.ssr.chatelain&&L.k==='F:Lt Chatelain';/* 58: Chatelain no activa unidades apiladas con un líder canadiense */
   const sub=ch&&cdn(L.hex)?[]:pool.filter(o=>o!==L&&!this.isLeader(o)&&this.inRadius(L,o)&&subOk(o)&&!(ch&&cdn(o.hex)));
   if(sub.length){const sel=yield this.ask(s,'activateSub',`${esName(L.k)} (mando ${this.cmdOf(L)}) puede activar además estas unidades:`,sub.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex})),{multi:{min:0,max:sub.length},actKind:kind,leader:L.id});
    for(const id of sel)res.push(this.units[id]);
    if(kind==='fire'&&!res.some(u=>elig(u))){const e=sub.find(u=>elig(u));if(e){res.push(e);this.L(`${esName(e.k)} se activa también: al menos una unidad activada debe tener objetivo (O20.1).`,'minor');}}}}
  for(const u of res){if(opSet)opSet.add(u.id);else u.act=true;}
  this.L(`Activadas: ${res.map(u=>esName(u.k)).join(', ')}.`,'minor');
  if(this.audit)this.audit('activate',{s,kind,ids:res.map(u=>u.id),op:!!opSet});return res;},
 // ---------------- fuego ----------------
 pieces(u,op){const ps=[];if(u.loc!=='map')return ps;ps.push({u:u.id,w:null});
  if(u.wpn){const w=this.wpns[u.wpn];const C=CAT[w.k];if(!w.broken&&!u.broken&&!u.sup&&!this.isWater(u.hex)&&this.hm[u.hex].fort!=='wire'&&!(op&&C.ord))ps.push({u:u.id,w:w.id});}
  return ps;},
 pStat(p){const u=this.units[p.u];if(!p.w){const t=this.st(u);return {fp:t.fp,r:t.r,minr:0,ord:false,box:t.box,hex:u.hex,lv:this.B.lv(u.hex)};}
  const w=this.wpns[p.w];const t=this.wst(w);return Object.assign(t,{hex:u.hex,lv:this.B.lv(u.hex),C:CAT[w.k]});},
 lit(h){return !!(this.stars&&this.stars.some(x=>hexDist(x,h)<=2));},
 spotLos(p,h){const t=this.pStat(p);const l=this.los(t.hex,h);
  if(!l.ok&&p.w&&this.sc.ssr.scouts&&/Mortar/.test(this.wpns[p.w].k)){/* N4.3 el Explorador observa para el mortero */let best=null;for(const sp of this.onMap(this.wpns[p.w].side))if(/Scout$/.test(sp.k)&&!sp.broken){const l2=this.los(sp.hex,h);if(l2.ok&&(!best||l2.hind<best.hind))best=l2;}if(best)return best;}
  if(l.ok||!p.w||!this.sc.ssr.mortarSpotter)return l;const w=this.wpns[p.w];if(w.k!=='G:Light Mortar')return l;
  const sp=this.onMap(w.side).find(u=>u.k===this.sc.ssr.mortarSpotter&&!u.broken);return sp?this.los(sp.hex,h):l;},

 canHit(p,h,smokeShot){const t=this.pStat(p);if(this.sc.ssr.stal&&this.inMelee(t.hex))return false;if(this.irr&&(this.inMelee(t.hex)||this.inMelee(h)))return false;const d=hexDist(t.hex,h);if(d>t.r||d<(t.minr||0))return false;if(t.fp<=0&&!p.w)return false;
  if(p.w&&this.wpns[p.w].pzf&&this.hexCover(h)<2)return false;
  if(!smokeShot&&!this.enemyIn(h,this.units[p.u].side))return false;
  if(!p.w&&!CAT[this.units[p.u].k].tank){const es=this.at(h,OTHER[this.units[p.u].side]);if(es.length&&es.every(x=>CAT[x.k].tank))return false;}return this.spotLos(p,h).ok;},
 fireActivatable(u,op){return this.pieces(u,op).some(p=>ALLHEX.some(h=>this.enemyIn(h,u.side)&&this.canHit(p,h)));},
 groupFP(ps,targets,o){o=o||{};const sts=ps.map(p=>this.pStat(p));const fps=sts.map(t=>t.fp).sort((a,b)=>b-a);let fp=fps[0]+(fps.length-1);
  const T=targets[0];let hind=0;const ord=sts.length===1&&sts[0].ord;
  for(const t of sts)for(const h of targets){const l=this.los(t.hex,h);if(l.ok)hind=Math.max(hind,l.hind);}
  if(!ord)fp-=hind;
  const tl=this.B.lv(T);let hh=0;if(sts.some(t=>t.lv>tl))hh++;if(sts.some(t=>t.lv<tl))hh--;fp+=hh;
  let night=0;if(this.sc.ssr.night){night=Math.min(...sts.map(t=>hexDist(t.hex,T)));}
  if(this.sc.ssr.nightBP&&!this.lit(T)){const nh=Math.max(1,Math.min(...sts.map(t=>hexDist(t.hex,T))));if(nh>hind){if(!ord)fp+=hind-nh;hind=nh;}}
  return {fp,hind,hh,night,ord,sts};},
 groupValid(ps){if(!ps.length)return false;const sts=ps.map(p=>this.pStat(p));if(ps.length>1&&sts.some(t=>t.ord))return false;
  const hexes=[...new Set(sts.map(t=>t.hex))];
  if(hexes.length>1&&hexes.some(h=>this.hm[h].fort==='wire'))return false;
  // cadena de hexágonos adyacentes
  const seen=new Set([hexes[0]]);let ch=true;while(ch){ch=false;for(const h of hexes)if(!seen.has(h)&&[...seen].some(x=>adj(x,h))){seen.add(h);ch=true;}}
  return seen.size===hexes.length;},
 pLabel(p){const u=this.units[p.u];const t=this.pStat(p);return p.w?`${esName(this.wpns[p.w].k)} (${esName(u.k)}, ${u.hex}) PF ${t.fp} A ${t.r}`:`${esName(u.k)} en ${u.hex} PF ${t.fp} A ${t.r}`;},
 *orderFire(s){
  const acts=yield* this.activate(s,'fire',u=>this.fireActivatable(u),'Orden de Fuego: elige la unidad (o el líder) que activas.');
  let avail=[];for(const u of acts)avail.push(...this.pieces(u));
  let attacks=0,voided=0;
  for(;;){avail=avail.filter(p=>this.units[p.u].loc==='map'&&this.pieces(this.units[p.u]).some(q=>q.w===p.w));
   const tg=ALLHEX.filter(h=>avail.some(p=>this.canHit(p,h)||(p.w&&CAT[this.wpns[p.w].k].smoke&&this.canHit(p,h,true))));
   if(!tg.length)break;
   const opts=tg.map(h=>({v:h,label:`Atacar ${h}${this.enemyIn(h,s)?'':' (humo)'}`,hex:h}));if(attacks>0||voided>0)opts.push({v:'end',label:'Terminar la orden de fuego'});
   const T=yield this.ask(s,'fireTarget','Orden de Fuego: elige el hexágono objetivo.',opts,{pieces:avail});
   if(T==='end')break;
   const can=avail.filter(p=>this.canHit(p,T)||(p.w&&CAT[this.wpns[p.w].k].smoke&&this.canHit(p,T,true)));
   let sel=can;if(can.length>1){sel=yield this.ask(s,'firePieces',`¿Qué piezas disparan contra ${T}? (la artillería con banda blanca dispara sola; un grupo debe formar una cadena de hexágonos adyacentes)`,
     can.map(p=>({v:p.u+'|'+(p.w||''),label:this.pLabel(p),unit:p.u,hex:this.units[p.u].hex})),{multi:{min:1,max:can.length},target:T});
    sel=sel.map(x=>{const [u,w]=x.split('|');return {u,w:w||null};});}
   if(!this.groupValid(sel)){this.L('Grupo de fuego no válido (las armas con banda blanca disparan solas y el grupo debe ser una cadena adyacente).','warn');continue;}
   let smokeShot=false;
   if(sel.length===1&&sel[0].w&&CAT[this.wpns[sel[0].w].k].smoke){if(!this.enemyIn(T,s))smokeShot=true;else{const a=yield this.ask(s,'smokeShot','¿Disparar proyectiles de humo en lugar de atacar?',[{v:'no',label:'Atacar'},{v:'yes',label:'Humo'}]);smokeShot=a==='yes';}}
   const availBefore=avail;avail=avail.filter(p=>!sel.some(q=>q.u===p.u&&q.w===p.w));attacks++;
   const rv=yield* this.fireAttack(s,sel,[T],{smoke:smokeShot});
   if(rv==='void'&&!smokeShot){avail=availBefore;attacks--;voided++;} // O20.3.2: un disparo imposible no gasta la pieza
   yield* this.resolveMelees();}
 },
 *fireAttack(s,ps,targets,ctx){ctx=ctx||{};const o=OTHER[s];
  let g=this.groupFP(ps,targets);const T=targets[0];
  const desc=ps.map(p=>p.w?esName(this.wpns[p.w].k):esName(this.units[p.u].k)).join(' + ');
  this.L(`${SIDENAME[s]} dispara ${desc} contra ${T}.`,'fire');
  if(g.ord){const t=g.sts[0];const rng=hexDist(t.hex,T);const l=this.spotLos(ps[0],T);
   if(this.audit)this.audit('ordpre',{s,piece:ps[0],T,rng,hind:l.hind||0,lok:!!l.ok,w:ps[0].w||null});
   const r=yield* this.roll(s,'puntería (dados multiplicados)',{noTrig:false,bad:(h,r)=>{const hit=r.prod-(l.hind||0)>rng;return h===s?!hit:hit;}});
   if(this.audit)this.audit('target',{kind:'ord',s,w:r.w,c:r.c,prod:r.prod,hind:l.hind||0,rng,piece:ps[0],T,hit:r.prod-(l.hind||0)>rng});
   const val=r.prod-(l.hind||0);this.L(`Puntería: ${r.w}×${r.c}=${r.prod}${l.hind?' −'+l.hind+' estorbo':''} contra alcance ${rng}: ${val>rng?'¡IMPACTO!':'fallo'}.`,val>rng?'good':'minor');
   if(val<=rng){if(this.audit)this.audit('ordres',{hit:false});return;}
   if(this.audit)this.audit('ordres',{hit:true});
   if(ctx.smoke){this.putSmoke(T);return;}
   ps=this.refreshPieces(ps);if(!ps.length)return;g=this.groupFP(ps,targets);}
  else if(ctx.smoke)return;
  // acciones antes de la tirada
  const st={fp:g.fp,mods:[],sus:0,spray:null,played:new Set()};
  for(;;){const opts=this.fireActionOpts(s,ps,targets,st,ctx);if(!opts.length)break;
   const a=yield this.ask(s,'fireActs',`Ataque contra ${T}: PF ${st.fp}${g.hind&&!g.ord?' (estorbo −'+g.hind+')':''}${g.hh?' (altura '+(g.hh>0?'+':'')+g.hh+')':''}. ¿Juegas alguna acción antes de tirar?`,[{v:'no',label:'Tirar ya'}].concat(opts),{cards:opts.map(x=>x.card)});
   if(a==='no')break;const op=opts.find(x=>x.v===a);this.playCard(s,op.card);st.played.add(op.card);this.L(`${SIDENAME[s]} juega ${ACTES[op.act]}.`,'act');
   if(op.act==='hand grenades')st.gren=true;
   if(op.act==='spray fire'){st.spray=op.hex;targets=[T,op.hex];g=this.groupFP(ps,targets);st.fp=g.fp+st.mods.reduce((a,b)=>a+b,0);continue;}
   if(op.act==='sustain fire')st.sus++;
   st.mods.push(2);st.fp+=2;}
  {const np=this.refreshPieces(ps);if(np.length!==ps.length){ps=np;if(!ps.length){this.L('Las piezas que disparaban ya no pueden hacerlo.','warn');return;}g=this.groupFP(ps,targets);st.fp=g.fp+st.mods.reduce((a,b)=>a+b,0);}}
  let fpFinal=st.fp-(g.night||0);
  if(fpFinal<1&&!g.ord){this.L(`El ataque se queda sin potencia (PF ${fpFinal}) y no se realiza.`,'warn');return 'void';}
  const art=ps.some(p=>p.w&&CAT[this.wpns[p.w].k].mortar);
  const flame=ps.some(p=>p.w&&CAT[this.wpns[p.w].k].flame);
  // tirada de ataque
  const firingW=ps.filter(p=>p.w).map(p=>this.wpns[p.w]);
  if(this.audit)this.audit('attackpre',{s,ps:ps.map(p=>({u:p.u,w:p.w||null})),targets:targets.slice(),fp:fpFinal,acts:[...st.played].map(c=>CARDS[c].act+'|'+CARDS[c].nat),spray:st.spray||null,post:this.P[s].posture,movIds:ctx.moving?[...ctx.moving]:null,base:g.fp,mods:st.mods.slice(),ghind:g.hind,ghh:g.hh,night:g.night||0,ctx:{smoke:!!ctx.smoke}});
  const r=yield* this.roll(s,'ataque de fuego',{jam:true,bad:(h,r)=>{const t=fpFinal+r.sum;return h===s?t<=9+ (this.at(T,o)[0]?0:0):t>=fpFinal+8;}});
  if(this.sc.ssr.beachhead&&s==='L'&&r.w===r.c&&firingW.some(w=>/Satchel Charge$/.test(w.k)))for(const h of targets)if(this.hm[h].fort==='bunker'&&g.sts.some(t=>adj(t.hex,h))){yield* this.info(['A','L'],`DESTRUCCIÓN DE BÚNKER (N9): el fuego doblado con la carga de demolición elimina el búnker de ${h} antes de las tiradas de defensa.`);this.L(`Destrucción de búnker (N9): doble con la carga de demolición; el búnker de ${h} es eliminado antes de las tiradas de defensa.`,'elim');delete this.hm[h].fort;}
  if(this.sc.ssr.streetFight&&s==='L'&&st.gren&&r.w===r.c){const adjE=[...new Set(targets)].flatMap(h=>this.at(h,o)).filter(x=>x.loc==='map');if(adjE.length){const v=adjE.length===1?adjE[0].id:yield this.ask(s,'streetFight','Combate callejero soviético: elige la unidad enemiga que se suprime (o rompe si ya lo está).',adjE.map(x=>({v:x.id,label:`${this.uname(x)} en ${x.hex}`,unit:x.id,hex:x.hex})));const x=this.units[v];if(x.sup||x.broken){yield* this.breakUnit(x,'combate callejero');}else{x.sup=true;this.L(`Combate callejero: ${esName(x.k)} queda suprimido.`,'brk');}}}
  let total=fpFinal+r.sum;if(this.usn&&this.usn.h===s&&(yield this.ask(s,'usnUse',`Francotirador urbano (+${this.usn.v}): ¿lo entregas para sumarlo a esta tirada de ataque?`,[{v:'no',label:'No'},{v:'yes',label:'Entregar (+'+this.usn.v+')'}]))==='yes'){total+=this.usn.v;this.L(`${SIDENAME[s]} entrega el Francotirador urbano: +${this.usn.v}.`,'act');this.usn=null;}let airb=art&&this.B.h[T].t==='Woods'?2:0;total+=airb;
  this.L(`Ataque: PF ${fpFinal}${g.night?' (noche −'+g.night+')':''} + ${r.sum}${airb?' +2 explosión en copas':''} = ${total}.`,'fire');
  if(r.jammed&&firingW.length){for(const w of firingW)if(!CAT[w.k].oneuse)this.breakWpn(w,'¡encasquillada!');}
  if(st.sus&&r.w===r.c){for(let i=0;i<st.sus;i++){const mg=firingW.filter(w=>w.loc==='unit'&&(CAT[w.k].mg||CAT[w.k].mortar));if(mg.length){const wv=mg.length===1?mg[0].id:yield this.ask(s,'sustainBreak','Fuego sostenido con dobles: elige el arma que se avería.',mg.map(w=>({v:w.id,label:esName(w.k)})));if(this.audit)this.audit('sustainbreak',{s,w:(this.wpns[wv]||mg[0]).id});this.breakWpn(this.wpns[wv]||mg[0],'fuego sostenido con dobles');}}}
  for(const p of ps)if(p.w&&CAT[this.wpns[p.w].k].oneuse&&this.wpns[p.w].loc==='unit'){this.L(`${esName(this.wpns[p.w].k)} se consume.`,'minor');this.elimWpn(this.wpns[p.w]);}
  if(this.audit)this.audit('attack',{s,ps:ps.map(p=>({u:p.u,w:p.w||null})),targets:targets.slice(),fp:fpFinal,acts:[...st.played].map(c=>CARDS[c].act+'|'+CARDS[c].nat),spray:st.spray||null,dbl:r.w===r.c,sus:st.sus,jam:!!r.jammed,base:g.fp,mods:st.mods.slice(),ghind:g.hind,ghh:g.hh,roll:r.sum,total,extra:total-fpFinal-r.sum,airb,usnv:total-fpFinal-r.sum-airb,night:g.night||0,art,flame,ctx:{smoke:!!ctx.smoke,moving:!!ctx.moving,op:!!ctx.op}});
  yield* this.defend(o,targets,total,{mort:ps.length>0&&ps.every(p=>p.w&&/Mortar/.test(this.wpns[p.w].k)),hasW:ps.some(p=>p.w||CAT[this.units[p.u].k].tank),art,flame,fromHexes:[...new Set(g.sts.map(t=>t.hex))],moving:ctx.moving,spray:st.spray});
 },
 refreshPieces(ps){const res=[];for(const p of ps){if(p.w){const w=this.wpns[p.w];if(!w||w.loc!=='unit'||w.broken)continue;const u=this.units[w.unit];if(!u||u.loc!=='map'||u.broken||u.sup)continue;res.push({u:u.id,w:w.id});}
  else{const u=this.units[p.u];if(u&&u.loc==='map')res.push(p);}}return res;},
 fireActionOpts(s,ps,targets,st,ctx){const res=[];const H=this.P[s].hand;const T=targets[0];const sts=ps.map(p=>this.pStat(p));
  const used=new Set();
  for(const c of H){if(st.played.has(c))continue;const a=CARDS[c].act;if(used.has(a))continue;let ok=false,extra={};
   if(a==='hand grenades')ok=sts.some(t=>targets.some(h=>adj(t.hex,h)));
   else if(a==='crossfire')ok=!!ctx.moving&&targets.some(h=>this.at(h,OTHER[s]).some(u=>ctx.moving.has(u.id)));
   else if(a==='marksman')ok=ps.some(p=>!p.w&&['squad','team'].includes(CAT[this.units[p.u].k].kind)&&!CAT[this.units[p.u].k].tank&&CAT[this.units[p.u].k].nat===CARDS[c].nat);
   else if(a==='sustain fire')ok=ps.some(p=>p.w&&(CAT[this.wpns[p.w].k].mg||CAT[this.wpns[p.w].k].mortar));
   else if(a==='boresight')ok=this.P[s].posture==='defend'&&ps.some(p=>p.w&&CAT[this.wpns[p.w].k].fp>=5);
   else if(a==='spray fire'&&!st.spray){const allR=ps.every(p=>(this.pStat(p).box||'').includes('R'));
    if(allR){for(const n of NB[T]){if(this.enemyIn(n,s)&&ps.every(p=>this.canHit(p,n))){res.push({v:c+'@'+n,card:c,act:a,hex:n,label:`${ACTES[a]} sobre ${T} y ${n}`});}}}continue;}
   if(ok){used.add(a);res.push({v:c,card:c,act:a,label:`${ACTES[a]} (+2 PF)`});}}
  return res;},
 *defend(o,targets,total,f){this.elimCause=null;const s=OTHER[o];
  const units=[];for(const h of targets)for(const u of this.at(h,o))if(!(CAT[u.k].tank&&f.hasW===false))units.push(u);
  units.sort((a,b)=>(this.isLeader(a)?1:0)-(this.isLeader(b)?1:0));
  let tot=total;const todo=units.slice();
  while(todo.length){let u=todo[0];
   const kinds=new Set(todo.map(x=>x.k+x.broken));
   if(todo.length>1&&kinds.size>1){const v=yield this.ask(o,'defOrder',`Ataque de ${tot}: ¿qué unidad hace primero su tirada de defensa?`,todo.map(x=>({v:x.id,label:`${this.uname(x)} en ${x.hex}`,unit:x.id,hex:x.hex})));u=this.units[v];}
   todo.splice(todo.indexOf(u),1);if(u.loc!=='map')continue;
   const h=u.hex;const hedge=!f.art&&f.fromHexes&&f.fromHexes.some(x=>this.crossesSide(x,h,'Hedge'));const wall=!f.art&&f.fromHexes&&f.fromHexes.some(x=>this.crossesSide(x,h,'Wall'));
   const shingle=!f.art&&!f.mort&&this.sc.ssr.beachhead&&this.B.h[h].beach&&f.fromHexes&&f.fromHexes.some(x=>this.crossesSide(x,h,'Shingle'));
   const co={art:f.art,flame:f.flame,hedge,wall,mine:f.mine,mort:f.mort,shingle};
   // acciones del defensor
   for(;;){const opts=[];const H=this.P[o].hand;
    if(!f.flame&&!f.mine){const cs=H.filter(c=>CARDS[c].act==='conceal');if(cs.length){const cv=Math.max(...targets.map(t=>this.hexCover(t,co)));if(cv>0||this.sc.ssr.winterCamo&&o==='L')opts.push({v:'conceal',card:cs[0],label:`Camuflaje (−${cv+(this.sc.ssr.winterCamo&&o==='L'?2:0)} al ataque)`});}}
    if(this.P[o].posture==='defend'&&!(this.sc.ssr.frozen)){const ht=H.filter(c=>CARDS[c].act==='hidden trench');if(ht.length&&this.B.h[h].t!=='Building'&&!this.isWater(h)&&!this.hm[h].fort)opts.push({v:'htrench',card:ht[0],label:`Pozos ocultos en ${h}`});
     const hp=H.filter(c=>CARDS[c].act==='hidden pillbox');if(hp.length&&this.B.h[h].obj&&!Object.values(this.hm).some(x=>x.fort==='pillbox')&&!this.isWater(h)&&!this.hm[h].fort)opts.push({v:'hpill',card:hp[0],label:`Fortín oculto en ${h}`});}
    if(!opts.length)break;
    const a=yield this.ask(o,'defActs',`Te atacan con un total de ${tot}. ${this.uname(u)} en ${h} tiene moral ${this.morale(u,co)}. ¿Juegas alguna acción antes de tu tirada de defensa?`,[{v:'no',label:'Tirar defensa'}].concat(opts),{cards:opts.map(x=>x.card),unit:u.id,attack:tot});
    if(a==='no')break;const op=opts.find(x=>x.v===a);this.playCard(o,op.card);
    if(a==='conceal'){const cv=Math.max(...targets.map(t=>this.hexCover(t,co)))+(this.sc.ssr.winterCamo&&o==='L'?2:0);if(this.audit)this.audit('conceal',{o,cv,before:tot,hex:h,hedge:!!hedge,wall:!!wall,shingle:!!shingle,mort:!!f.mort,targets:targets.slice(),flame:!!f.flame,art:!!f.art,mine:!!f.mine,winter:!!(this.sc.ssr.winterCamo&&o==='L')});tot-=cv;this.L(`${SIDENAME[o]} juega Camuflaje: el ataque baja a ${tot}.`,'act');}
    if(a==='htrench'&&this.audit)this.audit('hidden',{kind:'ht',s:o,hex:h,fort:this.hm[h].fort||null,bld:this.B.h[h].t==='Building',water:this.isWater(h),post:this.P[o].posture});if(a==='htrench'){this.hm[h].fort='foxholes';this.L(`${SIDENAME[o]} juega Pozos ocultos en ${h}.`,'act');}
    if(a==='hpill'&&this.audit)this.audit('hidden',{kind:'hp',s:o,hex:h,fort:this.hm[h].fort||null,obj:!!this.B.h[h].obj,water:this.isWater(h),post:this.P[o].posture,other:Object.values(this.hm).some(x=>x.fort==='pillbox')});if(a==='hpill'){this.hm[h].fort='pillbox';this.L(`${SIDENAME[o]} juega Fortín oculto en ${h}.`,'act');}}
   const ml=this.morale(u,co);
   if(this.audit)this.audit('defpre',{unit:u.id,k:u.k,hex:u.hex,ml,b:u.broken,sp:u.sup,art:!!f.art,flame:!!f.flame,mort:!!f.mort,mine:!!f.mine,creep:!!f.creep,hedge:!!(typeof hedge!=='undefined'&&hedge),wall:!!(typeof wall!=='undefined'&&wall),shingle:!!(typeof shingle!=='undefined'&&shingle)});
   const r=yield* this.roll(o,'defensa de '+esName(u.k),{bad:(hh,r)=>{const d=ml+r.sum;return hh===o?d<tot:d>=tot;}});
   const d=ml+r.sum;const moving=f.moving&&f.moving.has(u.id);
   this.L(`Defensa de ${esName(u.k)}: moral ${ml} + ${r.sum} = ${d} contra ${tot}.`,'roll');
   const _pre=this.audit?{b:u.broken,sp:u.sup,hex:u.hex}:null;
   let vs=[u];if(u.loc!=='map'){if(!u.deployedInto)continue;vs=u.deployedInto.map(id=>this.units[id]).filter(x=>x&&x.loc==='map');} // E52.2: el resultado pendiente afecta a los dos equipos
   for(const v of vs){if(f.creep&&tot>2*d&&v.loc==='map'){this.L(`Barrera rodante: ${this.uname(v)} queda KO (ataque ${tot} más del doble que ${d}) y vuelve en la casilla 4 del Registro de Tiempo.`,'elim');if(v.hex&&this.hm[v.hex])v.hex=null;v.loc='time';v.slot=4;v.hid=1;continue;}
    if(d<tot||(d===tot&&moving))yield* this.breakUnit(v);
   else if(d===tot)this.suppress(v);}
   if(this.audit)this.audit('def',{unit:u.id,k:u.k,hex:_pre.hex,ml,roll:r.sum,tot,moving:!!moving,pre:_pre,post:{loc:u.loc,b:u.broken,sp:u.sup},flags:{art:!!f.art,flame:!!f.flame,mort:!!f.mort,mine:!!f.mine,hedge:!!hedge,wall:!!wall,creep:!!f.creep,shingle:!!shingle},tot0:total});}
 },
 // ---------------- movimiento ----------------
 bridgeShut(us,to){const b=this.bridge;return !!(b&&b.n>0&&to===b.hex&&!(us&&us.length&&us.every(u=>u.side==='A'&&/Pionier/.test(u.k))));},
 moveCost(us,from,to,fresh){const B=this.B;if(this.impass(to))return Infinity;if(this.bridgeShut(us,to))return Infinity;const e=B.edge(from,to);if(e==='Cliff')return Infinity;
  const s=us[0].side;
  if(us.some(u=>CAT[u.k]&&CAT[u.k].tank)){if(us.some(u=>!(CAT[u.k]&&CAT[u.k].tank)))return Infinity;const lk=B.link(from,to);if((B.h[to].bridge==='major'||B.h[from].bridge==='major')&&lk!=='road')return Infinity;if(lk==='road')return 1;return ['Open','Brush','Field'].includes(B.h[to].t)?1:Infinity;}
  if(this.enemyIn(to,s))return Infinity;
  if(this.sc.ssr.partisans===s)return 1;
  if(this.pS===s&&us.every(u=>!u.wpn||CAT[this.wpns[u.wpn].k].mvp>=0))return 1; // R3.3 movimiento de cerco
  const tf=this.hm[from].fort,tt=this.hm[to].fort;if(tf==='trench'&&['trench','bunker','pillbox'].includes(tt)||tt==='trench'&&['bunker','pillbox'].includes(tf))return 1;
  const hf=B.h[from],ht=B.h[to];if((ht.bridge==='major'||hf.bridge==='major')&&!B.link(from,to))return Infinity; // T80.1
  let c=TER[ht.t].mv;if(TER[ht.t].dyle)c=Math.max(1,Math.min(...us.map(u=>this.st(u).mv)));/* 76: Dyle cuesta todo el movimiento */
  if(this.sc.ssr.snow&&(ht.t==='Open'||(this.sc.ssr.snowField&&ht.t==='Field')))c=1.5;
  if(this.sc.ssr.beachhead&&B.h[to].beach&&ht.t==='Open')c=1.5;/* N7.1 Playa */
  if(this.sc.ssr.stal&&this.isRub(to)&&ht.t!=='Rubble')c=2+this.rubAdj(to);else if(this.sc.ssr.stal&&ht.t==='Rubble')c=2+this.rubAdj(to);
  if(B.link(from,to))c=1;
  if(this.sc.ssr.beachhead&&e==='Shingle'&&B.h[from].beach&&!B.h[to].beach)c+=1;/* N7.2 Guijarros */
  {const nw=this.sc.ssr.noWpnHex;if(nw&&to===nw.hex&&us.some(u=>u.side===nw.side&&u.wpn))return Infinity;}/* 48: ningún Eje con arma entra en H6 */
  if(this.sc.ssr.fixedGun&&us.some(u=>u.wpn&&this.wpns[u.wpn].k===this.sc.ssr.fixedGun.k))return Infinity;/* 46: el cañón de Parr no sale de su hex */
  if(this.sc.ssr.maze&&!this.mazeOff&&us[0]&&us[0].side==='L'&&ht.t==='CTrench')c=2;/* 49: Laberinto confuso */
  if(this.sc.ssr.commissar&&us[0]&&us[0].side==='A'){const ch=this.commHex();if(ch.has(to)&&!ch.has(from)&&!(from==='L6'&&to==='M7')&&!this.isRub(from))return Infinity;}/* 41: Casa del Comisario */
  if(this.sc.ssr.beachhead&&TER[ht.t].dyle&&us.length>1)return Infinity;/* N7.3 se entra solo */
  if(e==='Fence')c+=1;if(e==='Wall')c+=this.sc.ssr.wallBocage?2:1;if(e==='Hedge')c+=this.sc.ssr.bocage?((this.sc.ssr.bocageGerman&&us[0]&&us[0].side==='A')?1:2):1;
  if(this.sc.ssr.nightBP&&ht.t!=='Open'&&!TER[ht.t].dyle&&!(this.sc.ssr.nightNoMove&&us[0]&&this.sc.ssr.nightNoMove[us[0].side]))c+=1;/* N5.2 */
  if(B.lv(to)>B.lv(from))c+=1;
  {const M=this.sc.ssr.mv1&&us[0]&&this.sc.ssr.mv1[us[0].side];if(M&&(M==='all'||us.some(x=>/FFI/.test(x.k))))c=1;}/* maquis: 1 PM por hex */
  return c;},
 mvLeft(g){const eb=this.moveCtx&&this.moveCtx.mvBonus&&g.us.length&&g.us[0].side===this.moveCtx.side?1:0;return Math.min(...g.us.map(u=>this.st(u).mv+(g.road&&!CAT[u.k].tank?1:0)))-g.spent+eb;},
 canStep(u){if(u.loc!=='map')return false;if(CAT[u.k].tank&&(u.sup||u.broken))return false;if(u.wpn&&this.wpns[u.wpn].sherman)return false;const mv=this.st(u).mv;if(this.canExit(u)&&mv>=1)return true;return NB[u.hex].some(n=>this.moveCost([u],u.hex,n)<=mv+(this.B.h[n].road?1:0));},
 canExit(u){const s=u.side;return this.onEdge(u.hex,OTHER[s])||!!(this.sc.ssr.exitHex&&this.sc.ssr.exitHex[s]&&this.sc.ssr.exitHex[s].includes(u.hex));},
 *orderMove(s){
  const acts=yield* this.activate(s,'move',u=>this.canStep(u),'Orden de Mover: elige la unidad (o el líder) que activas.');
  const ctx={side:s,ids:new Set(acts.map(u=>u.id)),done:new Set(),noOp:false};this.moveCtx=ctx;const OP=this.P[OTHER[s]];OP.opUsed=OP.opUsed||new Set();for(const id of OP.opAct)OP.opUsed.add(id);OP.opAct=new Set();
  if(this.sc.ssr.elan===s&&this.init===s){const a=yield this.ask(s,'elan','ÉLAN: ¿cedes el control de la Iniciativa para dar +1 de movimiento a todas las unidades activadas?',[{v:'yes',label:'Ceder la Iniciativa (+1 PM)'},{v:'no',label:'No'}]);if(a==='yes'){this.init=OTHER[s];ctx.mvBonus=1;this.L(`${SIDENAME[s]} cede la Iniciativa (Élan): +1 de movimiento a las unidades activadas.`,'good');}}
  try{
  let movedAny=false;
  for(;;){
   for(const id of [...ctx.ids])if(this.units[id].loc!=='map')ctx.ids.delete(id);
   const left=[...ctx.ids].map(id=>this.units[id]).filter(u=>!ctx.done.has(u.id));
   const opts=left.filter(u=>this.canStep(u)).map(u=>({v:u.id,label:`Mover ${this.uname(u)} (${u.hex})`,unit:u.id,hex:u.hex}));
   opts.push(...this.moveActionOpts(s,ctx));
   if(movedAny||!opts.some(o=>o.unit))opts.push({v:'end',label:'Terminar la orden de mover'});
   if(opts.length===1&&opts[0].v==='end')break;
   const a=yield this.ask(s,'moveSel','Orden de Mover: elige qué unidad mueve (las que empiezan juntas pueden mover en grupo).',opts,{moving:[...ctx.ids]});
   if(a==='end')break;
   if(yield* this.doMoveAction(s,a,ctx))continue;
   const u=this.units[a];let grp=[u];
   const mates=left.filter(o=>o!==u&&o.hex===u.hex&&this.canStep(o)&&(CAT[o.k].tank?1:0)===(CAT[u.k].tank?1:0));
   if(mates.length){const sel=yield this.ask(s,'moveGroup',`¿Mueven junto a ${esName(u.k)}? (el grupo debe permanecer unido toda la orden)`,mates.map(o=>({v:o.id,label:this.uname(o),unit:o.id})),{multi:{min:0,max:mates.length}});
    grp=grp.concat(sel.filter(id=>mates.some(m=>m.id===id)).map(id=>this.units[id]));}
   for(const x of grp)ctx.done.add(x.id);
   const m=yield* this.moveGroup(s,grp,ctx);if(m){movedAny=true;ctx.moved=true;}}
  }finally{this.moveCtx=null;}
 },
 moveActionOpts(s,ctx){const res=[];const H=this.P[s].hand;const movers=[...ctx.ids].map(id=>this.units[id]).filter(u=>u.loc==='map');
  const af=H.filter(c=>CARDS[c].act==='assault fire');
  if(af.length){const ps=[];for(const u of movers)for(const p of this.pieces(u))if((this.pStat(p).box||'').includes('F'))ps.push(p);
   if(ps.some(p=>ALLHEX.some(h=>this.canHit(p,h))))res.push({v:'af',card:af[0],label:'Fuego de asalto'});}
  const sg=H.filter(c=>CARDS[c].act==='smoke grenades');
  if(sg.length)for(const u of movers)if(this.st(u).box.includes('M'))for(const h of [u.hex,...NB[u.hex]]){if(!this.isWater(h)&&!this.hm[h].blaze)res.push({v:'sg:'+h,card:sg[0],hex:h,label:`Granadas de humo en ${h}`});}
  const uniq={};return res.filter(o=>uniq[o.v]?false:(uniq[o.v]=1));},
 *doMoveAction(s,a,ctx){
  if(a==='af'){const c=this.hasAct(s,'assault fire')[0];this.playCard(s,c);this.L(`${SIDENAME[s]} juega Fuego de asalto.`,'act');
   const movers=[...ctx.ids].map(id=>this.units[id]).filter(u=>u.loc==='map');const ps=[];for(const u of movers)for(const p of this.pieces(u))if((this.pStat(p).box||'').includes('F'))ps.push(p);
   const tg=ALLHEX.filter(h=>ps.some(p=>this.canHit(p,h)));if(!tg.length)return true;
   const T=yield this.ask(s,'fireTarget','Fuego de asalto: elige el objetivo.',tg.map(h=>({v:h,label:'Atacar '+h,hex:h})));
   const can=ps.filter(p=>this.canHit(p,T));let sel=can;
   if(can.length>1){sel=(yield this.ask(s,'firePieces','¿Qué piezas con PF recuadrado disparan?',can.map(p=>({v:p.u+'|'+(p.w||''),label:this.pLabel(p),unit:p.u})),{multi:{min:1,max:can.length},target:T})).map(x=>{const [u,w]=x.split('|');return {u,w:w||null};});}
   if(this.audit)this.audit('af',{s,T,ids:[...ctx.ids],sel:sel.map(p=>({u:p.u,w:p.w||null})),valid:this.groupValid(sel)});if(this.groupValid(sel))yield* this.fireAttack(s,sel,[T],{});return true;}
  if(a.startsWith('sg:')){const h=a.slice(3);const c=this.hasAct(s,'smoke grenades')[0];this.playCard(s,c);if(this.audit)this.audit('sg',{s,hex:h,water:this.isWater(h),blaze:!!this.hm[h].blaze,ids:[...ctx.ids]});this.L(`${SIDENAME[s]} juega Granadas de humo en ${h}.`,'act');this.putSmoke(h);return true;}
  return false;},
 mudBlock(us,a,b){const k=this.sc.ssr.mudGun;if(!k)return false;if(!us.some(u=>u.wpn&&this.wpns[u.wpn].k===k))return false;if(this.B.h[b].t==='Building')return false;const l=this.B.link(a,b);return !(l==='road'||l==='rail'||l==='railroad');},
 *moveGroup(s,us,ctx){const g={us,spent:0,road:false};let moved=false;const startWire=this.hm[us[0].hex].fort==='wire';
  if(this.B.h[us[0].hex].road)g.road=false;
  for(;;){g.us=g.us.filter(u=>u.loc==='map');if(!g.us.length)return moved;
   const here=g.us[0].hex;let left=this.mvLeft(g);if(g.stop)left=0;
   const opts=[];
   for(const n of NB[here]){if(this.mudBlock(g.us,here,n))continue;const c=this.moveCost(g.us,here,n);const roadB=(!g.road&&this.B.h[n].road&&!CAT[g.us[0].k].tank)?1:0;if(c<=left+roadB)opts.push({v:n,label:`${n} (${c} PM)`,hex:n,cost:c});}
   if(g.us.every(u=>this.canExit(u))&&left>=1)opts.push({v:'exit',label:'Salir del mapa por el borde enemigo (1 PM)'+((this.sc.ssr.noExit===s||this.sc.ssr.noExit==='both')?' — quedará eliminada':'')});
   const wt=g.us.filter(u=>u.wpn&&!this.wpns[u.wpn].lock);
   if(left>=1)for(const u of wt)for(const o of this.at(here,s))if(o!==u&&!o.wpn&&!CAT[o.k].tank)opts.push({v:'tr:'+u.id+':'+o.id,label:`Pasar ${esName(this.wpns[u.wpn].k)} de ${esName(u.k)} a ${esName(o.k)} (1 PM)`});
   opts.push(...this.moveActionOpts(s,ctx));
   if(moved||ctx.moved||[...ctx.ids].some(id=>{const x=this.units[id];return x.loc==='map'&&!ctx.done.has(x.id)&&!g.us.includes(x)&&this.canStep(x);}))opts.push({v:'stop',label:moved?'Detenerse aquí':'No mover este grupo'}); // O14.4
   const a=yield this.ask(s,'moveStep',`Moviendo ${g.us.map(u=>esName(u.k)).join(', ')} desde ${here}: quedan ${left} PM.`,opts,{group:g.us.map(u=>u.id),left,spent:g.spent});
   if(a==='stop')return moved;
   if(yield* this.doMoveAction(s,a,ctx))continue;
   if(a.startsWith('tr:')){const [,a1,b1]=a.split(':');const u=this.units[a1],o=this.units[b1];o.wpn=u.wpn;this.wpns[u.wpn].unit=o.id;u.wpn=null;g.spent+=1;this.L(`Transferencia de arma a ${esName(o.k)}.`,'minor');continue;}
   if(a==='exit'){g.spent+=1;for(const u of g.us.slice())yield* this.exitUnitG(u);moved=true;return moved;}
   const n=a;const cost=this.moveCost(g.us,here,n);
   // minas al salir
   if(this.hm[here].fort==='mines')yield* this.mineAttack(g.us,here);
   g.us=g.us.filter(u=>u.loc==='map');if(!g.us.length)return moved;
   const tf=this.hm[here].fort,tt=this.hm[n].fort;g.trenchMove=(tf==='trench'&&['trench','bunker','pillbox'].includes(tt))||(tt==='trench'&&['bunker','pillbox'].includes(tf));if(this.sc.ssr.beachhead){const ct=x=>this.B.h[x].t==='CTrench',fs=['trench','bunker','pillbox'];if((ct(here)&&(ct(n)||fs.includes(tt)))||(ct(n)&&fs.includes(tf)))g.trenchMove=true;}/* N7.4 */
   if(this.audit)this.audit('step',{ids:g.us.map(u=>u.id),from:here,to:n,cost,spent:g.spent,road:g.road,left,side:s,offered:opts.map(o=>o.v),costOpt:(opts.find(o=>o.v===n)||{}).cost});
   for(const u of g.us)u.hex=n;g.spent+=cost;moved=true;if(this.B.h[n].road)g.road=true;
   this.L(`${g.us.map(u=>esName(u.k)).join(', ')} entra en ${n} (${g.spent} PM gastados).`,'move');
   yield* this.updateControlG();
   if(this.hm[n].fort==='wire'||startWire||this.enemyIn(n,s))g.stop=true;
   if(this.hm[n].fort==='mines')yield* this.mineAttack(g.us,n);
   yield* this.reactToMove(s,g,n,ctx,false);
  }},
 noExitFor(s){const n=this.sc.ssr.noExit;if(!n)return false;if(this.sc.ssr.noExitLift===s&&this.reinfSlot&&this.time>=this.reinfSlot)return false;return n===s||n==='both';},
 *exitUnitG(u){const s=u.side;if(this.sc.ssr.heroPool&&this.sc.ssr.heroLike&&u.k.endsWith(this.sc.ssr.heroLike))yield* this.info(['A','L'],`ACCIÓN AUTOMÁTICA DEL MOTOR:\n${esName(u.k)} sale del mapa y vuelve a la mezcla de fichas sin ganar ni perder PV (Medalla de honor).`);if(this.noExitFor(s)){yield* this.exitUnit(u);return;}
  const sl=[];for(let t=this.time+1;t<=12;t++)sl.push({v:t,label:'Casilla '+t});
  const t=sl.length?yield this.ask(s,'exitSlot',`${esName(u.k)} sale del mapa: ¿en qué casilla del marcador de tiempo volverá como refuerzo?`,sl):12;yield* this.exitUnit(u,t);},
 *exitUnit(u,slot){const s=u.side;const xh=u.hex;const v=this.vpVal(u)*(this.chitDouble('W',s)&&(!this.sc.ssr.evasion||s==='A')?2:1)*(this.sc.ssr.lifeline&&s==='L'&&this.sc.ssr.lifeline.includes(xh)?2:1);
  if(this.noExitFor(s)){this.L(`${esName(u.k)} sale del mapa y queda eliminado.`,'elim');yield* this.eliminate(u);return;}
  if(this.sc.ssr.heroPool&&this.sc.ssr.heroLike&&u.k.endsWith(this.sc.ssr.heroLike)){this.L(`${esName(u.k)} sale del mapa y vuelve a la mezcla de fichas sin ganar ni perder PV.`,'good');u.loc='pool';u.hex=null;u.broken=false;u.sup=false;if(u.wpn)this.wpns[u.wpn].broken=false;this.updateControl();return;}
  const xCols=this.sc.ssr.exitVPCols&&this.sc.ssr.exitVPCols[s];const noXV=xCols&&!xCols.includes(xh[0]);
  u.loc='time';u.slot=slot||Math.min(12,this.time+1);u.hex=null;u.broken=false;u.sup=false;u.vet=false;if(u.wpn)this.wpns[u.wpn].broken=false;
  if(this.sc.ssr.exitObj3===s&&[1,2,3,4,5].filter(n=>this.objCtl[n]===s).length<3){this.L(`${SIDENAME[s]} no gana PV por salida (controla menos de 3 objetivos).`);}else if(this.sc.ssr.beachhead&&this.P[s].posture==='defend'){this.L(`${SIDENAME[s]} (postura de defensa) no gana PV por salida (N8).`);}else if(noXV){this.L(`${SIDENAME[s]} sale por ${xh} sin ganar PV de salida (regla del escenario).`);}else if(this.sc.ssr.mosley&&s==='A'&&u.k!=='I:Lt Romero'&&!this.romeroOut){this.L('Sin PV de salida: Mosley aún no ha salido del mapa.');}else{if(this.sc.ssr.mosley&&u.k==='I:Lt Romero'){this.romeroOut=1;this.L('El Tte. Romero (Mosley) sale del mapa.');}this.addVP(s,(this.sc.ssr.evasion&&s!=='A')?this.vpVal(u):v,'salida del mapa');}this.L(`${esName(u.k)} sale por el borde enemigo; volverá como refuerzo en la casilla ${u.slot}.`,'vp');
  if(CAT[u.k].kind==='hero'||CAT[u.k].tank){u.loc='pool';}
  this.updateControl();
  if(!this.onMap(s).length)this.endByVP(`La última unidad de ${SIDENAME[s]} sale del mapa`);},
 *mineAttack(us,h){if(!us.length)return;const att=OTHER[us[0].side];this.L(`¡Las minas de ${h} atacan!`,'fire');
  const r=yield* this.roll(att,'ataque de minas',{bad:(hh,r)=>hh===att?r.sum<=5:r.sum>=9});const tot=this.mineFP+r.sum;this.L(`Minas: PF ${this.mineFP} + ${r.sum} = ${tot}.`,'fire');if(this.audit)this.audit('mine',{h,fp:this.mineFP,roll:r.sum,tot});
  for(const u of us){if(u.loc!=='map')continue;const _pb=u.broken,_ps=u.sup,_pv=u.vet;const ml=this.st(u).ml;const d=yield* this.roll(u.side,'defensa contra minas',{bad:(hh,r)=>hh===u.side?r.sum<=5:r.sum>=9});const t=ml+d.sum;
   this.L(`${esName(u.k)}: moral ${ml} + ${d.sum} = ${t}.`,'roll');const mv=this.moveCtx&&this.moveCtx.ids.has(u.id);
   if(t<tot||(t===tot&&mv))yield* this.breakUnit(u,'minas');else if(t===tot)this.suppress(u,'minas');
   if(this.audit)this.audit('minedef',{unit:u.id,k:u.k,hex:h,ml,roll:d.sum,t,tot,mv:!!mv,pre:{b:_pb,sp:_ps,vet:_pv},post:{loc:u.loc,b:u.broken,sp:u.sup},rep:this.replaced&&this.replaced.includes(u.id)});}
  if(this.sc.ssr.mineOnce&&this.hm[h].fort==='mines'){delete this.hm[h].fort;this.L(`Las minas de ${h} se agotan.`);}},
 *reactToMove(s,g,h,ctx,advance){const o=OTHER[s];
  // minas / alambrada ocultas
  if((this.P[o].posture==='defend'||this.sc.ssr.hmAny===o)&&!this.sc.ssr.frozen&&!this.isWater(h)&&!this.hm[h].fort){const hm=this.hasAct(o,'hidden mines'),hw=this.P[o].posture==='defend'?this.hasAct(o,'hidden wire'):[];
   const opts=[{v:'no',label:'No'}];if(hm.length)opts.push({v:'hm',label:`Minas ocultas en ${h}`,card:hm[0]});if(hw.length)opts.push({v:'hw',label:`Alambrada oculta en ${h}`,card:hw[0]});
   if(opts.length>1&&!ctx.noHidden){const a=yield this.ask(o,'hiddenFort',`El enemigo entra en ${h}. ¿Juegas una fortificación oculta?`,opts,{hex:h,cards:opts.filter(x=>x.card).map(x=>x.card)});
    if(a==='hm'&&this.audit)this.audit('hidden',{kind:'hm',s:o,hex:h,fort:this.hm[h].fort||null,water:this.isWater(h),post:this.P[o].posture,advance:!!advance,hmAny:this.sc.ssr.hmAny===o});if(a==='hm'){this.playCard(o,hm[0]);this.hm[h].fort='mines';this.L(`${SIDENAME[o]} juega Minas ocultas en ${h}.`,'act');yield* this.mineAttack(g.us.filter(u=>u.hex===h),h);}
    if(a==='hw'&&this.audit)this.audit('hidden',{kind:'hw',s:o,hex:h,fort:this.hm[h].fort||null,water:this.isWater(h),post:this.P[o].posture,advance:!!advance,hmAny:this.sc.ssr.hmAny===o});if(a==='hw'){this.playCard(o,hw[0]);this.hm[h].fort='wire';g.stop=true;this.L(`${SIDENAME[o]} juega Alambrada oculta en ${h}.`,'act');}}}
  if(this.pS===o&&!this.sc.ssr.frozen&&!this.isWater(h)&&!this.hm[h].fort&&!ctx.noHidden){const tr=this.hasAct(o,'trap'); // R12: Trampa (cualquier postura)
   if(tr.length){const a=yield this.ask(o,'trapAsk',`El enemigo entra en ${h}. ¿Juegas «Trampa»?`,[{v:'no',label:'No'},{v:'m',label:`Minas en ${h} y ataque de minas inmediato`},{v:'w',label:`Alambrada en ${h}`}],{hex:h,cards:tr});
    if(a==='m'){this.playCard(o,tr[0]);this.hm[h].fort='mines';this.L(`${SIDENAME[o]} juega Trampa: minas en ${h}.`,'act');yield* this.mineAttack(g.us.filter(u=>u.hex===h),h);}
    if(a==='w'){this.playCard(o,tr[0]);this.hm[h].fort='wire';g.stop=true;this.L(`${SIDENAME[o]} juega Trampa: alambrada en ${h}.`,'act');}}}
  if(advance)return;
  if(g.trenchMove)return;
  // fuego de oportunidad
  let fired=false;
  for(;;){if(ctx.noOp||fired)return;const movers=g.us.filter(u=>u.loc==='map'&&u.hex===h);if(!movers.length)return;
   const opAct=[...this.P[o].opAct].map(id=>this.units[id]).filter(u=>u.loc==='map');
   const ps=[];for(const u of opAct)for(const p of this.pieces(u,true))if(this.canHit(p,h))ps.push(p);
   const fc=this.P[o].hand.filter(c=>CARDS[c].ord==='fire');
   const used=this.P[o].opUsed||new Set();const cand=this.onMap(o).filter(u=>!this.P[o].opAct.has(u.id)&&(CAT[u.k].kind==='hero'||(!used.has(u.id)&&!u.act)));/* E58.1: el Héroe puede activarse más de una vez por turno, también para Op Fire */
   const canAct=fc.length&&cand.some(u=>this.pieces(u,true).some(p=>this.canHit(p,h))||(this.isLeader(u)&&cand.some(x=>x!==u&&!this.isLeader(x)&&this.inRadius(u,x)&&this.pieces(x,true).some(p=>this.canHit(p,h)))));
   if(!ps.length&&!canAct)return;
   const opts=[{v:'no',label:'Dejar pasar'}];if(ps.length)opts.push({v:'fire',label:`Disparar contra ${h} con unidades ya activadas`});if(canAct)opts.push({v:'card',label:'Jugar carta de Fuego (fuego de oportunidad)',card:fc[0]});
   opts.push({v:'never',label:'No reaccionar más en esta orden'});
   const a=yield this.ask(o,'opfire',`${g.us.map(u=>esName(u.k)).join(', ')} entra en ${h} (${g.spent} PM). ¿Fuego de oportunidad?`,opts,{hex:h,cards:fc});
   if(a==='no')return;if(a==='never'){ctx.noOp=true;return;}
   if(a==='card'){this.playCard(o,fc[0]);this.L(`${SIDENAME[o]} juega Fuego de oportunidad.`,'act');
    yield* this.activate(o,'opfire',u=>this.pieces(u,true).some(p=>this.canHit(p,h)),`Fuego de oportunidad contra ${h}: elige la unidad (o el líder) que activas.`,this.P[o].opAct);continue;}
   if(a==='fire'){let sel=ps;if(ps.length>1){sel=(yield this.ask(o,'firePieces',`¿Qué piezas disparan contra ${h}?`,ps.map(p=>({v:p.u+'|'+(p.w||''),label:this.pLabel(p),unit:p.u,hex:this.units[p.u].hex})),{multi:{min:1,max:ps.length},target:h})).map(x=>{const [u,w]=x.split('|');return {u,w:w||null};});}
    if(!this.groupValid(sel)){this.L('Grupo de fuego no válido.','warn');continue;}
    fired=true;yield* this.fireAttack(o,sel,[h],{moving:ctx.ids,op:true});}}
 },
 // ---------------- avance ----------------
 advDest(u){if(u.loc!=='map')return [];if(CAT[u.k].tank)return this.canStep(u)?[u.hex]:[];if(u.wpn&&this.wpns[u.wpn].sherman)return [];const s=u.side;return NB[u.hex].filter(n=>!this.impass(n)&&!(this.noMeleeAdv&&this.enemyIn(n,s))&&!(this.B.edge(u.hex,n)==='Cliff'&&u.wpn)&&!((this.B.h[n].bridge==='major'||this.B.h[u.hex].bridge==='major')&&this.B.link(u.hex,n)!=='road')).concat(this.sewerDest(u));},
 *orderAdvance(s){
  const acts=yield* this.activate(s,'advance',u=>this.advDest(u).length>0,'Orden de Avanzar: elige la unidad (o el líder) que activas.');
  const ctx={side:s,ids:new Set(acts.map(u=>u.id)),noHidden:false};let movedAny=false;
  const done=new Set();
  for(;;){const left=acts.filter(u=>u.loc==='map'&&!done.has(u.id));if(!left.length)break;
   const opts=left.map(u=>({v:u.id,label:`Avanzar ${this.uname(u)} (${u.hex})`,unit:u.id,hex:u.hex}));if(movedAny)opts.push({v:'end',label:'Terminar el avance'});
   const a=yield this.ask(s,'advSel','Orden de Avanzar: elige qué unidad avanza (un hexágono, incluso a uno enemigo).',opts);
   if(a==='end')break;const u=this.units[a];done.add(u.id);
   if(CAT[u.k].tank){const c2={side:s,ids:new Set([u.id]),done:new Set(),noOp:false};this.moveCtx=c2;try{if(yield* this.moveGroup(s,[u],c2))movedAny=true;}finally{this.moveCtx=null;}continue;}
   const d=this.advDest(u).map(n=>({v:n,label:n+(this.enemyIn(n,s)?' (¡melé!)':''),hex:n}));
   if(this.canExit(u))d.push({v:'exit',label:'Salir por el borde enemigo'});
   if(movedAny||left.length>1)d.push({v:'stay',label:'No avanzar'}); // O14.4: al menos una unidad debe cumplir la orden
   const mates=this.at(u.hex,s).filter(o=>o!==u&&left.includes(o)&&(CAT[o.k].tank?1:0)===(CAT[u.k].tank?1:0));
   let h=yield this.ask(s,'advDest',`¿A dónde avanza ${esName(u.k)}?`,d,{unit:u.id});
   if(h==='stay')continue;
   let grp=[u];if(mates.length&&h!=='exit'){const sel=yield this.ask(s,'moveGroup','¿Avanzan con ella otras unidades activadas del mismo hexágono?',mates.map(o=>({v:o.id,label:this.uname(o),unit:o.id})),{multi:{min:0,max:mates.length}});grp=grp.concat(sel.filter(id=>mates.some(m=>m.id===id)).map(id=>this.units[id]));for(const x of grp)done.add(x.id);}
   if(h==='exit'){yield* this.exitUnitG(u);movedAny=true;continue;}
   if(this.sewerSide()===s&&this.isSewer(u.hex)&&!NB[u.hex].includes(h)){h=yield* this.sewerRoll(s,grp,h);if(!h){movedAny=true;continue;}}
   const from=u.hex;if(this.hm[from].fort==='mines')yield* this.mineAttack(grp,from);grp=grp.filter(x=>x.loc==='map');
   if(!grp.length){movedAny=true;continue;} // las minas eliminaron a todo el grupo: no hay nada que avanzar
   for(const x of grp)x.hex=h;movedAny=true;this.L(`${grp.map(x=>esName(x.k)).join(', ')} avanza a ${h}.`,'move');
   if(this.hm[h].fort==='mines')yield* this.mineAttack(grp,h);
   if(!this.enemyIn(h,s))yield* this.updateControlG();
   yield* this.reactToMove(s,{us:grp,spent:0},h,ctx,true);}
 },
 // ---------------- recuperar / retirada ----------------
 *orderRecover(s){this.P[s].rr=true;
  for(const u of this.onMap(s))if(u.sup){u.sup=false;}
  this.L(`${SIDENAME[s]} retira todos sus indicadores de supresión.`);
  const br=this.onMap(s).filter(u=>u.broken).sort((a,b)=>(this.isLeader(b)?1:0)-(this.isLeader(a)?1:0));
  while(br.length){let u=br[0];if(br.length>1){const v=yield this.ask(s,'recOrder','Recuperar: elige qué unidad dañada hace ahora su tirada de reagrupamiento.',br.map(x=>({v:x.id,label:`${this.uname(x)} en ${x.hex}`,unit:x.id,hex:x.hex})));if(this.units[v]&&br.includes(this.units[v]))u=this.units[v];}
   br.splice(br.indexOf(u),1);if(u.loc!=='map'||!u.broken)continue;const ml=this.morale(u);const _pre0={b:u.broken,sp:u.sup,hex:u.hex,vet:u.vet,fort:this.hm[u.hex].fort};
   const r=yield* this.roll(s,'reagrupar '+esName(u.k),{bad:(h,r)=>h===s?r.sum>=ml:r.sum<ml});
   if(u.loc!=='map')continue;
   const _pre=_pre0;
   if(r.sum<ml)this.rally(u);else if(r.sum===ml){this.suppress(u,'reagrupamiento');}else this.L(`${esName(u.k)} sigue dañado (${r.sum} contra moral ${ml}).`);
   if(this.audit)this.audit('rally',{unit:u.id,k:u.k,hex:_pre.hex,ml,roll:r.sum,pre:_pre,post:{loc:u.loc,b:u.broken,sp:u.sup}});}},
 *orderRout(s){
  const ok=['A','L'].filter(x=>!this.P[x].rr&&this.onMap(x).some(u=>u.broken));
  let t=ok[0];if(ok.length>1)t=yield this.ask(s,'routWho','Orden de Retirada: ¿a qué jugador afecta?',ok.map(x=>({v:x,label:x===s?'A mis unidades dañadas':'A las unidades dañadas del rival'})));
  this.P[t].rr=true;this.L(`Retirada contra las unidades dañadas de ${SIDENAME[t]}.`);
  const br=this.onMap(t).filter(u=>u.broken);
  while(br.length){let u=br[0];if(br.length>1){const v=yield this.ask(s,'routOrder','Retirada: elige qué unidad dañada hace ahora su tirada.',br.map(x=>({v:x.id,label:`${this.uname(x)} en ${x.hex}`,unit:x.id,hex:x.hex})));if(this.units[v]&&br.includes(this.units[v]))u=this.units[v];}
   br.splice(br.indexOf(u),1);if(u.loc!=='map'||!u.broken)continue;const ml=this.morale(u);
   const r=yield* this.roll(s,'retirada de '+esName(u.k),{bad:(h,r)=>{const bad=r.sum>ml;return h===t?bad:!bad;}});
   if(u.loc!=='map')continue;
   const _h0=u.hex,_pre={b:u.broken,sp:u.sup};if(this.audit)this.audit('routroll',{unit:u.id,k:u.k,hex:_h0,ml,roll:r.sum,pre:_pre});
   if(r.sum===ml)this.suppress(u,'retirada');
   else if(r.sum>ml){const n=r.sum-ml;this.L(`${esName(u.k)} debe retirarse ${n} hexágono(s).`,'brk');yield* this.retreat(u,n);}
   else this.L(`${esName(u.k)} aguanta (${r.sum} contra moral ${ml}).`);
   if(this.audit)this.audit('routend',{unit:u.id,hex0:_h0,post:{loc:u.loc,hex:u.hex,b:u.broken,sp:u.sup}});}},
 *retreat(u,n){for(let i=0;i<n;i++){if(u.loc!=='map')return;const s=u.side;const d0=this.edgeDist(u.hex,s);
  {const FG=this.sc.ssr.fixedGun;if(FG&&FG.noDrop&&u.wpn&&this.wpns[u.wpn].k===FG.k){this.L(`${esName(u.k)} no puede abandonar ${u.hex} (${esName(FG.k)} fijo) y queda eliminado.`,'elim');yield* this.eliminate(u);return;}}
  if(d0===0){this.L(`${esName(u.k)} se retira fuera del mapa y queda eliminado.`,'elim');yield* this.eliminate(u);return;}
  const cand=NB[u.hex].filter(x=>this.edgeDist(x,s)<d0);
  const good=cand.filter(x=>!this.impass(x)&&!this.enemyIn(x,s)&&this.B.edge(u.hex,x)!=='Cliff');
  if(!good.length){this.L(`${esName(u.k)} no tiene retirada posible y queda eliminado.`,'elim');yield* this.eliminate(u);return;}
  const h=good.length===1?good[0]:yield this.ask(s,'retreat',`${esName(u.k)} se retira (${n-i} hexágono(s) restantes): elige el hexágono.`,good.map(x=>({v:x,label:x,hex:x})),{unit:u.id});
  const from=u.hex;if(this.hm[from].fort==='mines')yield* this.mineAttack([u],from);if(u.loc!=='map')return;
  if(this.audit)this.audit('retreat',{unit:u.id,from,to:h,side:s,n,i});
  u.hex=h;this.L(`${esName(u.k)} se retira a ${h}.`,'move');if(this.hm[h].fort==='mines')yield* this.mineAttack([u],h);yield* this.updateControlG();}},
 // ---------------- artillería ----------------
 *orderArtillery(s){const P=this.P[s];const r=P.radio;let star=false;
  if(this.sc.ssr.nightBP&&!this.sc.ssr.noStar){star=!r?true:(yield this.ask(s,'starOrArt','De noche: ¿pides una bengala o fuego de artillería con la radio?',[{v:'star',label:'Bengala'},{v:'art',label:'Artillería (radio)'}]))==='star';}
  if(!star&&r.broken){r.broken=false;this.L(`${SIDENAME[s]} recupera el acceso a la batería: la radio vuelve a funcionar.`,'good');return;}
  if(this.sc.ssr.p47===s&&!star){yield* this.info([s],'P-47: tu Petición de Artillería produce un evento de Apoyo Aéreo amistoso (sin línea de visión) en vez del Fuego de Efecto normal.');this.L(`P-47: la Petición de Artillería de ${SIDENAME[s]} produce un evento de Apoyo Aéreo amistoso (sin LDV).`,'act');yield* this.runEvent(s,'air support',null);return;}
  const selfSpot=this.sc.ssr.radioSpot&&this.sc.ssr.radioSpot[s];
  const L=selfSpot?{hex:selfSpot,id:null}:(yield* this.activate(s,'arty',u=>this.isLeader(u)&&!u.broken&&this.foOk(s,u),'Petición de artillería: elige el líder observador.'))[0];if(!L)return;
  if(this.sc.ssr.prf&&this.sc.ssr.prf[s]&&(this.prf&&this.prf.length||0)<this.sc.ssr.prf[s]){const q=yield this.ask(s,'prfAsk','FUEGO PRE-REGISTRADO: ¿colocas ahora un marcador en cualquier hexágono? (máximo '+this.sc.ssr.prf[s]+', no se puede mover después)',[{v:'yes',label:'Colocar marcador'},{v:'no',label:'No'}]);
   if(q==='yes'){const ph=yield this.ask(s,'prfHex','Coloca el marcador de Fuego Pre-Registrado.',ALLHEX.filter(h=>!this.impass(h)).map(h=>({v:h,label:h,hex:h})),{});this.prf=(this.prf||[]).concat([ph]);this.L(`${SIDENAME[s]} coloca un marcador de Fuego Pre-Registrado en ${ph}.`,'act');}}
  const hs=ALLHEX.filter(h=>this.los(L.hex,h).ok&&!(this.irr&&(this.inMelee(h)||NB[h].some(n=>this.inMelee(n))))); // R5.1
  const sr=yield this.ask(s,'srHex','Coloca el proyectil de señalización en un hexágono visible para el observador.',hs.map(h=>({v:h,label:h,hex:h})),{arty:true,spotter:L.id});
  const a=(!star&&CAT[r.k].smoke)?yield this.ask(s,'artySmoke','¿Barrera de humo o de impacto?',[{v:'he',label:'Impacto'},{v:'smoke',label:'Humo'}]):'he';/* O18.2.1.1: solo las radios que llevan la palabra «Smoke» */
  const rng=hexDist(L.hex,sr);const l=this.los(L.hex,sr);
  if(this.audit)this.audit('artyreq',{s,leader:L.id,lhex:L.hex,sr,smoke:a==='smoke',radio:r&&r.k,rbroken:r&&r.broken,star});
  const isPRF=!!(this.prf&&this.prf.includes(sr));
  const rr=isPRF?{prod:rng+1+(l.hind||0)+((this.sc.ssr.artyMinus&&this.sc.ssr.artyMinus[s])||0)}:yield* this.roll(s,'precisión de artillería (multiplicada)',{bad:(h,r)=>{const hit=r.prod-(l.hind||0)-((this.sc.ssr.artyMinus&&this.sc.ssr.artyMinus[s])||0)>rng;return h===s?!hit:hit;}});
  const am=(this.sc.ssr.artyMinus&&this.sc.ssr.artyMinus[s])||0;const hit=isPRF||rr.prod-(l.hind||0)-am>rng;if(this.audit)this.audit('target',{kind:'arty',s,w:rr.w,c:rr.c,prod:rr.prod,hind:l.hind||0,am,rng,hit,prf:isPRF,dice:isPRF?null:[rr.w,rr.c]});if(isPRF)this.L('Fuego Pre-Registrado: la petición es siempre precisa (no hay tirada de puntería).','good');else this.L(`Precisión: ${rr.prod}${l.hind?' −'+l.hind:''} contra distancia ${rng}: ${hit?'precisa':'imprecisa'}.`);
  this.revealNoTime=false;const c=yield* this.reveal(s);const cd=CARDS[c];let h=sr;
  const r1=this.sc.ssr.radio1&&this.sc.ssr.radio1[s];
  const steps=r1&&hit?[]:hit||r1?[cd.w,cd.c]:Array(cd.c).fill(cd.w);
  for(const d of steps){const h0=h;h=dirNeighbor(h,d);if(this.audit)this.audit('devstep',{from:h0,k:d,to:h||null});if(!h){this.L('La barrera se desvía fuera del mapa: sin efecto.','warn');return;}}
  this.L(`Desvío (${cd.w}/${cd.c}): la barrera cae en ${h}.`,'fire');this.artyHex=h;if(this.audit)this.audit('deviate',{s,sr,hit,w:cd.w,c:cd.c,to:h,r1:!!r1,steps:steps.slice()});
  if(star){(this.stars=this.stars||[]).push(h);this.L(`Bengala en ${h}: ilumina ese hexágono y los situados a 2 o menos (ignora el Obstáculo nocturno).`,'act');this.artyHex=null;return;}
  const area=r1?[h]:[h,...NB[h]];
  if(a==='smoke'){if(this.audit)this.audit('smokebarrage',{s,area:area.slice(),center:h,radio:r&&r.k});for(const x of area)this.putSmoke(x);if(this.sc.ssr.radioSmokeBreak&&this.sc.ssr.radioSmokeBreak[s]){r.broken=true;this.L('La radio queda averiada tras hacer humo (regla especial).','warn');}return;}
  const fp=r?CAT[r.k].fp:10;const vul={8:12,9:11,10:10,11:9,12:8,13:7}[fp];
  const todoA=area.filter(x=>this.at(x).length||this.hm[x].fort);const tk=x=>this.at(x,'A').concat(this.at(x,'L')).filter(u=>CAT[u.k].tank);
  while(todoA.length){let x=todoA[0];if(todoA.length>1){const v=yield this.ask(s,'artyOrder','Impacto de artillería: elige en qué hexágono se hace ahora la tirada de impacto (cada uno una sola vez).',todoA.map(y=>({v:y,label:'Impacto en '+y,hex:y})));if(todoA.includes(v))x=v;}
   todoA.splice(todoA.indexOf(x),1);if(!this.at(x).length&&!this.hm[x].fort)continue;
   const ro=yield* this.roll(s,'impacto de artillería en '+x,{bad:(hh,r)=>hh===s?r.sum<=5:r.sum>=9});let tot=fp+ro.sum+(this.B.h[x].t==='Woods'?2:0)-(this.sc.ssr.beachhead&&this.B.h[x].beach?2:0);
   this.L(`Impacto en ${x}: ${fp} + ${ro.sum}${this.B.h[x].t==='Woods'?' +2':''} = ${tot}.`,'fire');if(this.audit)this.audit('impact',{s,x,center:h,fp,roll:ro.sum,tot,vul,fortPre:this.hm[x].fort||null,units:this.at(x).map(u=>u.id),area:area.slice(),r1:!!r1,beach:!!(this.sc.ssr.beachhead&&this.B.h[x].beach)});
   if(ro.sum===vul&&!this.hm[x].fort&&tk(x).length){for(const t of tk(x)){this.L(`¡${esName(t.k)} destruido por el impacto!`,'elim');yield* this.eliminate(t);}}
   if(ro.sum===vul&&this.hm[x].fort){this.L(`¡${FORTES[this.hm[x].fort]} destruida!`,'elim');if(this.hm[x].fort==='bunker')for(const w of Object.values(this.wpns))if(w.sherman&&w.loc==='unit'&&this.units[w.unit].hex===x){this.L('El obús del Sherman queda eliminado.','elim');this.elimWpn(w);}delete this.hm[x].fort;}
   for(const side of ['A','L'])if(this.at(x,side).length)yield* this.defend(side,[x],tot,{art:true,fromHexes:[]});}
  this.artyHex=null;}
});
