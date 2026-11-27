import json,re,sys
R=json.load(open('/tmp/np/sheet.json'))
src=open('src/scen.js').read()
parts=re.split(r'(?m)^(?=\{id:\d+,)',src)
M={'axis':'A','allies':'L','allied':'L'}
def nums(s):
    if s is None:return None
    s=s.strip().lower()
    if s=='all':return 'all'
    if s=='none':return []
    if 'depend' in s:return None
    n=[int(x) for x in re.findall(r'\d+',s)]
    return n or None
def chit(s):
    s=(s or '').strip().lower()
    if s=='random':return "'rand'"
    if s=='none':return 'null'
    return None
def fmt(n):
    return "'all'" if n=='all' else '['+','.join(map(str,n))+']'
log=[]
out=[]
for p in parts:
    m=re.match(r'\{id:(\d+),',p)
    if not m or 'no incluidos' not in p:out.append(p);continue
    gid=m.group(1);d=R.get(gid)
    if not d:out.append(p);continue
    ch=[]
    def sub(pat,rep,flags=0,last=False):
        global p
        ms=list(re.finditer(pat,p,flags))
        if not ms:return False
        mm=ms[-1] if last else ms[0]
        new=mm.expand(rep) if isinstance(rep,str) else rep(mm)
        if new!=mm.group(0):ch.append(new.strip()[:40])
        p=p[:mm.start()]+new+p[mm.end():]
        return True
    if d.get('vp') is not None:sub(r'vp:-?\d+',f"vp:{d['vp']}")
    if d.get('init') in M:sub(r"init:'[AL]'",f"init:'{M[d['init']]}'")
    if d.get('first') in M:sub(r"first:'[AL]'(?=,?\s*\n\s*ssr:)",f"first:'{M[d['first']]}'")
    # setup order
    st=d.get('setup',{})
    fa=[k for k in 'AL' if re.match(r'\s*first',st.get(k,''))]
    if len(fa)==1:sub(r"(deploy:\{mode:'seq', first:)'[AL]'",f"\\1'{fa[0]}'")
    elif 'last' in st.get('A','') and 'last' not in st.get('L','') and st.get('L','').strip().startswith('first') is False and not fa:pass
    for k in 'AL':
        mm=re.search(r'(\d+) hexes deep',st.get(k,''))
        if mm:sub(r'(deploy:\{[^\n]*?\b'+k+r':\{depth:)\d+',f"\\g<1>{mm.group(1)}")
    # control
    ca,cl=nums(d['control'].get('A')),nums(d['control'].get('L'))
    if ca is not None and cl is not None:
        sub(r'control:\{[^}]*\}',f"control:{{A:{fmt(ca)},L:{fmt(cl)}}}")
    # chits
    oa,ol=chit(d['chits'].get('A')),chit(d['chits'].get('L'))
    op=d.get('open','')
    if op and 'Land' in op:op='A,B,C,L,M'
    if op=='none':ol_=[]
    else:
        ol_=re.findall(r'\b[A-Z]\b',op.replace('and',' ')) if op else None
    if oa and ol:
        o=ol_ if ol_ is not None else None
        if o is not None:
            sub(r'obj:\{[^\n]*?\}(?=,\s*control)',"obj:{open:["+','.join("'%s'"%x for x in o)+"], A:"+oa+", L:"+ol+"}")
    log.append((gid,ch))
    out.append(p)
open('src/scen.js','w').write(''.join(out))
for g,c in log:print(g,len(c),c)
