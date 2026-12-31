import sys;sys.path.insert(0,"/home/claude/combat-commander/audit38")
import numpy as np
from PIL import Image
from scipy import ndimage
from trails import IMG
from detect import border_mask
BM=None
def dashes(L,col=(203,198,132),tol=22,minchain=4):
    global BM
    im=np.array(Image.open(IMG%L).convert('RGB')).astype(int)
    m=(np.abs(im-np.array(col)).max(2)<tol)
    z=np.zeros_like(m);z[330:2180,420:2700]=True;m&=z
    if BM is None: BM=border_mask(m.shape)
    m&=~BM
    m=ndimage.binary_closing(m,iterations=1)
    lab,n=ndimage.label(m,structure=np.ones((3,3)))
    objs=ndimage.find_objects(lab)
    keep=np.zeros_like(m);cent=[]
    for i,sl in enumerate(objs,1):
        c=(lab[sl]==i);a=c.sum()
        if a<40 or a>900: continue
        ys,xs=np.nonzero(c)
        cov=np.cov(np.vstack([xs,ys]));w=np.linalg.eigvalsh(cov)
        el=np.sqrt(w[1]/max(w[0],1e-6))
        if el<2.0: continue
        keep[sl]|=c;cent.append((xs.mean()+sl[1].start,ys.mean()+sl[0].start,i))
    dens=ndimage.uniform_filter(keep.astype(float),61)
    keep&=~(dens>0.16)
    # cadenas: unir dashes a <=40px
    kd=ndimage.binary_dilation(keep,iterations=20)
    l2,n2=ndimage.label(kd);out=np.zeros_like(keep)
    for j in range(1,n2+1):
        comp=(l2==j)&keep
        nl,nn=ndimage.label(comp,structure=np.ones((3,3)))
        ys,xs=np.nonzero(comp)
        if nn>=minchain and np.hypot(xs.max()-xs.min(),ys.max()-ys.min())>=230: out|=comp
    return out
if __name__=='__main__':
    for L in sys.argv[1:]:
        k=dashes(L);print(L,int(k.sum()))
        a=np.array(Image.open(IMG%L).convert('RGB'));a[ndimage.binary_dilation(k,iterations=3)]=(255,0,255)
        Image.fromarray(a).crop((417,300,2700,2200)).resize((1140,950)).save('/tmp/vmod/d_%s.png'%L)
