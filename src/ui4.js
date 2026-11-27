// ===== ui4: altura del visor, enfoque del mapa, bandeja de mano, efectos y pasos del turno =====
(function(){
const root=document.documentElement;const emb=window.top!==window;if(emb)root.classList.add('emb');
function fitH(){let h=window.innerHeight;try{if(screen&&screen.height&&screen.height<h)h=screen.height;}catch(e){}root.style.setProperty('--gh',(h-(emb?48:0))+'px');}
fitH();addEventListener('resize',fitH);if(window.visualViewport)visualViewport.addEventListener('resize',fitH);
const PORT=window.matchMedia('(orientation:portrait)');

// ---- enfoque del mapa en la zona de acción ----
function actionHexes(){const d=UI.dec,g=UI.g;if(!d||!g||!isHuman(d.side))return [];const hs=new Set();
 for(const o of d.opts){if(o.disabled)continue;if(o.hex)hs.add(o.hex);else if(o.unit&&!d.deploy){const u=g.units[o.unit];if(u&&u.hex)hs.add(u.hex);}}
 if(d.hex)hs.add(d.hex);if(d.target)hs.add(d.target);return [...hs].filter(h=>{try{const p=hexScreen(h);return isFinite(p[0])&&isFinite(p[1]);}catch(e){return false;}});}
function focusAuto(force){if(SET.focus===false&&!force)return;const d=UI.dec,g=UI.g;if(!d||!g)return;if(d.kind==='main'||d.opts.some(o=>o.card))return;const key=g.answers.length+':'+d.kind;if(UI._fk===key&&!force)return;UI._fk=key;
 const hs=actionHexes();if(!hs.length||hs.length>80)return;const box=$('#mapbox').getBoundingClientRect();if(box.width<50||box.height<50)return;
 const R=MAPGEO.dy*MAPGEO.sc;const P=hs.map(h=>hexScreen(h));
 const vis=()=>P.every(([x,y])=>{const sx=UI.px+x*UI.zoom,sy=UI.py+y*UI.zoom,m=R*UI.zoom*.5;return sx>m&&sx<box.width-m&&sy>m+(PORT.matches?0:28)&&sy<box.height-m;});
 if(vis()&&R*UI.zoom>=34)return;
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);const x0=Math.min(...xs)-R,x1=Math.max(...xs)+R,y0=Math.min(...ys)-R,y1=Math.max(...ys)+R;
 const zFit=Math.min(box.width/UI.W,box.height/UI.H);let z=Math.min(box.width/(x1-x0),box.height/(y1-y0));z=Math.max(zFit,Math.min(z,90/R,2.5));
 if(vis()&&Math.abs(z/UI.zoom-1)<.08)return;
 const cx=(x0+x1)/2,cy=(y0+y1)/2;const b=$('#board');b.style.transition=SET.anim===false?'':'transform .4s ease';
 UI.zoom=z;UI.px=box.width/2-cx*z;UI.py=box.height/2-cy*z+(PORT.matches?0:12);clampView();applyT();setTimeout(()=>{b.style.transition='';},450);}
window.clampView=function(){const box=$('#mapbox').getBoundingClientRect();const mw=UI.W*UI.zoom,mh=UI.H*UI.zoom;
 UI.px=mw<=box.width?(box.width-mw)/2:Math.max(box.width-mw,Math.min(0,UI.px));UI.py=mh<=box.height?(box.height-mh)/2:Math.max(box.height-mh,Math.min(0,UI.py));};
window.focusAuto=focusAuto;

// ---- efectos en el mapa ----
function fxLayer(){let f=document.getElementById('fx');if(!f){f=document.createElementNS('http://www.w3.org/2000/svg','svg');f.id='fx';f.setAttribute('width',UI.W);f.setAttribute('height',UI.H);$('#board').append(f);}return f;}
function ping(hex,kind,glyph){if(SET.anim===false||!hex)return;let p;try{p=hexScreen(hex);}catch(e){return;}if(!p||!isFinite(p[0]))return;const R=MAPGEO.dy*MAPGEO.sc;const f=fxLayer();
 const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1]);c.setAttribute('r',R*.55);c.setAttribute('class','fxring '+(kind||'sel'));f.append(c);setTimeout(()=>c.remove(),900);
 if(glyph){const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('x',p[0]);t.setAttribute('y',p[1]);t.setAttribute('class','fxg');t.setAttribute('font-size',R*.8);t.textContent=glyph;f.append(t);setTimeout(()=>t.remove(),1100);}}
window.fxPing=ping;
function fxResults(){const g=UI.g;if(!g)return;const n=g.log.length;if(UI.fxN===undefined||UI.fxN>n||UI.fxG!==g){UI.fxN=n;UI.fxG=g;return;}
 if(n>UI.fxN){const nw=g.log.slice(UI.fxN);UI.fxN=n;const e=nw.find(x=>/elim/.test(x.c))||nw.find(x=>/brk/.test(x.c))||nw.find(x=>/big|good/.test(x.c));
  if(e&&g.lastHex&&g.lastHex.hex){const k=/elim/.test(e.c)?'elim':/brk/.test(e.c)?'brk':'good';ping(g.lastHex.hex,k,k==='elim'?'💀':k==='brk'?'🏳':'✨');}}}
const _an=answerNow;answerNow=function(a,fromAI){try{const d=UI.dec;if(d&&!fromAI&&!Array.isArray(a)){const o=d.opts.find(o=>o.v===a);if(o){const u=o.unit&&UI.g.units[o.unit];const h=o.hex||(u&&u.hex);if(h)ping(h,'sel');}}}catch(e){}return _an.apply(this,arguments);};

// ---- pasos del turno ----
statusBar=function(){const t=$('#top');if(!t||!UI.g)return;let s=$('#status');if(!s){s=el('div','');s.id='status';}t.append(s);
 const d=UI.dec,g=UI.g;if(!d){s.className='';s.textContent=g.over?`Fin: ${g.over.reason}`:'';return;}
 const hum=isHuman(d.side),k=d.kind;let step=-1;
 if(k==='main')step=0;else if(k==='activate'||k==='activateSub')step=1;else if(k==='discard'||k==='onPass'||k==='noq')step=3;else if(g.curOrder&&g.active)step=2;
 s.className=d.side+(hum?'':' ai');
 const who=`<span class="stw">${hum?'▸':'⏳'} ${SIDENAME[d.side]}${hum?'':(UI.cfg.net?' (red)':' (IA)')}</span>`;
 if(step<0){s.innerHTML=who+`<span class="stp">${k==='init'?'Iniciativa':'Preparación'}</span>`;return;}
 s.innerHTML=who+['Orden','Activar','Acción','Cierre'].map((n,i)=>`<span class="stp ${i<step?'done':i===step?'cur':''}"><i>${i+1}</i>${n}</span>`).join('');};

// ---- bandeja de la mano ----
function tab(){let b=document.getElementById('handtab');if(!b){b=document.createElement('button');b.id='handtab';const h=$('#hand');h.parentNode.insertBefore(b,h);}return b;}
renderHand=function(){const g=UI.g,d=UI.dec;const H=$('#hand');let side=UI.viewSide;if(!isHuman(side))side=UI.cfg.human[0];const tb=tab();
 if(!side){H.innerHTML='<div style="color:var(--mute)">Modo IA contra IA</div>';tb.style.display='none';return;}
 const pick={};if(d&&d.side===side&&isHuman(side))for(const o of d.opts)if(o.card)pick[o.card]=o;
 const hand=g.P[side].hand;const need=Object.keys(pick).length>0;const k=g.answers.length;
 const tray=PORT.matches;const open=!tray||(UI.hm&&UI.hm.k===k?UI.hm.open:need);
 H.classList.toggle('mini',tray&&!open);H.classList.toggle('empty',!hand.length);
 tb.textContent=`🂠 Mano ${SIDENAME[side]} · ${hand.length}${need?' · elige una carta':''}  ${open?'▾':'▴'}`;tb.className=need?'need':'';tb.style.display=tray&&hand.length?'':'none';
 tb.onclick=()=>{UI.hm={k:g.answers.length,open:!open};renderHand();setTimeout(()=>{if(window.fitMapSoft)fitMapSoft();},60);};
 let s='';
 if(tray&&!open){for(const c of hand){const C=CARDS[c],o=pick[c];const cls=o?(o.disabled?'dis':(d.multi&&UI.sel.includes(o.v)?'on':'pick')):'';s+=`<div class="mchip ${C.nat} ${cls}" data-c="${c}"><b>${ORDES[C.ord]}</b><small>${C.act==='none'?'—':ACTES[C.act]}</small></div>`;}}
 else{if(!tray)s+=`<div style="flex:0 0 auto;color:var(--mute);font-size:12px;writing-mode:vertical-rl;transform:rotate(180deg)">Mano ${SIDENAME[side]}</div>`;
  for(const c of hand){const o=pick[c];const cls=o?(o.disabled?'dis':(d.multi&&UI.sel.includes(o.v)?'on':'pick')):'';s+=cardHTML(c,cls,o&&o.disabled?o.why:'');}}
 H.innerHTML=s;
 H.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{const o=pick[e.dataset.c];if(!o||o.disabled||UI.busy)return;if(d.multi){toggleSel(o.v);return;}
  const os=d.opts.filter(x=>x.card===e.dataset.c&&!x.disabled);if(os.length===1)answer(os[0].v);else if(os.length>1){chooseAmong(os,'Carta');}});};

const _r=render;render=function(){UI.peek=null;_r();try{fxResults();focusAuto();}catch(e){console.error(e);}};
// al cambiar el espacio del mapa (bandeja abierta/cerrada) se vuelve a encajar el mapa solo si no se ha tocado
window.fitMapSoft=function(){};
const _ap=applyT;applyT=function(){UI.viewSet=!UI._fitting;_ap();};
const _fm=fitMap;fitMap=function(){UI._fitting=true;try{_fm();}finally{UI._fitting=false;}};
window.coverFit=function(){const box=$('#mapbox').getBoundingClientRect();const zW=Math.min(box.width/UI.W,box.height/UI.H);
 if(PORT.matches&&box.height>UI.H*zW*1.3){UI._fitting=true;const z=Math.min(box.height/UI.H,zW*1.5);UI.zoom=z;UI.px=(box.width-UI.W*z)/2;UI.py=(box.height-UI.H*z)/2;applyT();UI._fitting=false;}else fitMap();};
})();
