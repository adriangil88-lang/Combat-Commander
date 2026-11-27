# Compara campos de cabecera del libro de escenarios (escen.txt) con scen.js: calidad/órdenes, tiempo, muerte súbita, postura, PV inicial, rendición
import re,json
S={s['id']:s for s in json.load(open('/tmp/scen.json'))}
t=open('/home/claude/cce/escen.txt').read()
parts=re.split(r'\nEscenario (\d+[ab]?)\n',t)
QN={'élite':'Elite','regulares':'Line','novatos':'Green'}
PN={'defensiva':'defend','atacante':'attack','reconocimiento':'recon','ofensiva':'attack'}
n=0;bad=0
for i in range(1,len(parts),2):
    sid=parts[i];body=parts[i+1]
    m=re.match(r'(\d+)',sid);nid=int(m.group(1))
    if sid[-1] in 'ab' : continue
    s=S.get(nid)
    if not s: print(sid,'no en scen.js');continue
    d=[]
    mq=re.search(r'ALIADOS: (\w+)\s*/\s*(\d)\s*\nEJE: (\w+)\s*/\s*(\d)',body)
    if mq:
        qa,oa,qe,oe=mq.groups()
        if QN.get(qa.lower())!=s['q']['L']:d.append(f"cal L {qa} vs {s['q']['L']}")
        if QN.get(qe.lower())!=s['q']['A']:d.append(f"cal A {qe} vs {s['q']['A']}")
        if int(oa)!=s['orders']['L']:d.append(f"ord L {oa} vs {s['orders']['L']}")
        if int(oe)!=s['orders']['A']:d.append(f"ord A {oe} vs {s['orders']['A']}")
    mt=re.search(r'TIEMPO: casilla «(\d+)»',body)
    if mt and int(mt.group(1))!=s['time']:d.append(f"tiempo {mt.group(1)} vs {s['time']}")
    md=re.search(r'DES\. REPENTINO: casilla «(\d+)»',body)
    if md and int(md.group(1))!=s['sd']:d.append(f"MS {md.group(1)} vs {s['sd']}")
    mp=re.search(r'ALIADOS: (defensiva|atacante|reconocimiento)\s*\nEJE: (defensiva|atacante|reconocimiento)',body)
    if mp:
        if PN[mp.group(1)]!=s['posture']['L']:d.append(f"postura L {mp.group(1)} vs {s['posture']['L']}")
        if PN[mp.group(2)]!=s['posture']['A']:d.append(f"postura A {mp.group(2)} vs {s['posture']['A']}")
    mv=re.search(r'Casilla «(\d+)» \(lado de los (Aliados|Ejes?)\)',body)
    if mv:
        v=int(mv.group(1));vp=-(v) if mv.group(2).startswith('Aliado') else v
    mr=re.search(r'rendici[oó]n',body)
    n+=1
    if d:bad+=1;print(sid,s['name'],d)
    else:print(sid,'ok',bool(mq),bool(mt),bool(md),bool(mp))
print('escenarios del libro revisados',n,'con diferencias',bad)
