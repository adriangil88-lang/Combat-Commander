#!/usr/bin/env python3
"""Mutación del oráculo nº9. Uso: python3 audit9/mutate6.py [escenarios] [partidas]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else '1,2,3,4,51,12';n=sys.argv[2] if len(sys.argv)>2 else '3'
M=[
('game.js',"if(num>=C.fix[0]&&num<=C.fix[1]){w.broken=false;","if(num>C.fix[0]&&num<=C.fix[1]){w.broken=false;",'RHEX-WPN-FIX','Reparación excluye el primer hex del rango'),
('game.js',"else if(num>=C.elim[0]&&num<=C.elim[1]){","else if(num>=C.elim[0]&&num<C.elim[1]){",'RHEX-WPN-ELIM','Eliminación excluye el último hex del rango'),
('events.js',"return yr>=a&&yr<=b;}","return yr>=a&&yr<b;}",'SUP-OPT','Tabla de apoyo excluye el último año'),
('events.js',".filter(([k])=>!(mode!=='reinforcements'&&k.startsWith('Radio')))",".filter(([k])=>true)",'SUP-OPT','Radios fuera de Refuerzos'),
('events.js',"hs=[h,...NB[h]].filter(x=>!this.impass(x));","hs=[h,...NB[h],...NB[NB[h][0]]].filter(x=>!this.impass(x));",'SUP-HEX','Infiltración a distancia 2'),
('events.js',"&&this.hexCover(h)>=1);}","&&this.hexCover(h)>=0);}",'SUP-HEX','Unidad oculta con cobertura 0'),
('events.js',"&&!this.impass(h)&&!this.at(h).length&&this.hexCover(h)>=1","&&!this.impass(h)&&this.hexCover(h)>=1",'SUP-HEX','Unidad oculta en hex ocupado'),
('flow.js',"if((this.pStat(p).box||'').includes('F'))ps.push(p);\n   if(ps.some(p=>ALLHEX.some(h=>this.canHit(p,h))))res.push","if(true)ps.push(p);\n   if(ps.some(p=>ALLHEX.some(h=>this.canHit(p,h))))res.push",'AF-OPT','Fuego de asalto ofrecido con piezas sin PF recuadrado'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(f,a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit9/oracle9.js',scen,n,'1'],capture_output=True,text=True,timeout=1500).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)
