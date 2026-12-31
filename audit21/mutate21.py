#!/usr/bin/env python3
"""Mutación del oráculo nº18 (Pacific). Uso: python3 audit17/mutate15.py [escenarios] [partidas] [índices]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w',encoding='utf8').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else 'C,G';n=sys.argv[2] if len(sys.argv)>2 else '1'
F='CombatCommanderPacifico.html'
M=[
(".filter(([k])=>!(mode==='hidden'&&k.startsWith('Sighting')))","",'PAC-HIDDENUNIT','Unidad oculta ofrece Avistamiento'),
("&&!this.at(h).length&&this.hexCover(h)>=1);}","&&this.hexCover(h)>=1);}",'PAC-HIDDENUNIT','Unidad oculta sobre hex ocupado'),
("&&!this.at(h).length&&this.hexCover(h)>=1);}","&&!this.at(h).length);}",'PAC-HIDDENUNIT','Unidad oculta sin cobertura'),
("const dh=new Set(this.deployHexes(s,{}));hs=ALLHEX.filter(h=>dh.has(h)&&","const dh=new Set(this.deployHexes(s,{}));hs=ALLHEX.filter(h=>true&&",'PAC-HIDDENUNIT','Unidad oculta fuera del despliegue'),
("if(st.sus&&r.w===r.c){","if(st.sus){","PAC-SUSTAIN",'Fuego sostenido rompe sin dobles'),
("for(let i=0;i<st.sus;i++){const mg=firingW","for(let i=0;i<Math.min(1,st.sus);i++){const mg=firingW","PAC-SUSTAIN",'No acumulable'),
("{const bn=op.bonus||2;st.mods.push(bn);st.fp+=bn;}}","{const bn=op.act==='sustain fire'?1:(op.bonus||2);st.mods.push(bn);st.fp+=bn;}}","PAC-SUSTAIN-FP",'Sostenido +1 PF'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);k=orig.rfind(a);open(p,'w',encoding='utf8').write(orig[:k]+b+orig[k+len(a):])  # última aparición: la primera puede ser código muerto (orderArtillery de Europa)
    try:
        out=subprocess.run(['node',R+'audit21/oracle21.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
