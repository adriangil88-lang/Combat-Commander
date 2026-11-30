import json
d=json.load(open('build/data.json'))
js='const DATA='+json.dumps(d,separators=(',',':'))+';\n'
parts=[js,open('build/images.js').read(),open('build/rulesdb.js').read(),open('build/cardimgs.js').read(),open('build/objimgs.js').read()]
import os
for f in ['scen','core','game','flow','events','resist','rand','rsg','ai','ui','ui2','help','ui3','ui4','ui5','ui6']:
    if f=='ai': parts.append('const AIW_HARD='+(open('build/aiw.json').read() if os.path.exists('build/aiw.json') else 'null')+';')
    parts.append(open(f'src/{f}.js').read())
css=open('src/style.css').read()
html=f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>Combat Commander: Europa</title><style>{css}</style></head><body>
<div id="start"><div id="nojs" style="max-width:640px;margin:40px auto;padding:20px;font:16px/1.5 system-ui,sans-serif;color:#ece8dc">
<h1 style="font-family:Georgia,serif">Combat Commander: Europa</h1>
<p><b>Si estás leyendo esto, el juego no se ha iniciado.</b> Normalmente es porque el archivo se está viendo en una <i>vista previa</i> (la de la app de Claude, la de Archivos del iPhone o la del gestor de descargas), que no ejecuta JavaScript.</p>
<p><b>En el ordenador:</b> descarga el archivo y ábrelo con Chrome, Edge, Firefox o Safari (doble clic, o arrástralo a una ventana del navegador).</p>
<p><b>En Android:</b> descárgalo y ábrelo con Chrome («Abrir con» → Chrome).</p>
<p><b>En iPhone/iPad:</b> la vista previa de Archivos no ejecuta juegos; hace falta abrirlo desde un navegador o una app que permita abrir archivos HTML locales.</p>
<p id="jserr" style="color:#ff8a7a"></p></div></div>
<div id="game"><div id="gwrap"><div id="top"></div><div id="mapbox"><div id="board"></div><div id="tools"></div><div id="hexinfo"></div><div id="toast"></div></div>
<div id="dec"></div><div id="side"><div id="tabs"></div><div id="pane"></div></div><div id="hand"></div></div></div>
<div id="cover"></div>
<script>window.onerror=function(m,src,l,c,e){{var x=document.getElementById('jserr');if(x)x.textContent='Error al iniciar: '+m+' (línea '+l+')';}};</script><script>{chr(10).join(parts)}</script></body></html>'''
# Modo sin conexión: registro del service worker + aviso (solo en la versión web; el artefacto cc-europa.html no lo lleva)
off=open('src/offline.js').read()
inject="<script>window.OFFLINE_CFG={key:'cc',data:'cc-data',list:async function(){return await (await fetch('offline-files.json')).json()}};</script><script>"+off+"</script><script>try{if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(function(){})}catch(e){}</script>"
head,tail=html.rsplit('</body>',1)
open('build/CombatCommanderEuropa.html','w').write(head+inject+'</body>'+tail)
art=html.split('<body>',1)[1].rsplit('</body>',1)[0]
art='<title>Combat Commander Europa</title><style>'+css+'</style>'+art
open('build/cc-europa.html','w').write(art)
import os;print(os.path.getsize('build/CombatCommanderEuropa.html'))
