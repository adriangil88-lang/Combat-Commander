import json,subprocess
P='/home/claude/combat-commander/CombatCommanderPacifico.html'
o=open(P).read();i=o.index('const DATA=')+11
d,end=json.JSONDecoder().raw_decode(o[i:]);raw=o[i:i+end]
def run(f,name):
    dd=json.loads(raw);f(dd['maps']['maps'])
    open(P,'w').write(o[:i]+json.dumps(dd,separators=(',',':'),ensure_ascii=False)+o[i+end:])
    try:r=subprocess.run(['python3','-I','/home/claude/combat-commander/audit39/terr39.py'],capture_output=True,text=True)
    finally:open(P,'w').write(o)
    ok='VIOL' in r.stdout;print('DETECTADO' if ok else 'NO DETECTADO',name);return ok
def a(m):m['A']['hexes']['G10']['t']='Hill'
def b(m):
    for n,v in m['C']['hexes'].items():
        if v['t']=='Jungle':v['t']='Open';break
def c(m):del m['F']['hexes']['H5']
def e(m):
    for n,v in m['B']['hexes'].items():
        if v['t']=='Road':v['t']='Water';break
r=[run(a,'A G10 Open→Hill'),run(b,'C: una jungla pasa a Open'),run(c,'F: hex H5 eliminado'),run(e,'B: un Road pasa a Water')]
print(sum(r),'/',len(r))
