# Recodifica los mapas del paquete de imágenes a calidad 35 (hace sitio a las cartas)
import re,json,io,base64
from PIL import Image
s=open('build/images.js').read()
d=json.loads(s[len('const IMAGES='):s.rindex(';')])
n=0
for k in list(d):
    if k.startswith('map'):
        im=Image.open(f'build/{k}.jpg');im=im.resize((round(im.width*0.9),round(im.height*0.9)),Image.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=38,method=6)
        d[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode();n+=1
open('build/images.js','w').write('const IMAGES='+json.dumps(d)+';\n')
print(n,len(open('build/images.js').read()))
