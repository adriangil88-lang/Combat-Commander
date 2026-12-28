#!/usr/bin/env python3
"""Mutación del oráculo nº10. Uso: python3 audit9/mutate6.py [escenarios] [partidas]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else '1,2,3,4,51,12';n=sys.argv[2] if len(sys.argv)>2 else '3'
M=[
('flow.js',"const val=r.prod-(l.hind||0);this.L(","const val=r.prod-(l.hind||0)+1;this.L(",'ORD-HIT','Puntería +1 gratis'),
('flow.js',"const val=r.prod-(l.hind||0);this.L(","const val=r.prod;this.L(",'ORD-HIT','Puntería ignora el Estorbo'),
('flow.js',"if(val<=rng){if(this.audit)","if(val<rng){if(this.audit)",'ORD-HIT','Puntería: empate impacta'),
('flow.js',"if(!ord)fp-=hind;","fp-=hind;",'ORD-FP-BASE','Ordnance resta Estorbo al PF'),
('flow.js',"fp+=hh;\n  let night","if(!ord)fp+=hh;\n  let night",'ORD-FP-BASE','Ordnance sin ventaja de altura'),
('flow.js',"const rng=hexDist(t.hex,T);const l=this.spotLos(ps[0],T);","const rng=hexDist(t.hex,T)+1;const l=this.spotLos(ps[0],T);",'ORD-','Alcance de puntería +1'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(f,a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit10/oracle10.js',scen,n,'1'],capture_output=True,text=True,timeout=1500).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)
