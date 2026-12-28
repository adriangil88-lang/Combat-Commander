#!/usr/bin/env python3
"""Mutación del oráculo nº12 (Pacific). Uso: python3 audit12/mutate12.py [escenarios] [partidas] [índices]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w',encoding='utf8').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else 'C,E,G,M2';n=sys.argv[2] if len(sys.argv)>2 else '1'
F='CombatCommanderPacifico.html'
M=[
("if(2*d<=tot){this.L(`${esName(v.k)} es eliminado","if(2*d<tot){this.L(`${esName(v.k)} es eliminado",'PAC-DEFROLL','Mitad exacta no elimina'),
("if(d<tot||(d===tot&&moving))yield* this.breakUnit(v);","if(d<=tot)yield* this.breakUnit(v);",'PAC-DEFROLL','Empate rompe siempre'),
("else if(d===tot)this.suppress(v);}}","else if(d===tot+1)this.suppress(v);}}",'PAC-DEFROLL','Suprimir en d=at+1'),
("if(2*d<=tot){this.L(`${esName(v.k)} es eliminado","if(3*d<=tot){this.L(`${esName(v.k)} es eliminado",'PAC-DEFROLL','Elimina a un tercio'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w',encoding='utf8').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit13/oracle13.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
