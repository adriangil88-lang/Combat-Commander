import re,io,base64,json,os
from PIL import Image
s=open('src/scen.js').read();m=re.search(r'const OBJCHITS = \{(.*?)\};',s,re.S)
keys=re.findall(r'(?:^|[,{\s])([A-Z]):\{',m.group(1))
out={}
for k in keys:
    f='/tmp/vm/images/OBJ-%s.png'%k
    if os.path.exists(f):
        b=io.BytesIO();Image.open(f).convert('RGBA').resize((96,96),Image.LANCZOS).save(b,'WEBP',quality=80);out[k]=base64.b64encode(b.getvalue()).decode()
b=io.BytesIO();Image.open('/tmp/vm/images/OBJ-Back.png').convert('RGBA').resize((96,96),Image.LANCZOS).save(b,'WEBP',quality=80);out['back']=base64.b64encode(b.getvalue()).decode()
print(keys,len(out))
open('build/objimgs.js','w').write('const OBJIMG='+json.dumps(out,separators=(',',':'))+';\n')
