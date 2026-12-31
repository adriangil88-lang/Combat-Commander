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
("if(this.pac&&CAT[u.k].special==='scout')return !op&&this.scoutMortars(u).length>0;","if(this.pac&&CAT[u.k].special==='scout')return true;","PAC-SCOUT",'Scout siempre activable'),
("&&!this.inMelee(u.hex)&&u.wpn&&this.wpns[u.wpn].loc==='unit'","&&u.wpn&&this.wpns[u.wpn].loc==='unit'","PAC-SCOUT",'Scout activa morteros en melé'),
("&&this.los(sc.hex,h).ok&&hexDist(u.hex,h)<=CAT","&&hexDist(u.hex,h)<=CAT","PAC-SCOUT",'Scout sin LOS'),
("(sogeki?r.prod:r.sum)","(sogeki?r.sum:r.sum)","PAC-SOGEKI",'Sogeki suma dados'),
("single:sogeki}","single:false}","PAC-SOGEKI",'Sogeki afecta a todos'),
("ord:!!(this.pac&&CAT[u.k].special==='sogeki')","ord:false","PAC-SOGEKI",'Sogeki no es ordnance'),
("if(!(op&&this.pac&&CAT[u.k].special==='sogeki'))ps.push","ps.push","PAC-SOGEKI",'Sogeki hace Op Fire'),
("if(this.pac&&p.w&&CAT[this.wpns[p.w].k].mortar&&this.scoutAct&&this.scoutAct.size){","if(false){","PAC-SCOUT-SPOT",'Sin spotting'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);k=orig.rfind(a);open(p,'w',encoding='utf8').write(orig[:k]+b+orig[k+len(a):])  # última aparición: la primera puede ser código muerto (orderArtillery de Europa)
    try:
        out=subprocess.run(['node',R+'audit22/oracle22.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
