// ===== Eventos =====
'use strict';
Object.assign(Game.prototype,{
 *eventTrigger(s){const c=yield* this.reveal(s);const cd=CARDS[c];const ev=cd.ev;if(this.audit)this.audit('event',{s,card:c,ev});
  this.lastEvent={side:s,card:c,ev};
  this.L(`EVENTO para ${SIDENAME[s]}: ${EVES[ev]||ev}${ev==='breeze'?' (dirección '+cd.dir+')':''}.`,'event');
  yield* this.runEvent(s,ev,cd);
  if(this.audit)this.audit('eventend',{s,card:c,ev});
  yield* this.resolveMelees();yield* this.updateControlG();},
 noFortEvent(){if(this.sc.ssr.frozen){this.L('Ultracongelados: el evento no tiene efecto.');return true;}return false;},
 closest(h,list,hexOf){let bd=99,res=[];for(const x of list){const d=hexDist(h,hexOf(x));if(d<bd){bd=d;res=[x];}else if(d===bd)res.push(x);}return res;},
 *runEvent(s,ev,cd){const o=OTHER[s];const P=this.P[s];
  if(ev==='air support'&&this.sc.ssr.noAxisAir&&s==='A'){this.L('Superioridad aérea: el Apoyo aéreo del Eje se trata como Neurosis de guerra.','minor');ev='shell shock';}
  switch(ev){
  case 'air support':{if(this.sc.ssr.nightBP){this.L('De noche, el Apoyo aéreo no tiene efecto (N5.5).','minor');return;}const h=yield* this.randomHex(s);let hs=[...new Set(this.onMap().map(u=>u.hex))];if(!hs.length)return;
   let cand=this.at(h).length?[h]:this.closest(h,hs,x=>x);let t=cand[0];
   if(cand.length>1)t=yield this.ask(s,'evHex','Apoyo aéreo: elige el hexágono afectado (empate en distancia).',cand.map(x=>({v:x,label:x,hex:x})));
   const a=yield this.ask(s,'airYes',`Apoyo aéreo sobre ${t}: ¿dañar todas las unidades del hexágono (${this.at(t).map(u=>esName(u.k)+' '+SIDENAME[u.side]).join(', ')})?`,[{v:'yes',label:'Sí'},{v:'no',label:'No'}],{hex:t});
   if(a==='yes')for(const u of this.at(t))yield* this.breakUnit(u,'apoyo aéreo');return;}
  case 'inexperience':case 'patriotism':case 'discretion':yield* this.pEvent(s,ev);return;
  case 'harden':{const c=this.onMap(s).filter(u=>!u.vet);if(!c.length)return;const v=yield this.ask(s,'evUnit','Endurecidos en batalla: elige una unidad propia que se vuelve veterana.',c.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex})));
   this.units[v].vet=true;this.L(`${esName(this.units[v].k)} se vuelve veterana.`,'good');return;}
  case 'integrity':this.addVP(s,this.P[o].cas.length,'integridad');return;
  case 'blaze':{const h=yield* this.randomHex(s);yield* this.putBlaze(h);return;}
  case 'booby trap':{const h=yield* this.randomHex(s);if(this.noFortEvent())return;if(!this.hm[h].blaze)this.putFort(h,'mines');return;}
  case 'rubble':{const h=yield* this.randomHex(s);if(this.noFortEvent())return;if(!this.hm[h].blaze)this.putFort(h,'wire');return;}
  case 'shellholes':{const h=yield* this.randomHex(s);if(this.noFortEvent())return;if(!this.hm[h].blaze)this.putFort(h,'foxholes');return;}
  case 'dust':{const h=yield* this.randomHex(s);this.putSmoke(h);return;}
  case 'breeze':{if(this.stars&&this.stars.length){this.stars=[];this.L('La brisa elimina las bengalas.');}for(const h of ALLHEX)if(this.hm[h].smoke){this.smokePool.push(this.hm[h].smoke);delete this.hm[h].smoke;}this.L('La brisa disipa todo el humo.');
   if(this.fog){this.fog--;this.L(`La niebla se aclara: estorbo de niebla ${this.fog?'−'+this.fog:'eliminado'}.`);}
   const bl=ALLHEX.filter(h=>this.hm[h].blaze);for(const h of bl){const n=dirNeighbor(h,cd.dir);if(n&&!this.isWater(n))yield* this.putBlaze(n);}return;}
  case 'c and c':this.addVP(s,[1,2,3,4,5].filter(n=>this.objCtl[n]===s).length,'mando y control');return;
  case 'commissar':{const c=this.onMap(s).filter(u=>u.broken);if(!c.length)return;const v=yield this.ask(s,'evUnit','Comisario: elige una unidad dañada.',c.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex})));
   const u=this.units[v];const r=yield* this.roll(s,'comisario',{noTrig:true,bad:(h,r)=>{const ex=r.sum>this.morale(u);return h===s?ex:!ex;}});if(r.sum>this.morale(u)){this.L('El comisario ejecuta a los desertores.','elim');yield* this.eliminate(u);}else this.rally(u);return;}
  case 'cower':{const ls=this.onMap(s).filter(u=>CAT[u.k].kind==='leader'||CAT[u.k].kind==='hero');for(const u of this.onMap(s))if(CAT[u.k].kind==='squad'&&!CAT[u.k].tank&&!u.sup&&!ls.some(l=>this.inRadius(l,u)))this.suppress(u,'acobardarse');return;}
  case 'deploy':{const who=s;/* E52.1 errata oficial: el jugador receptor */const c=this.onMap(who).filter(u=>CAT[u.k].kind==='squad'&&!CAT[u.k].tank&&u.side!==this.pS);if(!c.length)return;
   const v=yield this.ask(who,'evUnit','Desdoblar: puedes dividir un pelotón en dos dotaciones.',[{v:'no',label:'No'}].concat(c.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex}))));if(v==='no')return;
   this.deploySquad(this.units[v]);return;}
  case 'elan':this.P[s].surr++;this.L(`El nivel de rendición de ${SIDENAME[s]} sube a ${this.P[s].surr}.`,'good');return;
  case 'trench':{if(this.noFortEvent())return;const hs=[...new Set(this.onMap(s).map(u=>u.hex))].filter(h=>!this.isWater(h)&&!this.hm[h].fort);if(!hs.length)return;
   const h=yield this.ask(s,'evHex','Atrincherarse: coloca pozos de tirador en un hexágono con una unidad propia.',[{v:'no',label:'No'}].concat(hs.map(x=>({v:x,label:x,hex:x}))));if(h==='no')return;this.putFort(h,'foxholes');return;}
  case 'field promotion':{const k=P.nat+':'+({G:'Pvt Herzog',S:'Pvt Gelon',U:'Pvt Adamson',B:'Pvt Peasley',F:'Pvt Reno',I:'Pvt Palumbo'}[P.nat]);if(Object.values(this.units).some(u=>u.k===k&&u.loc==='map'))return;
   const hs=[...new Set(this.onMap(s).filter(u=>u.broken).map(u=>u.hex))];if(!hs.length)return;
   const h=yield this.ask(s,'evHex','Ascenso en campaña: coloca a tu soldado raso con una unidad dañada.',[{v:'no',label:'No'}].concat(hs.map(x=>({v:x,label:x,hex:x}))));if(h==='no')return;
   let u=Object.values(this.units).find(x=>x.k===k&&x.loc==='pool');if(!u)u=this.newUnit(k,s);this.place(u,h);this.L(`${esName(k)} aparece en ${h}.`,'good');return;}
  case 'fog':{for(const x of ['A','L']){const H=this.P[OTHER[x]].hand;if(!H.length)continue;const c=H[Math.floor(this.rand()*H.length)];this.playCard(OTHER[x],c);this.L(`Niebla de guerra: ${SIDENAME[OTHER[x]]} descarta una carta al azar.`);}return;}
  case 'hero':{const k=P.nat+':'+({G:'Dietel (Hero)',S:'Gretchko (Hero)',U:'Lucas (Hero)',B:'Smythe (Hero)',F:'Dupertuis (Hero)',I:'Furio (Hero)',P:'Nina (Hero)'}[P.nat]);if(Object.values(this.units).some(u=>u.k===k&&u.loc==='map'))return;
   if(this.gl&&s==='L'){const hid=Object.keys(this.gl).filter(n=>!this.gl[n].rev);if(hid.length){const n=hid[0];this.gl[n].rev=true;this.L(`El héroe examina el planeador ${n}: vale ${OBJCHITS[this.gl[n].chit].v} PV.`,'obj');}}
   const hs=[...new Set(this.onMap(s).map(u=>u.hex))];if(!hs.length)return;
   const h=yield this.ask(s,'evHex','¡Héroe! Colócalo en un hexágono con unidades propias.',hs.map(x=>({v:x,label:x,hex:x})));
   let u=Object.values(this.units).find(x=>x.k===k&&x.loc==='pool');if(!u)u=this.newUnit(k,s);this.place(u,h);this.L(`¡${esName(k)} aparece en ${h}!`,'good');
   const br=this.at(h,s).filter(x=>x.broken);if(br.length){const v=yield this.ask(s,'evUnit','El héroe puede recuperar una unidad dañada de su hexágono.',[{v:'no',label:'Ninguna'}].concat(br.map(x=>({v:x.id,label:this.uname(x),unit:x.id}))));if(v!=='no')this.rally(this.units[v]);}
   return;}
  case 'infiltration':yield* this.supportItem(s,'infiltration');return;
  case 'reinforcements':if(this.sc.ssr.ignoreReinf===s){this.L('Sección reforzada: se ignora el evento y se revela otro.');yield* this.eventTrigger(s);return;}yield* this.supportItem(s,'reinforcements');return;
  case 'interdiction':{const c=this.onMap().filter(u=>!u.sup&&this.hexCover(u.hex)<1);if(!c.length)return;
   const v=yield this.ask(s,'evUnit','Interdicción: suprime una unidad (de cualquier bando) en un hexágono con cobertura menor que 1.',c.map(u=>({v:u.id,label:`${this.uname(u)} (${SIDENAME[u.side]}) en ${u.hex}`,unit:u.id,hex:u.hex})));this.suppress(this.units[v],'interdicción');return;}
  case 'interrogation':{const H=this.P[o].hand;if(!H.length)return;this.L(`${SIDENAME[o]} muestra su mano: ${H.map(c=>this.cardName(c)).join('; ')}.`);
   const v=yield this.ask(s,'interrog','Interrogatorio: elige una carta de la mano rival para que la descarte.',[{v:'no',label:'Ninguna'}].concat(H.map(c=>({v:c,card:c,label:this.cardName(c)}))),{revealHand:o});
   if(v!=='no'){this.playCard(o,v);this.L(`${SIDENAME[o]} descarta ${this.cardName(v)}.`);}return;}
  case 'kia':{const c=this.onMap().filter(u=>u.broken);if(!c.length)return;const v=yield this.ask(s,'evUnit','Muerto en combate: elimina una unidad dañada (de cualquier bando).',c.map(u=>({v:u.id,label:`${this.uname(u)} (${SIDENAME[u.side]}) en ${u.hex}`,unit:u.id,hex:u.hex})));
   this.L(`${esName(this.units[v].k)} muere en combate.`,'elim');yield* this.eliminate(this.units[v]);return;}
  case 'medic':{const c=this.onMap().filter(u=>u.broken);if(!c.length)return;const v=yield this.ask(s,'evUnit','¡Médico!: recupera una unidad dañada (de cualquier bando).',c.map(u=>({v:u.id,label:`${this.uname(u)} (${SIDENAME[u.side]}) en ${u.hex}`,unit:u.id,hex:u.hex})));this.rally(this.units[v]);return;}
  case 'malfunction':{const h=yield* this.randomHex(s);const ws=Object.values(this.wpns).filter(w=>w.loc==='unit'&&!w.broken&&this.units[w.unit]&&this.units[w.unit].loc==='map');if(!ws.length)return;
   let c=this.closest(h,ws,w=>this.units[w.unit].hex);let w=c[0];if(c.length>1){const v=yield this.ask(s,'evWpn','Avería: elige el arma afectada (empate en distancia).',c.map(x=>({v:x.id,label:`${esName(x.k)} (${SIDENAME[x.side]}) en ${this.units[x.unit].hex}`,hex:this.units[x.unit].hex})));w=this.wpns[v];}
   this.breakWpn(w,'avería');return;}
  case 'shell shock':{const h=yield* this.randomHex(s);const us=this.onMap();if(!us.length)return;let c=this.closest(h,us,u=>u.hex);let u=c[0];
   if(c.length>1){const v=yield this.ask(s,'evUnit','Neurosis de guerra: elige la unidad afectada (empate en distancia).',c.map(x=>({v:x.id,label:`${this.uname(x)} (${SIDENAME[x.side]}) en ${x.hex}`,unit:x.id,hex:x.hex})));u=this.units[v];}
   yield* this.breakUnit(u,'neurosis de guerra');return;}
  case 'mission objective':{const c=this.drawChit();if(!c)return;if(OBJCHITS[c].open){this.chits.open.push(c);this.L(`Nuevo objetivo público: ${c}.`,'obj');}else{P.secret.push(c);this.L(`${SIDENAME[s]} roba un objetivo secreto.`,'obj');}return;}
  case 'strategic objective':{const c=this.drawChit();if(!c)return;this.chits.open.push(c);this.L(`Nuevo objetivo público: ${c}.`,'obj');return;}
  case 'pow':{const c=this.onMap(s).filter(u=>u.broken&&this.onMap(o).some(e=>e.hex===u.hex||adj(e.hex,u.hex)));if(!c.length)return;
   const v=yield this.ask(s,'evUnit','Prisioneros de guerra: elimina una de tus unidades dañadas junto a enemigos.',c.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex})));this.L(`${esName(this.units[v].k)} es capturado.`,'elim');this.elimCause='pow';yield* this.eliminate(this.units[v]);this.elimCause=null;return;}
  case 'recon':{const sec=this.P[o].secret;if(!sec.length)return;let c=sec[0];if(sec.length>1)c=yield this.ask(o,'recon','Reconocimiento: revela uno de tus objetivos secretos.',sec.map(x=>({v:x,label:'Objetivo '+x})));
   sec.splice(sec.indexOf(c),1);this.chits.open.push(c);this.L(`Se revela el objetivo secreto ${c} de ${SIDENAME[o]}.`,'obj');return;}
  case 'sappers':{const hs=ALLHEX.filter(h=>this.hm[h].fort==='mines'||this.hm[h].fort==='wire');if(!hs.length)return;
   const h=yield this.ask(s,'evHex','Zapadores: puedes retirar unas minas o una alambrada.',[{v:'no',label:'No'}].concat(hs.map(x=>({v:x,label:`${FORTES[this.hm[x].fort]} en ${x}`,hex:x}))));if(h!=='no'){this.L(`Zapadores retiran ${FORTES[this.hm[h].fort].toLowerCase()} de ${h}.`);delete this.hm[h].fort;}return;}
  case 'scrounge':{if(this.sc.ssr.flotsam===s){const fl=Object.values(this.wpns).filter(w=>w.loc==='flotsam'),fu=this.onMap(s).filter(u=>!u.wpn);if(fl.length&&fu.length){const w=yield this.ask(s,'evWpn','Restos flotantes: elige un arma apartada (en vez del efecto normal).',[{v:'no',label:'Ninguna (efecto normal)'}].concat(fl.map(x=>({v:x.id,label:esName(x.k)}))));if(w!=='no'){const u=yield this.ask(s,'evUnit','¿Qué unidad la recibe?',fu.map(x=>({v:x.id,label:`${this.uname(x)} en ${x.hex}`,unit:x.id,hex:x.hex})));const W=this.wpns[w];W.side=s;W.loc='unit';W.unit=u;this.units[u].wpn=w;this.L(`${esName(W.k)} (restos flotantes) llega a ${esName(this.units[u].k)}.`,'good');return;}}}
   const ws=[...this.P.A.casW,...this.P.L.casW].map(id=>this.wpns[id]).filter(w=>w.loc==='cas');const us=this.onMap(s).filter(u=>!u.wpn);if(!ws.length||!us.length)return;
   const w=yield this.ask(s,'evWpn','Rapiña: elige un arma eliminada.',[{v:'no',label:'Ninguna'}].concat(ws.map(x=>({v:x.id,label:`${esName(x.k)} (${NATNAME[CAT[x.k].nat]})`}))));if(w==='no')return;
   const u=yield this.ask(s,'evUnit','¿Qué unidad la recoge?',us.map(x=>({v:x.id,label:`${this.uname(x)} en ${x.hex}`,unit:x.id,hex:x.hex})));
   const W=this.wpns[w];for(const x of ['A','L']){const i=this.P[x].casW.indexOf(w);if(i>=0)this.P[x].casW.splice(i,1);}W.side=s;W.loc='unit';W.unit=u;this.units[u].wpn=w;this.L(`${esName(W.k)} vuelve al combate con ${esName(this.units[u].k)}.`,'good');return;}
  case 'suppressing fire':{const mgs=this.onMap(s).filter(u=>u.wpn&&!u.broken&&!u.sup&&!this.wpns[u.wpn].broken&&CAT[this.wpns[u.wpn].k].mg);
   const c=this.onMap(o).filter(e=>!e.sup&&mgs.some(m=>{const t=this.wst(this.wpns[m.wpn]);return hexDist(m.hex,e.hex)<=t.r&&this.los(m.hex,e.hex).ok;}));if(!c.length)return;
   const v=yield this.ask(s,'evUnit','Fuego de supresión: suprime una unidad enemiga al alcance de una ametralladora propia.',[{v:'no',label:'Ninguna'}].concat(c.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex}))));if(v!=='no')this.suppress(this.units[v],'fuego de supresión');return;}
  case 'walking wounded':{const c=[...this.P.A.cas,...this.P.L.cas].map(id=>this.units[id]).filter(u=>u.loc==='cas');if(!c.length)return;
   const v=yield this.ask(s,'evUnit','Heridos que caminan: elige una unidad eliminada (de cualquier bando) para devolverla al mapa dañada.',c.map(u=>({v:u.id,label:`${esName(u.k)} (${SIDENAME[u.side]})`})));
   const u=this.units[v];const h=yield* this.randomHex(s);const hs=[h,...NB[h]].filter(x=>!this.impass(x)&&this.figIn(x,u.side)+this.fig(u)<=this.STK);if(!hs.length)return;
   const t=hs.length===1?hs[0]:yield this.ask(s,'evHex',`Coloca ${esName(u.k)} en ${h} o adyacente.`,hs.map(x=>({v:x,label:x,hex:x})));
   const cs=this.P[u.side].cas;cs.splice(cs.indexOf(u.id),1);this.place(u,t);u.broken=true;this.L(`${esName(u.k)} vuelve al mapa en ${t}, dañado.`);return;}
  case 'white':{const sq=this.onMap(s).filter(u=>CAT[u.k].kind==='squad'&&!u.broken);const hs=[...new Set(sq.flatMap(u=>NB[u.hex]))].filter(h=>!this.isWater(h)&&!this.hm[h].blaze);if(!hs.length)return;
   const h=yield this.ask(s,'evHex','Fósforo blanco: coloca humo junto a un pelotón propio sin daños (cada bando dañará una unidad allí).',[{v:'no',label:'No'}].concat(hs.map(x=>({v:x,label:x,hex:x}))));if(h==='no')return;
   this.putSmoke(h);for(const x of [o,s]){const us=this.at(h,x);if(!us.length)continue;const v=us.length===1?us[0].id:yield this.ask(x,'evUnit','Fósforo blanco: elige una de tus unidades en '+h+' para dañarla.',us.map(u=>({v:u.id,label:this.uname(u),unit:u.id})));yield* this.breakUnit(this.units[v],'fósforo blanco');}return;}
  default:this.L('(Evento sin efecto)');}},
 deploySquad(u){const t=this.teamFor(u.side);const a=this.newUnit(t,u.side,{broken:u.broken,sup:u.sup,vet:u.vet,wpn:u.wpn,act:u.act});const b=this.newUnit(t,u.side,{broken:u.broken,act:u.act});
  u.deployedInto=[a.id,b.id];if(u.wpn)this.wpns[u.wpn].unit=a.id;a.loc=b.loc='map';a.hex=b.hex=u.hex;u.loc='pool';u.hex=null;u.wpn=null;this.L(`${esName(u.k)} se divide en dos ${esName(t)}.`);},
 supportOpts(s,col,mode){const yr=this.sc.year%100;const tab=(SUPPORT[this.P[s].nat]||{})[col]||[];
  return tab.filter(([k,y])=>{const [a,b]=y.split('-').map(Number);return yr>=a&&yr<=b;}).filter(([k])=>!(mode!=='reinforcements'&&k.startsWith('Radio'))).filter(([k])=>!(k.startsWith('Radio')&&this.P[s].radio)).filter(([k])=>!(this.sc.ssr.nightBP&&k.startsWith('Radio')))
   .filter(([k])=>{const base=k.split('+')[0];const C=CAT[this.P[s].nat+':'+base];if(C&&(C.kind==='leader'||C.kind==='hero'))return !Object.values(this.units).some(u=>u.k===C.k&&(u.loc==='map'||u.loc==='time'));return true;});},
 *supportItem(s,mode){if(this.pS===s)return yield* this.pSupport(s,mode);const r=yield* this.roll(s,'tabla de apoyo',{noTrig:true});const opts=this.supportOpts(s,r.sum,mode);if(this.audit)this.audit('support',{s,mode,roll:r.sum,opts:opts.map(o=>o[0]),posture:this.P[s].posture,hasRadio:!!this.P[s].radio});
  this.L(`Tabla de apoyo (${r.sum}): ${opts.length?opts.map(o=>o[0]).join(', '):'nada disponible'}.`);if(!opts.length)return;
  const k=opts.length===1?opts[0][0]:yield this.ask(s,'support','Elige una opción de la tabla de apoyo.',opts.map(([k])=>({v:k,label:k.split('+').map(x=>esName(this.P[s].nat+':'+x)).join(' con ')})));
  const nat=this.P[s].nat;const [uk,wk]=k.split('+');
  if(uk.startsWith('Radio')){const w=this.newWpn(nat+':'+uk,s);w.loc='radio';this.P[s].radio=w;if(this.audit)this.audit('supportdone',{s,mode,pick:k,radio:true});this.L(`${SIDENAME[s]} recibe ${esName(w.k)}.`);return;}
  const u=this.newUnit(nat+':'+uk,s);if(wk){const w=this.newWpn(nat+':'+wk,s);u.wpn=w.id;w.unit=u.id;w.loc='unit';}
  let hs;
  if(mode==='reinforcements')hs=ALLHEX.filter(h=>this.onEdge(h,s)&&!this.impass(h));
  else if(mode==='infiltration'){const h=yield* this.randomHex(s);hs=[h,...NB[h]].filter(x=>!this.impass(x));}
  else{const dh=new Set(this.deployHexes(s,{}));hs=ALLHEX.filter(h=>dh.has(h)&&!this.impass(h)&&!this.at(h).length&&this.hexCover(h)>=1);}
  hs=hs.filter(h=>this.figIn(h,s)+this.fig(u)<=this.STK);if(!hs.length){this.L('No hay dónde colocarla.');return;}
  const h=hs.length===1?hs[0]:yield this.ask(s,'supportHex',`Coloca ${this.uname(u)}${u.wpn?' con '+esName(this.wpns[u.wpn].k):''}.`,hs.map(x=>({v:x,label:x,hex:x})),{unit:u.id});
  this.place(u,h);if(this.audit)this.audit('supportdone',{s,mode,pick:k,hex:h,uid:u.id});this.L(`${esName(u.k)} aparece en ${h}.`,'good');yield* this.updateControlG();}
});
// ===== Reglas especiales de Paracaidistas =====
Object.assign(Game.prototype,{
 *mineAdjDeploy(s){let n=0;
  for(;;){const hs=[...new Set(this.onMap(s).filter(u=>!this.isLeader(u)).flatMap(u=>NB[u.hex]))].filter(h=>!this.isWater(h)&&!this.hm[h].fort&&!this.at(h,s).length);
   if(!hs.length)return;
   const h=yield this.ask(s,'mineAdj',`Última línea defensiva: coloca minas en hexágonos adyacentes a tus unidades (llevas ${n}).`,[{v:'done',label:'Terminar de colocar minas'}].concat(hs.map(x=>({v:x,label:x,hex:x}))),{deploy:true,minesPlaced:n});
   if(h==='done')return;this.hm[h].fort='mines';n++;}},
 *randomDrop25(s,items){
  // armas primero
  const us=items.filter(i=>i.u).map(i=>this.units[i.u]);
  for(const it of items.filter(i=>i.w)){const w=this.wpns[it.w];const cand=us.filter(u=>!u.wpn&&!this.isLeader(u));if(!cand.length)continue;
   const v=yield this.ask(s,'deployW',`¿Qué unidad lleva ${esName(w.k)}?`,cand.map(u=>({v:u.id,label:this.uname(u),unit:u.id})),{wpn:w.id,deploy:true});const u=this.units[v];u.wpn=w.id;w.unit=u.id;w.loc='unit';}
  let left=us.slice();
  while(left.length){const v=left.length===1?left[0].id:yield this.ask(s,'dropPick','Despliegue alemán al azar: elige la siguiente unidad.',left.map(u=>({v:u.id,label:this.uname(u)+(u.wpn?' con '+esName(this.wpns[u.wpn].k):''),unit:u.id})));
   const u=this.units[v];left=left.filter(x=>x!==u);
   const c1=yield* this.revealQuiet(s),c2=yield* this.revealQuiet(OTHER[s]);const h1=CARDS[c1].hex,h2=CARDS[c2].hex;
   const chooser=this.isLeader(u)?s:OTHER[s];
   const h=h1===h2?h1:yield this.ask(chooser,'dropHex',`${esName(u.k)} cae en ${h1} o en ${h2}: elige.`,[h1,h2].map(x=>({v:x,label:x,hex:x})),{unit:u.id});
   if(this.hm[h].fort==='mines'||this.enemyIn(h,s)||this.impass(h)){this.L(`${esName(u.k)} cae en ${h} (minas o enemigos) y queda eliminado.`,'elim');this.place(u,h);yield* this.eliminate(u);continue;}
   this.place(u,h);const s1=CARDS[c1].w+CARDS[c1].c,s2=CARDS[c2].w+CARDS[c2].c;
   if(s1%2&&s2%2){u.broken=true;this.L(`${esName(u.k)} llega desorganizado a ${h}.`);}else if(!(s1%2)&&!(s2%2)){u.sup=true;this.L(`${esName(u.k)} llega intimidado a ${h}.`);}else this.L(`${esName(u.k)} se despliega en ${h}.`);}
  this.reshuffle('A');this.reshuffle('L');yield* this.updateControlG();},
 *revealQuiet(s){const P=this.P[s];if(!P.deck.length)this.reshuffle(s);const c=P.deck.pop();P.disc.push(c);return c;},
 drawIta(){if(!this.itaDeck||!this.itaDeck.length){this.itaDeck=this.shuffle(Object.keys(CARDS).filter(k=>CARDS[k].nat==='I'));}return this.itaDeck.pop();},
 *paraLandGroup(x,us){ // 86: aterrizaje con el mazo italiano; el Líder cae en el hex amigo más cercano sin Líder
  const sq=us.filter(u=>!this.isLeader(u)),ld=us.filter(u=>this.isLeader(u));const zone=h=>this.edgeDist(h,OTHER[x])<(this.sc.deploy[OTHER[x]].depth||0);
  for(const u of sq){let h=null;for(let k=0;k<200&&!h;k++){const c=this.drawIta();const q=CARDS[c].hex;if(this.impass(q)||this.enemyIn(q,x)||zone(q)||this.figIn(q,x)+this.fig(u)>7)continue;h=q;}
   if(!h)h=ALLHEX.find(q=>!this.impass(q)&&!this.enemyIn(q,x)&&!zone(q));this.place(u,h);this.L(`${this.uname(u)} aterriza en ${h} (mazo italiano).`);}
  for(const u of ld){const c=this.drawIta();const q=CARDS[c].hex;const fr=this.onMap(x).filter(m=>m!==u&&!this.isLeader(m)&&!this.at(m.hex,x).some(z=>this.isLeader(z))&&this.figIn(m.hex,x)+this.fig(u)<=this.STK);
   const hs=[...new Set(fr.map(m=>m.hex))].sort((a,b)=>hexDist(a,q)-hexDist(b,q));const h=hs[0]||q;this.place(u,h);this.L(`${this.uname(u)} aterriza en ${h} (hex amigo más cercano a ${q} sin Líder).`);}
  this.itaDeck=null;},
 *paraDrop(s,items){const o=OTHER[s];const us=items.filter(i=>i.u).map(i=>this.units[i.u]);
  for(const u of us){const c=yield* this.revealQuiet(s);let h=CARDS[c].hex;let br=false;
   if(this.enemyIn(h,s)||this.impass(h)){let best=null,bd=99;for(const x of ALLHEX){if(this.enemyIn(x,s)||this.impass(x))continue;const d=hexDist(h,x);if(d<bd){bd=d;best=x;}}h=best;br=true;}
   if(!br){for(const e of this.onMap(o)){const t=this.st(e);let r=t.r;if(e.wpn&&!this.wpns[e.wpn].broken)r=Math.max(r,this.wst(this.wpns[e.wpn]).r);if(hexDist(e.hex,h)<=r&&this.los(e.hex,h).ok){br=true;break;}}}
   this.place(u,h);u.broken=br;this.L(`${esName(u.k)} cae en ${h}${br?', desorganizado':''}.`);}
  for(const it of items.filter(i=>i.w)){const w=this.wpns[it.w];const cand=this.onMap(s).filter(u=>!u.wpn&&!this.isLeader(u));if(!cand.length)continue;
   const v=yield this.ask(s,'deployW',`¿Qué unidad lleva ${esName(w.k)}?`,cand.map(u=>({v:u.id,label:`${this.uname(u)} en ${u.hex}`,unit:u.id,hex:u.hex})),{wpn:w.id,deploy:true});const u=this.units[v];u.wpn=w.id;w.unit=u.id;w.loc='unit';}
  this.reshuffle(s);yield* this.updateControlG();}
});
