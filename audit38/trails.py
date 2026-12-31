# Detecta sendas/caminos dibujados en las imágenes de los mapas del módulo de VASSAL (Pac_15) y calcula los lados de hex que cruzan.
import sys,json,math
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
IMG='/tmp/vmod/x/images/Map%s.png'
DX,DY=146.15829323957013,168.8
X0,Y0=517.0,281.7
def center(ci,n):  # ci: 0..14 (A..O), n: 1..10
    return X0+DX*ci, Y0+DY/2*(2*(n-1)+2+(ci%2))
R=DY/math.sqrt(3)
def neighbors(ci,n):
    # vecinos de hex plano con columnas desplazadas: (dcol,drowunit)
    out=[]
    ry=2*(n-1)+2+(ci%2)  # unidad de media fila
    for dc,dr in ((0,-2),(1,-1),(1,1),(0,2),(-1,1),(-1,-1)):
        c2=ci+dc; r2=ry+dr; n2=(r2-2-(c2%2))//2+1
        if 0<=c2<15 and 1<=n2<=10 and (r2-2-(c2%2))%2==0: out.append((c2,n2))
        else: out.append(None)
    return out
def name(ci,n): return chr(65+ci)+str(n)
def detect(L,col=(199,197,123),tol=16,dil=11):
    im=np.array(Image.open(IMG%L).convert('RGB')).astype(int)
    m=(abs(im[:,:,0]-col[0])<=tol)&(abs(im[:,:,1]-col[1])<=tol)&(abs(im[:,:,2]-col[2])<=tol)
    # solo dentro de la zona de combate
    z=np.zeros_like(m);z[330:2180,420:2700]=True;m&=z
    md=ndimage.binary_dilation(m,iterations=dil)
    return m,md
def crossings(md):
    res=[];seen=set()
    for ci in range(15):
        for n in range(1,11):
            cx,cy=center(ci,n)
            for k,nb in enumerate(neighbors(ci,n)):
                if nb is None: continue
                a,b=name(ci,n),name(*nb)
                key=tuple(sorted((a,b)))
                if key in seen: continue
                seen.add(key)
                x2,y2=center(*nb); mx,my=(cx+x2)/2,(cy+y2)/2
                # el lado es perpendicular a (x2-cx,y2-cy), longitud R
                vx,vy=x2-cx,y2-cy; l=math.hypot(vx,vy); px,py=-vy/l,vx/l
                cnt=0;tot=0
                for t in np.linspace(-R/2*0.9,R/2*0.9,25):
                    X,Y=int(mx+px*t),int(my+py*t)
                    if 0<=Y<md.shape[0] and 0<=X<md.shape[1]:
                        tot+=1;cnt+=md[Y,X]
                res.append((key,cnt/tot if tot else 0))
    return res
if __name__=='__main__':
    for L in sys.argv[1:]:
        m,md=detect(L); cr=[(k,f) for k,f in crossings(md) if f>0.0]
        print(L,'píxeles de senda',int(m.sum()),'lados con alguno',len(cr),'>=0.15:',sum(1 for k,f in cr if f>=0.15))
