import sys;sys.path.insert(0,"/home/claude/combat-commander/audit38")
import numpy as np,sys,pickle
from PIL import Image,ImageDraw
from scipy import ndimage
from detect import *
res={}
for L in 'ABCDEFGHIJKL':
    k=mask(L)
    md=ndimage.binary_dilation(k,iterations=14)
    lab,n=ndimage.label(md)
    comps=[]
    for i in range(1,n+1):
        c=(lab==i)&k
        ys,xs=np.nonzero(c)
        if len(xs)<60: continue
        comps.append((len(comps),int(xs.mean()),int(ys.mean()),len(xs),i))
    res[L]=(lab,k,comps)
    im=Image.open(IMG%L).convert('RGB').crop((417,300,2700,2200))
    a=np.array(im); kk=ndimage.binary_dilation(k,iterations=2)[300:2200,417:2700]; a[kk]=(255,0,255)
    im=Image.fromarray(a);d=ImageDraw.Draw(im)
    for idx,x,y,s,i in comps: d.text((x-417+8,y-300-30),str(idx),fill=(255,255,0),font=None); d.ellipse((x-417-4,y-300-4,x-417+4,y-300+4),outline=(0,0,0))
    im=im.resize((1140,950));im.save('/tmp/vmod/c_%s.png'%L)
    print(L,[(c[0],c[3]) for c in comps])
pickle.dump({L:(res[L][2]) for L in res},open('/tmp/vmod/comps.pkl','wb'))
