import json,sys,numpy as np
sys.path.insert(0,'/home/claude/cce/tools')
from automap import load
exec(open('tools/maps2.py').read().split("OBJN=")[1].split('\n')[0].join(["OBJN=",""]) if False else "")
src=open('tools/maps2.py').read()
i=src.index('OBJN=');j=src.index('\n',src.index("'73':",i))
exec(src[i:j])
raw=json.load(open('build/maps_raw.json'))
def patch(im,x,y):
    p=im[y-16:y+17,x-16:x+17]
    return ((p.min(2)>215)).astype(float).ravel()
T=[];N=[]
new=['52']
for b,m in raw.items():
    if b in new or b not in OBJN: continue
    im=load(b)
    for o in m['objs']:
        n=OBJN[b].get(o['hex'])
        if n: T.append(patch(im,o['x'],o['y']));N.append(n)
T=np.array(T);N=np.array(N);print(len(T),np.bincount(N))
# leave-one-out
ok=0
for i in range(len(T)):
    d=((T-T[i])**2).sum(1);d[i]=1e9
    ok+=N[d.argmin()]==N[i]
print('loo',ok/len(T))
res={}
for b in new:
    im=load(b);m=raw[b]
    guess={}
    for o in m['objs']:
        d=((T-patch(im,o['x'],o['y']))**2).sum(1);guess[o['hex']]=(int(N[d.argmin()]),float(d.min()))
    import itertools
    hx=[o['hex'] for o in m['objs']]
    cost=np.array([[min(((T[N==n]-patch(im,o['x'],o['y']))**2).sum(1)) for n in range(1,6)] for o in m['objs']])
    best=min(itertools.permutations(range(5)),key=lambda p:sum(cost[i][p[i]] for i in range(5)))
    guess={hx[i]:(best[i]+1,float(cost[i][best[i]])) for i in range(5)}
    nums=[v[0] for v in guess.values()]
    print(b,guess,'OK' if sorted(nums)==[1,2,3,4,5] else 'DUP')
    res[b]={h:v[0] for h,v in guess.items()}
json.dump(res,open('build/objn_52.json','w'))
