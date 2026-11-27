import sys;sys.path.insert(0,'/home/claude/cce/tools')
import json,numpy as np
from PIL import Image,ImageDraw
exec(open('tools/maps2.py').read().split('REF=')[0])
d=json.load(open('build/maps.json'))
def nbrs(L):
    c,r=cr(L);res=[]
    for dc,dr in ([(0,-1),(0,1),(-1,0),(-1,1),(1,0),(1,1)] if c%2==1 else [(0,-1),(0,1),(-1,-1),(-1,0),(1,-1),(1,0)]):
        cc,rr=c+dc,r+dr
        if 3<=cc<=17:
            try:
                l=label(cc,rr)
                n=int(l[1:])
                if 1<=n<=10: res.append(l)
            except: pass
    return res
GROUND=(232,240,192)
def roadlike(p):
    if MED:
        r,g,b=p
        d=((r-GROUND[0])**2+(g-GROUND[1])**2+(b-GROUND[2])**2)**.5
        return d>20 and (g-r)<22 and abs(r-b)<80 and r>150
    r,g,b=p
    dirt= r>=196 and 8<=r-g<=30 and g>=172 and b<(168 if NEW else 152)
    paved= (abs(r-g)<12 and abs(g-b)<16 and 105<r<175) or (NEW and 130<r<200 and max(r,g,b)-min(r,g,b)<=36 and b>=r-8 and g>=r-4)
    return dirt or paved
out={}
MED=False
for b,m in d['maps'].items():
    NEW=b in ('25','26','27','28'); MED=b.isdigit() and 13<=int(b)<=24
    if b in ('11fw','3w'): continue
    im=np.asarray(Image.open(__import__('automap').PATH(b)).convert('RGB')).astype(int)
    H=m['hexes'];links=[]
    for L,h in H.items():
        for k in ('road','trail','rail'):
            if not h.get(k): continue
            for n in nbrs(L):
                if n<=L or not H.get(n,{}).get(k): continue
                (x1,y1),(x2,y2)=center(*cr(L)),center(*cr(n))
                mx,my=(x1+x2)/2,(y1+y2)/2;vx,vy=x2-x1,y2-y1;l=(vx*vx+vy*vy)**.5;px,py=-vy/l,vx/l;R=168.8/3**.5
                if MED and k=='road':
                    yy,xx=np.mgrid[-18:19,-18:19];msk=(yy*yy+xx*xx)<=18*18
                    blk=im[int(my)-18:int(my)+19,int(mx)-18:int(mx)+19]
                    rr_,gg_,bb_=blk[:,:,0],blk[:,:,1],blk[:,:,2]
                    dd=np.sqrt((rr_-GROUND[0])**2+(gg_-GROUND[1])**2+(bb_-GROUND[2])**2)
                    rl=(dd>20)&((gg_-rr_)<22)&(np.abs(rr_-bb_)<80)&(rr_>150)&msk
                    if rl.sum()>=0.04*msk.sum() or h['t'] in('Building','Woods') or H[n]['t'] in('Building','Woods'): links.append([L,n,k])
                    continue
                cnt=0;best=0
                for t in np.linspace(-0.45,0.45,37):
                    x=mx+px*R*t;y=my+py*R*t
                    ok=0
                    for off in (-6,0,6):
                        xx=x+vx/l*off;yy=y+vy/l*off
                        p=im[int(yy)-1:int(yy)+2,int(xx)-1:int(xx)+2].reshape(-1,3).mean(0)
                        if k!='road' or roadlike(p): ok+=1
                    if ok>=2: cnt+=1;best=max(best,cnt)
                    else: cnt=0
                cnt=9 if best>=3 else 0
                if cnt>=5: links.append([L,n,k])
    out[b]=links
    print(b,len(links),sum(1 for h in H.values() if h.get('road')))
out['11fw']=out['11'];out['3w']=out['3']
json.dump(out,open('build/roadlinks.json','w'))
for _p in ('build/maps.json',):
    _d=json.load(open(_p))
    for _b,_m in _d['maps'].items(): _m['links']=out.get(_b,[])
    json.dump(_d,open(_p,'w'))
# draw map 1 and 6
for b in ['13','15','17','18','20','22']:
    img=Image.open(__import__('automap').PATH(b)).convert('RGB');dr=ImageDraw.Draw(img)
    for a,n,k in out[b]:
        dr.line([center(*cr(a)),center(*cr(n))],fill=(255,0,0) if k=='road' else (0,0,255),width=8)
    img.crop((400,260,2680,2160)).resize((1140,950)).save(f'/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/road{b}.jpg')
