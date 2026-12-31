import json,subprocess
P='/home/claude/combat-commander/CombatCommanderPacifico.html'
orig=open(P).read()
i=orig.index('const SCEN = ')+len('const SCEN = ')
d,end=json.JSONDecoder().raw_decode(orig[i:])
def run(fn,name):
    dd=json.loads(json.dumps(d));fn(dd)
    open(P,'w').write(orig[:i]+json.dumps(dd,indent=0,ensure_ascii=False)+orig[i+end:])
    try:
        r=subprocess.run(['node','/home/claude/combat-commander/audit38/oracle38.js'],capture_output=True,text=True,timeout=300)
        ok='VIOL' in r.stdout
    finally: open(P,'w').write(orig)
    print(('DETECTADO' if ok else 'NO DETECTADO'),name);return ok
S=lambda dd,i:[s for s in dd if s['id']==i][0]
def m1(dd):
    for e in S(dd,'I')['ob']['A']:
        if e[0]=='Light Mortar':e[1]=3
def m2(dd): S(dd,'E')['ob']['A']=[e for e in S(dd,'E')['ob']['A'] if e[0]!='Battalion Gun']
def m3(dd):
    s=S(dd,'A');s['ob']['A'],s['ob']['L']=s['ob']['L'],s['ob']['A']
def m4(dd): S(dd,'B')['ob']['A'].append(['Sgt Fantasma',1])
def m5(dd):
    for e in S(dd,'F')['ob']['A']:
        if e[0].lower()=='cave':e[1]+=1
def m6(dd):
    for e in S(dd,'C')['ob']['L']:
        if e[0]=='Radio:75mm':e[2]={'t':3}
def m7(dd): S(dd,'C')['fixedForts']['wire'].pop()
def m8(dd): S(dd,'E')['fixedForts']={'bunker':['L6']}
r=[run(m6,'C: radio llega en casilla 3 (módulo: 9)'),run(m7,'C: un alambre menos'),run(m8,'E: bunker en L6 en vez de L5'),run(m1,'I: mortero ligero japonés 1→3'),run(m2,'E: sin cañón de batallón'),run(m3,'A: bandos intercambiados'),run(m4,'B: unidad inventada'),run(m5,'F: una cueva de más')]
print(sum(r),'/',len(r))
