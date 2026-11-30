// ===== ui6: visor de documentos PDF (reglas, hojas de ayuda, escenarios) con desplegable y buscador =====
(function(){
const BASE='pdf/';let IDX=null,PDFJS=null,cur=null,state={q:'',hits:[],hi:-1,scale:1,all:false};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const web=/^https?:/.test(location.protocol);
async function loadIdx(){if(IDX)return IDX;const r=await fetch(BASE+'index.json');IDX=(await r.json()).docs;IDX.forEach(d=>d.n=d.text.map(norm));return IDX;}
async function loadLib(){if(PDFJS)return PDFJS;PDFJS=await import(new URL(BASE+'lib/pdf.min.mjs',location.href).href);PDFJS.GlobalWorkerOptions.workerSrc=new URL(BASE+'lib/pdf.worker.min.mjs',location.href).href;return PDFJS;}
let root=null;
function build(){root=el('div','');root.id='pdfv';root.innerHTML=`<div class="pv-bar"><button class="pv-x" title="Cerrar">✕</button><select class="pv-sel" aria-label="Documento"></select>
<div class="pv-sr"><input class="pv-q" type="search" placeholder="Buscar palabra…" autocomplete="off"><button class="pv-prev" title="Anterior">▲</button><button class="pv-next" title="Siguiente">▼</button><span class="pv-cnt"></span></div>
<div class="pv-nav"><button class="pv-pm" title="Página anterior">‹</button><input class="pv-pg" type="number" min="1" inputmode="numeric"><span class="pv-pt"></span><button class="pv-pp" title="Página siguiente">›</button>
<button class="pv-zm" title="Alejar">−</button><button class="pv-zp" title="Acercar">+</button><label class="pv-all"><input type="checkbox"> todos</label></div></div>
<div class="pv-res" hidden></div><div class="pv-body"><div class="pv-pages"></div><div class="pv-msg"></div></div>`;document.body.append(root);
 const q=s=>root.querySelector(s);
 q('.pv-x').onclick=close;
 q('.pv-sel').onchange=e=>openDoc(e.target.value,1);
 q('.pv-q').oninput=e=>{clearTimeout(build.t);build.t=setTimeout(()=>doSearch(e.target.value),180);};
 q('.pv-q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();step(e.shiftKey?-1:1);}};
 q('.pv-cnt').onclick=()=>{const R=Q('.pv-res');R.hidden=!R.hidden;};q('.pv-next').onclick=()=>step(1);q('.pv-prev').onclick=()=>step(-1);
 q('.pv-pm').onclick=()=>goPage(cur.page-1);q('.pv-pp').onclick=()=>goPage(cur.page+1);
 q('.pv-pg').onchange=e=>goPage(+e.target.value||1);
 q('.pv-zp').onclick=()=>zoom(1.25);q('.pv-zm').onclick=()=>zoom(0.8);
 q('.pv-all input').onchange=e=>{state.all=e.target.checked;doSearch(q('.pv-q').value);};
 document.addEventListener('keydown',e=>{if(root.style.display==='flex'&&e.key==='Escape')close();});
 q('.pv-body').addEventListener('scroll',()=>{clearTimeout(build.s);build.s=setTimeout(onScroll,80);});
 // pellizco para zoom
 const pts=new Map();let d0=0,s0=1;const B=q('.pv-body');
 B.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);s0=state.scale;}});
 B.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2&&d0){const[a,b]=[...pts.values()];const f=Math.hypot(a[0]-b[0],a[1]-b[1])/d0;state._pz=s0*f;B.style.setProperty('--pz',f);}});
 const end=e=>{pts.delete(e.pointerId);if(pts.size<2&&d0){d0=0;B.style.removeProperty('--pz');if(state._pz){setScale(state._pz);state._pz=0;}}};
 B.addEventListener('pointerup',end);B.addEventListener('pointercancel',end);
 return root;}
const Q=s=>root.querySelector(s);
function msg(t){Q('.pv-msg').textContent=t||'';Q('.pv-msg').style.display=t?'block':'none';}
async function open(docId,page,query){
 if(!root)build();root.style.display='flex';document.body.classList.add('pv-open');
 msg('Cargando…');
 try{await loadIdx();}catch(e){msg(web?'No se pudo cargar el índice de documentos (¿sin conexión y aún no descargado?).':'Los documentos PDF solo están disponibles en la versión web del juego (https://adriangil88-lang.github.io/Combat-Commander/). Este archivo suelto no los incluye por su tamaño (≈90 MB).');return;}
 const sel=Q('.pv-sel');if(!sel.options.length){let g='',og=null;for(const d of IDX){if(d.group!==g){g=d.group;og=document.createElement('optgroup');og.label=g;sel.append(og);}const o=document.createElement('option');o.value=d.id;o.textContent=`${d.title} · ${d.pages} pág.`;og.append(o);}}
 if(query!==undefined){Q('.pv-q').value=query;state.q=query;}
 await openDoc(docId||(cur&&cur.d.id)||IDX[0].id,page||1);if(Q('.pv-q').value)doSearch(Q('.pv-q').value);}
function close(){if(root){root.style.display='none';document.body.classList.remove('pv-open');}}
async function openDoc(id,page){const d=IDX.find(x=>x.id===id);if(!d)return;Q('.pv-sel').value=id;
 if(cur&&cur.d.id===id){goPage(page);return;}
 if(cur&&cur.pdf){try{cur.pdf.destroy();}catch(e){}}
 cur={d,page:1,pdf:null,pages:[],vp:[]};const host=Q('.pv-pages');host.innerHTML='';msg('Cargando '+d.title+' ('+(d.bytes/1048576).toFixed(1)+' MB)…');
 try{const lib=await loadLib();const task=lib.getDocument({url:new URL(BASE+d.file,location.href).href,cMapUrl:new URL(BASE+'lib/cmaps/',location.href).href,cMapPacked:true,disableAutoFetch:false,rangeChunkSize:262144});
  task.onProgress=p=>{if(cur&&cur.d===d&&!cur.pdf&&p.total)msg('Cargando '+d.title+'… '+Math.round(100*p.loaded/p.total)+'%');};
  const pdf=await task.promise;if(!cur||cur.d!==d)return;cur.pdf=pdf;
  const p1=await pdf.getPage(1);cur.base=p1.getViewport({scale:1});
  for(let i=1;i<=pdf.numPages;i++){const w=el('div','pv-pg-w');w.dataset.p=i;w.innerHTML='<canvas></canvas><div class="pv-hl"></div><span class="pv-no">'+i+'</span>';host.append(w);cur.pages.push(w);}
  fitWidth();msg('');goPage(page);if(Q('.pv-q').value)markHits();}
 catch(e){msg('No se pudo abrir el PDF: '+(e&&e.message||e)+(web?'':' (abre el juego desde la versión web)'));}}
function fitWidth(){const B=Q('.pv-body');const w=Math.max(260,B.clientWidth-16);state.scale=w/cur.base.width;sizeAll();}
function setScale(s){const B=Q('.pv-body');const frac=B.scrollTop/Math.max(1,B.scrollHeight);state.scale=Math.max(.3,Math.min(5,s));sizeAll();B.scrollTop=frac*B.scrollHeight;}
function zoom(f){setScale(state.scale*f);}
function sizeAll(){if(!cur)return;const w=cur.base.width*state.scale,h=cur.base.height*state.scale;for(const p of cur.pages){p.style.width=w+'px';p.style.height=h+'px';p._done=0;const c=p.firstChild;c.width=c.height=0;c.style.width=w+'px';c.style.height=h+'px';p.querySelector('.pv-hl').innerHTML='';}onScroll();}
function visible(){const B=Q('.pv-body'),r=B.getBoundingClientRect();const v=[];for(const p of cur.pages){const b=p.getBoundingClientRect();if(b.bottom>r.top-r.height&&b.top<r.bottom+r.height)v.push(p);}return v;}
function onScroll(){if(!cur||!cur.pdf)return;const B=Q('.pv-body'),r=B.getBoundingClientRect();let best=cur.page,bd=1e9;
 for(const p of visible()){render(p);const b=p.getBoundingClientRect();const d=Math.abs(b.top+b.height/2-(r.top+r.height/2));if(d<bd){bd=d;best=+p.dataset.p;}}
 cur.page=best;Q('.pv-pg').value=best;Q('.pv-pt').textContent='/ '+cur.d.pages;}
async function render(p){if(p._done||p._busy)return;p._busy=1;const n=+p.dataset.p,d=cur.d,sc=state.scale;try{const pg=await cur.pdf.getPage(n);if(!cur||cur.d!==d||sc!==state.scale){p._busy=0;return;}
  const dpr=Math.min(window.devicePixelRatio||1,2);const vp=pg.getViewport({scale:sc*dpr});const c=p.firstChild;c.width=Math.floor(vp.width);c.height=Math.floor(vp.height);
  await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;p._done=1;p._pg=pg;drawHl(p);}catch(e){}p._busy=0;}
function goPage(n){if(!cur)return;n=Math.max(1,Math.min(cur.d.pages,n|0));cur.page=n;const p=cur.pages[n-1];if(!p)return;Q('.pv-body').scrollTop=p.offsetTop-4;Q('.pv-pg').value=n;Q('.pv-pt').textContent='/ '+cur.d.pages;onScroll();}
// ---- búsqueda ----
function snippet(t,nq,k){const i=norm(t).indexOf(nq);const a=Math.max(0,i-40),b=Math.min(t.length,i+nq.length+60);return(a?'…':'')+t.slice(a,b)+(b<t.length?'…':'');}
function doSearch(q,keep){state.q=q;const nq=norm(q.trim());const R=Q('.pv-res');state.hits=[];state.hi=-1;
 if(nq.length<2){R.hidden=true;R.innerHTML='';Q('.pv-cnt').textContent='';if(cur)markHits();return;}
 const docs=state.all?IDX:IDX.filter(d=>cur&&d.id===cur.d.id);
 for(const d of docs)d.n.forEach((t,i)=>{let c=0,k=-1;while((k=t.indexOf(nq,k+1))>=0)c++;if(c)state.hits.push({d,page:i+1,c,s:snippet(d.text[i],nq)});});
 const tot=state.hits.reduce((a,h)=>a+h.c,0);Q('.pv-cnt').textContent=state.hits.length?`${tot} en ${state.hits.length} pág.`:'sin resultados';
 R.hidden=!state.hits.length&&!state.all;R.innerHTML='';
 if(!state.hits.length){R.hidden=false;R.textContent=cur&&cur.d.group&&/hojas-ayuda|cronologico/.test(cur.d.id)?'Este documento es en gran parte imagen (sin texto buscable); prueba "todos" para buscar en el resto.':'Sin coincidencias.';return;}
 state.hits.forEach((h,i)=>{const b=el('button','pv-hit');b.innerHTML=(state.all?`<b>${h.d.title.split(' (')[0]}</b> · `:'')+`p.${h.page} <i>×${h.c}</i> <span></span>`;b.querySelector('span').textContent=h.s;b.onclick=()=>pick(i);R.append(b);});
 if(!keep)pick(0);else if(cur){markHits();}}
async function pick(i){const h=state.hits[i];if(!h)return;state.hi=i;[...Q('.pv-res').children].forEach((b,j)=>b.classList.toggle('on',j===i));
 if(!cur||cur.d.id!==h.d.id)await openDoc(h.d.id,h.page);if(cur&&cur.d.id===h.d.id){goPage(h.page);await new Promise(r=>setTimeout(r,60));goPage(h.page);}markHits();Q('.pv-cnt').textContent=`${i+1}/${state.hits.length} pág.`;
 const b=Q('.pv-res').children[i];if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'});}
function step(d){if(!state.hits.length)return;pick((state.hi+d+state.hits.length)%state.hits.length);}
function markHits(){if(!cur)return;for(const p of cur.pages){p.querySelector('.pv-hl').innerHTML='';if(p._done)drawHl(p);}}
async function drawHl(p){const nq=norm((state.q||'').trim());const hl=p.querySelector('.pv-hl');hl.innerHTML='';if(nq.length<2||!p._pg)return;const pg=p._pg;
 const tc=await pg.getTextContent();const vp=pg.getViewport({scale:state.scale});const T=PDFJS.Util.transform;
 for(const it of tc.items){if(!it.str)continue;const s=norm(it.str);let k=-1;while((k=s.indexOf(nq,k+1))>=0){
  const m=T(vp.transform,it.transform);const fh=Math.hypot(m[2],m[3]);const w=it.width*state.scale;const x=m[4]+w*k/s.length,ww=w*nq.length/s.length;
  const d=document.createElement('div');d.style.cssText=`left:${x}px;top:${m[5]-fh}px;width:${ww}px;height:${fh*1.15}px`;hl.append(d);}}}
window.openDocs=open;window.closeDocs=close;
window.addEventListener('load',()=>{const sb=el('button','');sb.id='docbtn';sb.textContent='📖 Reglas y documentos';sb.onclick=()=>open();document.body.append(sb);
 const sv=()=>{const st=$('#start');sb.style.display=(st&&st.style.display!=='none'&&getComputedStyle(st).display!=='none')?'block':'none';};sv();setInterval(sv,700);
 const t=$('#tools');if(t){const b=el('button','','📖');b.title='Reglas, hojas de ayuda y escenarios (PDF)';b.onclick=e=>{e.stopPropagation();open();};b.onpointerdown=e=>e.stopPropagation();t.append(b);}});
})();
