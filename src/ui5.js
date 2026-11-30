// ===== ui5: cámara guía en el turno de la IA y repetición (vídeo) del turno del rival =====
(function(){
const PORT=window.matchMedia('(orientation:portrait)');
if(SET.aicam===undefined)SET.aicam='norm'; // 'norm' | 'half' | 'off'
const mulOf=()=>SET.aicam==='half'?2:1;
// ---- cámara: encuadra una lista de hexágonos con transición suave ----
function camTo(hs,ms){hs=hs.filter(h=>{try{const p=hexScreen(h);return isFinite(p[0])&&isFinite(p[1]);}catch(e){return false;}});if(!hs.length)return;
 const box=$('#mapbox').getBoundingClientRect();if(box.width<50||box.height<50)return;const R=MAPGEO.dy*MAPGEO.sc;const P=hs.map(h=>hexScreen(h));
 const top=PORT.matches?10:34;const vis=()=>P.every(([x,y])=>{const sx=UI.px+x*UI.zoom,sy=UI.py+y*UI.zoom,m=R*UI.zoom*.8;return sx>m&&sx<box.width-m&&sy>m+top&&sy<box.height-m;});
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);const x0=Math.min(...xs)-R*1.6,x1=Math.max(...xs)+R*1.6,y0=Math.min(...ys)-R*1.6,y1=Math.max(...ys)+R*1.6;
 const zFit=Math.min(box.width/UI.W,box.height/UI.H);let z=Math.min(box.width/(x1-x0),(box.height-top)/(y1-y0));z=Math.max(zFit,Math.min(z,70/R,2.2));
 if(vis()&&Math.abs(z/UI.zoom-1)<.35&&R*UI.zoom>=26)return;
 const cx=(x0+x1)/2,cy=(y0+y1)/2;const b=$('#board');b.style.transition=SET.anim===false?'':`transform ${ms||500}ms ease`;
 UI.zoom=z;UI.px=box.width/2-cx*z;UI.py=box.height/2-cy*z+top/2;if(window.clampView)clampView();applyT();clearTimeout(UI._camT);UI._camT=setTimeout(()=>{b.style.transition='';},(ms||500)+60);}
window.camTo=camTo;
function logHexes(g,from){const hs={};for(const l of g.log.slice(from)){const t=String(l.t).replace(/<[^>]+>/g,'');for(const h of t.match(/\b[A-O]\d{1,2}\b/g)||[])if(ALLHEX.includes(h))hs[h]=1;}return Object.keys(hs);}
function changedHexes(a,b){const hs={};for(const id in b){if(a[id]===b[id])continue;if(b[id]&&b[id][0]!=='@')hs[b[id]]=1;if(a[id]&&a[id][0]!=='@')hs[a[id]]=1;}return Object.keys(hs);}
// ---- guía en el turno de la IA ----
const _an=answerNow;answerNow=function(a,fromAI){
 if(UI.replay&&fromAI){UI.replay.pend=1;return;}
 if(!fromAI||SET.aicam==='off'||UI.replay||!UI.g||(UI.cfg&&UI.cfg.speed===0))return _an.apply(this,arguments);
 const g=UI.g,s0=trailSnap(),n0=g.log.length;const r=_an.apply(this,arguments);
 try{if(UI.g===g){const hs=changedHexes(s0,trailSnap());const lh=logHexes(g,n0);const all=hs.length?hs.concat(lh.filter(h=>hs.some(x=>hexDist(x,h)<=4))):lh.slice(0,6);
  if(all.length){camTo(all,350*mulOf());for(const h of (hs.length?[hs[hs.length-1]]:[lh[0]]))if(h)fxPing(h,'sel');}}}catch(e){}
 return r;};
// el retraso de la IA se multiplica a x½
const _loop=loop;loop=function(){const c=UI.cfg;const sp=c&&c.speed;if(c&&sp&&!UI.replay&&SET.aicam==='half'){c.speed=sp*2;try{return _loop.apply(this,arguments);}finally{c.speed=sp;}}return _loop.apply(this,arguments);};
// ---- repetición del turno del rival ----
function frameDelay(){return 750*mulOf();}
function replayBar(){let b=document.getElementById('rplbar');if(!b){b=el('div','');b.id='rplbar';document.body.append(b);}return b;}
function shield(on){let s=document.getElementById('rplshield');if(on&&!s){s=el('div','');s.id='rplshield';$('#mapbox').append(s);}if(!on&&s)s.remove();}
window.replayTurn=function(T){const g0=UI.g;if(!g0||!T||T.a0===undefined||T.a1===undefined||T.a1<=T.a0){toast('Aún no hay un turno del rival que repetir.');return;}
 if(UI.replay){return;}
 const cfg=UI.cfg,ans=g0.answers.slice(0,T.a1);let ng,d;
 try{ng=new Game(cfg.scen,cfg.seed,gopts(cfg));d=ng.step();for(let i=0;i<T.a0&&d;i++)d=ng.step(ans[i]);}catch(e){toast('No se pudo reconstruir el turno.');return;}
 const keep={g:UI.g,dec:UI.dec,trail:UI.trail,prev:UI.prevPos,busy:UI.busy,px:UI.px,py:UI.py,zoom:UI.zoom};
 const R={i:T.a0,paused:false,stop:false,ng,d,keep};UI.replay=R;UI.g=ng;UI.dec=null;UI.trail=null;UI.prevPos=null;UI.busy=true;shield(true);
 const bar=replayBar();bar.innerHTML='';bar.style.display='flex';
 const t=el('span','');t.id='rpltxt';t.textContent=`▶ Repetición: turno del ${SIDENAME[T.side]}`;
 const pb=el('button','','⏸');pb.onclick=()=>{R.paused=!R.paused;pb.textContent=R.paused?'▶':'⏸';if(!R.paused)tick();};
 const sb=el('button','',SET.aicam==='half'?'×½':'×1');sb.title='Velocidad de la repetición';sb.onclick=()=>{SET.aicam=SET.aicam==='half'?'norm':'half';sb.textContent=SET.aicam==='half'?'×½':'×1';setSave();syncCamBtn();};
 const rb=el('button','','↺');rb.title='Reiniciar la repetición';rb.onclick=()=>{R.stop=true;end(true);setTimeout(()=>replayTurn(T),30);};
 const xb=el('button','pri','✕ Salir');xb.onclick=()=>{R.stop=true;end(false);};
 bar.append(t,pb,sb,rb,xb);
 function end(){R.stop=true;clearTimeout(R.tm);shield(false);bar.style.display='none';UI.replay=null;UI.g=keep.g;UI.dec=keep.dec;UI.trail=keep.trail;UI.prevPos=null;UI.busy=keep.busy;UI.px=keep.px;UI.py=keep.py;UI.zoom=keep.zoom;applyT();render();if(R.pend)setTimeout(()=>{if(!UI.replay&&UI.dec)loop();},50);}
 function tick(){if(R.stop||R.paused)return;
  if(R.i>=T.a1||!R.d){t.textContent='✔ Fin de la repetición';R.tm=setTimeout(()=>{if(!R.stop)end();},1400*mulOf());return;}
  const s0=trailSnap(),n0=ng.log.length;try{R.d=ng.step(ans[R.i]);}catch(e){end();return;}R.i++;
  const hs=changedHexes(s0,trailSnap());const lh=logHexes(ng,n0);const changed=hs.length||ng.log.length>n0;
  if(ng.log.length>n0){const last=ng.log[ng.log.length-1];t.textContent='▶ '+String(last.t).replace(/<[^>]+>/g,'').slice(0,90);}
  UI.g=ng;UI.dec=null;render();
  if(changed){const all=hs.length?hs.concat(lh.filter(h=>hs.some(x=>hexDist(x,h)<=4))):lh.slice(0,6);if(all.length){camTo(all,frameDelay()*.5);fxPing(all[all.length-1],'sel');}R.tm=setTimeout(tick,frameDelay());}
  else R.tm=setTimeout(tick,0);}
 UI.g=ng;render();tick();};
// botón ⏮: ofrece el vídeo además del resumen
const _rs=rivalShow;rivalShow=function(){const T=rivalTurnTrail();if(!T||(!T.ev.length&&!Object.keys(T.paths).length)){toast('Aún no hay una jugada previa del rival.');return;}
 const c=$('#cover');c.innerHTML='';c.style.display='flex';const b=el('div','box');b.append(el('h3','',`Turno anterior del rival (${SIDENAME[T.side]})`));
 const v=el('button','pri','▶ Ver como vídeo');v.onclick=()=>{c.style.display='none';replayTurn(T);};
 const r=el('button','','Resumen y recorrido');r.onclick=()=>{c.style.display='none';_rs();};
 const x=el('button','','Cerrar');x.onclick=()=>{c.style.display='none';};b.append(v,r,x);c.append(b);};
// botón de cámara
function syncCamBtn(){const b=document.getElementById('cambtn');if(!b)return;b.textContent=SET.aicam==='off'?'🎥✕':SET.aicam==='half'?'🎥½':'🎥1';b.classList.toggle('on',SET.aicam!=='off');}
window.addEventListener('load',()=>{const T=$('#tools');if(!T)return;const b=el('button','','');b.id='cambtn';b.title='Cámara que sigue a la IA: velocidad normal / mitad / apagada';b.onpointerdown=e=>e.stopPropagation();
 b.onclick=e=>{e.stopPropagation();SET.aicam=SET.aicam==='norm'?'half':SET.aicam==='half'?'off':'norm';setSave();syncCamBtn();toast('Cámara de la IA: '+(SET.aicam==='off'?'apagada':SET.aicam==='half'?'velocidad ½':'velocidad normal'));};T.append(b);syncCamBtn();});
// el tap en el mapa no actúa durante la repetición
const _tap=tapAt;tapAt=function(){if(UI.replay)return;return _tap.apply(this,arguments);};
})();
