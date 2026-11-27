// ===== Interfaz 2: ajustes, partidas guardadas, tutorial, reglas, atajos, avisos, sonido =====
const SET=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('cce_set')||'{}')||{};}catch(e){}return Object.assign({theme:'auto',speed:0,notices:true,sound:false,tut:false,auto:true,confirm:false,trail:true,anim:true,cardart:true},o);})();
function setSave(){try{localStorage.setItem('cce_set',JSON.stringify(SET));}catch(e){}}
function applyTheme(){const r=document.documentElement;if(SET.theme==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',SET.theme);}
// ---- sonido ----
let _ac=null;
function sfx(k){if(!SET.sound)return;try{_ac=_ac||new (window.AudioContext||window.webkitAudioContext)();const t=_ac.currentTime;
 const tone=(f,d,w,v,s)=>{const o=_ac.createOscillator(),g=_ac.createGain();o.type=w||'sine';o.frequency.value=f;g.gain.setValueAtTime(v||0.05,t+(s||0));g.gain.exponentialRampToValueAtTime(0.0001,t+(s||0)+d);o.connect(g);g.connect(_ac.destination);o.start(t+(s||0));o.stop(t+(s||0)+d);};
 if(k==='tick')tone(660,0.07,'sine',0.03);
 else if(k==='dice'){tone(300,0.05,'square',0.03);tone(380,0.05,'square',0.03,0.07);}
 else if(k==='hit'){tone(130,0.25,'sawtooth',0.06);}
 else if(k==='turn'){tone(520,0.12,'sine',0.05);tone(780,0.16,'sine',0.05,0.12);}
 else if(k==='end'){tone(392,0.2,'triangle',0.06);tone(523,0.2,'triangle',0.06,0.2);tone(659,0.35,'triangle',0.06,0.4);}}catch(e){}}
// ---- partidas guardadas (ranuras) ----
function slotsLoad(){let a=[];try{a=JSON.parse(localStorage.getItem('cce_slots')||'[]')||[];}catch(e){}
 try{const l=localStorage.getItem('cce_save');if(l&&!localStorage.getItem('cce_slots_mig')){const sv=JSON.parse(l);if(sv&&sv.cfg){a.push({id:'s'+Date.now(),name:'Partida anterior',t:Date.now(),cfg:sv.cfg,answers:sv.answers});localStorage.setItem('cce_slots',JSON.stringify(a));}localStorage.setItem('cce_slots_mig','1');}}catch(e){}
 return a;}
function slotsWrite(a){try{localStorage.setItem('cce_slots',JSON.stringify(a));return true;}catch(e){return false;}}
function scName(cfg){return (cfg.rseed!==undefined||cfg.scen==='RSG')?'Aleatorio':((SCEN.find(x=>x.id===cfg.scen)||{}).name||'');}
function slotSave(name){if(!UI.g||!UI.cfg)return;const a=slotsLoad();let s=a.find(x=>x.id===UI.slot);
 if(!s){s={id:'s'+Date.now(),name:name||`Esc. ${UI.cfg.scen} · ${scName(UI.cfg)}`};a.push(s);UI.slot=s.id;}
 if(name)s.name=name;s.t=Date.now();s.cfg=UI.cfg;s.answers=UI.g.answers;s.over=!!UI.g.over;
 if(!slotsWrite(a)){/* cuota llena: quita las más antiguas terminadas */a.sort((x,y)=>y.t-x.t);while(a.length>3&&!slotsWrite(a))a.pop();}}
function slotDel(id){if(!id)return;slotsWrite(slotsLoad().filter(x=>x.id!==id));}
function saveAs(){const c=$('#cover');c.innerHTML='';c.style.display='flex';const b=el('div','box');b.append(el('h3','','Guardar con nombre'));
 const inp=el('input');inp.type='text';inp.value=(slotsLoad().find(x=>x.id===UI.slot)||{}).name||`Esc. ${UI.cfg.scen}`;inp.style.width='100%';b.append(inp);
 const r=el('div','row');const ok=el('button','pri','Guardar');ok.onclick=()=>{slotSave(inp.value.trim()||'Sin nombre');c.style.display='none';toast('Partida guardada.');};const x=el('button','','Cancelar');x.onclick=()=>c.style.display='none';r.append(ok,x);b.append(r);c.append(b);}
function encodeSave(sv){return btoa(unescape(encodeURIComponent(JSON.stringify({cfg:sv.cfg,answers:sv.answers}))));}
function startExtras(s,legacy){
 const IC=(i,t)=>`<span class="ic">${i}</span><span>${t}</span>`;
 const a=slotsLoad().sort((x,y)=>y.t-x.t);const last=a.find(x=>!x.over);
 if(last){const cb=el('button','pri bigcont');cb.innerHTML='<span>▶ Continuar partida</span><small></small>';cb.querySelector('small').textContent=last.name+' · '+last.answers.length+' decisiones';cb.onclick=()=>resume(Object.assign({id:last.id},last));s.append(cb);}
 const q=el('button','quick'+(last?'':' pri'));q.innerHTML=`<span class="qt">${last?'Nueva partida':'▶ Empieza aquí'}</span><b>1. En los bosques de Lipki</b><small>El escenario de iniciación: pocas fichas y reglas básicas</small>`;q.onclick=()=>UI.openSetup(1);s.append(q);
 const top=el('div','topbtns');const bs=el('button','');bs.innerHTML=IC('⚙','Ajustes');bs.onclick=settingsPanel;const bt=el('button','');bt.innerHTML=IC('❓','Tutorial');bt.onclick=()=>tutorial(0);
 const bi=el('button','');bi.innerHTML=IC('⇪','Importar');bi.onclick=()=>codeBox('Pega aquí el código de una partida exportada:','',true);const btr=el('button','');btr.innerHTML=IC('🧠','Entrenar IA');btr.onclick=trainPanel;top.append(bs,bt,bi,btr);s.append(top);
 if(a.length){const dt=document.createElement('details');dt.className='pack saved';dt.open=a.length<=3;const sm=document.createElement('summary');sm.innerHTML=`<span>Partidas guardadas</span><em>${a.length}</em>`;dt.append(sm);
  for(const sl of a){const r=el('div','slot');const d=new Date(sl.t);
   r.innerHTML=`<div class="nm"><b></b><small>${sl.over?'Terminada · ':''}${d.toLocaleDateString()} ${d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})} · ${sl.answers.length} decisiones</small></div>`;r.querySelector('b').textContent=sl.name;
   const go=el('button','pri',sl.over?'Ver':'Continuar');go.onclick=()=>resume(Object.assign({id:sl.id},sl));
   const ex=el('button','','Código');ex.onclick=()=>codeBox('Código de la partida. Cópialo y guárdalo:',encodeSave(sl),false);
   const del=el('button','dang','Borrar');let armed=false;del.onclick=()=>{if(!armed){armed=true;del.textContent='¿Seguro?';setTimeout(()=>{armed=false;del.textContent='Borrar';},3000);return;}slotDel(sl.id);startScreen();};
   r.append(go,ex,del);dt.append(r);}s.append(dt);}
 if(!SET.tut){s.append(el('div','hint','Primera vez: pulsa «Tutorial» para ver cómo se juega en un minuto.'));}}
// ---- ajustes ----
function settingsPanel(){const c=$('#cover');c.innerHTML='';c.style.display='flex';const b=el('div','box');b.append(el('h3','','Ajustes'));
 const seg=(opts,cur,set)=>{const d=el('span','seg');for(const [v,l] of opts){const x=el('button',String(v)===String(cur)?'on':'',l);x.onclick=()=>{set(v);setSave();settingsPanel();};d.append(x);}return d;};
 const row=(t,ctl)=>{const r=el('div','row');r.append(el('span','',t),ctl);b.append(r);};
 row('Tema: ',seg([['auto','Automático'],['light','Claro'],['dark','Oscuro']],SET.theme,v=>{SET.theme=v;applyTheme();}));
 row('Velocidad de la IA: ',seg([[0,'La de la partida'],[700,'Lenta'],[350,'Normal'],[80,'Rápida']],SET.speed,v=>{SET.speed=+v;if(UI.cfg&&v)UI.cfg.speed=+v;}));
 row('Avisos de jugadas del rival: ',seg([[1,'Sí'],[0,'No']],SET.notices?1:0,v=>{SET.notices=!!+v;}));
 row('Acciones sin elección (una sola opción) automáticas: ',seg([[1,'Sí'],[0,'No']],SET.auto?1:0,v=>{SET.auto=!!+v;}));
 row('Confirmar mis acciones antes de ejecutarlas: ',seg([[1,'Sí'],[0,'No']],SET.confirm?1:0,v=>{SET.confirm=!!+v;}));
 row('Resaltar las jugadas del rival: ',seg([[1,'Sí'],[0,'No']],SET.trail!==false?1:0,v=>{SET.trail=!!+v;if(UI.g)render();}));
 row('Información del hexágono: ',seg([['tap','Al tocar'],['dbl','Solo con doble toque']],SET.hexinfo==='dbl'?'dbl':'tap',v=>{SET.hexinfo=v;}));
 row('Cartas con los gráficos del módulo: ',seg([[1,'Sí'],[0,'Compactas (texto)']],SET.cardart!==false?1:0,v=>{SET.cardart=!!+v;}));
 row('Acercar el mapa a la zona de acción: ',seg([[1,'Sí'],[0,'No']],SET.focus!==false?1:0,v=>{SET.focus=!!+v;}));
 row('Animar el movimiento de fichas: ',seg([[1,'Sí'],[0,'No']],SET.anim!==false?1:0,v=>{SET.anim=!!+v;}));
 row('Sonido: ',seg([[1,'Sí'],[0,'No']],SET.sound?1:0,v=>{SET.sound=!!+v;if(SET.sound)sfx('turn');}));
 b.append(el('div','m','Atajos: U deshacer · +/− zoom · 0 encajar · L línea de visión · M menú · S ajustes · 1/2/3/4 pestañas · Esc cerrar.'));
 const r=el('div','row');const x=el('button','pri','Cerrar');x.onclick=()=>c.style.display='none';r.append(x);b.append(r);c.append(b);}
// ---- tutorial ----
const TUT=[
 ['Objetivo','Dos bandos (Eje y Aliados) se disputan cinco objetivos del mapa. Gana quien tenga más puntos de victoria (PV) al acabar el tiempo, o quien haga rendirse al rival por bajas. El marcador de PV está arriba.'],
 ['Tu mano de cartas','Abajo tienes tu mano. Cada carta es una orden (Mover, Fuego, Avanzar, Recuperar, Retirada, Artillería…). Toca una carta resaltada en dorado para jugarla; las grises no se pueden jugar ahora y la carta dice por qué.'],
 ['Activar unidades','Tras jugar una carta, elige a qué fichas aplica: toca las fichas o hexágonos resaltados en el mapa, o usa los botones del panel de decisión. El número de órdenes por turno depende del escenario.'],
 ['La ficha','Arriba a la derecha, la moral. Abajo: potencia de fuego, alcance y movimiento. Una franja roja indica unidad dañada, S suprimida y V veterana. La ficha pequeña es el arma que lleva.'],
 ['Tiradas y eventos','Los dados salen de las cartas del mazo: la tirada aparece en el panel («Última tirada»). Algunas cartas disparan eventos (francotirador, tiempo, encasquillado). El registro de la pestaña «Registro» lo cuenta todo.'],
 ['El mapa','Arrastra para moverte, pellizca o usa +/− para el zoom, ⤢ encaja el mapa. 👁 mide la línea de visión entre dos hexágonos. Toca un hexágono vacío para ver su terreno, cobertura y coste de movimiento.'],
 ['Deshacer y guardar','↶ deshace la última decisión mientras no se hayan revelado cartas nuevas. La partida se guarda sola; en el menú ☰ puedes ponerle nombre, exportar un código o abandonar. Pestaña «Reglas» = resumen siempre a mano.']];
function tutorial(i){const c=$('#cover');c.innerHTML='';c.style.display='flex';const b=el('div','box');const t=TUT[i];
 b.append(el('h3','',`${i+1}/${TUT.length} · ${t[0]}`),el('p','',t[1]));
 const dots=el('div','tutdots');TUT.forEach((_,k)=>dots.append(el('i',k===i?'on':'')));b.append(dots);
 const r=el('div','row');r.style.justifyContent='center';
 if(i>0){const p=el('button','','← Anterior');p.onclick=()=>tutorial(i-1);r.append(p);}
 if(i<TUT.length-1){const n=el('button','pri','Siguiente →');n.onclick=()=>tutorial(i+1);r.append(n);}
 const x=el('button',i===TUT.length-1?'pri':'',i===TUT.length-1?'¡A jugar!':'Saltar');x.onclick=()=>{c.style.display='none';SET.tut=true;setSave();};r.append(x);
 b.append(r);c.append(b);}
// ---- reglas en breve ----
const RULES=[
 ['Secuencia de turno','Se reparte hasta completar la mano. El bando con la iniciativa juega una orden (carta); luego el otro. Se puede descartar (pasar) hasta el límite de descarte del escenario. Al agotar el mazo se baraja y avanza el marcador de tiempo.'],
 ['Órdenes','Mover: las unidades activadas se desplazan pagando el coste del terreno. Avanzar: 1 hexágono, también hacia el enemigo. Fuego: ataque de las unidades activadas; tirada de dos dados contra la potencia de fuego más modificadores. Recuperar: reagrupa las unidades dañadas o suprimidas. Retirada: las unidades dañadas huyen. Artillería: concentra fuego sobre un hexágono con radio.'],
 ['Fuego y moral','Un ataque de fuego suma la potencia de fuego del grupo (la mayor + 1 por cada otra unidad), resta estorbos de la línea de visión y se resuelve con la tirada de dos dados y la cobertura del hexágono defensor. Las unidades afectadas comprueban moral: pueden quedar suprimidas, dañadas o eliminadas. Pulsa un hexágono para ver su cobertura.'],
 ['Mando','Los líderes dan su valor de mando a las unidades de su hexágono y pueden activar a otras unidades cercanas; su moral y mando aparecen en la ficha.'],
 ['Eventos y cartas','Cada carta trae una orden y, abajo, un evento. El evento solo se aplica cuando lo dispara la carta (icono en su esquina) o la tirada de dados. Los resultados de dado doble pueden activar francotirador, tiempo o encasquillado según el icono.'],
 ['Objetivos y victoria','Controlar un objetivo da sus PV si estás tú solo. Hay objetivos secretos que se revelan al final. Las salidas del mapa y las eliminaciones de líderes también puntúan según el escenario. Rendición: al llegar a la cifra de bajas indicada.'],
 ['Iniciativa','La carta de iniciativa permite repetir la tirada de un dado una vez por turno (la app te lo ofrece según tus ajustes).']];
function rulesHTML(){return '<div class="info rules"><h3>Reglas en breve</h3>'+RULES.map(([t,x])=>`<details><summary>${t}</summary><p>${x}</p></details>`).join('')+'<div class="m" style="margin-top:8px">Resumen orientativo; la regla completa es la del manual.</div></div>';}
// ---- barra de estado ----
function statusBar(){const t=$('#top');if(!t||!UI.g)return;let s=$('#status');if(!s){s=el('div','');s.id='status';}t.append(s);
 const d=UI.dec,g=UI.g;if(!d){s.className='';s.textContent=g.over?`Fin: ${g.over.reason}`:'';return;}
 const hum=isHuman(d.side);s.className=d.side+(hum?'':' ai');s.textContent=(hum?'▶ Tu decisión · ':'⏳ ')+SIDENAME[d.side]+': '+String(d.prompt).replace(/<[^>]+>/g,'');}
// ---- avisos del rival y sonidos ----
function notices(){const g=UI.g;if(!g)return;const n=g.log.length;if(UI.logN===undefined||UI.logN>n||UI.lastG!==g){UI.logN=n;UI.lastG=g;UI.lastRollK=null;return;}
 if(n>UI.logN){const nw=g.log.slice(UI.logN);UI.logN=n;const key=nw.find(x=>/elim|brk|big|vp|good/.test(x.c));
  if(key){sfx(/elim/.test(key.c)?'hit':'tick');if(SET.notices&&UI.dec&&!isHuman(UI.dec.side)||(SET.notices&&!UI.dec))toast(key.t.replace(/<[^>]+>/g,''));}
  else if(nw.some(x=>x.c==='roll'))sfx('dice');}
 const d=UI.dec;if(d&&isHuman(d.side)&&UI.lastTurnKey!==g.answers.length){UI.lastTurnKey=g.answers.length;if(d.kind==='main')sfx('turn');}
 if(g.over&&!UI._endSnd){UI._endSnd=1;sfx('end');}}
// ---- atajos ----
function setupKeys(){document.addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const c=$('#cover');const open=c&&c.style.display==='flex';const k=e.key;
 if(k==='Escape'){$('#game').classList.remove('sheet');if(open&&!UI.g?.over)c.style.display='none';else if($('#hexinfo'))$('#hexinfo').style.display='none';return;}
 if(open||!UI.g||$('#game').style.display==='none')return;
 const r=$('#mapbox').getBoundingClientRect();
 if(k==='u'||k==='U')undo();
 else if(k==='+'||k==='=')zoomAt(r.width/2,r.height/2,1.25);
 else if(k==='-'||k==='_')zoomAt(r.width/2,r.height/2,0.8);
 else if(k==='0'||k==='f'||k==='F')fitMap();
 else if(k==='l'||k==='L'){UI.losMode=!UI.losMode;UI.losA=null;toast(UI.losMode?'Línea de visión: toca dos hexágonos.':'Línea de visión desactivada.');render();}
 else if(k==='m'||k==='M')menu();
 else if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();const st=e.shiftKey?240:90;UI.px+=k==='ArrowLeft'?st:k==='ArrowRight'?-st:0;UI.py+=k==='ArrowUp'?st:k==='ArrowDown'?-st:0;applyT();}
 else if(k==='r'||k==='R')rivalShow();
 else if(k==='h'||k==='H'){const b=[...document.querySelectorAll('#tools button')].find(x=>/Ocultar/.test(x.title));b&&b.click();}
 else if(k==='q'||k==='Q'){const b=document.querySelector('#dec .faq');b&&b.click();}
 else if(k==='?'||k==='/')keysHelp();
 else if(k==='Enter'||k===' '){const b=document.querySelector('#dec .opts button.pri:not(:disabled),#dec .multi~div button.pri:not(:disabled)');if(b){e.preventDefault();b.click();}}
 else if(k==='s'||k==='S')settingsPanel();
 else if(k==='1'||k==='2'||k==='3'||k==='4'){UI.tab=['log','info','rules','help'][+k-1];renderPane();}});}
// tutorial automático la primera vez que se entra en una partida
// ---- extras: ocultar fichas, carta ampliada (doble toque / pulsación larga / clic derecho) ----
function bigCard(c){const v=$('#cover');v.innerHTML='';v.style.display='flex';const w=el('div','');w.innerHTML=cardHTML(c,'');if(w.querySelector('.art')){w.style.cssText='--ch:min(78vh,calc(90vw*1.4),620px)';}else w.style.cssText='transform:scale(2.4);margin:90px 0';v.append(w);const x=el('button','pri','Cerrar');x.onclick=()=>v.style.display='none';v.append(x);}
window.addEventListener('load',()=>{const T=$('#tools');const b=el('button','','◐');b.title='Ocultar/mostrar fichas';b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();UI.hide=!UI.hide;$('#ctrs').style.display=UI.hide?'none':'block';b.classList.toggle('on',UI.hide);};T.append(b);
 const H=$('#hand');let tm=null;const cardOf=e=>e.target.closest&&e.target.closest('.card');
 H.addEventListener('contextmenu',e=>{const c=cardOf(e);if(c){e.preventDefault();bigCard(c.dataset.c);}});
 H.addEventListener('dblclick',e=>{const c=cardOf(e);if(c)bigCard(c.dataset.c);});
 H.addEventListener('pointerdown',e=>{const c=cardOf(e);if(!c)return;tm=setTimeout(()=>{tm=null;H._lp=Date.now();bigCard(c.dataset.c);},550);});
 for(const ev of ['pointerup','pointermove','pointercancel'])H.addEventListener(ev,()=>{if(tm){clearTimeout(tm);tm=null;}});
 H.addEventListener('click',e=>{if(H._lp&&Date.now()-H._lp<400){e.stopImmediatePropagation();e.preventDefault();}},true);});
// ---- entrenamiento por autojuego (IA contra sí misma, en este dispositivo) ----
const TR={run:false,done:0,n:0,atk:0,def:0,skip:0,g:null,d:null,steps:0,seed:(Date.now()%100000)|0};
function trainPanel(){const c=$('#cover');c.innerHTML='';c.style.display='flex';const b=el('div','box');b.append(el('h3','','Entrenar la IA (autojuego)'));
 const info=el('div','m','La IA Difícil juega partidas contra sí misma con variaciones de sus parámetros y se queda con las que le van mejor. También aprende de tus partidas contra ella. Todo se guarda solo en este dispositivo. Mejora poco a poco: con 30–100 partidas ya se nota algo.');b.append(info);
 const st=el('div','row');st.id='trst';b.append(st);
 const r1=el('div','row');r1.append(el('span','','Partidas: '));let N=+(TR.n||30);
 const sg=el('span','seg');for(const v of [10,30,100,300]){const x=el('button',v===N?'on':'',String(v));x.onclick=()=>{N=v;TR.n=v;[...sg.children].forEach(y=>y.classList.toggle('on',y===x));};sg.append(x);}r1.append(sg);b.append(r1);
 const r=el('div','row');const go=el('button','pri','Empezar');go.id='trgo';go.onclick=()=>{if(TR.run){TR.run=false;return;}trainRun(N);};
 const rs=el('button','','Borrar lo aprendido');rs.onclick=()=>{TR.run=false;AI.resetLearn();trainUpd();};
 const x=el('button','','Cerrar');x.onclick=()=>{TR.run=false;trainEndAll();c.style.display='none';if($('#start').style.display!=='none')startScreen();};r.append(go,rs,x);b.append(r);c.append(b);trainUpd();}
function trainUpd(){const s=$('#trst');if(!s)return;const n=AI.learnInfo().n;const tot=TR.atk+TR.def;
 s.innerHTML=`<span>Aprendidas en total: <b>${n}</b></span>`+(TR.n&&(TR.run||TR.done)?`<span>· Esta tanda: ${TR.done}/${TR.n}${tot?` · atacante ${TR.atk} / defensor ${TR.def}`:''}${TR.skip?` · sin rol claro ${TR.skip}`:''}</span>`:'');
 const g=$('#trgo');if(g)g.textContent=TR.run?'Parar':'Empezar';}
function trainEndAll(){AI.abortLearn();AI.setLevel((UI.cfg&&UI.cfg.level)||'mid');TR.g=null;}
function trainRun(n){TR.run=true;TR.n=n;TR.done=0;TR.atk=0;TR.def=0;TR.skip=0;TR.g=null;trainUpd();setTimeout(trainTick,20);}
function trainTick(){if(!TR.run||$('#cover').style.display==='none'){TR.run=false;trainEndAll();trainUpd();return;}
 try{
 if(!TR.g){if(TR.done>=TR.n){TR.run=false;trainEndAll();trainUpd();toast('Entrenamiento terminado.');return;}
  const useR=Math.random()<0.5;let id;if(useR){TR.seed=(TR.seed*7+13)%100000;regRand({rseed:TR.seed});id='R'+TR.seed;}else id=SCEN[Math.floor(Math.random()*SCEN.length)].id;
  AI.setLevel('hard');AI.abortLearn();AI.beginLearn('att');AI.beginLearn('def');
  TR.g=new Game(id,(Math.random()*1e9)|0,{});TR.d=TR.g.step();TR.steps=0;}
 const g=TR.g;let k=0;while(TR.d&&k<250&&TR.steps<9000){TR.d=g.step(AI.decide(g,TR.d));k++;TR.steps++;}
 if(!TR.d||TR.steps>=9000){const pa=g.P.A.posture!=='defend',pl=g.P.L.posture!=='defend';
  if(!TR.d&&g.over&&pa!==pl){const a=pa?'A':'L';const vp=g.vp(),marg=a==='A'?vp:-vp;const w=g.over.winner;const m=Math.max(-1,Math.min(1,marg/40));
   AI.endLearn('att',(w===a?1:0)+0.3*m);AI.endLearn('def',(w&&w!==a?1:0)-0.3*m);if(w===a)TR.atk++;else TR.def++;}
  else TR.skip++;
  AI.abortLearn();TR.done++;TR.g=null;trainUpd();}
 }catch(e){TR.g=null;TR.done++;AI.abortLearn();}
 setTimeout(trainTick,0);}

// ---- acciones forzadas automáticas (una sola opción legal: no hay decisión del jugador) ----
function autoForced(d){if(!SET.auto||!d||!d.opts||UI.g.over)return false;const o=d.opts.filter(x=>!x.disabled);if(!o.length)return false;
 let a;if(d.multi){if(d.multi.min<o.length||d.multi.max<o.length)return false;a=o.map(x=>x.v);}else{if(o.length!==1)return false;a=o[0].v;}
 UI.busy=true;const g=UI.g;setTimeout(()=>{if(UI.g!==g||UI.dec!==d)return;UI._confirmed=false;answerNow(a,true);},Math.min((UI.cfg&&UI.cfg.speed)||0,120));return true;}
// ---- confirmación de acciones ----
function optLabels(d,a){const vs=Array.isArray(a)?a:[a];return vs.map(v=>{const o=d.opts.find(x=>x.v===v);return o?String(o.label).replace(/<[^>]+>/g,''):String(v);});}
function confirmAnswer(a){const d=UI.dec;if(d.multi){UI._confirmed=true;answer(a);return;}
 const c=$('#cover');c.innerHTML='';c.style.display='flex';const b=el('div','box');b.append(el('h3','','Confirmar acción'));
 b.append(el('div','m',String(d.prompt).replace(/<[^>]+>/g,'')));const p=el('p','','');p.style.fontWeight='700';p.textContent=optLabels(d,a).join(', ');b.append(p);
 const r=el('div','row');const ok=el('button','pri','Confirmar');ok.onclick=()=>{c.style.display='none';UI._confirmed=true;answer(a);};
 const no=el('button','','Cancelar');no.onclick=()=>{c.style.display='none';};r.append(ok,no);
 if(typeof faqOpen==='function'){const f=el('button','','❓ FAQ');f.onclick=()=>faqOpen(d,a);r.append(f);}
 b.append(r);c.append(b);}

function keysHelp(){const c=$('#cover');c.innerHTML='';c.style.display='flex';const b=el('div','box');b.append(el('h3','','Atajos de teclado'));
 const rows=[['+ / −','Acercar / alejar (también rueda del ratón)'],['0 o F','Encajar el mapa'],['Flechas','Desplazar el mapa (Mayús = más rápido)'],['Intro o Espacio','Pulsar el botón principal de la decisión'],['Q','FAQ de la decisión actual'],['R','Ver el último turno del rival'],['H','Ocultar / mostrar fichas'],['L','Línea de visión'],['U','Deshacer'],['1 2 3 4','Registro / Escenario / Reglas / Ayuda'],['M · S','Menú · Ajustes'],['Esc','Cerrar ventana'],['Clic derecho en carta','Ampliar la carta'],['Doble clic en hexágono','Desglosar las unidades']];
 const t=document.createElement('table');t.className='keys';for(const [a,d] of rows){const tr=document.createElement('tr');tr.innerHTML=`<td><kbd>${a}</kbd></td><td>${d}</td>`;t.append(tr);}b.append(t);
 const x=el('button','pri','Cerrar');x.onclick=()=>c.style.display='none';b.append(x);c.append(b);}
// información al pasar el ratón por un hexágono (escritorio)
window.addEventListener('load',()=>{const M=$('#mapbox');if(!M)return;const tip=el('div','');tip.id='hovtip';M.append(tip);let raf=0;
 M.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!UI.g||e.buttons)return;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const r=M.getBoundingClientRect();const x=(e.clientX-r.left-UI.px)/UI.zoom,y=(e.clientY-r.top-UI.py)/UI.zoom;const h=hexAt(x,y);if(!h){tip.style.display='none';return;}
  const g=UI.g,t=g.B.h[h];const n=g.at(h).length;tip.textContent=`${h} · ${TERES[t.t]||t.t}${t.road?' + carretera':''}${t.obj?' · objetivo '+t.obj:''} · cob. ${g.hexCover(h)}${n?' · '+n+' unid.':''}`;tip.style.display='block';});});
 M.addEventListener('pointerleave',()=>{tip.style.display='none';});});
