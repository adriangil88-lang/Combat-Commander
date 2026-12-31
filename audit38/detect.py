import numpy as np,math,sys
from PIL import Image,ImageDraw
from scipy import ndimage
sys.path.insert(0,'.')
from trails import *
def border_mask(shape):
    im=Image.new('L',(shape[1],shape[0]),0);d=ImageDraw.Draw(im)
    for ci in range(15):
        for n in range(1,11):
            cx,cy=center(ci,n)
            pts=[(cx+R*math.cos(math.radians(60*k)),cy+R*math.sin(math.radians(60*k))) for k in range(6)]
            d.line(pts+[pts[0]],fill=255,width=9)
    return np.array(im)>0
_BM=None
def mask(L,col=(199,197,123),tol=14):
    global _BM
    img=np.array(Image.open(IMG%L).convert('RGB')).astype(float)
    b=np.stack([ndimage.uniform_filter(img[:,:,i],5) for i in range(3)],2)
    m=np.abs(b-np.array(col)).max(2)<tol
    z=np.zeros_like(m);z[330:2180,420:2700]=True;m&=z
    if _BM is None: _BM=border_mask(m.shape)
    m&=~_BM
    m=ndimage.binary_opening(m,iterations=1)
    # quitar manchas pequeñas: agrupar con dilatación y exigir longitud
    md=ndimage.binary_dilation(m,iterations=12)
    lab,n=ndimage.label(md);keep=np.zeros_like(m)
    for i in range(1,n+1):
        comp=(lab==i)&m
        ys,xs=np.nonzero(comp)
        if len(xs)<120: continue
        ext=max(xs.max()-xs.min(),ys.max()-ys.min())
        if ext>=140: keep|=comp
    return keep
if __name__=='__main__':
    ims=[]
    for L in sys.argv[1:]:
        k=mask(L);print(L,int(k.sum()))
        out=np.array(Image.open(IMG%L).convert('RGB'));out[ndimage.binary_dilation(k,iterations=2)]=(255,0,255)
        ims.append(Image.fromarray(out).crop((417,300,2700,2200)).resize((760,633)))
    sh=Image.new('RGB',(760*3,633*((len(ims)+2)//3)))
    for i,im in enumerate(ims): sh.paste(im,((i%3)*760,(i//3)*633))
    sh.save('/tmp/vmod/det_all.jpg',quality=85)
