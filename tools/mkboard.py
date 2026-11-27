import json,sys
S='/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad'
def cr(l):
    c=ord(l[0])-65+3;n=int(l[1:]);return c,(n+1 if c%2 else n+2)
def mk(b,spec,roads=''):
    R=set(roads.split())
    cells=[l.split(',') for l in open('mod/terrainMaps/Board 1.txt') if l.startswith('h')]
    T={}
    for t,ls in spec.items():
        for l in ls.split(): T[l]=t
    for l in R:
        if l not in T: T[l]='Road'
    def label(c,r): return f'{chr(65+c-3)}{r-1 if c%2 else r-2}'
    out=[]
    for _,c,r,_t in cells:
        L=label(int(c),int(r)); out.append(f'h,{c},{r},{T.get(L,"Open")}')
        if L in R and T.get(L) not in('Road','Wood trail','Stream','Water'): out.append(f'a,{c},{r},Road,true')
    edges=json.load(open(f'{S}/edges{b}.json'))
    for a,bb,k in edges:
        if T.get(a,'') in('Woods','Wood trail','Water','Orchard') or T.get(bb,'') in('Woods','Wood trail','Water','Orchard'): continue
        c1,r1=cr(a);c2,r2=cr(bb);out.append(f'e,{c1},{r1},{c2},{r2},{k}')
    open(f'mod/terrainMaps/Board {b}.txt','w').write('\n'.join(out)+'\n')
    print(b,len(out),'lines;',len(edges),'edges detected')
if __name__=='__main__':
    which=sys.argv[1]
    exec(open(f'tools/spec{which}.py').read())
