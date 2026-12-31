# Jerarquía de la Terrain Chart (charts_b del mod TTS): Building > Hut > Jungle > Grass > Bush > Palm > Bridge > Gully > Water > Stream > Swamp > Open > Beach.
# Comprobación necesaria: si un hex de rango inferior a Jungla contiene jungla dibujada, el tipo debería ser Jungla (o Edificio/Cabaña).
import json,sys,collections
import numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/combat-commander/audit38')
from trails import center
h=open('/home/claude/combat-commander/CombatCommanderPacifico.html').read()
D,_=json.JSONDecoder().raw_decode(h[h.index('const DATA=')+11:])
R=97.4
def mask(shape,cx,cy,k):
    H,W=shape;yy,xx=np.mgrid[0:H,0:W];dx=np.abs(xx-cx);dy=np.abs(yy-cy);r=R*k
    # hexágono de punta plana: |dy|<=r*sqrt3/2 y |dx|*sqrt3/2*... + |dy|/... <= ...
    return (dy<=r*0.8660254)&(dx*0.8660254+dy*0.5<=r*0.8660254)
fr=collections.defaultdict(list)
for L in 'ABCDEFGHIJKL':
    eng=D['maps']['maps'][L]['hexes']
    im=np.array(Image.open('/tmp/vmod/x/images/Map%s.png'%L).convert('RGB')).astype(float)
    for nm,v in eng.items():
        ci=ord(nm[0])-65;n=int(nm[1:]);x,y=center(ci,n);x=int(x);y=int(y)
        y0,y1,x0,x1=max(0,y-100),min(im.shape[0],y+100),max(0,x-100),min(im.shape[1],x+100)
        sub=im[y0:y1,x0:x1];m=mask(sub.shape[:2],x-x0,y-y0,0.8)
        q=sub[m];lum=q.mean(1)
        jg=((q[:,1]>q[:,0]+12)&(q[:,1]>q[:,2]+25)&(lum<125)).mean() if len(q) else 0
        fr[v['t']].append((jg,L,nm))
for t,l in sorted(fr.items(),key=lambda x:-len(x[1])):
    a=np.array([z[0] for z in l]);print(f'{t:12s} n={len(l):4d} min={a.min():.3f} p10={np.percentile(a,10):.3f} med={np.median(a):.3f} p90={np.percentile(a,90):.3f} max={a.max():.3f}')
jmin=min(z[0] for z in fr['Jungle']);print('jungla mínima en hex Jungle:',round(jmin,3))
bad=[]
for t,l in fr.items():
    if t in('Jungle','Building','Hut'):continue
    for jg,L,nm in l:
        if jg>=max(0.20,jmin*0.6):bad.append((round(jg,3),t,L,nm))
bad.sort(reverse=True);print('hexes de rango inferior con mucha jungla dibujada:',len(bad))
for b in bad[:40]:print('SOSPECHOSO',*b)
