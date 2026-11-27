import json,sys,numpy as np,subprocess
sys.path.insert(0,'/home/claude/cce/tools')
from terrain_knn import feat,center,label
from automap import load,roadfrac
from collections import Counter
X=np.load('/tmp/X.npy');Y=np.load('/tmp/Y.npy')
L0=[ln.split(',') for ln in open('mod/terrainMaps/Board 1.txt') if ln.startswith('h,')]
CELLS=[(int(a[1]),int(a[2])) for a in L0]
for b in sys.argv[1:]:
    im=load(b);out=[]
    for c,r in CELLS:
        L=label(c,r);f=feat(im,L,rad=40)
        if f is None: t='Open'
        else:
            v=np.concatenate([f,[roadfrac(im,L)*5]])
            nn=np.argsort(((X-v)**2).sum(1))[:7]
            t=Counter(Y[nn]).most_common(1)[0][0]
        out.append((L,c,r,t))
    subprocess.run(['python3','tools/imgedges.py',b],capture_output=True)
    T={L:t for L,c,r,t in out}
    lines=[f'h,{c},{r},{t}' for L,c,r,t in out]
    try: ed=json.load(open(f'/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/edges{b}.json'))
    except Exception as e: ed=[]
    def cr(l):
        c=ord(l[0])-65+3;n=int(l[1:]);return c,(n+1 if c%2 else n+2)
    for a,bb,k in ed:
        if T.get(a) in('Woods','Water','Orchard','Marsh') or T.get(bb) in('Woods','Water','Orchard','Marsh'): continue
        c1,r1=cr(a);c2,r2=cr(bb);lines.append(f'e,{c1},{r1},{c2},{r2},{k}')
    open(f'mod/terrainMaps/Board {b}.txt','w').write('\n'.join(lines)+'\n')
    print(b,Counter(t for _,_,_,t in out).most_common(6),len(ed))
