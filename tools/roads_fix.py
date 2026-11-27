import json
exec(open('/home/claude/cce/tools/maps2.py').read().split("OBJN=")[0])
d=json.load(open('build/maps.json'))
M=d['maps']
M['14w']['links']=[list(x) for x in M['14']['links']]
def nb(L):
    c,r=cr(L);res=[]
    for dc,dr in ([(0,-1),(0,1),(-1,0),(-1,1),(1,0),(1,1)] if c%2==1 else [(0,-1),(0,1),(-1,-1),(-1,0),(1,-1),(1,0)]):
        cc,rr=c+dc,r+dr
        if 3<=cc<=17: res.append(label(cc,rr))
    return res
for b in ['30','35','42','43n','34']:
    H=M[b]['hexes'];lk=M[b]['links']
    have={(a,n) for a,n,k in lk}|{(n,a) for a,n,k in lk}
    add=0
    for L,h in H.items():
        if not h.get('road'): continue
        for n in nb(L):
            if n in H and H[n].get('road') and (L,n) not in have and L<n:
                lk.append([L,n,'road']);have|={(L,n),(n,L)};add+=1
    print(b,'added',add,'total',len(lk))
json.dump(d,open('build/maps.json','w'))
