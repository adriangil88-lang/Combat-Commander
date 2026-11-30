// ===== Interfaz 3: reglamento completo consultable y botón FAQ contextual =====
let RULES_DB=null,_rulesP=null;
function rulesLoad(){if(RULES_DB)return Promise.resolve(RULES_DB);if(_rulesP)return _rulesP;
 _rulesP=(async()=>{try{if(typeof RULESZ==='undefined'||typeof DecompressionStream==='undefined')throw new Error('sin soporte');
  const bin=Uint8Array.from(atob(RULESZ),c=>c.charCodeAt(0));const st=new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'));
  RULES_DB=JSON.parse(await new Response(st).text());}catch(e){RULES_DB=[];RULES_DB.err=true;}return RULES_DB;})();return _rulesP;}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const ORDRULE={move:'O21',fire:'O20',advance:'O16',recover:'O22',rout:'O23',confuse:'O19','artillery request':'O18','artillery denied':'O17'};
const KINDRULES={main:['O14','O15','1.1','5'],activate:['O14','3.3'],activateSub:['O14','3.3.1'],moveSel:['O21','3.3'],moveGroup:['O21'],moveStep:['O21','8'],opfire:['A33','O20'],
 advSel:['O16'],advDest:['O16','O16.4'],fireTarget:['O20','10'],firePieces:['O20.3','11'],fireActs:['O20.3','A24'],defActs:['O20.3.3','A25','A29'],defOrder:['O20.3.3'],
 recOrder:['O22'],routWho:['O23'],routOrder:['O23'],retreat:['O23.3'],overstack:['8.2'],overDeploy:['8.2','A35'],init:['9'],discard:['O15','1.1'],
 sniper:['E72','13'],evUnit:[],evHex:[],lightwounds:['A36'],digin:['A32'],deploy:['2','4'],deployW:['11'],support:['11'],supportHex:['11'],lipki:['9']};
// nombre de carta (evento/acción) -> palabra clave del título de la regla
const NAMEKEY={'booby trap':'booby trap','rubble':'rubble','mission objective':'mission objective','strategic objective':'strategic objective','medic':'medic','kia':'kia','air support':'air support','shell shock':'shell shock','elan':'élan','breeze':'breeze','blaze':'blaze','field promotion':'field promotion','recon':'reconnaissance','deploy':'deploy','interdiction':'interdiction','sappers':'sappers','integrity':'battlefield integrity','suppressing fire':'suppressing fire','c and c':'command & control','interrogation':'interrogation','malfunction':'malfunction','walking wounded':'walking wounded','infiltration':'infiltration','reinforcements':'reinforcements','scrounge':'scrounge','harden':'battle harden','cower':'cower','pow':'prisoners','hero':'hero','fog':'fog of war','commissar':'commissar','trench':'entrench','white':'white phosphorus','dust':'dust','shellholes':'shellholes','assault fire':'assault fire','hand grenades':'hand grenades','spray fire':'spray fire','crossfire':'crossfire','conceal':'concealment','hidden unit':'hidden','hidden mines':'hidden','hidden trench':'hidden','hidden pillbox':'hidden','hidden wire':'hidden','dig in':'dig in','boresight':'bore sighting','sustain fire':'sustained fire','light wounds':'light wounds','smoke grenades':'smoke grenades','ambush':'ambush','no q':'no quarter','marksman':'marksmanship','demo':'demolitions'};
function nameId(n){const k=NAMEKEY[n];if(!k||!RULES_DB)return null;const e=RULES_DB.find(x=>/^[AE]\d+$/.test(x[0])&&x[1].toLowerCase().replace(/^\S+\s*/,'').startsWith(k));return e?e[0]:null;}
function faqIds(d,a){const ids=new Set(KINDRULES[d.kind]||[]);const v=Array.isArray(a)?a[0]:a;
 const card=(typeof v==='string'&&/^o:/.test(v))?CARDS[v.slice(2)]:null;
 if(card){if(ORDRULE[card.ord])ids.add(ORDRULE[card.ord]);const x=nameId(card.act),y=nameId(card.ev);if(x)ids.add(x);if(y)ids.add(y);}
 if(d.kind==='activate'||d.kind==='activateSub'){const m={move:'O21',fire:'O20',advance:'O16',opfire:'A33',arty:'O18'}[d.actKind];if(m)ids.add(m);}
 if(UI.g&&d.kind!=='main'&&UI.g.curOrder&&ORDRULE[UI.g.curOrder])ids.add(ORDRULE[UI.g.curOrder]);
 if(['evUnit','evHex','sniper','support','supportHex','lightwounds'].includes(d.kind)&&UI.g&&UI.g.lastEvent){const y=nameId(UI.g.lastEvent.ev);if(y)ids.add(y);}
 if(d.cards&&Array.isArray(d.cards))for(const c of d.cards){const cc=CARDS[c.card||c];if(cc){const x=nameId(cc.act);if(x)ids.add(x);}}
 return [...ids];}
function rulesFor(ids){const out=[];const seen=new Set();for(const [id,t] of RULES_DB){for(const x of ids){if(id===x||id.startsWith(x+'.')){if(!seen.has(id)){seen.add(id);out.push([id,t]);}}}}return out;}
function ruleHTML(id,t,open){return `<details${open?' open':''}><summary><b>${esc(id)}</b> ${esc(t.replace(/^\S+\s*/,'').slice(0,70))}…</summary><p>${esc(t)}</p></details>`;}
function faqOpen(d,a){const c=$('#cover');const prev=c.innerHTML;const prevDisp=c.style.display;c.innerHTML='';c.style.display='flex';const b=el('div','box faqbox');b.append(el('h3','','❓ FAQ: reglas que aplican'));
 const m=el('div','m',esc(String(d.prompt).replace(/<[^>]+>/g,'')));b.append(m);if(UI.g){const hs=helpSection(UI.g,d);if(hs){const hb=el('div','');hb.innerHTML=hs;b.append(hb);}}
 const body=el('div','');body.textContent='Cargando reglamento…';b.append(body);
 const r=el('div','row');const full=el('button','','Buscar en todo el reglamento');full.onclick=()=>{c.style.display='none';UI.tab='rules';renderPane();$('#game').classList.add('sheet');};
 const x=el('button','pri','Cerrar');x.onclick=()=>{c.style.display='none';};r.append(x,full);b.append(r);c.append(b);
 rulesLoad().then(db=>{if(db.err){body.textContent='No se pudo cargar el reglamento en este navegador.';return;}const rs=rulesFor(faqIds(d,a));
  body.innerHTML=rs.length?rs.slice(0,14).map((e,i)=>ruleHTML(e[0],e[1],i<2)).join(''):(UI.g&&helpSection(UI.g,d)?'':'<p>No hay una regla concreta asociada; usa el buscador del reglamento.</p>');});}
function rulesPane(P){P.innerHTML='';const w=el('div','info rules');w.append(el('h3','','Reglamento (texto original, inglés)'));
 const inp=el('input');inp.type='search';inp.placeholder='Buscar: Ambush, Cover, O20.3, melee…';inp.style.cssText='width:100%;margin:6px 0';w.append(inp);
 if(UI.g){const hs=helpSection(UI.g,null);if(hs){const hb=el('div','');hb.innerHTML=hs;w.append(hb);}}
 const list=el('div','');w.append(list);
 const sm=el('details','');sm.innerHTML='<summary>Resumen en español</summary>'+rulesHTML();w.append(sm);P.append(w);
 const show=q=>{rulesLoad().then(db=>{if(db.err){list.textContent='No se pudo cargar el reglamento en este navegador.';return;}
  q=q.trim().toLowerCase();let rs;if(!q){const tops=db.filter(e=>/^([OAETF]?\d+)$/.test(e[0]));rs=tops;}
  else rs=db.filter(e=>e[0].toLowerCase()===q||e[0].toLowerCase().startsWith(q+'.')||e[1].toLowerCase().includes(q));
  list.innerHTML=(rs.length?rs.slice(0,60).map(e=>ruleHTML(e[0],e[1],rs.length<4)).join(''):'<p>Sin resultados.</p>')+(rs.length>60?`<div class="m">${rs.length-60} más: afina la búsqueda.</div>`:'');});};
 let tm=null;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>show(inp.value),180);};show('');}
// ---- jugadas del rival: rastro (ruta, fichas y hexágonos tocados, acciones) ----
function trailSnap(){const m={};for(const u of Object.values(UI.g.units))m[u.id]=u.loc==='map'?u.hex:'@'+u.loc;return m;}
function trailPre(fromAI){const g=UI.g,d=UI.dec;if(!g)return null;
 if(!d)return null;
 if(isHuman(d.side)){if(!fromAI)UI.trail=null;return null;}
 const watch=UI.cfg&&UI.cfg.human&&UI.cfg.human.length===0;
 if(!watch&&g.active===d.side&&(!UI.rt||UI.rt.turn!==g.turnNo||UI.rt.side!==d.side)){if(UI.rt&&UI.rt.side===d.side&&false)0;else{if(UI.rt)UI.rtPrev=UI.rt;UI.rt={paths:{},dead:{},hexes:{},ev:[],turn:g.turnNo,side:d.side,a0:g.answers.length,a1:g.answers.length};}}
 if(!UI.trail||(watch&&d.kind==='main'))UI.trail={paths:{},dead:{},hexes:{},ev:[],n0:g.log.length,side:d.side};
 return {snap:trailSnap(),n:g.log.length};}
function trailMerge(T,tp,now,g){
 for(const id in now){const a=tp.snap[id],b=now[id];if(a===b)continue;
  if(a&&b&&a[0]!=='@'&&b[0]!=='@'){(T.paths[id]=T.paths[id]||[a]).push(b);T.hexes[a]=1;T.hexes[b]=1;}
  else if(a&&a[0]!=='@'&&b&&b[0]==='@'){T.dead[id]=a;T.hexes[a]=1;}
  else if(b&&b[0]!=='@'){(T.paths[id]=T.paths[id]||[b]);T.hexes[b]=1;}}
 for(const l of g.log.slice(tp.n)){const t=String(l.t).replace(/<[^>]+>/g,'');T.ev.push({c:l.c,t});if(/fire|elim|brk|vp/.test(l.c))for(const h of t.match(/\b[A-O]\d{1,2}\b/g)||[])if(ALLHEX.includes(h))T.hexes[h]=1;}}
function trailPost(tp){if(!tp)return;const g=UI.g,now=trailSnap();
 if(UI.trail)trailMerge(UI.trail,tp,now,g);
 const rt=UI.rt;if(rt&&rt.turn===g.turnNo&&g.active===rt.side){trailMerge(rt,tp,now,g);rt.a1=g.answers.length;}}
function rivalTurnTrail(){ // jugadas del rival en el turno anterior completo
 const g=UI.g;if(!g||!UI.cfg||UI.cfg.human.length!==1)return null;const me=UI.cfg.human[0];
 if(g.active!==me)return UI.rt&&UI.rt.side!==me?UI.rt:null;return UI.rt&&UI.rt.side!==me?UI.rt:(UI.rtPrev||null);}
function rivalShow(){const T=rivalTurnTrail();if(!T||(!T.ev.length&&!Object.keys(T.paths).length)){toast('Aún no hay una jugada previa del rival.');return;}
 UI.trail={paths:T.paths,dead:T.dead,hexes:T.hexes,ev:T.ev,n0:0,side:T.side};UI.dec&&render();
 const c=$('#cover');c.innerHTML='';c.style.display='flex';const b=el('div','box faqbox');b.append(el('h3','',`Turno anterior del rival (${SIDENAME[T.side]}, turno ${T.turn})`));
 const ev=T.ev.filter(e=>/move|fire|elim|brk|vp|good|act|obj|big|turn|rally|melee|cc|ev/.test(e.c)||true);
 const body=el('div','');for(const e of ev){const d=el('div','');d.textContent=e.t;body.append(d);}if(!ev.length)body.textContent='Sin sucesos registrados.';b.append(body);
 b.append(el('div','m','El recorrido, las casillas afectadas y las bajas (✖) quedan resaltados en el mapa hasta tu próxima acción.'));
 const x=el('button','pri','Ver en el mapa');x.onclick=()=>{c.style.display='none';};b.append(x);c.append(b);}
function trailHas(id){return !!(SET.trail!==false&&UI.trail&&UI.trail.paths[id]);}
function trailSVG(){const T=UI.trail;if(SET.trail===false||!T)return '';let s='<defs><marker id="arw" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#ffd34d"/></marker></defs>';
 for(const h in T.hexes)s+=`<polygon class="hextrl" points="${hexPoly(h)}"/>`;
 for(const id in T.paths){const p=T.paths[id];if(p.length<2)continue;const pts=p.map(h=>hexScreen(h).map(v=>v.toFixed(1)).join(',')).join(' ');s+=`<polyline class="trlpath" points="${pts}" marker-end="url(#arw)"/>`;}
 for(const id in T.dead){const [x,y]=hexScreen(T.dead[id]);s+=`<text class="trlx" x="${x}" y="${y}" text-anchor="middle">✖</text>`;}
 return s;}
function trailPanel(){const T=UI.trail;const D=$('#dec');if(SET.trail===false||!T||!T.ev.length||!D)return;
 const keep=T.ev.filter(e=>/move|fire|elim|brk|vp|good|act|obj|big/.test(e.c)).slice(-8);if(!keep.length)return;
 const det=document.createElement('details');det.className='trlbox';const sm=document.createElement('summary');sm.textContent=`Jugada del rival (${SIDENAME[T.side]}): ${keep.length} hechos`;det.append(sm);
 for(const e of keep){const d=el('div','');d.textContent=e.t;det.append(d);}D.prepend(det);}
// ---- animación: las fichas se deslizan a su nueva posición ----
function animateCounters(NP){const prev=UI.prevPos||{};UI.prevPos=NP;if(SET.anim===false)return;const L=$('#ctrs');if(!L||!L.animate)return;
 const dur=Math.max(60,Math.min(320,((UI.cfg&&UI.cfg.speed)||350)*0.8));
 for(const id in NP){const o=prev[id];if(!o)continue;const dx=o[0]-NP[id][0],dy=o[1]-NP[id][1];if(Math.hypot(dx,dy)<8)continue;
  const w=L.querySelector(`.ctr[data-u="${id}"]`);const e=w&&w.parentElement;if(!e)continue;
  e.style.zIndex=5;const an=e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{duration:dur,easing:'ease-out'});an.onfinish=()=>{e.style.zIndex='';};}}

// ---- horizontal: desplegable de acciones y mano ----
const LAND=window.matchMedia('(orientation:landscape) and (max-height:560px)');
function landAuto(){const G=$('#game');if(!G)return;if(!LAND.matches){G.classList.remove('dopen','hhide');return;}
 const d=UI.dec;const need=d&&isHuman(d.side)&&d.opts&&d.opts.some(o=>!o.hex&&!o.unit&&!o.disabled&&!o.card);
 const key=UI.g?UI.g.answers.length:0;if(UI.drKey!==key){UI.drKey=key;UI.drManual=false;}
 if(!UI.drManual){if(need)G.classList.add('dopen');else G.classList.remove('dopen');}
 const b=$('#drbtn');if(b){b.classList.toggle('pulse',!!(d&&isHuman(d.side)));}}
window.addEventListener('load',()=>{const T=$('#tools');if(!T)return;
 const mk=(id,t,f,ttl)=>{const b=el('button','',t);b.id=id;b.title=ttl;b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();f();};T.append(b);};
 mk('drbtn','☰▾',()=>{const G=$('#game');UI.drManual=true;G.classList.toggle('dopen');},'Acciones y registro');
 mk('rivbtn','⏮',()=>rivalShow(),'Ver lo que hizo el rival en su turno anterior');
 mk('keybtn','⌨',()=>keysHelp(),'Atajos de teclado (?)');
 mk('handbtn','🂠',()=>{$('#game').classList.toggle('hhide');},'Mostrar/ocultar la mano');
 const f=()=>{if(UI.g)renderTop();landAuto();setTimeout(()=>{if(typeof fitMap==='function'&&UI.g)fitMap();},120);};
 (LAND.addEventListener?LAND.addEventListener('change',f):LAND.addListener(f));window.addEventListener('orientationchange',f);
 const r0=window.render;});

// ---------------- Red WebRTC (conexión directa entre navegadores) ----------------
const NET={pc:null,ch:null,q:[],open:false};
function netEnc(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o))));}
function netDec(s){return JSON.parse(decodeURIComponent(escape(atob(s.replace(/\s+/g,'')))));}
function netPC(){const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});NET.pc=pc;NET.open=false;NET.q=[];return pc;}
function netGather(pc){return new Promise(res=>{if(pc.iceGatheringState==='complete')return res();const f=()=>{if(pc.iceGatheringState==='complete'){pc.removeEventListener('icegatheringstatechange',f);res();}};pc.addEventListener('icegatheringstatechange',f);setTimeout(res,6000);});}
function netWire(ch,onHello){NET.ch=ch;
 ch.onopen=()=>{NET.open=true;if(NET.onopen)NET.onopen();};
 ch.onclose=()=>{NET.open=false;if(UI.g&&UI.cfg&&UI.cfg.net)toast('Conexión con el rival perdida.');};
 ch.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}
  if(m.t==='hello'){if(onHello)onHello(m.cfg);}
  else if(m.t==='ans'){NET.q.push(m);netPump();}};}
function netSend(o){if(NET.ch&&NET.open)try{NET.ch.send(JSON.stringify(o));}catch(e){}}
function netPump(){const g=UI.g,d=UI.dec;if(!g||!d||!UI.cfg||!UI.cfg.net||isHuman(d.side))return;
 const i=NET.q.findIndex(m=>m.n===g.answers.length);if(i<0)return;const m=NET.q.splice(i,1)[0];answer(m.a,true);}
function netStartGame(cfg){newGame(cfg);}
function netPanel(sc,base,box){ // base: función que da cfg común; box: contenedor
 box.innerHTML='';const hint=el('div','note','Conexión directa entre dos navegadores (WebRTC), sin servidor propio. Se intercambia una vez un código por mensaje/WhatsApp y después se juega en tiempo real. Para jugar por Internet se usa un servidor STUN público solo para localizar la conexión.');box.append(hint);
 const mk=(t)=>{const a=document.createElement('textarea');a.rows=4;a.style.cssText='width:100%;font-size:11px';a.placeholder=t;return a;};
 const st=el('div','note','');const stat=t=>st.textContent=t;
 const hb=el('button','','Crear partida (anfitrión)'),gb=el('button','','Unirme con un código');box.append(el('div','row'));box.lastChild.append(hb,gb);box.append(st);
 hb.onclick=async()=>{
  const cfg=base();cfg.net=true;cfg.human=[cfg.mySide];const other=cfg.mySide==='A'?'L':'A';
  const pc=netPC();const ch=pc.createDataChannel('cce');
  netWire(ch);NET.onopen=()=>{netSend({t:'hello',cfg:Object.assign({},cfg,{human:[other],mySide:other})});netStartGame(cfg);};
  stat('Generando código…');await pc.setLocalDescription(await pc.createOffer());await netGather(pc);
  const out=mk('');out.readOnly=true;out.value=netEnc({s:pc.localDescription.sdp,t:'o'});
  const cp=el('button','','Copiar código');cp.onclick=()=>{out.select();try{navigator.clipboard.writeText(out.value);}catch(e){}toast('Código copiado');};
  const inp=mk('Pega aquí el código de respuesta del otro jugador');const go=el('button','pri','Conectar');
  go.onclick=async()=>{try{const m=netDec(inp.value);await pc.setRemoteDescription({type:'answer',sdp:m.s});stat('Conectando…');}catch(e){stat('Código no válido.');}};
  box.append(el('div','m','1) Envía este código al otro jugador:'),out,cp,el('div','m','2) Pega su código de respuesta:'),inp,go);stat('Esperando al otro jugador…');};
 gb.onclick=()=>{box.innerHTML='';box.append(hint);const inp=mk('Pega aquí el código del anfitrión');const go=el('button','pri','Generar respuesta');box.append(inp,go,st);
  go.onclick=async()=>{try{const m=netDec(inp.value);const pc=netPC();pc.ondatachannel=e=>{netWire(e.channel,cfg=>{cfg.net=true;netStartGame(cfg);});};
   await pc.setRemoteDescription({type:'offer',sdp:m.s});await pc.setLocalDescription(await pc.createAnswer());stat('Generando respuesta…');await netGather(pc);
   const out=mk('');out.readOnly=true;out.value=netEnc({s:pc.localDescription.sdp,t:'a'});const cp=el('button','','Copiar respuesta');cp.onclick=()=>{out.select();try{navigator.clipboard.writeText(out.value);}catch(e){}toast('Copiado');};
   box.append(el('div','m','Envía esta respuesta al anfitrión; la partida empezará sola al conectar:'),out,cp);stat('Esperando al anfitrión…');}catch(e){stat('Código no válido.');}};};
}

// ---------------- Mejoras de la auditoría de UI ----------------
function scFilter(host,holder){const bar=el('div','scfilter');const q=document.createElement('input');q.type='search';q.placeholder='Buscar por nombre, lugar o año';q.setAttribute('aria-label','Buscar escenario');
 const nats=[...new Set(SCEN.flatMap(x=>[x.nat.A,x.nat.L]))].map(n=>NATNAME[n]).filter(Boolean);const sel=document.createElement('select');sel.setAttribute('aria-label','Filtrar por nación');
 sel.innerHTML='<option value="">Todas las naciones</option>'+[...new Set(nats)].sort().map(n=>`<option>${n}</option>`).join('');bar.append(q,sel);host.append(bar);
 const msg=el('div','nores','Ningún escenario coincide.');msg.style.display='none';holder.before(msg);
 const run=()=>{const t=q.value.trim().toLowerCase(),n=sel.value;let total=0;
  for(const d of holder.querySelectorAll('details.pack')){let any=0;for(const k of d.querySelectorAll('.sc')){const txt=k.textContent.toLowerCase();const flags=[...k.querySelectorAll('.flags span')].map(x=>x.textContent);const ok=(!t||txt.includes(t))&&(!n||flags.includes(n));k.style.display=ok?'':'none';if(ok)any++;}
   d.style.display=any?'':'none';d.open=(t||n)?!!any:d.dataset.def==='1';total+=any;}
  msg.style.display=total?'none':'block';};q.oninput=run;sel.onchange=run;}
// menú de herramientas desplegable (botón flotante) con etiquetas
window.addEventListener('load',()=>setTimeout(()=>{const T=$('#tools'),M=$('#mapbox');if(!T||!M||$('#toolfab'))return;
 const fab=el('button','','⚙');fab.id='toolfab';fab.title='Herramientas del mapa';fab.setAttribute('aria-label','Herramientas del mapa');fab.onpointerdown=e=>e.stopPropagation();
 fab.onclick=e=>{e.stopPropagation();M.classList.toggle('toolsopen');fab.textContent=M.classList.contains('toolsopen')?'✕':'⚙';};M.append(fab);
 const sb=el('button','','📖');sb.id='sheetbtn';sb.title='Registro, escenario y reglas';sb.onclick=e=>{e.stopPropagation();$('#game').classList.toggle('sheet');};T.append(sb);
 M.addEventListener('pointerdown',()=>$('#game').classList.remove('sheet'),true);
 const label=()=>{for(const b of T.querySelectorAll('button')){if(!b.querySelector('.lb')){const l=document.createElement('span');l.className='lb';l.textContent=b.title||'';b.append(l);b.setAttribute('aria-label',b.title||'');
   const keep=/Acercar|Alejar/.test(b.title);const f=b.onclick;b.onclick=e=>{f&&f.call(b,e);if(!keep){M.classList.remove('toolsopen');fab.textContent='⚙';}};}}};label();
 new MutationObserver(label).observe(T,{childList:true});},50));
// reajuste del mapa cuando cambia el tamaño de su contenedor (giro, teclado, mano, otro tamaño de pantalla)
window.addEventListener('load',()=>{const M=$('#mapbox');if(!M||!window.ResizeObserver)return;let w0=0,h0=0,t=null;
 new ResizeObserver(()=>{const r=M.getBoundingClientRect();if(Math.abs(r.width-w0)<6&&Math.abs(r.height-h0)<6)return;const dw=Math.abs(r.width-w0),ow=w0,oh=h0;w0=r.width;h0=r.height;clearTimeout(t);t=setTimeout(()=>{if(UI.g&&UI.W&&$('#game').style.display!=='none'){if(UI.viewSet&&dw<40){if(ow&&oh){UI.px+=(r.width-ow)/2;UI.py+=(r.height-oh)/2;if(window.clampView)clampView();applyT();}if(window.focusAuto)focusAuto(true);}else (window.coverFit||fitMap)();}},80);}).observe(M);});

// cerrar la info del hexágono tocando fuera, arrastrando el mapa o con Esc
window.addEventListener('load',()=>{const M=$('#mapbox');if(!M)return;M.addEventListener('pointerdown',e=>{const p=$('#hexinfo');if(p&&getComputedStyle(p).display!=='none'&&!p.contains(e.target)){p.style.display='none';UI._swallow=true;setTimeout(()=>{UI._swallow=false;},600);}},true);});
