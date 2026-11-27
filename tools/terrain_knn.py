import json,math,sys
import numpy as np
from PIL import Image
exec(open('/home/claude/cce/tools/maps2.py').read().split("OBJN=")[0])
def feat(im,L,rad=48):
    c,r=cr(L);x,y=center(c,r);x=int(x);y=int(y)
    p=im[max(0,y-rad):y+rad,max(0,x-rad):x+rad].reshape(-1,3)
    yy,xx=np.mgrid[-rad:rad,-rad:rad]; m=((xx**2+yy**2)<=rad*rad).reshape(-1)
    if len(m)!=len(p): return None
    p=p[m]
    q=(p//64).astype(int); h=np.zeros(64)
    idx=q[:,0]*16+q[:,1]*4+q[:,2]; np.add.at(h,idx,1); h/=h.sum()
    return np.concatenate([h,p.mean(0)/255,p.std(0)/128])
def base(t):
    t=t.replace('Hill','').strip()
    for k in ('Railway track','trail'): t=t.replace(k,'').strip()
    t=t.replace('Woods Building','Building').replace('Wood','Woods').replace('Woodss','Woods')
    if t in('','Road'): t='Open'
    return t.split(' ')[0] if t.startswith(('Building','Woods')) else t
if __name__=='__main__':
    raw=json.load(open('build/maps_raw.json'))
    X=[];Y=[];B=[]
    for b,m in raw.items():
        im=np.asarray(Image.open(f'mod/images/Map{b}.png').convert('RGB')).astype(int)
        for L,h in m['hexes'].items():
            f=feat(im,L)
            if f is None: continue
            X.append(f);Y.append(base(h['t']));B.append(b)
    X=np.array(X);Y=np.array(Y);B=np.array(B)
    from collections import Counter
    print(Counter(Y).most_common())
    # leave-one-map-out kNN
    ok=0;tot=0;per=Counter();perok=Counter()
    for b in sorted(set(B)):
        te=B==b;tr=~te
        for i in np.nonzero(te)[0]:
            d=((X[tr]-X[i])**2).sum(1); nn=np.argsort(d)[:5]
            pred=Counter(Y[tr][nn]).most_common(1)[0][0]
            tot+=1;per[Y[i]]+=1
            if pred==Y[i]: ok+=1;perok[Y[i]]+=1
    print(ok/tot); print({k:round(perok[k]/per[k],2) for k in per})
