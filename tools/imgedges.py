import json,sys,math
import numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,'/home/claude/cce/tools')
from terrain_knn import center,label,cr
import sys;sys.path.insert(0,'/home/claude/cce/tools')
S='/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/'
DY=168.8;R=DY/3**.5
L0=[ln.split(',') for ln in open('/home/claude/cce/mod/terrainMaps/Board 1.txt') if ln.startswith('h,')]
CELLS=sorted({(int(a[1]),int(a[2])) for a in L0})
def nbc(c,r):
    return [(c+dc,r+dr) for dc,dr in ([(0,-1),(0,1),(-1,0),(-1,1),(1,0),(1,1)] if c%2==1 else [(0,-1),(0,1),(-1,-1),(-1,0),(1,-1),(1,0)])]
def edge_pts(c,r,n,N=21):
    x1,y1=center(c,r);x2,y2=center(*n)
    th=math.atan2(y2-y1,x2-x1)
    a=(x1+R*math.cos(th-math.pi/6),y1+R*math.sin(th-math.pi/6));b=(x1+R*math.cos(th+math.pi/6),y1+R*math.sin(th+math.pi/6))
    return [(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for t in np.linspace(0.1,0.9,N)],a,b
def detect(im):
    out=[]
    cs=set(CELLS)
    for c,r in CELLS:
        for n in nbc(c,r):
            if n not in cs or (c,r)>n: continue
            pts,a,b=edge_pts(c,r,n)
            wall=hedge=0
            for x,y in pts:
                best_w=best_h=0
                for dx in range(-3,4,2):
                    for dy in range(-3,4,2):
                        p=im[int(y)+dy,int(x)+dx]
                        Rr,G,B=p
                        if abs(Rr-G)<10 and abs(G-B)<10 and 105<Rr<205 and -6<Rr-B<9: best_w=1
                        if G>Rr+14 and G>B+35 and Rr<110 and G<190: best_h=1
                wall+=best_w;hedge+=best_h
            if wall>=0.75*len(pts): out.append(((c,r),n,'Wall'))
            elif hedge>=0.75*len(pts): out.append(((c,r),n,'Hedge'))
    return out
if __name__=='__main__':
    b=sys.argv[1]
    im=np.asarray(Image.open(__import__('automap').PATH(b)).convert('RGB')).astype(int)
    E=detect(im);print(len(E))
    json.dump([[label(*a),label(*n),t] for a,n,t in E],open(S+f'edges{b}.json','w'))
    img=Image.open(__import__('automap').PATH(b)).convert('RGB');d=ImageDraw.Draw(img)
    for a,n,t in E:
        pts,p1,p2=edge_pts(*a,n);d.line([p1,p2],fill=(255,0,0) if t=='Wall' else (0,0,255),width=9)
    img.crop((400,260,2680,2160)).resize((1520,1267)).save(S+f'edg{b}.png')
