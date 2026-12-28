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
("const hs=[u.hex,...NB[u.hex]].filter(h=>ALLHEX.includes(h)&&!this.isWater(h)&&!this.hm[h].blaze);","const hs=[u.hex,...NB[u.hex],...NB[NB[u.hex][0]||u.hex]].filter(h=>ALLHEX.includes(h)&&!this.isWater(h)&&!this.hm[h].blaze);",'PAC-SMOKESCREEN','Humo a 2 hexágonos'),
("this.putSmoke(h);n++;left=left.filter(x=>x!==u);","this.putSmoke(h);n++;","PAC-SMOKESCREEN",'Varios humos por pelotón'),
("&&CAT[u.k].kind==='squad'&&!CAT[u.k].tank);if(!sq0.length)return;","&&CAT[u.k].kind!=='squad'&&!CAT[u.k].tank);if(!sq0.length)return;","PAC-SMOKESCREEN",'Humo con no pelotones'),
("this.addVP(s,2,'sin cuartel')","this.addVP(s,1,'sin cuartel')","PAC-NOQ",'Sin cuartel 1 PV'),
("(this.hm[h].fort||(!this.pac&&tankAt(h).length))&&this.at(h,o).length)","(this.hm[h].fort||(!this.pac&&tankAt(h).length))&&true)","PAC-DEMO",'Demoliciones sin unidad amiga'),
("this.addVP(OTHER[u.side],1,'heridas leves')","this.addVP(OTHER[u.side],2,'heridas leves')","PAC-LW",'Heridas leves 2 PV'),
("const nu=this.newUnit(t,u.side,{broken:u.broken,","const nu=this.newUnit(t,u.side,{broken:false,","PAC-LW",'Heridas leves repara'),
("if(c.kind==='squad'&&!c.tank){const lw=this.hasAct(u.side,'light wounds')","if(!c.tank){const lw=this.hasAct(u.side,'light wounds')","PAC-LW",'Heridas leves a cualquier unidad'),
("if(c.act===undefined&&c.actf)c.act=c.actf;","","PAC-DECK",'Sin normalizar actf'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);k=orig.rfind(a);open(p,'w',encoding='utf8').write(orig[:k]+b+orig[k+len(a):])  # última aparición: la primera puede ser código muerto (orderArtillery de Europa)
    try:
        out=subprocess.run(['node',R+'audit18/oracle18.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
