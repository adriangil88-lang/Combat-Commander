import json,sys,os,numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/cce/tools')
from terrain_knn import feat,base,center,label,cr
def roadfrac(im,L,rad=30):
    c,r=cr(L);x,y=center(c,r);x=int(x);y=int(y)
    p=im[y-rad:y+rad+1,x-rad:x+rad+1].reshape(-1,3)
    R,G,B=p[:,0],p[:,1],p[:,2]
    m=(R>150)&(R<235)&(G>120)&(G<205)&(B>60)&(B<160)&(R-B>45)&(R-G>8)&(R-G<55)
    return m.mean()
def PATH(b):
    for d in ('mod/images','xp/Pack_5/images','xp/Pack_6/images','xp/Resistance/images','xp/Pack_7/images'):
        p=f'/home/claude/cce/{d}/Map{b}.png'
        if os.path.exists(p): return p
def load(b):
    for d in ('mod/images','xp/Pack_5/images','xp/Pack_6/images','xp/Resistance/images','xp/Pack_7/images'):
        p=f'{d}/Map{b}.png'
        if os.path.exists(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
if __name__=='__main__':
    raw=json.load(open('build/maps_raw.json'))
    TP=[];FP=[];FN=[]
    for th in (0.04,0.08,0.12,0.2):
        tp=fp=fn=0
        for b,m in raw.items():
            im=load(b)
            for L,h in m['hexes'].items():
                truth=bool(h['t'] in('Road','Wood trail','Brush trail') or h.get('road'))
                f=bool(roadfrac(im,L)>th)
                tp+=truth and f; fp+=(not truth) and f; fn+=truth and not f
        print(th,'tp',tp,'fp',fp,'fn',fn)
