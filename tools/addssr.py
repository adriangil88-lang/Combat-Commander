import re,sys
def topsplit(t):
    out=[];d=0;cur=''
    for c in t:
        if c in '{[':d+=1
        if c in '}]':d-=1
        if c==',' and d==0:out.append(cur.strip());cur=''
        else:cur+=c
    if cur.strip():out.append(cur.strip())
    return out
def addssr(m):
    s=open('src/scen.js').read()
    parts=re.split(r'(?m)^(?=\{id:\d+,)',s);out=[]
    for p in parts:
        mm=re.match(r'\{id:(\d+),',p)
        if mm and int(mm.group(1)) in m:
            add=m[int(mm.group(1))]
            sm=re.search(r'ssr:\{([^\n]*)\}',p)
            cur=sm.group(1)
            for it in topsplit(add):
                k=it.split(':')[0]
                if re.search(r'(^|,\s*)'+k+r':',cur):
                    cur=re.sub(r'(^|,\s*)'+k+r':(?:\{[^}]*\}|\[[^\]]*\]|[^,}]*)',lambda x:x.group(1)+it,cur,1)
                else:cur=(cur+', ' if cur.strip() else '')+it
            p=p[:sm.start()]+'ssr:{'+cur+'}'+p[sm.end():]
        out.append(p)
    open('src/scen.js','w').write(''.join(out))
if __name__=='__main__':
    exec(open(sys.argv[1]).read())
