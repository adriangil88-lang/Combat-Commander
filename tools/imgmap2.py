import json,sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,'/home/claude/cce/tools')
from terrain_knn import center,label
S='/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/'
L0=[ln.split(',') for ln in open('/home/claude/cce/mod/terrainMaps/Board 1.txt') if ln.startswith('h,')]
CELLS=sorted({(int(a[1]),int(a[2])) for a in L0})
def classify(path):
    im=np.asarray(Image.open(path).convert('RGB')).astype(int)
    # ground = most common colour among coarse quantised pixels in play area
    sub=im[700:1900:5,900:2300:5].reshape(-1,3)
    q=(sub//8*8);vals,cnt=np.unique(q,axis=0,return_counts=True);g=vals[cnt.argmax()]+4
    res={}
    yy,xx=np.mgrid[-34:35,-34:35];msk=(yy**2+xx**2)<=34**2
    for c,r in CELLS:
        x,y=center(c,r);x=int(x);y=int(y)
        p=im[y-34:y+35,x-34:x+35][msk]
        R,G,B=p[:,0],p[:,1],p[:,2]
        dg=np.abs(p-g).sum(1)
        ground=(dg<40).mean()
        blue=((B>R+45)&(B>G+5)).mean()
        dkgreen=((G>R+8)&(G>B+25)&(R<150)).mean()   # woods/hedge dark foliage
        ltgreen=((G>R)&(G>B+30)&(R>=150)).mean()
        yellow=((R>200)&(G>200)&(B<175)&(dg>=40)).mean()
        other=1-ground-blue-dkgreen-ltgreen-yellow
        res[(c,r)]=dict(ground=round(ground,2),blue=round(blue,2),dg=round(dkgreen,2),lg=round(ltgreen,2),yel=round(yellow,2),oth=round(other,2),std=round(float(p.std(0).mean()),1))
    return res,g
def kind(m):
    if m['blue']>0.5: return 'WA'
    if m['blue']>0.08: return 'ST'
    if m['dg']+m['lg']>0.45 and m['std']>22: return 'W'
    if m['yel']>0.5: return 'F'
    if m['oth']>0.3 and m['ground']<0.7: return 'B'
    if m['dg']+m['lg']>0.12 and m['ground']>0.4: return 'O'
    return ''
if __name__=='__main__':
    b=sys.argv[1]
    res,g=classify(f'/home/claude/cce/xp/Pack_7/images/Map{b}.png');print('ground',g)
    json.dump({f'{c},{r}':v for (c,r),v in res.items()},open(S+f'feat{b}.json','w'))
    im=Image.open(f'/home/claude/cce/xp/Pack_7/images/Map{b}.png').convert('RGB');d=ImageDraw.Draw(im)
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',40)
    f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
    for (c,r),m in res.items():
        x,y=center(c,r);k=kind(m)
        d.text((x-30,y-24),k,fill=(255,0,255),font=f)
        d.text((x-34,y+24),label(c,r),fill=(0,0,255),font=f2)
    for i,(x0,x1) in enumerate([(400,1560),(1520,2680)]):
        im.crop((x0,260,x1,1240)).save(f'{S}k{b}_{i}0.png'); im.crop((x0,1200,x1,2160)).save(f'{S}k{b}_{i}1.png')
