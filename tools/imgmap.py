import json,sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,'/home/claude/cce/tools')
from terrain_knn import feat,base,cr,center,label
def train():
    raw=json.load(open('/home/claude/cce/build/maps_raw.json'));X=[];Y=[]
    for b,m in raw.items():
        im=np.asarray(Image.open(f'/home/claude/cce/mod/images/Map{b}.png').convert('RGB')).astype(int)
        for L,h in m['hexes'].items():
            f=feat(im,L)
            if f is not None: X.append(f);Y.append(base(h['t']))
    return np.array(X),np.array(Y)
def classify(b,imgpath):
    X,Y=train()
    im=np.asarray(Image.open(imgpath).convert('RGB')).astype(int)
    from collections import Counter
    # hexes: same grid as Board 1
    L0=[ln.split(',') for ln in open('/home/claude/cce/mod/terrainMaps/Board 1.txt') if ln.startswith('h,')]
    cells=sorted({(int(a[1]),int(a[2])) for a in L0})
    res={}
    for c,r in cells:
        L=label(c,r); f=feat(im,L)
        if f is None: continue
        d=((X-f)**2).sum(1);nn=np.argsort(d)[:7]
        res[(c,r)]=Counter(Y[nn]).most_common(1)[0][0]
        # blue (water/stream)
        x,y=center(c,r);x=int(x);y=int(y);p=im[y-48:y+48,x-48:x+48].reshape(-1,3)
        bl=((p[:,2]>p[:,0]+50)&(p[:,2]>p[:,1]+10)).mean()
        res[(c,r)]=(res[(c,r)],round(bl,2))
    return res
if __name__=='__main__':
    b=sys.argv[1]
    res=classify(b,f'/home/claude/cce/xp/Pack_7/images/Map{b}.png')
    json.dump({f'{c},{r}':v for (c,r),v in res.items()},open(f'/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/cls{b}.json','w'))
    im=Image.open(f'/home/claude/cce/xp/Pack_7/images/Map{b}.png').convert('RGB');d=ImageDraw.Draw(im)
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
    ab={'Open':'','Woods':'W','Building':'B','Field':'F','Orchard':'O','Brush':'Br','Water':'WA','Stream':'ST','Marsh':'M','Gully':'G','Beach':'BE'}
    for (c,r),(t,bl) in res.items():
        x,y=center(c,r)
        s=ab.get(t,t[:3])+(f' b{int(bl*100)}' if bl>0.08 else '')
        d.text((x-60,y-18),s,fill=(255,0,255),font=f)
        d.text((x-50,y+22),label(c,r),fill=(0,0,255),font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26))
    im.crop((400,260,2680,2160)).save(f'/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/ov{b}.png')
