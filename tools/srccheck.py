# Auditoría de datos: compara cada escenario con su .vsav de origen (OB, reservas, calidad, órdenes, MS, rendición, objetivos, control, mapa)
import sys,re,glob,json,collections
exec(open('/home/claude/cce/tools/vsav2scen.py').read().split("\nif __name__")[0])
S={s['id']:s for s in json.load(open('/tmp/scen.json'))}
def ms(ob):
    c=collections.Counter()
    for e in ob:
        n=e[0];k=e[1];t=(e[2] or {}).get('t') if len(e)>2 else None
        n=re.sub(r'^[GSUBFIP]:','',n)
        c[(n,t)]+=k
    return c
tot=0;bad=0;out=[]
for f in sorted(glob.glob('/home/claude/cce/**/*.vsav',recursive=True)):
    m=re.match(r'(\d+)',f.split('/')[-1])
    if not m:continue
    nid=int(m.group(1)); 
    key=nid
    if nid not in S:
        out.append((f.split('/')[-1],'sin escenario con ese id'));continue
    try:x=extract(f)
    except Exception as e:
        out.append((f.split('/')[-1],'extract falla '+str(e)[:60]));continue
    s=S[nid];d=[]
    for side in 'AL':
        a=ms(x['ob'][side]);b=ms(s['ob'][side])
        if a!=b:
            miss=a-b;extra=b-a
            d.append(f"OB {side}: falta {dict(miss)} sobra {dict(extra)}")
    for side in 'AL':
        if x['q'].get(side)!=s['q'][side]:d.append(f"calidad {side} {x['q'].get(side)} vs {s['q'][side]}")
        if x['orders'].get(side)!=s['orders'][side]:d.append(f"órdenes {side} {x['orders'].get(side)} vs {s['orders'][side]}")
        if x['surrender'].get(side)!=s['surrender'][side]:d.append(f"rendición {side} {x['surrender'].get(side)} vs {s['surrender'][side]}")
    if x['sd']!=s['sd']:d.append(f"MS {x['sd']} vs {s['sd']}")
    if sorted(x['open'])!=sorted([c for c in s['obj']['open'] if c!='rand']):d.append(f"obj abiertos {x['open']} vs {s['obj']['open']}")
    if x['board']!=str(s['map']) and not str(s['map']) in x['board']:d.append(f"mapa {x['board']} vs {s['map']}")
    if x['nats']!=s['nat']:d.append(f"naciones {x['nats']} vs {s['nat']}")
    for side in 'AL':
        if s['control']=='deploy':continue
        a=x['control'][side];b=s['control'][side]
        if (a=='all')!=(b=='all') or (a!='all' and sorted(a)!=sorted(b)):d.append(f"control {side} {a} vs {b}")
    tot+=1
    if d:bad+=1;out.append((f.split('/')[-1],d))
print('revisados',tot,'con diferencias',bad)
for o in out:print(o)
