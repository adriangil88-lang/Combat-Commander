import sys;sys.path.insert(0,'/home/claude/cce/tools')
import json,math
from PIL import Image
import numpy as np
DX=146.15829323957013;DY=168.8;X0=79;Y0=28
BOARDS={'25':'Map25','26':'Map26','27':'Map27','28':'Map28','11fw':'Map11fw','3w':'Map3w','1':'Map1','2':'Map2','3':'Map3','4':'Map4','5':'Map5','6':'Map6','7':'Map7','8':'Map8','9':'Map9','10':'Map10','11':'Map11','12':'Map12','13':'Map13','14':'Map14','15':'Map15','16':'Map16','17':'Map17','18':'Map18','19':'Map19','20':'Map20','21':'Map21','22':'Map22','23':'Map23','24':'Map24','12h':'Map12h','14w':'Map14w','30':'Map30','31':'Map31','32':'Map32','33':'Map33','34':'Map34','35':'Map35','38':'Map38','39':'Map39','40':'Map40','41':'Map41','42':'Map42','43n':'Map43n','44':'Map44','45':'Map45','72':'Map72','73':'Map73','52':'Map52','53':'Map53','54':'Map54','55':'Map55','56':'Map56','57':'Map57','58':'Map58','59':'Map59','60':'Map60','61':'Map61','62':'Map62','63':'Map63','64':'Map64','65':'Map65','66':'Map66','67':'Map67','68':'Map68','69':'Map69','70':'Map70','71':'Map71','46':'Map46','47':'Map47','48':'Map48','49':'Map49','50':'Map50','51':'Map51'}
def center(c,r): return (X0+c*DX, Y0+r*DY+(DY/2 if c%2==1 else 0))
def label(c,r):
    L=chr(65+c-3); n=r-1 if c%2==1 else r-2; return f'{L}{n}'
out={}
for b,img in BOARDS.items():
    tf=f'mod/terrainMaps/Board {b}.txt'
    try: lines=open(tf).read().split('\n')
    except: print('missing',tf); continue
    im=np.asarray(Image.open(__import__('automap').PATH(img[3:])).convert('RGB')).astype(int)
    hexes={};edges=[]
    for ln in lines:
        f=ln.strip().split(',')
        if len(f)<2: continue
        if f[0]=='h': hexes.setdefault(label(int(f[1]),int(f[2])),{})['t']=f[3]
        elif f[0]=='a': hexes.setdefault(label(int(f[1]),int(f[2])),{})[f[3].lower()]=f[4]=='true'
        elif f[0]=='e': edges.append([label(int(f[1]),int(f[2])),label(int(f[3]),int(f[4])),f[5]])
    # red objective detection
    r,g,bb=im[:,:,0],im[:,:,1],im[:,:,2]
    mask=(r>190)&(g<60)&(bb<60)
    objs=[]
    ys,xs=np.nonzero(mask)
    pts=list(zip(xs,ys))
    # cluster coarse grid
    from collections import defaultdict
    cl=defaultdict(list)
    for x,y in pts: cl[(x//40,y//40)].append((x,y))
    # merge
    seen=set();clusters=[]
    for k in cl:
        if k in seen: continue
        stack=[k];comp=[]
        while stack:
            q=stack.pop()
            if q in seen or q not in cl: continue
            seen.add(q);comp+=cl[q]
            for dx in(-1,0,1):
                for dy in(-1,0,1): stack.append((q[0]+dx,q[1]+dy))
        if len(comp)>150: clusters.append(comp)
    for comp in clusters:
        cx=sum(p[0] for p in comp)/len(comp); cy=sum(p[1] for p in comp)/len(comp)
        if not(400<cx<2700 and 350<cy<2200): continue
        best=min(((c,rr) for c in range(3,18) for rr in range(2,13)),key=lambda h:(center(*h)[0]-cx)**2+(center(*h)[1]-cy)**2)
        objs.append(dict(hex=label(*best),x=int(cx),y=int(cy),n=len(comp)))
    out[b]=dict(hexes=hexes,edges=edges,objs=objs)
    print(b,len(hexes),len(edges),[(o['hex'],o['n']) for o in objs])
json.dump(out,open('build/maps_raw.json','w'))
