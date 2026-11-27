import re,glob
V={}
for f in sorted(glob.glob('/tmp/np/v/m*.py'),key=lambda x:int(re.search(r'm(\d+)',x).group(1))):exec(open(f).read())
src=open('src/scen.js').read()
parts=re.split(r'(?m)^(?=\{id:\d+,)',src);out=[];rep=[]
def fl(l):return "'all'" if l=='all' else '['+','.join(map(str,l))+']'
def ch(c):return 'null' if c is None else "'rand'" if c=='r' else "'%s'"%c
for p in parts:
    m=re.match(r'\{id:(\d+),',p)
    if not m or int(m.group(1)) not in V:out.append(p);continue
    i=int(m.group(1));v=V[i];o=p;
    def sub(pat,new,n=1):
        global p
        mm=re.search(pat,p)
        if mm:p=p[:mm.start()]+new+p[mm.end():]
        else:rep.append((i,'NOPAT',pat))
    if 'vp' in v:sub(r'vp:-?\d+',f"vp:{v['vp']}")
    if 't' in v:sub(r'time:\d+, sd:\d+',f"time:{v['t'][0]}, sd:{v['t'][1]}")
    if 'qA' in v:
        sub(r'q:\{[^}]*\}',f"q:{{A:'{v['qA'][0]}',L:'{v['qL'][0]}'}}");sub(r'orders:\{[^}]*\}',f"orders:{{A:{v['qA'][1]},L:{v['qL'][1]}}}")
    elif 'qL' in v:
        mq=re.search(r"q:\{A:'(\w+)',L:'\w+'\}",p);sub(r'q:\{[^}]*\}',f"q:{{A:'{mq.group(1)}',L:'{v['qL'][0]}'}}")
        mo=re.search(r'orders:\{A:(\d+),L:\d+\}',p);sub(r'orders:\{[^}]*\}',f"orders:{{A:{mo.group(1)},L:{v['qL'][1]}}}")
    if 'post' in v:sub(r'posture:\{[^}]*\}',f"posture:{{A:'{v['post'][0]}',L:'{v['post'][1]}'}}")
    if 'init' in v:sub(r"init:'[AL]'",f"init:'{v['init']}'")
    if 'first' in v:sub(r"first:'[A-Za-z]+'(?=,?\s*\n\s*ssr:)",f"first:'{v['first']}'")
    if 'surr' in v:sub(r'surrender:\{[^}]*\}',f"surrender:{{A:{v['surr'][0]},L:{v['surr'][1]}}}")
    if 'open' in v or 'chits' in v:
        om=re.search(r'obj:\{open:\[([^\]]*)\], A:([^,]+), L:([^,}]+)(.*?)\}(?=,\s*control)',p)
        op=v.get('open',None)
        opens=om.group(1) if op is None else ','.join("'%s'"%x for x in op)
        a,l=(ch(v['chits'][0]),ch(v['chits'][1])) if 'chits' in v else (om.group(2),om.group(3))
        sub(r'obj:\{open:\[[^\]]*\], A:[^,]+, L:[^,}]+.*?\}(?=,\s*control)',f"obj:{{open:[{opens}], A:{a}, L:{l}{om.group(4)}}}")
    if 'ctl' in v:sub(r'control:\{[^}]*\}',f"control:{{A:{fl(v['ctl'][0])},L:{fl(v['ctl'][1])}}}")
    if 'set' in v:
        (oa,da),(ol,dl)=v['set']
        first=('A' if oa=='f' else 'L' if ol=='f' else None)
        if first and oa!=ol:
            mm=re.search(r"deploy:\{mode:'seq', first:'[AL]'",p)
            if mm:p=p[:mm.start()]+"deploy:{mode:'seq', first:'"+first+"'"+p[mm.end():]
        for s,d in (('A',da),('L',dl)):
            if isinstance(d,int):
                mm=re.search(r'(deploy:\{[^\n]*?\b'+s+r':\{depth:)\d+',p)
                if mm:p=p[:mm.start()]+mm.group(1)+str(d)+p[mm.end():]
                else:rep.append((i,'nodepth',s,d))
    if p!=o:rep.append((i,'changed'))
    out.append(p)
open('src/scen.js','w').write(''.join(out))
print([r for r in rep if r[1]!='changed']);print(len([r for r in rep if r[1]=='changed']),'changed')
