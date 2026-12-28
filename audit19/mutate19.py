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
("if(a==='hand grenades')ok=sts.some(t=>targets.some(h=>adj(t.hex,h)));","if(a==='hand grenades')ok=true;","PAC-FIREOPT",'Granadas sin adyacencia'),
("else if(a==='sustain fire')ok=ps.some(p=>p.w&&(CAT[this.wpns[p.w].k].mg||CAT[this.wpns[p.w].k].mortar));","else if(a==='sustain fire')ok=ps.some(p=>p.w);","PAC-FIREOPT",'Fuego sostenido con cualquier arma'),
("&&CAT[this.units[p.u].k].nat===CARDS[c].nat);","&&true);","PAC-FIREOPT",'Puntería de otra facción'),
("ok=this.P[s].posture==='defend'&&ps.some(p=>p.w&&CAT[this.wpns[p.w].k].fp>=5)","ok=ps.some(p=>p.w&&CAT[this.wpns[p.w].k].fp>=5)","PAC-FIREOPT",'Bore sighting sin defensa'),
("ok=this.pac&&ps.length>=2;extra={n:ps.length-1}","ok=this.pac;extra={n:ps.length-1}","PAC-FIREOPT",'Enfilada con 1 pieza'),
("bonus:a==='enfilade'?extra.n:2,","bonus:a==='enfilade'?extra.n:3,","PAC-FIREOPT",'Bonus 3'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);k=orig.rfind(a);open(p,'w',encoding='utf8').write(orig[:k]+b+orig[k+len(a):])  # última aparición: la primera puede ser código muerto (orderArtillery de Europa)
    try:
        out=subprocess.run(['node',R+'audit19/oracle19.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
