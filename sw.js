// Service worker (alcance: raíz del repositorio). GENERADO por tools/mk_sw.py (no editar a mano).
// Instalación ATÓMICA: si falla una descarga no se instala y se conserva la versión anterior.
const V='off-combatcommandereuropa-v10',B=new URL('./',self.location).href;
const BASE=["", "CombatCommanderEuropa.html", "CombatCommanderPacifico.html", "icons/icon-192.png", "icons/icon-512.png", "index.html", "manifest.webmanifest", "offline-files.json"];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function getOk(u){let last;for(let i=0;i<4;i++){try{const r=await fetch(u,{cache:'reload'});if(r.ok)return r;last=new Error(u+' '+r.status)}catch(e){last=e}await sleep(400*(i+1))}throw last}
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);const q=BASE.map(f=>B+f);
  const w=async()=>{while(q.length){const u=q.shift();await c.put(u,await getOk(u))}};
  await Promise.all([w(),w()]);
  await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==V)await caches.delete(k);
  await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(B))return;
  e.respondWith((async()=>{const c=await caches.open(V);const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.status===200)c.put(r,res.clone()).catch(()=>{});return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const res=await net;if(res)return res;
    if(r.mode==='navigate'){const f=(await c.match(B+'CombatCommanderEuropa.html'))||(await c.match(B+'index.html'));if(f)return f}
    return new Response('',{status:504,statusText:'Sin conexion'})})())});
