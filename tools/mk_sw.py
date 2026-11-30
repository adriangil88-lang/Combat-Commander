#!/usr/bin/env python3
"""Genera offline-files.json y sw.js (modo sin conexión robusto). USAR SIEMPRE ESTE SCRIPT; ejecutarlo tras tools/bundle.py.

  python3 tools/mk_sw.py          # sube V (cc-vN -> N+1)
  python3 tools/mk_sw.py --keep   # regenera sin cambiar V

Instalación ATÓMICA: si falla la descarga de un archivo la versión nueva no se instala y se conserva la anterior
(antes se ignoraban los errores y se borraba la caché buena). Estrategia de caché: se sirve lo guardado y se
revalida en segundo plano con petición condicional (ETag), así una versión nueva llega en la siguiente apertura."""
import os, re, sys, json
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
files = ['CombatCommanderEuropa.html', 'CombatCommanderPacifico.html', 'icons/icon-192.png', 'icons/icon-512.png', 'index.html', 'manifest.webmanifest', 'offline-files.json']
missing = [f for f in files if f != 'offline-files.json' and not os.path.exists(f)]
if missing: sys.exit('Faltan: %s' % missing)
json.dump(files, open('offline-files.json', 'w'), indent=0)
old = open('sw.js', encoding='utf-8').read() if os.path.exists('sw.js') else ''
m = re.search(r"const V='([^']*?)(\d+)'", old)
prefix, num = (m.group(1), m.group(2)) if m else ('cc-v', '0')
V = prefix + (num if '--keep' in sys.argv else str(int(num) + 1))
BASE = [''] + files
TEMPLATE = r'''// Service worker (alcance: raíz del repositorio). GENERADO por tools/mk_sw.py (no editar a mano).
// Instalación ATÓMICA: si falla una descarga no se instala y se conserva la versión anterior.
const V='@V@',B=new URL('./',self.location).href;
const BASE=@BASE@;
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
'''
open('sw.js', 'w', encoding='utf-8').write(TEMPLATE.replace('@V@', V).replace('@BASE@', json.dumps(BASE)))
print('sw.js %s: %d archivos' % (V, len(BASE)))
