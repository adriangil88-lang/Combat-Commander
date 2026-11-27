# Genera build/cardimgs.js: capas de las cartas del módulo (WebP reducido) + qué capas componen cada carta
import json,io,base64,os
from PIL import Image
IMG='/tmp/vm/images/';W=240;H=336;Q=68
c=json.load(open('build/cardlayers.json'))
d=json.load(open('build/data.json'))['cards']
L={}
for k in d:
    v=c.get(k) or (c.get('A-'+k[2:]) if k.startswith('U-') else None)
    if not v:continue
    names=[x.lstrip('!') for x in v if not x.startswith('?')]
    L[k]=names
files=sorted({f for v in L.values() for f in v})
F={}
for f in files:
    im=Image.open(IMG+f if os.path.exists(IMG+f) else 'xp/Resistance/images/'+f).convert('RGBA').resize((W,H),Image.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=Q,method=6)
    F[f]=base64.b64encode(b.getvalue()).decode()
# ids cortos para las capas
idx={f:i for i,f in enumerate(files)}
out={'F':[F[f] for f in files],'L':{k:[idx[x] for x in v] for k,v in L.items()}}
open('build/cardimgs.js','w').write('const CARDART='+json.dumps(out,separators=(',',':'))+';\n')
print(len(L),len(files),os.path.getsize('build/cardimgs.js'))
