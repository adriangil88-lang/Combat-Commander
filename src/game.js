// ===== Motor de reglas de Combat Commander: Europa =====
'use strict';
const CAT=DATA.cat, CARDS=DATA.cards;
{const TK={'F:FCM 36':{cov:3,ml:8,melee:3,vp:4},'F:Char B1bis':{cov:4,ml:9,melee:4,vp:6},'G:PzKw III':{cov:4,ml:9,melee:4,vp:5},'B:Bren Carrier':{cov:2,ml:6,melee:2,vp:2}};
 for(const k in TK)if(CAT[k]){const c=CAT[k];Object.assign(c,{tank:true},TK[k]);c.bml=c.ml+1;c.bfp=0;c.br=0;c.bmv=0;}}
const ORDES={fire:'Fuego',move:'Mover',advance:'Avanzar',recover:'Recuperar',rout:'Retirada',confuse:'Confusión en el mando','artillery request':'Petición de artillería','artillery denied':'Artillería denegada',infil0:'Infiltración (0 PV)',infil1:'Infiltración (1 PV)',infil2:'Infiltración (2 PV)',infil3:'Infiltración (3 PV)',muster_crew:'Reunir (Dotación)',muster_section:'Reunir (Sección)',muster_troop:'Reunir (Tropa)',muster_band:'Reunir (Banda)'};
const ACTES={'assault fire':'Fuego de asalto',boresight:'Fuego preparado',conceal:'Camuflaje',crossfire:'Fuego cruzado','dig in':'Atrincherarse','hand grenades':'Granadas de mano',
 'hidden mines':'Minas ocultas','hidden pillbox':'Fortín oculto','hidden trench':'Pozos ocultos','hidden unit':'Unidad oculta','hidden wire':'Alambrada oculta','light wounds':'Heridas leves',
 marksman:'Puntería','spray fire':'Fuego de barrido','sustain fire':'Fuego sostenido',ambush:'Emboscada',demo:'Demoliciones','no q':'Sin cuartel','smoke grenades':'Granadas de humo',none:'Confusión en el mando',dagger:'Daga',trap:'Trampa'};
const EVES={inexperience:'Inexperiencia',patriotism:'Patriotismo',discretion:'Discreción','air support':'Apoyo aéreo',blaze:'Incendio','booby trap':'Trampa explosiva',breeze:'Brisa','c and c':'Mando y control',commissar:'Comisario',cower:'Acobardarse',deploy:'Desdoblar',
 dust:'Polvo',elan:'Élan','field promotion':'Ascenso en campaña',fog:'Niebla de guerra',harden:'Endurecidos en batalla',hero:'Héroe',infiltration:'Infiltración',integrity:'Integridad',
 interdiction:'Interdicción',interrogation:'Interrogatorio',kia:'Muerto en combate',malfunction:'Avería',medic:'¡Médico!','mission objective':'Objetivo de la misión',pow:'Prisioneros de guerra',
 recon:'Reconocimiento',reinforcements:'Refuerzos',rubble:'Escombros',sappers:'Zapadores',scrounge:'Rapiña','shell shock':'Neurosis de guerra',shellholes:'Cráteres',
 'strategic objective':'Objetivo estratégico','suppressing fire':'Fuego de supresión','walking wounded':'Heridos que caminan',trench:'Atrincherarse',white:'Fósforo blanco'};
const EVDESC={'air support':'Hexágono aleatorio: puede dañar todas las unidades de ese hexágono (o del ocupado más cercano).',blaze:'Coloca un incendio en un hexágono aleatorio.','booby trap':'Coloca minas en un hexágono aleatorio.',
 breeze:'Retira todo el humo; los incendios se propagan en la dirección indicada.','c and c':'Gana 1 PV por cada objetivo que controle.',commissar:'Una unidad soviética dañada se recupera o es eliminada.',
 cower:'Sus pelotones fuera del radio de mando de un líder quedan suprimidos.',deploy:'Un pelotón puede dividirse en dos dotaciones.',dust:'Humo en un hexágono aleatorio.',elan:'Su indicador de rendición sube una casilla.',
 'field promotion':'Coloca a su soldado raso con una unidad dañada.',fog:'Cada jugador descarta una carta al azar de la mano del rival.',harden:'Una unidad se vuelve veterana.',hero:'Aparece su héroe en un hexágono propio.',
 infiltration:'Una unidad de la tabla de apoyo aparece en un hexágono aleatorio.',integrity:'Gana 1 PV por cada unidad enemiga en el marcador de bajas.',interdiction:'Suprime una unidad en un hexágono de cobertura menor que 1.',
 interrogation:'El rival muestra su mano y descarta la carta elegida.',kia:'Elimina una unidad dañada.',malfunction:'Se daña el arma más cercana a un hexágono aleatorio.',medic:'Recupera una unidad dañada.',
 'mission objective':'Roba un objetivo secreto.',pow:'Elimina una unidad propia dañada junto a enemigos.',recon:'El rival revela un objetivo secreto.',reinforcements:'Recibe una unidad de la tabla de apoyo.',
 rubble:'Coloca una alambrada en un hexágono aleatorio.',sappers:'Puede retirar unas minas o una alambrada.',scrounge:'Recupera un arma eliminada.','shell shock':'Se daña la unidad más cercana a un hexágono aleatorio.',
 shellholes:'Coloca pozos de tirador en un hexágono aleatorio.','strategic objective':'Se roba un objetivo público.','suppressing fire':'Suprime una unidad enemiga al alcance de una ametralladora propia.',
 'walking wounded':'Vuelve al mapa, dañada, una unidad eliminada.',trench:'Coloca pozos de tirador con una unidad propia.',white:'Humo junto a un pelotón propio; cada bando daña una unidad allí.'};
const UNITES={'Rifle Squad':'Fusileros','Elite Rifle Squad':'Fusil. élite','Volksgrenadier Squad':'Volksgrenadiere','Conscript Squad':'Reclutas','Fallschirmjager Squad':'Paracaidistas','SS Squad':'SS',
 'Pionier Squad':'Zapadores','Weapon Team':'Dotación','Elite Team':'Equipo élite','Line Team':'Equipo regular','Green Team':'Novatos','Militia Squad':'Milicianos','SMG Squad':'Subfusileros',
 'Guards SMG Squad':'Sub. Guardia','Guards Rifle Squad':'Fusil. Guardia','Assault Squad':'Asalto','Engineer Squad':'Ingenieros','Paratroop Squad':'Paracaidistas','Elite Squad':'Élite','Line Squad':'Regulares',
 'Green Squad':'Novatos','LMG':'AML','MMG':'AMM','HMG':'AMP','.50 cal MG':'Amet. cal .50','Light Mortar':'Mortero lig.','Medium Mortar':'Mortero med.','IG 18 Gun':'Cañón IG 18','IG 33 Gun':'Cañón IG 33',
 'Infantry Gun':'Cañón inf.','Pack Howitzer':'Obús','Flamethrower':'Lanzallamas','Satchel Charge':'Carga expl.','Panzerfaust':'Panzerfaust'};
function esName(k,disp){const c=CAT[k];if(!c)return k;let n=c.name;
 if(c.kind==='radio')return 'Radio '+c.cal+'mm';
 if(UNITES[n])return UNITES[n];
 return n.replace(/^Lt /,'Tte. ').replace(/^Sgt /,'Sgto. ').replace(/^Cpl /,'Cabo ').replace(/^Cpt /,'Cap. ').replace(/^Pvt /,'Sdo. ').replace(' (Hero)',' (héroe)');}
class GameOver extends Error{constructor(w,r){super('over');this.winner=w;this.reason=r;}}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const HANDSIZE={attack:6,recon:5,defend:4},HANDSIZEP={attack:5,recon:4,defend:3};
const DISCLIM={G:6,S:3,U:5,B:4,F:1,I:2,P:99};
const POSTES={attack:'atacante',recon:'reconocimiento',defend:'defensiva'};

class Game{
 constructor(scenId,seed,opts){
  this.opts=Object.assign({askInit:true},opts||{});
  this.sc=(opts&&opts.rsg)?rsgBuild(opts.rsg):SCEN.find(s=>s.id===scenId);this.seed=seed;this.rand=mulberry(seed);
  this.B=new Board(this.sc.map,this.sc.ssr);
  this.log=[];this.units={};this.wpns={};this.hm={};for(const L of ALLHEX)this.hm[L]={};
  this.nid=1;this.time=this.sc.time;this.sd=this.sc.sd;this.lastRoll=null;this.inTrig=0;this.turnNo=0;
  this.P={};
  for(const s of ['A','L']){const nat=this.sc.nat[s];
   this.P[s]={nat,edge:this.sc.edge[s],hand:[],deck:Object.keys(CARDS).filter(c=>CARDS[c].nat===nat),disc:[],posture:this.sc.posture[s],
    hs:(this.sc.ssr.handSize&&this.sc.ssr.handSize[s])||(nat==='P'?HANDSIZEP:HANDSIZE)[this.sc.posture[s]],orders:this.sc.orders[s],q:this.sc.q[s],dl:(this.sc.ssr.discard&&this.sc.ssr.discard[s])||DISCLIM[nat],surr:nat==='P'?Infinity:this.sc.surrender[s],
    radio:null,cas:[],casW:[],exited:[],secret:[],rr:false,opAct:new Set(),hadUnits:false};
   this.shuffle(this.P[s].deck);}
  this.pS=null;this.irr=false;for(const s of ['A','L'])if(this.P[s].nat==='P'){this.pS=s;this.irr=true;}
  this.init=this.sc.init;this.objCtl={};this.bridge=this.sc.ssr.bridgeRepair?{hex:this.sc.ssr.bridgeRepair.hex,n:this.sc.ssr.bridgeRepair.n,obj:this.sc.ssr.bridgeRepair.obj}:null;this.chits={open:[],pool:Object.keys(OBJCHITS).filter(c=>!(this.sc.obj.exclude||[]).includes(c))};
  this.smokePool=[];for(const [v,n] of [[1,6],[2,6],[3,6],[4,6],[5,6],[6,4],[7,4],[8,4],[9,4],[10,4]])for(let i=0;i<n;i++)this.smokePool.push(v);
  this.vpx=0; // PV sin contar objetivos públicos
  this.fog=(this.sc.ssr.fog)||0; this.mineFP=this.sc.ssr.mines||6; this.over=null; this.moveCtx=null; this.active=null;
  this.events=[];this.answers=[];this.pending=null;this.gen=this.main();this.losCache={};if(this.pS)this.pInit();
 }
 // ---------- utilidades ----------
 shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 L(msg,cls){this.log.push({t:msg,c:cls||'',n:this.log.length});}
 *info(sides,msg){for(const s of sides)yield this.ask(s,'info',msg,[{v:'ok',label:'OK'}]);}
 ask(side,kind,prompt,opts,extra){return Object.assign({side,kind,prompt,opts},extra||{});}
 step(ans){ // avanza el generador hasta la siguiente decisión
  let r;
  try{r=this.pending===null?this.gen.next():this.gen.next(ans);if(this.pending!==null)this.answers.push(ans);}
  catch(e){if(e instanceof GameOver){this.finish(e.winner,e.reason);this.pending=null;return null;}throw e;}
  if(r.done){this.pending=null;return null;}
  this.pending=r.value;return r.value;}
 finish(w,reason){this.over={winner:w,reason};this.L(`FIN DE LA PARTIDA: ${reason}. Gana ${w?SIDENAME[w]:'nadie'}.`,'big');}
 sideOf(nat){return this.P.A.nat===nat?'A':'L';}
 U(id){return this.units[id];}
 onMap(s){return Object.values(this.units).filter(u=>u.loc==='map'&&(!s||u.side===s));}
 at(h,s){return Object.values(this.units).filter(u=>u.loc==='map'&&u.hex===h&&(!s||u.side===s));}
 occ(h){const us=this.at(h);return us.length?us[0].side:null;}
 enemyIn(h,s){return this.at(h,OTHER[s]).length>0;}
 uname(u){return esName(u.k)+(u.broken?' (dañada)':'');}
 wname(w){return esName(w.k)+(w.broken?' (averiada)':'');}
 cat(u){return CAT[u.k];}
 isLeader(u){const k=CAT[u.k].kind;return k==='leader'||k==='hero';}
 // ---------- creación ----------
 newUnit(k,side,extra){const id='u'+(this.nid++);const u=Object.assign({id,k,side,hex:null,broken:false,sup:false,vet:false,wpn:null,act:false,loc:'pool'},extra||{});this.units[id]=u;return u;}
 newWpn(k,side,extra){const id='w'+(this.nid++);const w=Object.assign({id,k,side,broken:false,unit:null,loc:'pool'},extra||{});this.wpns[id]=w;return w;}
 // ---------- estadísticas ----------
 cmdOf(u){const c=CAT[u.k];if(c.kind!=='leader')return 0;return u.broken?0:c.cmd;}
 ldrBonus(u){if(!u.hex||this.isLeader(u)||CAT[u.k].tank)return 0;let b=0;for(const o of this.at(u.hex,u.side))if(o!==u&&CAT[o.k].kind==='leader')b+=this.cmdOf(o);return b;}
 st(u){const c=CAT[u.k];const b=u.broken;let fp=b?c.bfp:c.fp,r=b?c.br:c.r,mv=b?c.bmv:c.mv,ml=b?c.bml:c.ml;
  if(u.vet){fp++;r++;mv++;ml++;} if(u.sup){fp--;r--;mv--;ml--;}
  if(u.hex&&this.hm[u.hex].fort==='wire'){fp--;r--;ml--;}
  const lb=this.ldrBonus(u);fp+=lb;r+=lb;mv+=lb;ml+=lb;
  if(u.wpn)mv+=CAT[this.wpns[u.wpn].k].mvp||0;
  return {fp,r,mv,ml,cmd:this.cmdOf(u),box:b?'':c.box};}
 wst(w){const c=CAT[w.k];const u=this.units[w.unit];let fp=c.fp,r=c.r;
  if(!c.ord&&u&&!this.isLeader(u)&&u.hex){let b=0;for(const o of this.at(u.hex,u.side))if(CAT[o.k].kind==='leader')b+=this.cmdOf(o);fp+=b;r+=b;}
  return {fp,r,minr:c.minr||0,ord:c.ord,box:c.box||''};}
 fig(u){return CAT[u.k].fig||1;}
 vpVal(u){const c=CAT[u.k];if(c.tank)return c.vp;if(this.pS&&u.side===this.pS&&PVP[c.name]!==undefined)return PVP[c.name];if(c.kind==='hero')return 0;if(this.sc.ssr.zeroVP&&this.sc.ssr.zeroVP.includes(u.k))return 0;if(c.kind==='squad')return 2;if(c.kind==='team')return 1;return 1+c.cmd;}
 hexCover(h,o){o=o||{};if(o.flame||o.mine)return 0;const t=this.B.h[h];const road=(t.road&&!this.sc.ssr.noRoadCover)?1:0;
  let best=(t.bridge?2:TER[t.t].cv)-road;const cb=this.sc.ssr.coverBase;if(cb&&cb[h]!==undefined)best=Math.max(best,cb[h]-road); const f=this.hm[h].fort; // T80: puente cobertura 2
  if(FORTCV[f])best=Math.max(best,FORTCV[f]+(o.art?1:0)-road);
  if(this.at(h,'A').concat(this.at(h,'L')).some(u=>CAT[u.k]&&CAT[u.k].tank))best=Math.max(best,this.at(h,'A').concat(this.at(h,'L')).filter(u=>CAT[u.k].tank).reduce((m,u)=>Math.max(m,CAT[u.k].cov),0)+(o.art?1:0)-road);
  if(this.sc.ssr.stal){if(this.hm[h].rub||this.B.h[h].t==='Rubble'||this.hm[h].ratRubble)best=Math.max(best,2+this.rubAdj(h));const fg=this.at(h).reduce((q,x)=>q+this.fig(x),0);if(fg>7)best-=fg-7;}
  if(this.sc.ssr.beachhead&&t.t==='CTrench'&&(o.art||o.mort))best+=1;/* N7.4 */
  if(o.shingle)best=Math.max(best,3);/* N7.2 */
  if(!o.art){if(o.hedge)best=Math.max(best,this.sc.ssr.bocage?2:1);if(o.wall)best=Math.max(best,2);}
  return best;}
 morale(u,o){return this.st(u).ml+this.hexCover(u.hex,o);}
 smokeAt(h){return this.hm[h].smoke||0;}
 isWater(h){return !!TER[this.B.h[h].t].water&&!this.B.h[h].bridge;} // T80: un hex con puente no es agua
 impass(h){return !!TER[this.B.h[h].t].imp||!!this.hm[h].blaze;}
 // ---------- línea de visión ----------
 get STK(){return this.sc.ssr.stal?99:7;}
 sewerSide(){return this.pS||this.sc.ssr.stalSewer||null;}
 isRub(h){return !!(this.hm[h].rub||this.hm[h].ratRubble||this.B.h[h].t==='Rubble');}
 rubAdj(h){return NB[h].filter(x=>this.isRub(x)).length;}
 commHex(){if(!this._ch){this._ch=new Set();const o=this.B.objHex[5];if(o)for(const x of this.B.bldHexes(o))this._ch.add(x);}return this._ch;}
 isFactory(h){const F=this.sc.ssr.factory;if(!F||this.B.h[h].t!=='Building')return false;if(F==='all')return true;if(!this._fac){this._fac=new Set();const o=this.B.objHex[F.obj];if(o)for(const x of this.B.bldHexes(o))this._fac.add(x);}return this._fac.has(h);}
 losStatic(a,b){const key=a<b?a+'|'+b:b+'|'+a;if(this.losCache[key])return this.losCache[key];
  const B=this.B;const la=B.lv(a),lb=B.lv(b),hi=Math.max(la,lb),lo=Math.min(la,lb);const [ax,ay]=hexPx(a),[bx,by]=hexPx(b);
  const R=MAPGEO.dy/2;const D=hexDist(a,b);let block=false,hind=0;const touched=[];
  const ta=B.h[a].t,tb=B.h[b].t;
  if(D>1){if(ta==='Gully'&&!(lb>la))block=true;if(tb==='Gully'&&!(la>lb))block=true;}
  const seq=[];if(!block)for(const X of ALLHEX){if(X===a||X===b)continue;if(hexDist(a,X)>=D||hexDist(X,b)>=D)continue;
   const [cx,cy]=hexPx(X);const [d,tt]=segDist(cx,cy,ax,ay,bx,by);if(d>=R*1.001)continue;seq.push({X,d,tt});}
  seq.sort((p,q)=>p.tt-q.tt);const chain=[a,...seq.map(e=>e.X),b];
  if(!block)for(let i=0;i<seq.length;i++){const {X,d}=seq[i];
   if(d<R*0.05&&B.link(chain[i],X)==='road'&&B.link(X,chain[i+2])==='road'){touched.push(X);continue;} // T93: LOS despejada si va directamente por la carretera
   if(d<R*0.35&&B.link(chain[i],X)==='rail'&&B.link(X,chain[i+2])==='rail'){touched.push(X);continue;} // T92: LOS despejada si sigue el trazado de la vía
   const alongRail=false;
   touched.push(X);const lx=B.lv(X);
    if(this.isFactory(X)){hind=Math.max(hind,3);continue;}/* Stalingrado: Fábrica, LDV con Estorbo 3 */
    if(d>=R*0.98){ /* 10.1 + ejemplo F: la cuerda toca la figura del Obstáculo aunque vaya por el lado; solo la carretera lo salva */
     if(TER[B.h[X].t].obs&&lx>=hi&&!seq.some(o=>o.X!==X&&o.d>=R*0.98&&B.link(X,o.X)==='road')){block=true;break;}continue;}
   if(lx>hi||(lx===hi&&la!==lb)){block=true;break;}
   const T=TER[B.h[X].t];
   if(T.obs&&d<R*0.8){if(lx>=hi){block=true;break;}if(lx>=lo&&lo<hi){const low=la<lb?a:b;if(adj(low,X)&&B.lv(low)<=lx){block=true;break;}}}
   if(lx>=hi&&d<R*0.85){if(T.hind&&!B.h[X].bridge)hind=Math.max(hind,T.hind);if((B.h[X].rail&&!alongRail)||B.h[X].bridge)hind=Math.max(hind,1);}
  }
  if(!block)for(const k in B.edges){const [p,q]=k.split('|');if(p>q)continue;const t=B.edges[k];if(!['Wall','Hedge','Fence'].includes(t))continue;
   if(p===a||p===b||q===a||q===b)continue;
   const [s1,s2]=edgeSeg(p,q);if(!segInter([ax,ay],[bx,by],s1,s2)&&!segOverlap([ax,ay],[bx,by],s1,s2))continue;
   const el=Math.min(B.lv(p),B.lv(q));if(el<hi)continue;
   if(t==='Fence')hind=Math.max(hind,1);else{block=true;break;}}
  const res={block,hind,touched};this.losCache[key]=res;return res;}
 los(a,b){const ss=this.sc.ssr;const dk=ss.dusk?this.time:0;if(a===b)return {ok:true,hind:Math.max(this.smokeAt(a),dk,ss.mist?1:0)};if(ss.sunken){const L=ss.sunken.hexes,X=ss.sunken.cross;if(L.includes(a)&&L.includes(b)){/* 16: barranca — LOS despejada entre hexes de barranca */return {ok:true,hind:Math.max(this.smokeAt(a),this.smokeAt(b),dk)};}}
  {const cl=ss.codLos;if(cl&&(a===cl.hex||b===cl.hex)){const o=a===cl.hex?b:a;if(!this.lineVia(cl.hex,o,cl.via))return {ok:false};}}
  const s=this.losStatic(a,b);if(s.block)return {ok:false};
  if(ss.mist&&hexDist(a,b)>5)return {ok:false};
  let hind=Math.max(s.hind+(ss.mist?1:0),dk,this.smokeAt(a),this.smokeAt(b));
  for(const X of s.touched){if(this.hm[X].blaze)return {ok:false};hind=Math.max(hind,this.smokeAt(X));}
  if(this.fog&&s.touched.length)hind+=this.fog;
  if(this.sc.ssr.blizzard)hind+=Math.ceil(hexDist(a,b)/2);
  return {ok:true,hind};}
 lineVia(a,b,v){if(b===v||a===v)return true;const [ax,ay]=hexPx(a),[bx,by]=hexPx(b),[vx,vy]=hexPx(v),[nx,ny]=hexPx(NB[a][0]);const d=Math.hypot(nx-ax,ny-ay);const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy;if(!L2)return false;const t=((vx-ax)*dx+(vy-ay)*dy)/L2;if(t<=0)return false;const px=ax+t*dx,py=ay+t*dy;return Math.hypot(px-vx,py-vy)<=d*0.5;}
 crossesSide(from,to,type){ // ¿el disparo desde 'from' entra en 'to' cruzando un lado de tipo type?
  const [ax,ay]=hexPx(from),[bx,by]=hexPx(to);
  for(const n of NB[to]){const t=this.B.edge(to,n);if(t!==type)continue;const [s1,s2]=edgeSeg(to,n);
   const rx=bx-ax,ry=by-ay,ex=s2[0]-s1[0],ey=s2[1]-s1[1];const d=rx*ey-ry*ex;if(Math.abs(d)<1e-9)continue;
   const tt=((s1[0]-ax)*ey-(s1[1]-ay)*ex)/d,u=((s1[0]-ax)*ry-(s1[1]-ay)*rx)/d;
   if(tt>=-0.02&&tt<=1.02&&u>0&&u<1)return true;}
  return false;}
 // ---------- objetivos y PV ----------
 objVal(side,includeSecret){let v=0;if(this.gl)for(const n in this.gl){const G=this.gl[n];if((G.rev||includeSecret)&&this.objCtl[n]===side)v+=OBJCHITS[G.chit].v||0;}const chits=this.chits.open.slice();if(includeSecret)chits.push(...this.P.A.secret,...this.P.L.secret);
  for(const c of chits){const o=OBJCHITS[c];if(!o.o)continue;for(let n=1;n<=5;n++){if(o.o!=='all'&&o.o!==n)continue;if(this.objCtl[n]===side)v+=o.v;}}return v;}
 vp(){let x=0;if(this.hctl){for(const h in this.hctl){const V=this.hcVp?this.hcVp[h]:this.sc.ssr.hexCtl.vp;x+=this.hctl[h]==='A'?V:this.hctl[h]==='L'?-V:0;}}return this.vpx+this.objVal('A')-this.objVal('L')+x;}
 addVP(s,n,why){if(this.audit)this.audit('vp',{s,n,why,u:this._elimU||null});if(!n)return;this.vpx+=s==='A'?n:-n;this.L(`${SIDENAME[s]} gana ${n} PV${why?' ('+why+')':''}.`,'vp');}
 chitDouble(k,side){const cf=this.sc.ssr.chitFor;if(cf&&cf[k]&&side&&cf[k]!==side)return false;return this.chits.open.includes(k)||this.P.A.secret.includes(k)||this.P.L.secret.includes(k);}
  autoPreview(){const out=[];const ss=this.sc.ssr;
  if(this.cells&&this.cells.length&&this.cellsLive){const B=this.cellBase||new Set();for(const c of this.cells)if(this.onMap('A').some(u=>(u.hex===c.hex||NB[c.hex].includes(u.hex))&&!B.has(c.hex+'|'+u.id)))out.push(c.id==='Q'?`Una unidad del Eje está junto a la celda de ${c.hex}: se revela la celda de Mosley (+5 PV Eje) y el Tte. Romero llegará de refuerzo.`:`Una unidad del Eje está junto a la celda de ${c.hex}: se revela una celda señuelo (+1 PV Eje).`);}
  if(ss.fixedGun)for(const w of Object.values(this.wpns))if(w.loc==='drop'&&this.at(w.hex,w.side).some(x=>!x.wpn&&!CAT[x.k].tank&&CAT[x.k].kind!=='leader'&&CAT[x.k].kind!=='hero'))out.push(`Un Equipo toma posesión del ${esName(w.k)} en ${w.hex}.`);
  if(ss.screenSmoke)for(const h in ss.screenSmoke)if(this.hm[h].smoke&&NB[h].some(n=>this.at(n,'A').length))out.push(`Pantalla de ametralladoras: el Humo de ${h} se retira al ocupar el Eje un hex adyacente.`);
  if(ss.casemate&&!this.inSetup)for(const cm of ss.casemate)if(!this.hm[cm.hex].fort&&!(this.cmBusted||{})[cm.hex])out.push(`Asalto a casamatas: el búnker de ${cm.hex} es eliminado; la ficha de objetivo ${cm.chit} vuelve a la bolsa y su dueño pierde 3 PV.`);
  return out;}
 *updateControlG(){const ev=this.autoPreview();if(ev.length)yield* this.info(['A','L'],'ACCIÓN AUTOMÁTICA DEL MOTOR:\n'+ev.join('\n'));this.updateControl();}
 updateControl(){this.checkCells();if(this.sc.ssr.fixedGun)for(const w of Object.values(this.wpns))if(w.loc==='drop'){const q=this.at(w.hex,w.side).find(x=>!x.wpn&&!CAT[x.k].tank&&CAT[x.k].kind!=='leader'&&CAT[x.k].kind!=='hero');if(q){w.loc='unit';w.unit=q.id;q.wpn=w.id;this.L(`${esName(q.k)} toma posesión del ${esName(w.k)} en ${w.hex}.`,'good');}}
 if(this.hctl)for(const h in this.hctl){const a=this.at(h,'A').length,l=this.at(h,'L').length;if(a&&!l)this.hctl[h]='A';else if(l&&!a)this.hctl[h]='L';}
 {const sm=this.sc.ssr.screenSmoke;if(sm)for(const h in sm)if(this.hm[h].smoke&&NB[h].some(n=>this.at(n,'A').length)){delete this.hm[h].smoke;this.L(`Pantalla de ametralladoras: el Humo de ${h} se retira al ocupar el Eje un hex adyacente.`,'good');}}
if(this.gl)for(const n in this.gl){const G=this.gl[n];if(!G.rev&&this.at(this.B.objHex[n]).length){G.rev=true;this.L(`Planeador ${n} (${this.B.objHex[n]}) examinado: vale ${OBJCHITS[G.chit].v} PV (ficha ${G.chit}).`,'obj');}}
  for(let n=1;n<=5;n++){const h=this.B.objHex[n];if(!h)continue;const hs=this.B.h[h].t==='Building'?this.B.bldHexes(h):[h];
   const a=hs.some(x=>this.at(x,'A').length),l=hs.some(x=>this.at(x,'L').length);
   if(this.bridge&&this.bridge.n>0&&n===this.bridge.obj)continue;
   if(this.inSetup&&this.sc.control!=='deploy')continue; // 7.3.1: en el despliegue inicial manda el control fijado por el escenario
   if(a&&!l&&this.objCtl[n]!=='A'){this.objCtl[n]='A';this.L(`El Eje toma el objetivo ${n}.`,'obj');}
   if(l&&!a&&this.objCtl[n]!=='L'){this.objCtl[n]='L';this.L(`Los Aliados toman el objetivo ${n}.`,'obj');}}
  if(this.sc.ssr.casemate&&!this.inSetup)for(const cm of this.sc.ssr.casemate){if(this.hm[cm.hex].fort||(this.cmBusted||(this.cmBusted={}))[cm.hex])continue;this.cmBusted[cm.hex]=1;const ctl=this.objCtl[cm.obj];const i1=this.chits.open.indexOf(cm.chit);if(i1>=0)this.chits.open.splice(i1,1);for(const s of ['A','L']){const i2=this.P[s].secret.indexOf(cm.chit);if(i2>=0)this.P[s].secret.splice(i2,1);}if(!this.chits.pool.includes(cm.chit))this.chits.pool.push(cm.chit);this.L(`Asalto a casamatas: el búnker de ${cm.hex} es eliminado; la ficha de objetivo ${cm.chit} vuelve a la bolsa.`,'elim');if(ctl)this.addVP(OTHER[ctl],3,`${SIDENAME[ctl]} pierde 3 PV por la casamata de ${cm.hex}`);}
  for(const h of ALLHEX){const f=this.hm[h].fort;if(f==='bunker'||f==='pillbox'){const a=this.at(h,'A').length,l=this.at(h,'L').length;if(a&&!l)this.hm[h].lastSole='A';if(l&&!a)this.hm[h].lastSole='L';}}}
 drawChit(){if(!this.chits.pool.length)return null;const i=Math.floor(this.rand()*this.chits.pool.length);return this.chits.pool.splice(i,1)[0];}
 // ---------- bordes ----------
 edgeDist(h,s){if(this.sc.ssr.mosley&&s==='A'&&this.cellsLive&&!this.romeroOut){const col=h.charCodeAt(0)-65,n=+h.slice(1);return Math.min(n-1,10-n,col,14-col);}/* 90: huyen al borde más cercano */
  const e=this.P[s].edge;const col=h.charCodeAt(0)-65,n=+h.slice(1);return e==='T'?n-1:e==='B'?10-n:e==='L'?col:14-col;}
 onEdge(h,s){return this.edgeDist(h,s)===0;}
 // ---------- cartas ----------
 cardName(id){const c=CARDS[id];return `${ORDES[c.ord]} / ${ACTES[c.act]||c.act}`;}
 *drawCard(s){const P=this.P[s];if(!P.deck.length){this.reshuffle(s);}const c=P.deck.pop();P.hand.push(c);this.rc=(this.rc||0)+1;if(!P.deck.length)yield* this.timeAdvance(s,'última carta del mazo');return c;}
 reshuffle(s){const P=this.P[s];P.deck.push(...P.disc);P.disc=[];this.shuffle(P.deck);this.L(`${SIDENAME[s]} baraja su mazo.`,'minor');}
 *reveal(s){const P=this.P[s];if(!P.deck.length)this.reshuffle(s);const c=P.deck.pop();P.disc.push(c);this.rc=(this.rc||0)+1;this.lastReveal={side:s,card:c};
  if(!P.deck.length&&!this.revealNoTime){yield* this.timeAdvance(s,'última carta del mazo');}return c;}
 playCard(s,c){const P=this.P[s];P.hand.splice(P.hand.indexOf(c),1);P.disc.push(c);}
 hasAct(s,act){return this.P[s].hand.filter(c=>CARDS[c].act===act);}
 // ---------- tiradas ----------
 *roll(s,why,o){o=o||{};
  for(;;){const P=this.P[s];if(!P.deck.length)this.reshuffle(s);const c=P.deck.pop();P.disc.push(c);this.rc=(this.rc||0)+1;const last=P.deck.length===0;
   const cd=CARDS[c];const r={w:cd.w,c:cd.c,sum:cd.w+cd.c,prod:cd.w*cd.c,tr:cd.tr,card:c,side:s,why};this.lastRoll=r;
   const TRN={j:'¡Encasquillada!',s:'¡Francotirador!',e:'¡Evento!',t:'¡Tiempo!'};
   this.L(`${SIDENAME[s]} tira (${why}): ${cd.w}+${cd.c}=${r.sum}${cd.tr&&!o.noTrig&&!this.inTrig?' '+TRN[cd.tr]:''}`,'roll');
   const h=this.init;
   if(this.opts.askInit!==false&&!this.noInit&&((this.opts.initAlways||[]).includes(h)||(o.bad&&o.bad(h,r))||(r.tr&&!o.noTrig&&!this.inTrig)||(h===s&&r.tr==='j'&&o.jam&&!o.noTrig&&!this.inTrig))){/* 9.1: puede cancelar cualquier tirada, también su propia ¡Encasquillada! */
    const a=yield this.ask(h,'init',`${SIDENAME[s]} ha sacado ${r.sum} (${why}). ¿Usar la carta de iniciativa para repetir la tirada? (pasará al rival)`,
     [{v:'no',label:'Aceptar la tirada'},{v:'yes',label:'Repetir (ceder iniciativa)'}],{roll:r});
    if(a==='yes'){if(this.audit)this.audit('initre',{from:h,s,card:c,last});this.init=OTHER[h];this.L(`${SIDENAME[h]} usa la iniciativa: se repite la tirada. La iniciativa pasa a ${SIDENAME[OTHER[h]]}.`,'init');
     if(last)yield* this.timeAdvance(s,'última carta del mazo');continue;}}
   if(this.audit)this.audit('rollacc',{s,why,card:c,tr:cd.tr||null,last,noTrig:!!o.noTrig,inTrig:this.inTrig||0,jam:!!o.jam,w:cd.w,c:cd.c,time:this.time});
   if(last)yield* this.timeAdvance(s,'última carta del mazo');
   if(cd.tr&&!o.noTrig&&!this.inTrig){
    if(cd.tr==='t'&&!last)yield* this.timeAdvance(s,'¡Tiempo!');
    else if(cd.tr==='e'){this.inTrig++;try{yield* this.eventTrigger(s);}finally{this.inTrig--;}}
    else if(cd.tr==='s'){this.inTrig++;try{yield* this.sniper(s);}finally{this.inTrig--;}}
    else if(cd.tr==='j'&&o.jam){r.jammed=true;}}
   return r;}}
 // ---------- avance del tiempo ----------
 *timeAdvance(s,why){ // 1.9.1: toda tirada hecha mientras se resuelve el avance del Tiempo (melé de refuerzos, etc.) ignora sus disparadores
  this.inTrig++;try{yield* this.timeAdvanceBody(s,why);}finally{this.inTrig--;}}
 *timeAdvanceBody(s,why){
  const _t0=this.time,_pre={A:this.P.A.hand.length+this.P.A.deck.length+this.P.A.disc.length,L:this.P.L.hand.length+this.P.L.deck.length+this.P.L.disc.length};if(this.audit)this.audit('timepre',{s,why,t:_t0,active:this.active});
  this.time++;this.L(`AVANCE DEL TIEMPO (${why}) → casilla ${this.time}.`,'time');
  this.reshuffle(s);
  if(this.sc.ssr.growL&&this.sc.ssr.growL[this.time]){this.P.L.surr+=3;this.P.L.orders++;this.L(`Refuerzo de la moral aliada: nivel de rendición ${this.P.L.surr}, ${this.P.L.orders} órdenes por turno.`);}
  if(this.sc.ssr.growOrders)for(const x in this.sc.ssr.growOrders){const v=this.sc.ssr.growOrders[x][this.time];if(v){this.P[x].orders=v;this.L(`${SIDENAME[x]} puede dar ahora ${v} órdenes por turno.`);}}
  if(this.sc.ssr.reinfSurr&&this.reinfSlot===this.time)for(const x in this.sc.ssr.reinfSurr){this.P[x].surr+=this.sc.ssr.reinfSurr[x];this.L(`El nivel de rendición de ${SIDENAME[x]} sube a ${this.P[x].surr}.`);}
  if(this.sc.ssr.axisOrdersGrow&&this.P.A.orders<this.sc.ssr.axisOrdersGrow){this.P.A.orders++;this.L(`El Eje puede dar ahora ${this.P.A.orders} órdenes por turno.`);}
  if(this.sc.ssr.reinfFx)for(const f of this.sc.ssr.reinfFx)if(f.t===this.time)yield* this.applyFx(f);
  if(this.sc.ssr.holdVP)for(const h of this.sc.ssr.holdVP)if(this.at(h.hex,h.side).length)this.addVP(h.side,h.vp,`ocupa ${h.hex}`);
  if(this.sc.ssr.pitched)yield* this.pitchedBattle();
  if(this.time>=this.sd){
   this.revealAllCells();
   if(this.chitDouble('V'))for(const x of ['A','L'])if([1,2,3,4,5].every(n=>this.objCtl[n]===x))throw new GameOver(x,`${SIDENAME[x]} controla los cinco objetivos (objetivo V)`);
   this.inTrig++;let r;try{r=yield* this.roll(s,'muerte súbita',{noTrig:true,bad:(h,r)=>{const end=r.sum<this.time;const lead=this.vp()>0?'A':this.vp()<0?'L':this.init;return end?h!==lead:h!==lead&&false;}});}finally{this.inTrig--;}
   if(r.sum<this.time){this.endByVP('Muerte súbita');}
   else this.L(`Muerte súbita: ${r.sum} no es menor que ${this.time}; la partida continúa.`);}
  if(this.time>=13){this.endByVP('Fin del marcador de tiempo');}
  for(const x of ['A','L'])if(this.P[x].posture==='defend')this.addVP(x,1,'defensor, avance del tiempo');
  const sm=ALLHEX.filter(h=>this.hm[h].smoke);
  if(this.stars&&this.stars.length&&(!sm.length||(yield this.ask(s,'starOrSmoke','Avance del tiempo: ¿retiras una bengala en vez de un humo?',[{v:'star',label:'Retirar una bengala'},{v:'smoke',label:'Retirar un humo'}]))==='star')){const h=this.stars.length===1?this.stars[0]:yield this.ask(s,'starRemove','Elige la bengala que se retira.',this.stars.map(x=>({v:x,label:'Bengala en '+x,hex:x})));this.stars.splice(this.stars.indexOf(h),1);this.L(`${SIDENAME[s]} retira la bengala de ${h}.`);}
  else if(sm.length){const h=yield this.ask(s,'removeSmoke','Retira un indicador de humo del mapa.',sm.map(h=>({v:h,label:`${h} (humo ${this.hm[h].smoke})`,hex:h})));
   this.smokePool.push(this.hm[h].smoke);delete this.hm[h].smoke;this.L(`${SIDENAME[s]} retira el humo de ${h}.`);}
  for(const x of [OTHER[this.active||s],this.active||s]){const rs=Object.values(this.units).filter(u=>u.loc==='time'&&u.side===x&&u.slot<=this.time);
   if(rs.length)yield* this.placeReinf(x,rs);
   const rad=this.P[x].radioWait;
   if(rad&&rad.slot<=this.time&&this.sc.ssr.radioRoll===x){this.inTrig++;let rr;try{rr=yield* this.roll(x,'llegada de la radio',{noTrig:true});}finally{this.inTrig--;}
    if(rr.sum>rad.slot){rad.slot++;this.L(`La radio no funciona todavía (${rr.sum} > ${rad.slot-1}); pasa a la casilla ${rad.slot}.`);if(rad.slot>12)this.P[x].radioWait=null;continue;}}
   if(rad&&rad.slot<=this.time){if(!this.P[x].radio){this.P[x].radio=rad.w;rad.w.loc='radio';this.L(`${SIDENAME[x]} recibe su radio (${esName(rad.w.k)}).`);}this.P[x].radioWait=null;}}
  for(const x of [OTHER[this.active||s],this.active||s])yield* this.digIn(x);
  if(this.sc.ssr.sniperAdv){this.inTrig++;try{yield* this.sniper(this.sc.ssr.sniperAdv);}finally{this.inTrig--;}}
  if(this.sc.ssr.cliff)yield* this.scaleCliff(this.sc.ssr.cliff);
  yield* this.resolveMelees(); // FAQ oficial 6.1.2: la melé de refuerzos se resuelve al terminar el ¡Tiempo!
  if(this.audit)this.audit('timepost',{s,why,t0:_t0,t:this.time,pre:_pre,discS:this.P[s].disc.length,deckS:this.P[s].deck.length});
 }
 *applyFx(f){const x=f.side,P=this.P[x];
  if(f.surr){P.surr+=f.surr;this.L(`El nivel de rendición de ${SIDENAME[x]} sube a ${P.surr}.`);}
  if(f.orders){P.orders+=f.orders;this.L(`${SIDENAME[x]} puede dar ahora ${P.orders} órdenes por turno.`);}
  if(f.setSurr){P.surr=f.setSurr;this.L(`El nivel de rendición de ${SIDENAME[x]} pasa a ${P.surr}.`);}
  if(f.addRelief){const n=[1,2,3,4,5].filter(k=>this.objCtl[k]===x).length;const nat=P.nat;
   for(let i=0;i<n;i++)for(const k0 of f.addRelief.units){const k=/^[GSUBFIP]:/.test(k0)?k0:nat+':'+k0;const c=CAT[k];
    if(c.kind==='weapon'){const w=this.newWpn(k,x,{o:{}});w.slot=f.addRelief.slot;w.loc='timew';}else{const u=this.newUnit(k,x,{o:{}});u.loc='time';u.slot=f.addRelief.slot;}}
   this.L(`Relevo reforzado: ${n} objetivo(s) bajo control de ${SIDENAME[x]}: se añaden ${n} ${f.addRelief.units.map(esName).join(' y ')} a la casilla ${f.addRelief.slot}.`,'good');}
  if(f.posture)yield* this.setPosture(x,f.posture);}
 *setPosture(x,po){const P=this.P[x];P.posture=po;const nat=P.nat;P.hs=(this.sc.ssr.handSize&&this.sc.ssr.handSize[x])||(nat==='P'?HANDSIZEP:HANDSIZE)[po];
  this.L(`${SIDENAME[x]} adopta la postura ${({attack:'Ataque',defend:'Defensa',recon:'Reconocimiento'})[po]} (mano de ${P.hs} cartas).`,'order');
  if(P.hand.length>P.hs){const n=P.hand.length-P.hs;const sel=yield this.ask(x,'discard',`Tu nueva postura permite ${P.hs} cartas: descarta ${n}.`,P.hand.map(c=>({v:c,card:c,label:this.cardName(c)})),{multi:{min:n,max:n}});for(const c of sel)this.playCard(x,c);}}
 *pitchedBattle(){const v={};for(const x of ['A','L']){const c=yield* this.revealQuiet(x);const cd=CARDS[c];v[x]=cd.w+cd.c;}
  this.L(`Batalla campal: Eje ${v.A}, Aliados ${v.L}.`,'time');
  if(v.A===v.L){for(const x of ['A','L'])yield* this.setPosture(x,'recon');}
  else{const lo=v.A<v.L?'A':'L';yield* this.setPosture(lo,'defend');yield* this.setPosture(OTHER[lo],'attack');}}
 endByVP(why){const all=this.vpx+this.objVal('A',true)-this.objVal('L',true);
  const sec=[...this.P.A.secret,...this.P.L.secret];if(sec.length)this.L(`Se revelan los objetivos secretos: ${sec.join(', ')}.`);
  const w=all>0?'A':all<0?'L':this.init;throw new GameOver(w,`${why}; PV finales ${all>0?'Eje +'+all:all<0?'Aliados +'+(-all):'empate (gana quien tiene la iniciativa)'}`);}
 *placeReinf(x,rs){if(this.sc.ssr.mosley&&x==='A'){const R=rs.find(u=>u.k==='I:Lt Romero');if(R){rs=rs.filter(u=>u!==R);const M=this.sc.ssr.mosley;const hs=M.prison.filter(h=>!this.impass(h)&&!this.enemyIn(h,'A'));if(hs.length){const h=yield this.ask('A','romeroPlace','El Tte. Romero entra: elige un hex bajo tu control dentro de los muros de la prisión.',hs.map(x=>({v:x,label:x,hex:x})),{unit:R.id});this.place(R,h);this.L(`El Tte. Romero entra en ${h}.`,'move');}else R.slot++;if(!rs.length){yield* this.updateControlG();return;}}}
  if(this.sc.ssr.paraLand&&x==='A'){yield* this.paraLandGroup(x,rs);yield* this.updateControlG();return;}
  if(this.pS===x)return yield* this.placeReinfP(x,rs);
  // FAQ oficial 6.1.2: los refuerzos pueden entrar en un hex ocupado por el enemigo (la melé se resuelve al terminar el ¡Tiempo!)
  const hexes=ALLHEX.filter(h=>this.onEdge(h,x)&&!this.impass(h));
  const anyE=ALLHEX.filter(h=>(h[0]==='A'||h[0]==='O'||h.slice(1)==='1'||h.slice(1)==='10')&&!this.impass(h));
  for(const u of rs){if(u.hid){const c2=ALLHEX.filter(h=>this.edgeDist(h,x)<((this.sc.deploy[x]&&this.sc.deploy[x].depth)||8)&&this.hexCover(h)>=1&&!this.enemyIn(h,x)&&!this.impass(h)&&this.figIn(h,x)+this.fig(u)<=this.STK);if(c2.length){const h=yield this.ask(x,'reinf',`Unidad oculta: coloca ${this.uname(u)} en un hex de despliegue original con Cobertura ≥1.`,c2.map(h=>({v:h,label:h,hex:h})),{unit:u.id});this.place(u,h);this.L(`${SIDENAME[x]}: ${this.uname(u)} sale de la ocultación en ${h}.`);continue;}}
   if(u.o&&u.o.cols){const c3=ALLHEX.filter(h=>u.o.cols.includes(h[0])&&this.hexCover(h)>=1&&!this.enemyIn(h,x)&&!this.impass(h)&&this.figIn(h,x)+this.fig(u)<=this.STK);if(c3.length){const h=yield this.ask(x,'reinf',`Unidad sobrepasada: coloca ${this.uname(u)} en cualquier hex libre de las columnas ${u.o.cols[0]}-${u.o.cols[u.o.cols.length-1]} con Cobertura ≥1.`,c3.map(h=>({v:h,label:h,hex:h})),{unit:u.id});this.place(u,h);this.L(`${SIDENAME[x]}: ${this.uname(u)} (sobrepasada) entra en ${h}.`);continue;}}
   const spot=u.o&&u.o.anyEdge?anyE:u.at?ALLHEX.filter(h=>(h===u.at||adj(h,u.at))&&!this.impass(h)):null;const cand=(spot&&spot.length?spot.concat(hexes):hexes).filter(h=>this.figIn(h,x)+this.fig(u)<=this.STK);
   if(!cand.length){continue;}
   const h=yield this.ask(x,'reinf',`Refuerzo: coloca ${this.uname(u)}${u.wpn?' con '+esName(this.wpns[u.wpn].k):''} en tu borde.`,cand.map(h=>({v:h,label:h,hex:h})),{unit:u.id});
   this.place(u,h);this.L(`${SIDENAME[x]} recibe refuerzos: ${this.uname(u)} en ${h}.`);}
  yield* this.updateControlG();}
 figIn(h,s){return this.at(h,s).reduce((a,u)=>a+this.fig(u),0);}
 place(u,h){u.loc='map';delete u.deployedInto;u.hex=h;this.P[u.side].hadUnits=true;if(u.wpn)this.wpns[u.wpn].loc='unit';}
 *digIn(x){if(this.sc.ssr.frozen)return;for(;;){const cs=this.hasAct(x,'dig in');if(!cs.length)return;
  const hs=[...new Set(this.onMap(x).map(u=>u.hex))].filter(h=>!this.isWater(h)&&!this.hm[h].fort&&!this.hm[h].blaze&&!(this.sc.ssr.noFortHill&&this.B.lv(h)>0));if(!hs.length)return;
  const a=yield this.ask(x,'digin','Fin del avance del tiempo: puedes jugar «Atrincherarse» para colocar pozos de tirador con una unidad propia.',[{v:'no',label:'No'}].concat(hs.map(h=>({v:h,label:'Pozos en '+h,hex:h}))),{cards:cs});
  if(a==='no')return;if(this.audit)this.audit('digin',{s:x,hex:a,fort:this.hm[a].fort||null,blaze:!!this.hm[a].blaze,water:this.isWater(a),unit:this.at(a,x).length});this.playCard(x,cs[0]);this.hm[a].fort='foxholes';this.L(`${SIDENAME[x]} juega Atrincherarse: pozos de tirador en ${a}.`,'act');}}
 // ---------- daño y eliminación ----------
 *breakUnit(u,why){if(u.loc!=='map')return;
  if(this.sc.ssr.fists&&u.side==='L'&&!u.broken&&u.wpn&&this.commHex().has(u.hex)&&!this.wpns[u.wpn].broken){const a=yield this.ask('L','fists',`${this.uname(u)} en la Casa del Comisario va a romperse. ¿Rompes su arma en su lugar (Puños y piedras)?`,[{v:'no',label:'No, que se rompa la unidad'},{v:'yes',label:'Romper el arma'}],{unit:u.id});if(a==='yes'){this.wpns[u.wpn].broken=true;this.L(`Puños y piedras: se rompe el arma de ${esName(u.k)} en lugar de la unidad.`,'brk');return;}}
  const c=CAT[u.k];
  if(c.kind==='squad'&&!c.tank){const lw=this.hasAct(u.side,'light wounds');if(lw.length){
   const a=yield this.ask(u.side,'lightwounds',`${this.uname(u)} en ${u.hex} va a ${u.broken?'ser eliminado':'quedar dañado'}. ¿Jugar «Heridas leves» (pierdes 1 PV y el pelotón pasa a ser una dotación)?`,[{v:'no',label:'No'},{v:'yes',label:'Jugar Heridas leves'}],{cards:lw,unit:u.id});
   if(a==='yes'){if(this.audit)this.audit('lwpre',{s:u.side,u:u.id,k:u.k,vp:this.vp(),hex:u.hex,broken:!!u.broken,sup:!!u.sup,vet:!!u.vet,wpn:u.wpn||null,act:!!u.act,q:this.P[u.side].q,why});this.playCard(u.side,lw[0]);this.addVP(OTHER[u.side],1,'heridas leves');const t=this.teamFor(u.side);const nu=this.newUnit(t,u.side,{broken:u.broken,sup:u.sup,vet:u.vet,wpn:u.wpn,act:u.act});
    if(u.wpn)this.wpns[u.wpn].unit=nu.id;nu.loc='map';nu.hex=u.hex;u.loc='pool';u.hex=null;u.wpn=null;this.L(`Heridas leves: ${esName(u.k)} se convierte en ${esName(t)}.`,'act');if(this.audit)this.audit('lw',{s:u.side,old:u.id,nu:nu.id,vp:this.vp()});
    if(this.moveCtx&&this.moveCtx.ids.has(u.id))this.moveCtx.ids.add(nu.id);this.replaced=[u.id,nu.id];return;}}}
  if(u.broken&&this.pS===u.side&&c.kind==='squad'&&!c.tank&&this.pEncircle(u))return;
  if(u.broken){this.L(`${this.uname(u)} en ${u.hex} es eliminado${why?' ('+why+')':''}.`,'elim');yield* this.eliminate(u);}
  else{u.broken=true;this.L(`${esName(u.k)} en ${u.hex} queda dañado${why?' ('+why+')':''}.`,'brk');}}
 teamFor(s){return `${this.P[s].nat}:${this.P[s].q} Team`;}
 *eliminate(u,noVP){const s=u.side;const c=CAT[u.k];const h=u.hex;{const ev=[];if(this.sc.ssr.maze&&!this.mazeOff&&this.elimCause&&s==='A'&&CAT[u.k].nat==='G'&&CAT[u.k].ml<=7&&c.kind!=='leader')ev.push('Un soldado alemán no étnico revela el trazado: el Laberinto confuso queda anulado.');if(this.sc.ssr.heroPool&&this.sc.ssr.heroLike&&u.k.endsWith(this.sc.ssr.heroLike))ev.push(`${esName(u.k)} vuelve a la mezcla de fichas sin ganar ni perder PV (Medalla de Honor).`);const FG0=this.sc.ssr.fixedGun;if(u.wpn&&FG0&&!FG0.noDrop&&this.wpns[u.wpn].k===FG0.k&&h===FG0.hex)ev.push(`El ${esName(FG0.k)} no puede ser eliminado: queda en ${h}.`);if(ev.length)yield* this.info(['A','L'],'ACCIÓN AUTOMÁTICA DEL MOTOR:\n'+ev.join('\n'));}
  if(this.sc.ssr.maze&&!this.mazeOff&&this.elimCause&&s==='A'&&CAT[u.k].nat==='G'&&CAT[u.k].ml<=7&&c.kind!=='leader'){this.mazeOff=1;this.L('Un soldado alemán no étnico revela el trazado: el Laberinto confuso queda anulado.','good');}
  const hl=!!(this.sc.ssr.heroPool&&this.sc.ssr.heroLike&&u.k.endsWith(this.sc.ssr.heroLike));if(hl)this.L(`${esName(u.k)} vuelve a la mezcla de fichas sin ganar ni perder PV (Medalla de Honor).`,'good');
  u.loc=(c.kind==='hero'||c.tank||hl)?'pool':'cas';u.hex=null;u.sup=false;u.vet=false;u.broken=false;
  if(u.wpn){const w=this.wpns[u.wpn];const FG=this.sc.ssr.fixedGun;if(FG&&!FG.noDrop&&w.k===FG.k&&h===FG.hex){w.loc='drop';w.unit=null;w.hex=h;w.broken=false;u.wpn=null;this.L(`El ${esName(w.k)} no puede ser eliminado: queda en ${h}.`,'good');}else{w.loc='cas';w.unit=null;w.broken=false;this.P[s].casW.push(w.id);u.wpn=null;}}
  if(c.tank&&h){const cur=this.hm[h].smoke||0;if(cur<3&&!this.isWater(h)){if(cur)this.smokePool.push(cur);this.hm[h].smoke=3;}this.L(`${esName(u.k)} es destruido en ${h}: humo (3) y sus piezas vuelven a la reserva.`,'elim');if(!noVP)this.addVP(OTHER[s],this.vpVal(u)*(this.chitDouble('X',OTHER[s])&&(!this.sc.ssr.evasion||s==='A')?2:1),'tanque destruido');}
  else if(c.kind!=='hero'&&!hl){this.P[s].cas.push(u.id);this._elimU=u.id;if(!noVP)this.addVP(OTHER[s],this.vpVal(u)*(this.chitDouble('X',OTHER[s])&&(!this.sc.ssr.evasion||s==='A')?2:1),'eliminación');}this._elimU=null;
  if(this.sc.ssr.sherman&&u.sherman){for(const o of Object.values(this.wpns))if(o.k==='U:Pack Howitzer'&&o.unit===u.id){}}
  this.updateControl();
  if(!this.hold)this.checkEnd();}
 instantWin(){const iw=this.sc.ssr.instantWin;if(!iw||this.inSetup)return;
  for(const c of iw){const x=c.side;let ok=false,why='';
   if(c.t==='ctl5'){ok=[1,2,3,4,5].every(n=>this.objCtl[n]===x);why='controla los cinco objetivos';}
   else if(c.t==='occ5'){const hs=ALLHEX.filter(h=>this.B.h[h].t==='Building');const gs=[...new Set(hs.map(h=>this.B.h[h].bg||h))];ok=gs.length>0&&gs.every(g=>hs.some(h=>(this.B.h[h].bg||h)===g&&this.at(h,x).length));why='ocupa los cinco edificios';}
   else if(c.t==='bldMajority'){const hs=this.B.bldHexes(this.B.objHex[c.obj]);const n=s=>hs.reduce((a,h)=>a+this.at(h,s).length,0);ok=n(x)>n(OTHER[x]);why='tiene más unidades que el enemigo en el edificio del objetivo '+c.obj;}
   else if(c.t==='guns'){const g=Object.values(this.wpns).filter(w=>w.k===c.k);ok=g.length>0&&g.every(w=>w.loc==='cas'||(w.unit&&this.units[w.unit]&&this.units[w.unit].side===x&&w.loc!=='pool'));why='se hace con los cañones';}
   if(ok)throw new GameOver(x,`${SIDENAME[x]} gana de inmediato: ${why}`);}}
 checkEnd(){this.instantWin();const lose={};
  for(const s of ['A','L']){if(this.P[s].cas.length>=this.P[s].surr)lose[s]='alcanza su nivel de rendición';
   else if(this.P[s].hadUnits&&!this.onMap(s).length)lose[s]='ha perdido su última unidad en el mapa';}
  const ls=Object.keys(lose);if(!ls.length)return;
  if(ls.length===2)throw new GameOver(this.init,`Ambos bandos pierden a la vez; gana quien tiene la iniciativa`);
  throw new GameOver(OTHER[ls[0]],`${SIDENAME[ls[0]]} ${lose[ls[0]]}`);}
 breakWpn(w,why){if(w.broken||CAT[w.k].kind==='radio'&&false){}
  if(w.broken||w.captured){this.L(`${esName(w.k)} queda eliminada${why?' ('+why+')':''}.`,'elim');this.elimWpn(w);}
  else{w.broken=true;this.L(`${esName(w.k)} se avería${why?' ('+why+')':''}.`,'brk');}}
 elimWpn(w){const FG=this.sc.ssr.fixedGun;if(FG&&w.k===FG.k){w.broken=false;return;}const u=this.units[w.unit];if(u)u.wpn=null;w.unit=null;w.loc='cas';w.broken=false;this.P[w.side].casW.push(w.id);}
 suppress(u,why){if(u.sup)return;u.sup=true;this.L(`${esName(u.k)} en ${u.hex} queda suprimido${why?' ('+why+')':''}.`,'sup');}
 rally(u){u.broken=false;this.L(`${esName(u.k)} en ${u.hex} se recupera.`,'good');}
 // ---------- humo/incendio/fortificaciones ----------
 drawSmoke(){if(!this.smokePool.length)return 0;const i=Math.floor(this.rand()*this.smokePool.length);return this.smokePool.splice(i,1)[0];}
 putSmoke(h){if(this.isWater(h)||this.hm[h].blaze)return;const v=this.drawSmoke();if(!v)return;const cur=this.hm[h].smoke||0;
  if(v>cur){if(cur)this.smokePool.push(cur);this.hm[h].smoke=v;}else this.smokePool.push(v);this.L(`Humo (${v}) en ${h}.`,'minor');}
 putFort(h,f){if(this.sc.ssr.frozen&&this.started)return false;if(this.isWater(h)||this.hm[h].blaze||this.hm[h].fort)return false;this.hm[h].fort=f;this.L(`${FORTES[f]} en ${h}.`,'minor');return true;}
 *mosleySetup(){const M=this.sc.ssr.mosley;const ids=['A','B','Q'];for(let i=2;i>0;i--){const j=Math.floor(this.rand()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
  this.cells=[];const used=[];{const R=this.newUnit('I:Lt Romero','A',{o:{}});R.loc='pool';}
  for(let i=0;i<3;i++){const id=ids[i];const pool=i<2?M.bld:M.alt;const opts=pool.filter(h=>!used.includes(h)).map(h=>({v:h,label:h,hex:h}));
   const h=yield this.ask('L','cellPlace',`Celda de Mosley: coloca la celda ${id} ${i<2?'en un edificio del objetivo 5':'en el objetivo 2 o 3'} (boca abajo; el Eje no la ve).`,opts);used.push(h);this.cells.push({hex:h,id});}
  this.L('El Aliado coloca las tres celdas boca abajo.');}
 checkCells(){if(!this.cells||!this.cells.length||!this.cellsLive)return;
  const B=this.cellBase||new Set();for(const k of [...B]){const [ch,uid]=k.split('|'),u=this.units[uid];if(!u||u.loc!=='map'||!(u.hex===ch||NB[ch].includes(u.hex)))B.delete(k);}
  for(const c of this.cells.slice()){if(!this.onMap('A').some(u=>(u.hex===c.hex||NB[c.hex].includes(u.hex))&&!B.has(c.hex+'|'+u.id)))continue;
   this.cells=this.cells.filter(q=>q!==c);
   if(c.id==='Q'){this.addVP('A',5,'Mosley liberado');const R=Object.values(this.units).find(u=>u.k==='I:Lt Romero');if(R&&R.loc!=='map'){R.loc='time';R.slot=Math.min(12,this.time+1);}this.L('La celda de Mosley es revelada: el Tte. Romero llegará como refuerzo.','vp');}
   else{this.addVP('A',1,'celda señuelo revelada');}}}
 revealAllCells(){if(!this.cells||!this.cells.length)return;for(const c of this.cells){this.addVP('L',c.id==='Q'?5:1,c.id==='Q'?'celda de Mosley sin revelar':'celda señuelo sin revelar');}this.cells=[];}
 *putBlaze(h){if(this.isWater(h)||this.hm[h].blaze)return;if(this.cells&&this.cells.some(c=>c.hex===h)){const M=this.sc.ssr.mosley;const c=this.cells.find(c=>c.hex===h);const dest=M.bld.filter(x=>x!==h&&!this.at(x).length&&!this.cells.some(q=>q.hex===x));if(dest.length){const d=yield this.ask('L','cellMove','Incendio: desplaza la celda a un edificio libre dentro de la prisión.',dest.map(x=>({v:x,label:x,hex:x})));c.hex=d;this.L('La celda se desplaza por el incendio.');}}
  if(this.sewers&&this.sewers.includes(h)){this.sewers=this.sewers.filter(x=>x!==h);this.L(`El incendio destruye la entrada de cloaca de ${h}.`,'brk');}this.hm[h].blaze=1;if(this.hm[h].smoke){this.smokePool.push(this.hm[h].smoke);delete this.hm[h].smoke;}delete this.hm[h].fort;
  this.L(`¡Incendio en ${h}!`,'brk');
  for(const s of [OTHER[this.active],this.active]){for(const u of this.at(h,s)){const dest=NB[h].filter(x=>!this.impass(x));
   if(!dest.length){this.L(`${esName(u.k)} no puede huir del incendio.`);yield* this.eliminate(u);continue;}
   const d=yield this.ask(s,'flee',`${this.uname(u)} debe abandonar ${h} por el incendio.`,dest.map(x=>({v:x,label:x,hex:x})),{unit:u.id});u.hex=d;}}
  yield* this.updateControlG();yield* this.resolveMelees();}
 // ---------- hexágono aleatorio / francotirador ----------
 *randomHex(s){const c=yield* this.reveal(s);const cd=CARDS[c];const h=cd.hex;if(this.audit)this.audit('rhex',{s,card:c,hex:h});const num=+h.slice(1);if(this.audit)this.audit('rhexw',{s,hex:h,ws:Object.values(this.wpns).filter(w=>w.broken&&w.loc==='unit').map(w=>({id:w.id,k:w.k,fix:CAT[w.k].fix,elim:CAT[w.k].elim}))});this.L(`Hexágono aleatorio: ${h}.`,'roll');this.lastHex={hex:h,card:c};
  for(const w of Object.values(this.wpns)){if(!w.broken||w.loc!=='unit')continue;const C=CAT[w.k];
   if(num>=C.fix[0]&&num<=C.fix[1]){w.broken=false;this.L(`${esName(w.k)} se repara (hex. ${num}).`,'good');}
   else if(num>=C.elim[0]&&num<=C.elim[1]){this.L(`${esName(w.k)} averiada queda eliminada (hex. ${num}).`,'elim');this.elimWpn(w);}}
  if(this.audit)this.audit('rhexend',{s,hex:h,ws:Object.values(this.wpns).map(w=>({id:w.id,loc:w.loc,broken:!!w.broken}))});
  if(this.pS)yield* this.sightOffer(s,h);
  return h;}
 *sniper(s){if(this.audit)this.audit('trig',{kind:'sniper',s});const h=yield* this.randomHex(s);const R=(this.sc.ssr.caves&&s==='A')?2:1;
  const cand=this.onMap().filter(u=>hexDist(u.hex,h)<=R);this.L(`¡Francotirador ${SIDENAME[s].toLowerCase()} en ${h}!`,'sniper');
  if(!cand.length){if(this.sc.ssr.stal){const U=this.usn;if(!U){this.usn={h:s,v:2};this.L(`${SIDENAME[s]} toma el marcador de Francotirador urbano (+2).`,'sniper');}else if(U.h===s){if(U.v===2){U.v=4;this.L(`Francotirador urbano de ${SIDENAME[s]}: pasa a +4.`,'sniper');}}else{if(U.v===4){U.v=2;this.L('El Francotirador urbano del rival pasa a +2.','sniper');}else{this.usn=null;this.L('El Francotirador urbano vuelve a la mezcla de contadores.','sniper');}}}return;}
  const a=yield this.ask(s,'sniper',`¡Francotirador! Elige una unidad ${R===2?'a 2 hexágonos o menos de':'en o adyacente a'} ${h} para dañarla.`,[{v:'no',label:'Ninguna'}].concat(cand.map(u=>({v:u.id,label:`${this.uname(u)} (${SIDENAME[u.side]}) en ${u.hex}`,unit:u.id,hex:u.hex}))));
  if(this.audit)this.audit('sniperpick',{s,h,R,pick:a,cand:cand.map(u=>u.id)});
  if(a!=='no')yield* this.breakUnit(this.units[a],'francotirador');}
 // ---------- melé ----------
 *resolveMelees(){if((this.irr||this.sc.ssr.stal)&&!this.meleeNow)return;for(;;){const hs=[...new Set(this.onMap().map(u=>u.hex))].filter(h=>this.at(h,'A').length&&this.at(h,'L').length);if(!hs.length)return;
  let h=hs[0];if(hs.length>1)h=yield this.ask(this.active,'meleeOrder','Elige qué melé se resuelve primero.',hs.map(x=>({v:x,label:'Melé en '+x,hex:x})));
  yield* this.melee(h);}}
 *melee(h){this.elimCause='melee';const act=this.active,ina=OTHER[act];this.L(`¡MELÉ en ${h}!`,'big');
  const amb={A:0,L:0}; // A25: primero se anuncian todas (inactivo, luego activo); después se resuelven
  for(const s of [ina,act]){for(;;){const cs=this.hasAct(s,'ambush');if(!cs.length)break;
   const a=yield this.ask(s,'ambush',`Melé en ${h}: ¿jugar «Emboscada»? El rival debe dañar una de sus unidades en la melé.`,[{v:'no',label:'No'},{v:'yes',label:'Jugar Emboscada'}],{cards:cs,hex:h});
   if(a!=='yes')break;this.playCard(s,cs[0]);amb[s]++;this.L(`${SIDENAME[s]} juega Emboscada.`,'act');}}
  this.hold=true;try{
  for(const s of [ina,act]){for(let i=0;i<amb[s];i++){const os=this.at(h,OTHER[s]);if(!os.length)break;
   const v=yield this.ask(OTHER[s],'ambushVictim','Emboscada: elige una de tus unidades en la melé para dañarla.',os.map(u=>({v:u.id,label:this.uname(u),unit:u.id})));if(this.audit)this.audit('ambush',{s,vs:this.units[v].side,u:v,hex:h,vhex:this.units[v].hex,vloc:this.units[v].loc,vbroken:!!this.units[v].broken});yield* this.breakUnit(this.units[v],'emboscada');}}
  }finally{this.hold=false;}this.checkEnd();
  if(!this.at(h,'A').length||!this.at(h,'L').length){yield* this.updateControlG();return;}
  const mfp=s=>this.at(h,s).reduce((a,u)=>{const t=this.st(u);return a+(CAT[u.k].tank?(u.broken?0:CAT[u.k].melee):t.fp+(t.box.includes('F')?1:0));},0);
  const tot={};
  let dag=0;const lock={};if(this.irr)for(const s of ['A','L'])lock[s]=mfp(s); // R5.2.2: PF fijada justo antes de la tirada partisana
  for(const s of (this.irr?[this.pS,OTHER[this.pS]]:[ina,act])){if(!this.at(h,s).length||!this.at(h,OTHER[s]).length)break;
   if(this.irr&&s===this.pS){for(;;){const dg=this.hasAct(s,'dagger');if(!dg.length)break;const a=yield this.ask(s,'dagger',`Melé en ${h}: ¿jugar «Daga» (+1 a tu tirada)?`,[{v:'no',label:'No'},{v:'yes',label:'Jugar Daga'}],{cards:dg,hex:h});if(a!=='yes')break;this.playCard(s,dg[0]);dag++;this.L(`${SIDENAME[s]} juega Daga.`,'act');}}
   const f=this.irr?lock[s]:mfp(s);/* FAQ oficial 1.9.1: la PF se fija justo antes de cada tirada de melé */const bon=((this.sc.ssr.meleeBonus&&this.sc.ssr.meleeBonus[s])||0)+(s===this.pS?dag:0);
   let bon2=0;if(this.sc.ssr.meleeGren){for(;;){const hg=this.hasAct(s,'hand grenades');if(!hg.length)break;const a=yield this.ask(s,'meleeGren',`Melé en ${h}: ¿jugar «Granadas de mano» (+2 a tu total)?`,[{v:'no',label:'No'},{v:'yes',label:'Jugar Granadas de mano'}],{cards:hg,hex:h});if(a!=='yes')break;this.playCard(s,hg[0]);bon2+=2;this.L(`${SIDENAME[s]} juega Granadas de mano en la melé.`,'act');break;}}
   if(this.usn&&this.usn.h===s&&(yield this.ask(s,'usnUse',`Francotirador urbano (+${this.usn.v}): ¿lo entregas para sumarlo a esta melé?`,[{v:'no',label:'No'},{v:'yes',label:'Entregar (+'+this.usn.v+')'}]))==='yes'){bon2+=this.usn.v;this.L(`${SIDENAME[s]} entrega el Francotirador urbano: +${this.usn.v}.`,'act');this.usn=null;}
   const r=yield* this.roll(s,'melé',{bad:(hh,r)=>hh===s?r.sum<=5:r.sum>=9});tot[s]=f+r.sum+bon+bon2;
   this.L(`${SIDENAME[s]}: PF de melé ${f}${bon?' +'+bon:''} + ${r.sum} = ${tot[s]}.`);}
  if(!this.at(h,'A').length||!this.at(h,'L').length){yield* this.updateControlG();return;}
  for(const s of ['A','L'])if(tot[s]===undefined){tot[s]=mfp(s);}
  let losers;
  if(tot.A>tot.L)losers=['L'];else if(tot.L>tot.A)losers=['A'];
  else{const f=this.hm[h].fort;if((f==='bunker'||f==='pillbox')&&this.hm[h].lastSole){losers=[OTHER[this.hm[h].lastSole]];}else losers=['A','L'];}
  if(this.audit)this.audit('melee',{h,tot:{A:tot.A,L:tot.L},losers:losers.slice(),units:{A:this.at(h,'A').map(u=>u.id),L:this.at(h,'L').map(u=>u.id)},fort:this.hm[h].fort,last:this.hm[h].lastSole||null,act:this.active});
  this.hold=true;try{for(const s of losers)for(const u of this.at(h,s)){this.L(`${esName(u.k)} muere en la melé.`,'elim');yield* this.eliminate(u);}}finally{this.hold=false;}this.checkEnd();
  if(dag&&this.at(h,this.pS).length)for(let i=0;i<dag;i++){yield* this.drawCard(this.pS);this.L(`${SIDENAME[this.pS]} roba una carta por la Daga.`,'good');}
  for(const s of ['A','L'])if(!losers.includes(s)&&this.at(h,s).length){const NC=this.sc.ssr.nqConceal&&this.sc.ssr.nqConceal[s];const nq=this.hasAct(s,'no q').concat(NC?this.hasAct(s,'conceal'):[]);
   const ok=this.P[s].nat==='S'||(this.P[s].nat==='G'&&(NC||this.P[OTHER[s]].nat==='S'||this.P[OTHER[s]].nat==='P'));
   if(nq.length&&ok){const a=yield this.ask(s,'noq','Has ganado la melé: ¿jugar «Sin cuartel» para ganar 2 PV?',[{v:'yes',label:'Jugar Sin cuartel'},{v:'no',label:'No'}],{cards:nq});
    if(a==='yes'){if(this.audit)this.audit('noq',{s,vp:this.vp(),mynat:this.P[s].nat,opp:this.P[OTHER[s]].nat,NC:!!NC,survive:this.at(h,s).length,hex:h});this.playCard(s,nq[0]);this.addVP(s,2,'sin cuartel');if(this.audit)this.audit('noqdone',{s,vp:this.vp()});}}}
  yield* this.updateControlG();}
}
