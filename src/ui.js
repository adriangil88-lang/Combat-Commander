// ===== Interfaz =====
'use strict';
const $=s=>document.querySelector(s);const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e;};
const NATCOL={G:'var(--ger)',S:'var(--sov)',U:'var(--us)',P:'#b79a5c',B:'#c2ad78',F:'#7a9bd0',I:'#8fb58a'};
const UI={g:null,cfg:null,dec:null,sel:[],zoom:0.5,px:0,py:0,tab:'log',viewSide:'A',losMode:false,losA:null,busy:false,lastHuman:null,undoStack:[]};
const PACKNAME={base:'Juego base: Europa',Paracaidistas:'Paracaidistas (Battle Pack 1)',Mediterráneo:'Mediterráneo (Vol. II)',Stalingrado:'Stalingrado (Battle Pack 2)','Normandía':'Normandía (Battle Pack 3)','Caída de Occidente':'La caída del Oeste (Battle Pack 5)','Operación León Marino':'Operación León Marino (Battle Pack 6)',Torneo:'Torneo (Battle Pack 7)',Resistencia:'Resistencia (partisanos)'};
// ---------------- pantalla inicial ----------------
function startScreen(){const s=$('#start');s.innerHTML='';s.classList.toggle('embedded',window.top!==window);
 const nPacks=new Set(SCEN.map(x=>x.pack||'base')).size;
 const hero=el('div','hero');hero.innerHTML=`<div class="kick">Táctico · II Guerra Mundial</div><h1>Combat Commander<span>Europa</span></h1><div class="stats"><b>${SCEN.length}</b> escenarios · <b>${nPacks}</b> paquetes · contra la IA, a dos o en red</div>`;s.append(hero);
 let chosen=SCEN[0].id;
 const wrap=el('div','ssheet');const setup=el('div','setup');wrap.append(setup);wrap.onclick=e=>{if(e.target===wrap)wrap.classList.remove('open');};
 let mode='ai',side='L',askInit='smart',speed=SET.speed||350,level='mid',rseed=(Date.now()%100000)|0;
 function seg(opts,cur,set){const d=el('span','seg');for(const [v,l] of opts){const b=el('button',v===cur?'on':'',l);b.onclick=()=>{set(v);renderSetup();};d.append(b);}return d;}
 function openSetup(id){chosen=id;renderSetup();wrap.classList.add('open');setup.scrollTop=0;}
 UI.openSetup=openSetup;
 function renderSetup(){const sc=chosen==='R'?RAND.gen(rseed):SCEN.find(x=>x.id===chosen);setup.innerHTML='';
  const hd=el('div','shead');const cl=el('button','x','✕');cl.setAttribute('aria-label','Cerrar');cl.onclick=()=>wrap.classList.remove('open');
  hd.append(el('div','tt',`<small>${chosen==='R'?'Escenario aleatorio':'Escenario '+sc.id}</small><b>${chosen==='R'?sc.name:sc.name}</b><span>${sc.date||''}${sc.date?' · ':''}mapa ${String(sc.map).replace(/fw$|w$/,' (invierno)')}</span>`),cl);setup.append(hd);
  const sides=el('div','sides');for(const [k,nm] of [['A','Eje'],['L','Aliados']]){sides.append(el('div','sd '+k,`<i style="background:${NATCOL[sc.nat[k]]}"></i><div><b>${nm}</b> · ${NATNAME[sc.nat[k]]}<small>${POSTES[sc.posture[k]]} · ${sc.orders[k]} órdenes</small></div>`));}setup.append(sides);
  setup.append(el('div','chips',`<span>⏱ Tiempo ${sc.time} / muerte súbita ${sc.sd}</span>`));
  if(chosen==='R'){const rb=el('button','','🎲 Otro sorteo');rb.onclick=()=>{rseed=(rseed*7+13)%100000;renderSetup();};setup.append(rb);}
  if((sc.notes||[]).length){const dt=document.createElement('details');dt.className='notes2';dt.append(el('summary','',`Notas y reglas especiales (${sc.notes.length})`));const ul=el('ul','notes');for(const n of sc.notes)ul.append(el('li','',n));dt.append(ul);setup.append(dt);}
  const row=(lab,seg_)=>{const r=el('div','row');r.append(el('span','lab',lab),seg_);setup.append(r);};
  row('Modo',seg([['ai','Vs IA'],['hot','2 jugadores'],['watch','IA vs IA'],['net','En red']],mode,v=>mode=v));
  if(mode==='hot')setup.append(el('div','hint','Dos jugadores en el mismo dispositivo: se pasa el móvil y la mano del otro queda oculta.'));
  if(mode==='ai'||mode==='net')row('Tu bando',seg([['A','Eje · '+NATNAME[sc.nat.A]],['L','Aliados · '+NATNAME[sc.nat.L]]],side,v=>side=v));
  row('Repetir tiradas con la carta de iniciativa',seg([['smart','Si me perjudican'],['always','Siempre'],['never','Nunca']],askInit,v=>askInit=v));
  if(mode==='ai'||mode==='watch'){row('Nivel de la IA',seg([['easy','Fácil'],['mid','Moderada'],['hard','Difícil']],level,v=>level=v));if(level!=='easy'&&mode==='ai'){AI.setLevel(level);const n=AI.learnInfo().n;const ln=el('div','hint','La IA '+(level==='hard'?'Difícil':'Moderada')+' aprende de tus partidas en todas sus decisiones opcionales ('+n+' partidas aprendidas en este dispositivo). ');const rb=el('button','','Borrar lo aprendido');rb.onclick=()=>{AI.resetLearn();renderSetup();};ln.append(rb);setup.append(ln);}}
  if(mode!=='net')row('Velocidad de la IA',seg([['700','Lenta'],['350','Normal'],['80','Rápida']],String(speed),v=>speed=+v));
  if(mode==='net'){const nb=el('div','');setup.append(nb);netPanel(sc,()=>({scen:sc.id,rseed:chosen==='R'?rseed:undefined,mode:'net',mySide:side,askInit,speed,level:'mid',seed:(Date.now()%1e9)|0}),nb);return;}
  const go=el('button','pri go','▶ Empezar partida');go.onclick=()=>{const cfg={scen:sc.id,rseed:chosen==='R'?rseed:undefined,mode,human:mode==='ai'?[side]:mode==='hot'?['A','L']:[],askInit,speed,level,seed:(Date.now()%1e9)|0};if(chosen==='R'&&(mode==='ai'||mode==='hot')){delete cfg.rseed;rsgWizard(cfg,()=>newGame(cfg));}else newGame(cfg);};setup.append(go);}
 // continuar / partida rápida / herramientas / guardadas
 startExtras(s,null);
 // explorador de escenarios por paquetes
 const br=el('div','browse');br.append(el('h2','','Escenarios'));
 const rc=el('div','sc rnd');rc.innerHTML='<span class="no">🎲</span><div><b>Escenario aleatorio</b><div class="m">Mapa, año, bando aliado, fuerzas y fortificaciones sorteados (generador del cuaderno)</div></div>';rc.onclick=()=>openSetup('R');br.append(rc);
 const packs=[];for(const sc of SCEN){const k=sc.pack||'base';let g=packs.find(x=>x.k===k);if(!g){g={k,list:[]};packs.push(g);}g.list.push(sc);}
 const holder=el('div','packs');
 packs.forEach((g,i)=>{const d=document.createElement('details');d.className='pack';d.dataset.def=i===0?'1':'0';if(i===0)d.open=true;
  const sm=document.createElement('summary');sm.innerHTML=`<span>${PACKNAME[g.k]||g.k}</span><em>${g.list.length}</em>`;d.append(sm);
  const grid=el('div','scgrid');
  for(const sc of g.list){const c=el('div','sc');c.innerHTML=`<span class="no">${sc.id}</span><div><b>${sc.name}</b><div class="m">${sc.date||''}${sc.date?' · ':''}mapa ${String(sc.map).replace(/fw$|w$/,' (invierno)')}</div><div class="flags"><span style="background:${NATCOL[sc.nat.A]}">${NATNAME[sc.nat.A]}</span><span style="background:${NATCOL[sc.nat.L]}">${NATNAME[sc.nat.L]}</span></div></div>`;c.setAttribute('role','button');c.tabIndex=0;c.onclick=()=>openSetup(sc.id);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openSetup(sc.id);}};grid.append(c);}
  d.append(grid);holder.append(d);});
 br.append(el('div','scfwrap'),holder);s.append(br,wrap);scFilter(br.querySelector('.scfwrap'),holder);
 renderSetup();}

// ---- asistente del escenario aleatorio: los jugadores eligen su OB, refuerzos y fortificaciones (EA5, EA7, EA9) ----
function rsgWizard(cfg,done){
 const ov=el('div','');ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 16px;overflow:auto';
 const card=el('div','');card.style.cssText='background:#1c1f1a;color:#eee;border-radius:12px;padding:16px;max-width:560px;width:100%;max-height:90vh;overflow:auto;font:15px/1.4 system-ui';ov.append(card);document.body.append(ov);
 const human=s=>cfg.mode==='hot'||(cfg.mode==='ai'&&cfg.human.includes(s));
 const SN={A:'Eje',L:'Aliados'};
 const gen=rsgGen(Math.random,cfg);let r=gen.next();
 const finish=d=>{ov.remove();cfg.rsg=d;cfg.scen='RSG';done();};
 const step=ans=>{r=gen.next(ans);next();};
 function next(){if(r.done)return finish(r.value);const q=r.value;
  if(!human(q.side)){const o=q.opts;let p=o[Math.floor(Math.random()*o.length)];if(q.opts.length>1&&p.v==='no'&&Math.random()<0.5)p=o[1+Math.floor(Math.random()*(o.length-1))];return step(p.v);}
  const show=()=>{card.innerHTML='';card.append(el('h3','',`${SN[q.side]}`));card.append(el('p','',q.msg));
   const list=el('div','');list.style.cssText='display:flex;flex-direction:column;gap:8px';
   for(const o of q.opts){const b=el('button','',o.label);b.style.cssText='text-align:left;padding:10px 12px;border-radius:8px;border:1px solid #5a6350;background:#2a2f26;color:#eee;font:inherit';b.onclick=()=>step(o.v);list.append(b);}card.append(list);};
  if(cfg.mode==='hot'){card.innerHTML='';card.append(el('h3','',`Turno del jugador ${SN[q.side]}`));card.append(el('p','','Pasa el dispositivo a este jugador (la elección es secreta) y pulsa para continuar.'));const b=el('button','pri','Ver mis opciones');b.onclick=show;card.append(b);}
  else show();}
 next();}
function loadSave(){try{const s=localStorage.getItem('cce_save');return s?JSON.parse(s):null;}catch(e){return null;}}
function save(){slotSave();}
function gopts(cfg){const a=cfg.askInit;return {rsg:cfg.rsg,askInit:a!=='never'&&a!==false,initAlways:a==='always'?(cfg.net?['A','L']:cfg.human):[]};}
function newGame(cfg){regRand(cfg);UI.slot=null;UI.cfg=cfg;if(SET.speed)cfg.speed=SET.speed;AI.setLevel(cfg.level||'mid');UI.g=new Game(cfg.scen,cfg.seed,gopts(cfg));learnStart();UI.undoStack=[];enterGame();UI.dec=UI.g.step();loop();}
function resume(sv){if(sv.cfg.net){sv.cfg.net=false;sv.cfg.human=['A','L'];sv.cfg.mode='hot';}regRand(sv.cfg);UI.slot=sv.id||null;UI.cfg=sv.cfg;AI.setLevel(sv.cfg.level||'mid');const g=new Game(sv.cfg.scen,sv.cfg.seed,gopts(sv.cfg));UI.g=g;let d=g.step();for(const a of sv.answers){if(!d)break;d=g.step(a);}UI.dec=d;learnStart();enterGame();loop();}
function enterGame(){$('#start').style.display='none';$('#game').style.display='block';buildBoard();UI.viewSide=UI.cfg.human[0]||'A';(window.coverFit||fitMap)();render();if(!SET.tut)setTimeout(()=>{if(!isHuman||UI.cfg.human.length)tutorial(0);},300);}
// ---------------- bucle ----------------
function isHuman(s){return UI.cfg.human.includes(s);}
function loop(){const g=UI.g,d=UI.dec;render();if(!d){save();showEnd();return;}
 if(!isHuman(d.side)&&UI.cfg.net){UI.busy=true;netPump();return;}
 if(!isHuman(d.side)){UI.busy=true;setTimeout(()=>{const a=AI.decide(g,d);answer(a,true);},d.kind==='main'||d.kind==='moveStep'||d.kind==='deploy'?UI.cfg.speed:Math.min(UI.cfg.speed,150));return;}
 if(autoForced(d)){return;}
 UI.busy=false;
 if(UI.cfg.human.length>1&&UI.lastHuman&&UI.lastHuman!==d.side&&needsSecrecy(d)){cover(d.side);}
 UI.lastHuman=d.side;UI.viewSide=d.side;render();}
function needsSecrecy(d){return true;}
function cover(s){const c=$('#cover');c.innerHTML='';c.style.display='flex';c.append(el('h2','',`Turno de decisión: ${SIDENAME[s]} (${NATNAME[UI.g.P[s].nat]})`),el('div','','Pasa el dispositivo. La mano del otro jugador queda oculta.'));
 const b=el('button','pri','Estoy listo');b.onclick=()=>{c.style.display='none';render();};c.append(b);}
function answer(a,fromAI){if(!fromAI&&SET.confirm&&UI.dec&&!UI._confirmed){return confirmAnswer(a);}UI._confirmed=false;return answerNow(a,fromAI);}
function undoSnap(g){const me=UI.cfg.human[0]&&UI.cfg.human.length===1?UI.cfg.human[0]:(UI.dec&&UI.dec.side)||'A';const rv=OTHER[me];let dmg=0;for(const u of Object.values(g.units)){if(u.side!==me)continue;dmg+=u.loc==='cas'||u.loc==='gone'?3:u.loc==='map'?(u.broken?2:u.sup?1:0):0;}let ob=0;for(let n=1;n<=5;n++)if(g.objCtl&&g.objCtl[n]===rv)ob++;const vp=g.vp();return {me,dmg,ob,vp:me==='A'?vp:-vp,rc:g.rc||0,turn:g.turnNo};}
function answerNow(a,fromAI){const g=UI.g;if(!fromAI)UI.undoStack.push(Object.assign({n:g.answers.length},undoSnap(g)));
 const _tp=trailPre(fromAI);if(!fromAI&&UI.cfg.net)netSend({t:'ans',n:g.answers.length,a});UI.sel=[];UI.dec=g.step(a);trailPost(_tp);if(!fromAI||g.answers.length%5===0)save();loop();}
function undo(){const g=UI.g;if(UI.cfg.net){toast('No se puede deshacer en partida en red.');return;}
 if(UI.replay)return;if(!UI.undoStack.length){toast('Nada que deshacer.');return;}
 const u=UI.undoStack[UI.undoStack.length-1];const now=undoSnap(g);
 if(u.turn!==now.turn){UI.undoStack=[];toast('Solo puedes deshacer acciones de tu turno actual.');return;}
 const rnd=now.rc!==u.rc;const gain=now.vp<u.vp||now.dmg>u.dmg||now.ob>u.ob;
 if(rnd&&gain){const why=[];if(now.vp<u.vp)why.push('puntos de victoria');if(now.dmg>u.dmg)why.push('bajas o supresión en tus unidades');if(now.ob>u.ob)why.push('control de objetivos');
  UI.undoStack=[];toast('No se puede deshacer más: el rival obtuvo un beneficio ('+why.join(', ')+') por una mecánica de azar y al repetirlo podría no ser el mismo.');return;}
 UI.undoStack.pop();const ans=g.answers.slice(0,u.n);const ng=new Game(UI.cfg.scen,UI.cfg.seed,gopts(UI.cfg));let d=ng.step();for(const a of ans){if(!d)break;d=ng.step(a);}UI.g=ng;UI.dec=d;UI.trail=null;UI.prevPos=null;loop();toast('Deshecho'+(UI.undoStack.filter(x=>x.turn===now.turn).length?' (aún puedes deshacer '+UI.undoStack.filter(x=>x.turn===now.turn).length+' más en este turno)':''));}
function toast(t){sfx('tick');const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(UI.tt);UI.tt=setTimeout(()=>e.style.display='none',2600);}
// ---------------- mapa ----------------
function buildBoard(){const b=$('#board');b.innerHTML='';const img=el('img','map');img.src=IMAGES['map'+UI.g.B.id];b.append(img);
 const W=Math.round((MAPGEO.crop[2]-MAPGEO.crop[0])*MAPGEO.sc),H=Math.round((MAPGEO.crop[3]-MAPGEO.crop[1])*MAPGEO.sc);UI.W=W;UI.H=H;img.width=W;img.height=H;b.style.width=W+'px';b.style.height=H+'px';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='ov';svg.setAttribute('width',W);svg.setAttribute('height',H);b.append(svg);
 const layer=el('div','');layer.id='ctrs';layer.style.position='absolute';layer.style.left=0;layer.style.top=0;b.append(layer);
 setupPanZoom();}
function hexPoly(h){const [x,y]=hexScreen(h);const R=MAPGEO.dy/Math.sqrt(3)*MAPGEO.sc;let p=[];for(let i=0;i<6;i++){const a=Math.PI/3*i;p.push((x+R*Math.cos(a)).toFixed(1)+','+(y+R*Math.sin(a)).toFixed(1));}return p.join(' ');}
function fitMap(){const box=$('#mapbox');const r=box.getBoundingClientRect();UI.zoom=Math.min(r.width/UI.W,r.height/UI.H);UI.px=(r.width-UI.W*UI.zoom)/2;UI.py=(r.height-UI.H*UI.zoom)/2;applyT();}
function applyT(){$('#board').style.transform=`translate(${UI.px}px,${UI.py}px) scale(${UI.zoom})`;}
function setupPanZoom(){const box=$('#mapbox');const pts=new Map();let start=null,moved=false;
 box.onwheel=e=>{e.preventDefault();const r=box.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,e.deltaY<0?1.15:1/1.15);};
 box.onpointerdown=e=>{if(e.target.closest&&e.target.closest('#hexinfo,#tools,#toolfab'))return;box.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;start={x:e.clientX,y:e.clientY,px:UI.px,py:UI.py,zoom:UI.zoom,d:pts.size===2?dist2():0,c:center2()};};
 box.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2&&start&&start.d){const d=dist2(),c=center2();const r=box.getBoundingClientRect();const f=d/start.d;const nz=Math.max(0.15,Math.min(2.5,start.zoom*f));
   const mx=start.c.x-r.left,my=start.c.y-r.top;UI.px=mx-(mx-start.px)*nz/start.zoom+(c.x-start.c.x);UI.py=my-(my-start.py)*nz/start.zoom+(c.y-start.c.y);UI.zoom=nz;applyT();moved=true;return;}
  if(pts.size===1&&start){const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;if(moved){UI.px=start.px+dx;UI.py=start.py+dy;applyT();}}};
 box.onpointerup=box.onpointercancel=e=>{const wasTap=!moved&&pts.size===1;pts.delete(e.pointerId);if(pts.size===1){const p=[...pts.values()][0];start={x:p.x,y:p.y,px:UI.px,py:UI.py,zoom:UI.zoom,d:0};}else start=null;
  if(wasTap&&e.type==='pointerup'){const r=box.getBoundingClientRect();const x=(e.clientX-r.left-UI.px)/UI.zoom,y=(e.clientY-r.top-UI.py)/UI.zoom;tapAt(x,y,e.target);}};
 function dist2(){const p=[...pts.values()];return p.length<2?0:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);}
 function center2(){const p=[...pts.values()];if(p.length<2)return p[0]||{x:0,y:0};return {x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2};}
 window.addEventListener('resize',()=>{UI.viewSet=false;(window.coverFit||fitMap)();});}
function zoomAt(mx,my,f){const nz=Math.max(0.15,Math.min(2.5,UI.zoom*f));UI.px=mx-(mx-UI.px)*nz/UI.zoom;UI.py=my-(my-UI.py)*nz/UI.zoom;UI.zoom=nz;applyT();}
function hexAt(x,y){let best=null,bd=1e9;for(const h of ALLHEX){const [hx,hy]=hexScreen(h);const d=(hx-x)**2+(hy-y)**2;if(d<bd){bd=d;best=h;}}return bd<(MAPGEO.dy*MAPGEO.sc*0.6)**2?best:null;}
function tapAt(x,y,target){if(UI._swallow){UI._swallow=false;return;}const h0=hexAt(x,y);const now=Date.now();
 if(UI._tapT){clearTimeout(UI._tapT);UI._tapT=null;if(UI._tapHex===h0&&now-UI._tapTime<340&&h0){showHex(h0);return;}const f=UI._tapFn;UI._tapFn=null;if(f)f();}
 if(h0&&!UI.losMode&&UI.g&&(UI.g.at(h0).length||(SET.hexinfo==='dbl'&&!(UI.dec&&isHuman(UI.dec.side)&&UI.dec.opts.some(o=>o.hex===h0&&!o.disabled))))){UI._tapHex=h0;UI._tapTime=now;UI._tapFn=()=>tapAtNow(x,y,target);UI._tapT=setTimeout(()=>{UI._tapT=null;const f=UI._tapFn;UI._tapFn=null;if(f)f();},300);return;}
 tapAtNow(x,y,target);}
function tapAtNow(x,y,target){const uid=target&&target.closest&&target.closest('[data-u]')?target.closest('[data-u]').dataset.u:null;const h=hexAt(x,y);
 if(UI.losMode){if(!h)return;if(!UI.losA){UI.losA=h;render();toast('Elige el segundo hexágono.');return;}const l=UI.g.los(UI.losA,h);toast(`LOS ${UI.losA}→${h}: ${l.ok?'libre'+(l.hind?' (estorbo −'+l.hind+')':''):'bloqueada'} · distancia ${hexDist(UI.losA,h)}`);UI.losB=h;render();UI.losA=null;return;}
 const d=UI.dec;
 if(d&&isHuman(d.side)&&!UI.busy){
  {const hx=h||(uid&&UI.g.units[uid]&&UI.g.units[uid].hex);if(hx&&!d.deploy){const so=d.opts.filter(o=>o.unit&&!o.disabled&&UI.g.units[o.unit]&&UI.g.units[o.unit].hex===hx);if(so.length>=2){showHex(hx);return;}}}
  if(uid){const o=d.opts.find(o=>o.unit===uid&&!o.disabled&&(!o.hex||true));if(o){if(d.multi){toggleSel(o.v);return;}answer(o.v);return;}}
  if(h){const os=d.opts.filter(o=>o.hex===h&&!o.disabled);if(os.length===1&&!os[0].unit){answer(os[0].v);return;}if(os.length>1&&!d.multi){chooseAmong(os,h);return;}
   if(os.length===1&&os[0].unit){if(d.multi){toggleSel(os[0].v);return;}answer(os[0].v);return;}}}
 if(h&&SET.hexinfo!=='dbl')showHex(h);}
function chooseAmong(os,h){const p=$('#hexinfo');p.style.display='block';p.innerHTML=`<b>${h}</b><div class="opts" style="display:flex;flex-direction:column;gap:5px;margin-top:6px"></div>`;
 for(const o of os){const b=el('button','',o.label);b.onclick=()=>{p.style.display='none';answer(o.v);};p.querySelector('.opts').append(b);}
 const c=el('button','','Cerrar');c.onclick=()=>p.style.display='none';p.append(c);}
function toggleSel(v){const i=UI.sel.indexOf(v);if(i>=0)UI.sel.splice(i,1);else UI.sel.push(v);render();}
function showHex(h){const g=UI.g;const t=g.B.h[h];const p=$('#hexinfo');p.style.display='block';
 let s=`<b>${h}</b> · ${TERES[t.t]||t.t}${t.road?' + carretera':''}${t.trail?' + sendero':''}${t.rail?' + vía férrea':''}${t.lv?' · colina nivel '+t.lv:''}${t.obj?' · <b>objetivo '+t.obj+'</b>':''}`;
 s+=`<div class="m">Cobertura ${g.hexCover(h)} · coste ${TER[t.t].imp?'impasable':TER[t.t].mv+' PM'}${g.hm[h].fort?' · '+FORTES[g.hm[h].fort]:''}${g.hm[h].smoke?' · humo '+g.hm[h].smoke:''}${g.hm[h].blaze?' · INCENDIO':''}</div>`;
 for(const u of g.at(h)){const st=g.st(u);s+=`<div class="ustat"><span class="hxc2"><span class="hxs">${ctrHTML(g,u,false,false)}${u.wpn?`<div class="wctr ${g.wpns[u.wpn].broken?'brk':''}" style="left:28px;top:26px"><img src="${IMAGES[CAT[g.wpns[u.wpn].k].img]||''}"><b>${g.wpns[u.wpn].broken?'X':g.wst(g.wpns[u.wpn]).fp+'·'+g.wst(g.wpns[u.wpn]).r}</b></div>`:''}</span></span><div><b>${esName(u.k)}</b> (${SIDENAME[u.side]})${u.broken?' <span style="color:#ff8a7a">dañada</span>':''}${u.sup?' · suprimida':''}${u.vet?' · veterana':''}${u.act?' · activada':''}<br><small>PF ${st.fp} · alcance ${st.r} · mov. ${st.mv} · moral ${st.ml} (+${g.hexCover(h)} cob.)${st.cmd?' · mando '+st.cmd:''}${st.box?' · recuadros '+st.box:''}</small>${u.wpn?`<br><small>Arma: ${g.wname(g.wpns[u.wpn])} — PF ${g.wst(g.wpns[u.wpn]).fp}, alc. ${CAT[g.wpns[u.wpn].k].minr?CAT[g.wpns[u.wpn].k].minr+'–':''}${g.wst(g.wpns[u.wpn]).r}${CAT[g.wpns[u.wpn].k].ord?', banda blanca':''}</small>`:''}</div></div>`;}
 p.innerHTML=s;
 {const d=UI.dec;if(d&&isHuman(d.side)&&!UI.busy&&!d.deploy){const us=g.at(h);p.querySelectorAll('.ustat').forEach((row,i)=>{const u=us[i];const o=u&&d.opts.find(o=>o.unit===u.id&&!o.disabled);if(!o)return;const on=d.multi&&UI.sel.includes(o.v);row.classList.add('selable');const b=el('button','pri pickb',d.multi?(on?'Quitar':'Añadir'):'Elegir');
   b.onclick=e=>{e.stopPropagation();if(d.multi){toggleSel(o.v);showHex(h);return;}p.style.display='none';answer(o.v);};row.append(b);});}}
 const x=el('button','hxx','✕');x.setAttribute('aria-label','Cerrar');x.onclick=e=>{e.stopPropagation();p.style.display='none';};p.prepend(x);}
// ---------------- render ----------------
function render(){const g=UI.g;if(!g)return;renderTop();statusBar();renderOverlay();renderCounters();renderDecision();trailPanel();renderHand();renderPane();notices();landAuto();}
function renderTop(){const g=UI.g;const t=$('#top');const vp=g.vp();const cmp=window.innerWidth<820||(typeof LAND!=='undefined'&&LAND.matches);
 const cas=x=>g.P[x].cas.length+'/'+(g.P[x].surr===Infinity?'∞':g.P[x].surr);
 const pv=vp>0?'Eje +'+vp:vp<0?'Ali +'+(-vp):'0';const pc=vp>0?'A':vp<0?'L':'';
 if(cmp){t.innerHTML=`<b class="esc" style="font-family:Georgia">Esc. ${g.sc.id}</b><span class="chip">T ${g.time}/${g.sd}</span>${g.fog?`<span class="chip">Niebla −${g.fog}</span>`:''}<span class="chip ${pc}">PV ${pv}</span><span class="chip" title="Iniciativa">⚑ ${g.init==='A'?'Eje':'Ali'}</span><span class="chip cas" title="Bajas / rendición"><i class="A">E ${cas('A')}</i><i class="L">A ${cas('L')}</i></span>`;}
 else t.innerHTML=`<b style="font-family:Georgia">Esc. ${g.sc.id}: ${g.sc.name}</b><span class="chip">Tiempo ${g.time} / muerte súbita ${g.sd}</span>${g.fog?`<span class="chip">Niebla −${g.fog}</span>`:''}
 <span class="chip ${pc}">PV: ${vp>0?'Eje +'+vp:vp<0?'Aliados +'+(-vp):'0'}</span><span class="chip">Iniciativa: ${SIDENAME[g.init]}</span>
 <span class="chip A">Eje: bajas ${cas('A')} · mazo ${g.P.A.deck.length} · mano ${g.P.A.hand.length}</span><span class="chip L">Aliados: bajas ${cas('L')} · mazo ${g.P.L.deck.length} · mano ${g.P.L.hand.length}</span>
 ${g.active?`<span class="chip">Turno: ${SIDENAME[g.active]}</span>`:''}`;
 const mb=el('button','','☰');mb.title='Menú';mb.onclick=menu;mb.style.padding='4px 9px';t.prepend(mb);}
function menu(){const c=$('#cover');c.innerHTML='';c.style.display='flex';c.append(el('h2','','Menú'));
 const mk=(l,f)=>{const b=el('button','',l);b.onclick=()=>{c.style.display='none';f();};c.append(b);};
 mk('Volver a la partida',()=>{});mk('Ajustes',settingsPanel);mk('Tutorial',()=>tutorial(0));mk('Deshacer la última decisión',undo);mk('Nueva partida (pantalla inicial)',()=>{$('#game').style.display='none';$('#start').style.display='block';startScreen();});
 mk('Exportar partida (copiar código)',()=>{const s=btoa(unescape(encodeURIComponent(JSON.stringify({cfg:UI.cfg,answers:UI.g.answers}))));codeBox('Código de la partida. Cópialo y guárdalo:',s,false);});
 mk('Importar partida',()=>codeBox('Pega aquí el código de una partida exportada:','',true));
 mk('Guardar con otro nombre',saveAs);mk('Abandonar (borrar guardado)',()=>{try{localStorage.removeItem('cce_save');}catch(e){}slotDel(UI.slot);location.reload();});}
function codeBox(title,val,imp){const c=$('#cover');c.innerHTML='';c.style.display='flex';c.append(el('h3','',title));
 const ta=el('textarea');ta.id='codebox';ta.value=val;ta.style.cssText='width:min(560px,90vw);height:140px;background:var(--panel2);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px;font:12px monospace';c.append(ta);
 const msg=el('div','');const row=el('div','');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:center';
 if(!imp){const b=el('button','pri','Copiar');b.onclick=()=>{ta.select();(navigator.clipboard?navigator.clipboard.writeText(val):Promise.reject()).then(()=>msg.textContent='Copiado.').catch(()=>{ta.select();msg.textContent='Selecciona el texto y cópialo a mano.';});};row.append(b);}
 else{const b=el('button','pri','Cargar partida');b.onclick=()=>{try{const sv=JSON.parse(decodeURIComponent(escape(atob(ta.value.trim()))));c.style.display='none';resume(sv);}catch(e){msg.textContent='El código no es válido. Comprueba que lo has pegado entero.';}};row.append(b);}
 const x=el('button','','Cerrar');x.onclick=()=>c.style.display='none';row.append(x);c.append(row,msg);}
function renderOverlay(){const g=UI.g,d=UI.dec;const svg=$('#ov');let s='';
 if(d&&isHuman(d.side)){const hs=new Set(d.opts.filter(o=>o.hex&&!o.disabled&&!(o.unit&&!d.deploy)).map(o=>o.hex));for(const h of hs)s+=`<polygon class="hexhl" points="${hexPoly(h)}"/>`;
  for(const o of d.opts){if(o.unit&&!d.deploy&&!o.disabled){const u=g.units[o.unit];const h=o.hex||(u&&u.hex);if(h&&!hs.has(h)){hs.add(h);s+=`<polygon class="hexhl hexu" points="${hexPoly(h)}"/>`;}}}
  if(d.target)s+=`<polygon class="hexsel" points="${hexPoly(d.target)}"/>`;if(d.hex&&!hs.has(d.hex))s+=`<polygon class="hexsel" points="${hexPoly(d.hex)}"/>`;}
 if(UI.peek)s+=`<polygon class="hexsel" points="${hexPoly(UI.peek)}"/>`;
 if(g.artyHex)s+=`<polygon class="hexart" points="${hexPoly(g.artyHex)}"/>`;
 if(UI.losA)s+=`<polygon class="hexlos" points="${hexPoly(UI.losA)}"/>`;
 if(g.lastHex&&g.lastHex.fresh!==false)s+=`<polygon class="hexlos" points="${hexPoly(g.lastHex.hex)}"/>`;
 // bordes propios
 s+=trailSVG();svg.innerHTML=s;}
function ctrHTML(g,u,hl,on){const c=CAT[u.k];const st=g.st(u);const nat=g.P[u.side].nat;const bx=st.box||'';
 return `<div class="ctr ${u.broken?'brk':''} ${hl?'hl':''} ${on?'on':''} ${u.act?'act':''} ${trailHas(u.id)?'trl':''}" data-u="${u.id}" style="background:${NATCOL[nat]}">${c.img?`<img src="${IMAGES[c.img]}">`:''}<span class="ml">${st.ml}</span>${c.kind==='leader'||c.kind==='hero'?`<span class="cmd">${st.cmd}</span>`:''}${u.sup?'<span class="tag sup">S</span>':''}${u.vet?'<span class="tag vet">V</span>':''}<span class="st"><i class="${bx.includes('F')?'bx':''}">${st.fp}</i><i class="${bx.includes('R')?'bx':''}">${st.r}</i><i class="${bx.includes('M')?'bx':''}">${st.mv}</i></span></div>`;}
function renderCounters(){const g=UI.g,d=UI.dec;const L=$('#ctrs');let s='';const NP={};
 const hlU=new Set(),onU=new Set(UI.sel);if(d&&isHuman(d.side))for(const o of d.opts)if(o.unit&&!o.disabled)hlU.add(o.unit);
 if(d&&d.group)for(const id of d.group)onU.add(id);
 const sc=MAPGEO.sc;
 for(const h of ALLHEX){const [x,y]=hexScreen(h);const hm=g.hm[h];
  if(hm.fort){const im=IMAGES['m_'+hm.fort];s+=`<img class="mk" src="${im}" style="left:${x-46}px;top:${y+16}px;width:34px">`;}
  if(hm.smoke)s+=`<div class="mk lbl" style="left:${x+14}px;top:${y-48}px;background:rgba(230,230,230,.85);color:#111">Humo ${hm.smoke}</div>`;
  if(g.sights&&g.sights.includes(h))s+=`<div class="mk lbl" style="left:${x-44}px;top:${y-46}px;background:#b79a5c;color:#111">Avistam.${g.sights.filter(q=>q===h).length>1?' ×'+g.sights.filter(q=>q===h).length:''}</div>`;
  if(g.sewers&&g.sewers.includes(h))s+=`<div class="mk lbl" style="left:${x-44}px;top:${y+26}px;background:#4a5a6a;color:#fff">Cloaca</div>`;
  if(g.bridge&&g.bridge.n>0&&g.bridge.hex===h)s+=`<div class="mk lbl" style="left:${x-44}px;top:${y-6}px;background:#8a3c3c;color:#fff">Puente ×${g.bridge.n}</div>`;
  if(g.cells){const c=g.cells.find(q=>q.hex===h);if(c)s+=`<div class="mk lbl" style="left:${x-30}px;top:${y+26}px;background:#6a4a7a;color:#fff">Celda ${isHuman('L')&&!isHuman('A')?c.id:'?'}</div>`;}
  if(g.stars&&g.stars.includes(h))s+=`<div class="mk lbl" style="left:${x-30}px;top:${y-30}px;background:#e8d36a;color:#111">Bengala</div>`;
  if(g.hctl&&g.hctl[h])s+=`<div class="mk lbl" style="left:${x-30}px;top:${y+26}px;background:${g.hctl[h]==='A'?'#555':'#a33'};color:#fff">Control ${g.sc.ssr.hexCtl.vp} PV</div>`;
  if(g.hm[h].rub)s+=`<div class="mk lbl" style="left:${x-30}px;top:${y-6}px;background:#8a7a6a;color:#fff">Escombros</div>`;
  if(g.prf&&g.prf.includes(h))s+=`<div class="mk lbl" style="left:${x-30}px;top:${y+26}px;background:#2f6f8f;color:#fff">Pre-Reg.</div>`;
  if(g.inMelee(h))s+=`<div class="mk lbl" style="left:${x-18}px;top:${y-6}px;background:#c8463c;color:#fff">MELÉ</div>`;
  if(hm.blaze)s+=`<img class="mk" src="${IMAGES.m_blaze}" style="left:${x-24}px;top:${y-24}px;width:48px">`;
  const ob=g.B.h[h].obj;if(ob&&g.objCtl[ob]){const nat=g.P[g.objCtl[ob]].nat;s+=`<div class="ctl" style="left:${x+22}px;top:${y+20}px;background:${NATCOL[nat]}">${ob}</div>`;}
  const us=g.at(h);if(!us.length)continue;
  const n=us.length;const cols=n<=1?1:2;const step=n>4?Math.max(10,48-(n-4)*6):50;
  us.forEach((u,i)=>{const col=i%cols,row=Math.floor(i/cols);const ox=x-(cols*50)/2+col*50+1,oy=y-48+row*(n>4?step/2+12:50)-(n>2?14:0);
   NP[u.id]=[ox,oy];s+=`<div style="position:absolute;left:${ox}px;top:${oy}px">${ctrHTML(g,u,hlU.has(u.id),onU.has(u.id))}${u.wpn?`<div class="wctr ${g.wpns[u.wpn].broken?'brk':''}" style="left:28px;top:26px" data-u="${u.id}"><img src="${IMAGES[CAT[g.wpns[u.wpn].k].img]||''}"><b>${g.wpns[u.wpn].broken?'X':g.wst(g.wpns[u.wpn]).fp+'·'+g.wst(g.wpns[u.wpn]).r}</b></div>`:''}</div>`;});}
 L.innerHTML=s;animateCounters(NP);}
const ART_URL={};
function artURL(i){if(ART_URL[i])return ART_URL[i];const b=atob(CARDART.F[i]);const u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return ART_URL[i]=URL.createObjectURL(new Blob([u],{type:'image/webp'}));}
function cardHTML(c,cls,why){const C=CARDS[c];
 if(typeof CARDART!=='undefined'&&SET.cardart!==false&&CARDART.L[c])return `<div class="card art ${C.nat} ${cls||''}" data-c="${c}" title="${ORDES[C.ord]} · ${C.act==='none'?'—':ACTES[C.act]} · ${EVES[C.ev]||C.ev}"><div class="cimg">${CARDART.L[c].map(i=>`<img src="${artURL(i)}" alt="" draggable="false">`).join('')}</div><div class="ordtag">${ORDES[C.ord]}</div>${why?`<div class="why">${why}</div>`:''}</div>`;
const oc='ordc-'+(C.ord.split(' ')[0]);
 return `<div class="card ${C.nat} ${cls||''}" data-c="${c}"><div class="o ${oc}">${ORDES[C.ord]}</div><div class="a">${C.ord==='fire'?'<small>o Fuego de oport.</small><br>':''}${C.act==='none'?'—':ACTES[C.act]}</div>${why?`<div class="why">${why}</div>`:''}<div class="e">${EVES[C.ev]||C.ev}${C.dir?' '+C.dir:''}</div>${C.tr?`<div class="tr">${{j:'ENCASQ.',s:'FRANCOT.',e:'EVENTO',t:'TIEMPO'}[C.tr]}</div>`:''}<span class="hx">${C.hex}</span><span class="d"><i>${C.w}</i><i class="c">${C.c}</i></span></div>`;}
function renderHand(){const g=UI.g,d=UI.dec;const H=$('#hand');let side=UI.viewSide;if(!isHuman(side))side=UI.cfg.human[0];
 if(!side){H.innerHTML='<div style="color:var(--mute)">Modo IA contra IA</div>';return;}
 const pick={};if(d&&d.side===side&&isHuman(side))for(const o of d.opts)if(o.card)pick[o.card]=o;
 let s=`<div style="flex:0 0 auto;color:var(--mute);font-size:12px;writing-mode:vertical-rl;transform:rotate(180deg)">Mano ${SIDENAME[side]}</div>`;
 for(const c of g.P[side].hand){const o=pick[c];const cls=o?(o.disabled?'dis':(d.multi&&UI.sel.includes(o.v)?'on':'pick')):'';s+=cardHTML(c,cls,o&&o.disabled?o.why:'');}
 H.innerHTML=s;H.classList.toggle('empty',!g.P[side].hand.length);
 H.querySelectorAll('.card').forEach(e=>e.onclick=()=>{const o=pick[e.dataset.c];if(!o||o.disabled||UI.busy)return;if(d.multi){toggleSel(o.v);return;}
  const os=d.opts.filter(x=>x.card===e.dataset.c&&!x.disabled);if(os.length===1)answer(os[0].v);else if(os.length>1){chooseAmong(os,'Carta');}});}
function renderDecision(){const g=UI.g,d=UI.dec;const D=$('#dec');D.innerHTML='';
 if(!d){D.append(el('div','pr',g.over?`<b>Fin de la partida.</b> ${g.over.reason}. Gana: <b>${g.over.winner?SIDENAME[g.over.winner]:'nadie'}</b>.`:''));return;}
 const who=el('div','who',`${isHuman(d.side)?'Tu decisión':(UI.cfg.net?'Rival (red)':'La IA piensa')} · ${SIDENAME[d.side]} (${NATNAME[g.P[d.side].nat]})`);if(isHuman(d.side)){const fb=el('button','faq','❓ FAQ');fb.title='Reglas que aplican a esta decisión (antes de ejecutar la acción)';fb.onclick=()=>faqOpen(d);fb.style.cssText='float:right;font-size:12px;padding:2px 10px;margin:-3px 0 0 8px;text-transform:none';who.append(fb);}D.append(who);
 D.append(el('div','pr',d.prompt));
 if(g.lastRoll){const r=g.lastRoll;D.append(el('div','lastroll',`Última tirada (${SIDENAME[r.side]}, ${r.why}): <span class="die">${r.w}</span><span class="die c">${r.c}</span> = ${r.sum}`));}
 if(!isHuman(d.side))return;
 if(d.revealHand){const h=el('div','');h.innerHTML=g.P[d.revealHand].hand.map(c=>cardHTML(c,'')).join('');h.style.display='flex';h.style.gap='6px';h.style.overflowX='auto';D.append(h);}
 const box=el('div',d.multi?'multi':'opts');
 if(d.multi){for(const o of d.opts){const lb=el('label','');const cb=el('input');cb.type='checkbox';cb.checked=UI.sel.includes(o.v);cb.onchange=()=>toggleSel(o.v);lb.append(cb,document.createTextNode(o.label));box.append(lb);}
  D.append(box);const ok=el('button','pri',`Confirmar (${UI.sel.length})`);const m=d.multi;ok.disabled=UI.sel.length<m.min||UI.sel.length>m.max;ok.onclick=()=>answer(UI.sel.slice());
  const all=el('button','','Todas');all.onclick=()=>{UI.sel=d.opts.slice(0,m.max).map(o=>o.v);render();};const none=el('button','','Ninguna');none.onclick=()=>{UI.sel=[];render();};
  const r=el('div','');r.style.cssText='display:flex;gap:6px;margin-top:8px;flex-wrap:wrap';r.append(ok,all,none);D.append(r);return;}
 const many=d.opts.filter(o=>o.hex&&!o.unit).length>8;
 const uopts=d.opts.filter(o=>o.unit&&!d.deploy&&!o.disabled&&!o.minor&&!o.card);const umode=uopts.length>=3&&!many;
 const minor=d.opts.filter(o=>o.minor);
 for(const o of d.opts){if(many&&o.hex&&!o.unit)continue;if(umode&&uopts.includes(o))continue;if(o.card&&d.kind==='main')continue;if(o.minor)continue;
  const b=el('button',/^(no|stop|end|pass|keep)$/.test(o.v)?'':'',o.label+(o.why?`<small>${o.why}</small>`:''));b.disabled=!!o.disabled;b.onclick=()=>answer(o.v);box.append(b);}
 if(minor.length){const det=document.createElement('details');det.className='rules';const sm=document.createElement('summary');sm.textContent='Otras acciones ('+minor.length+')';det.append(sm);for(const o of minor){const b=el('button','',o.label);b.onclick=()=>answer(o.v);det.append(b);}D.append(det);}
 if(d.kind==='main')D.append(el('div','m hintcard','Toca una carta de tu mano para jugarla como orden.'));
 if(umode){const hint=el('div','hintmap',`👆 Toca una de las <b>${uopts.length}</b> fichas resaltadas en el mapa`);D.append(hint);
  const det=document.createElement('details');det.className='rules ulist';const sm=document.createElement('summary');sm.textContent='O elige de la lista ('+uopts.length+')';det.append(sm);const lb=el('div','opts');for(const o of uopts){const b=el('button','',o.label+(o.why?`<small>${o.why}</small>`:''));b.onclick=()=>answer(o.v);b.onmouseenter=b.onfocus=()=>{const u=g.units[o.unit];if(u&&u.hex)UI.peek=u.hex;renderOverlay();};lb.append(b);}det.append(lb);D.append(det);}
 if(many)D.append(el('div','m',`Toca uno de los ${d.opts.filter(o=>o.hex).length} hexágonos resaltados en el mapa.`));
 if(d.deploy&&d.kind==='deploy'){const a=el('button','','Despliegue automático del resto');a.onclick=()=>autoDeploy();box.append(a);}

 {const bs=[...box.querySelectorAll('button:not(:disabled)')];if(bs.length&&bs.length<=4)bs[0].classList.add('pri');}
 D.append(box);}
function autoDeploy(){const g=UI.g;let d=UI.dec;const s=d.side;let n=0;while(d&&d.deploy&&d.side===s&&n<300){const a=AI.decide(g,d);d=g.step(a);n++;}UI.dec=d;save();loop();}
function renderPane(){const g=UI.g;const P=$('#pane');const tabs=$('#tabs');tabs.innerHTML='';
 for(const [k,l] of [['log','Registro'],['info','Escenario'],['rules','Reglas'],['help','Ayuda']]){const b=el('button',UI.tab===k?'on':'',l);b.onclick=()=>{UI.tab=k;renderPane();};tabs.append(b);}
 if(UI.tab==='log'){P.innerHTML='<div id="log">'+g.log.slice(-250).map(x=>`<div class="${x.c}">${x.t}</div>`).join('')+'</div>';P.scrollTop=P.scrollHeight;return;}
 if(UI.tab==='info'){const sc=g.sc;const me=UI.cfg.human.length===1?UI.cfg.human[0]:UI.viewSide;
  let s=`<div class="info"><h3>${sc.id}. ${sc.name}</h3><div class="m">${sc.date}</div><table>`;
  for(const x of ['A','L'])s+=`<tr><td><b>${SIDENAME[x]}</b></td><td>${NATNAME[g.P[x].nat]}, ${POSTES[g.P[x].posture]}, ${g.P[x].q==='Elite'?'élite':g.P[x].q==='Line'?'regulares':'novatos'}; ${g.P[x].orders} órdenes, descarte ${g.P[x].dl}, mano ${g.P[x].hs}; borde ${({T:'superior',B:'inferior',L:'izquierdo',R:'derecho'})[g.P[x].edge]}; radio: ${g.P[x].radio?esName(g.P[x].radio.k)+(g.P[x].radio.broken?' (inutilizada)':''):'no'}</td></tr>`;
  s+=`</table><h3>Objetivos</h3><div class="chits"><div class="m">Públicos:</div>${g.chits.open.map(c=>chitHTML(c)).join('')||'ninguno'}</div>`;
  if(isHuman(me))s+=`<div class="chits"><div class="m">Tus secretos (${SIDENAME[me]}):</div>${g.P[me].secret.map(c=>chitHTML(c)).join('')||'ninguno'}</div>`;
  if(g.gl)s+=`<div>Planeadores: ${Object.keys(g.gl).map(n=>`${n} en ${g.B.objHex[n]}: ${g.gl[n].rev?OBJCHITS[g.gl[n].chit].v+' PV':'sin examinar'}`).join(' · ')}</div>`;
  s+=`<div>Control: ${[1,2,3,4,5].map(n=>n+': '+(g.objCtl[n]?SIDENAME[g.objCtl[n]]:'—')).join(' · ')}</div>`;
  s+=`<h3>Refuerzos pendientes</h3><div>${Object.values(g.units).filter(u=>u.loc==='time').map(u=>`${esName(u.k)} (${SIDENAME[u.side]}, casilla ${u.slot})`).join(', ')||'ninguno'}</div>`;
  s+=`<h3>Reglas especiales</h3><ul class="notes">${(sc.notes||[]).map(n=>`<li>${n}</li>`).join('')}</ul>`;
  s+=helpSection(g,null);
  s+=`<h3>Bajas</h3><div>Eje: ${g.P.A.cas.map(id=>esName(g.units[id].k)).join(', ')||'—'}</div><div>Aliados: ${g.P.L.cas.map(id=>esName(g.units[id].k)).join(', ')||'—'}</div></div>`;
  P.innerHTML=s;return;}
 if(UI.tab==='rules'){rulesPane(P);return;}
 P.innerHTML=`<div class="info"><h3>Cómo jugar</h3><ul class="notes">
 <li>En tu turno, toca una carta de tu mano para dar esa orden, o «Pasar» para descartar. Las cartas grises no se pueden jugar ahora (el motivo aparece en la carta).</li>
 <li>Los hexágonos y fichas resaltados en dorado son las opciones válidas. Toca un hexágono vacío de opciones para ver su terreno y sus unidades.</li>
 <li>Ficha: moral arriba a la derecha; abajo potencia de fuego, alcance y movimiento (los valores recuadrados permiten ciertas acciones). Franja roja = dañada; S = suprimida; V = veterana. La ficha pequeña es su arma (PF·alcance).</li>
 <li>Las acciones (granadas, camuflaje, fuego de oportunidad…) se te ofrecen automáticamente cuando tienes la carta adecuada en el momento adecuado.</li>
 <li>Arrastra para mover el mapa; rueda o pellizco para el zoom. 👁 mide la línea de visión entre dos hexágonos.</li>
 <li>La partida se guarda sola en este navegador. «Deshacer» funciona mientras no se hayan revelado cartas nuevas.</li></ul></div>`;}
function chitHTML(c){const im=typeof OBJIMG!=='undefined'&&OBJIMG[c];return `<div class="chitrow">${im?`<img src="data:image/webp;base64,${im}" alt="">`:''}<span>${chitText(c)}</span></div>`;}
function chitText(c){const o=OBJCHITS[c];if(o.sd)return `${c}: controlar los 5 objetivos gana en la muerte súbita`;if(o.exit2)return `${c}: PV por salida dobles`;if(o.elim2)return `${c}: PV por eliminación dobles`;return `${c}: ${o.o==='all'?'cada objetivo':'objetivo '+o.o} = ${o.v} PV`;}
function learnSide(){const c=UI.cfg;return c&&c.level!=='easy'&&c.mode==='ai'&&c.human&&c.human.length===1?(c.human[0]==='A'?'L':'A'):null;}
function learnStart(){const g=UI.g,ai=learnSide();if(!ai||g.over||g._learned)return;AI.beginLearn(g.P[ai].posture!=='defend'?'att':'def');}
function learnEnd(){const g=UI.g,ai=learnSide();if(!ai||g._learned||!g.over)return;g._learned=1;const vp=g.vp(),marg=ai==='A'?vp:-vp;
 const sc=(g.over.winner===ai?1:0)+0.3*Math.max(-1,Math.min(1,marg/40));AI.endLearn(g.P[ai].posture!=='defend'?'att':'def',sc);}
function showEnd(){const g=UI.g;if(!g.over)return;learnEnd();const c=$('#cover');c.innerHTML='';c.style.display='flex';
 const w=g.over.winner;const me=UI.cfg.human.length===1?UI.cfg.human[0]:null;
 c.append(el('h2','',me?(w===me?'¡Victoria!':'Derrota'):`Gana ${SIDENAME[w]}`),el('div','',g.over.reason));
 const b=el('button','pri','Ver el mapa');b.onclick=()=>c.style.display='none';const n=el('button','','Nueva partida');n.onclick=()=>{localStorage.removeItem('cce_save');location.reload();};c.append(b,n);}
window.addEventListener('load',()=>{applyTheme();setupKeys();
 $('#tools').innerHTML='';const mk=(t,ti,f)=>{const b=el('button','',t);b.title=ti;b.onclick=e=>{e.stopPropagation();f(b);};b.onpointerdown=e=>e.stopPropagation();$('#tools').append(b);return b;};
 mk('+','Acercar',()=>{const r=$('#mapbox').getBoundingClientRect();zoomAt(r.width/2,r.height/2,1.25);});
 mk('−','Alejar',()=>{const r=$('#mapbox').getBoundingClientRect();zoomAt(r.width/2,r.height/2,0.8);});
 mk('⤢','Encajar mapa',()=>fitMap());
 mk('👁','Línea de visión',b=>{UI.losMode=!UI.losMode;UI.losA=null;b.classList.toggle('on',UI.losMode);toast(UI.losMode?'Línea de visión: toca dos hexágonos.':'Línea de visión desactivada.');render();});
 mk('↶','Deshacer',()=>undo());
 startScreen();});
