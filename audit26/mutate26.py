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
("W.broken=true;/* E71: vuelve al juego AVERIADA */","","PAC-EV71",'Scrounge arma sana'),
("const hs=[h,...NB[h]].filter(x=>!this.impass(x));/* E79: solo se excluyen hexes impasables */","const hs=[h,...NB[h]].filter(x=>!this.impass(x)&&this.figIn(x,u.side)+this.fig(u)<=this.STK&&!this.enemyIn(x,u.side));","PAC-EV79",'WW excluye hexes enemigos'),
("const hs=NB[u.hex].filter(x=>!this.impass(x));/* E75: solo se excluyen hexes impasables */","const hs=NB[u.hex].filter(x=>!this.impass(x)&&!this.enemyIn(x,s));","PAC-EV75",'Stealth sin hex enemigo'),
("const hs=[h,...NB[h]].filter(x=>!this.impass(x));/* E74c: solo se excluyen hexes impasables */","const hs=[h,...NB[h]].filter(x=>!this.impass(x)&&!this.enemyIn(x,'A'));","PAC-EV74",'Spider sin hex enemigo'),
("[{v:'no',label:'No colocarlo'}].concat(hs.map(x=>({v:x,label:x,hex:x}))));if(h==='no')return;","hs.map(x=>({v:x,label:x,hex:x})));","PAC-EV61",'Héroe obligatorio'),
("if(this.P[o].cas.length>this.P[s].cas.length)this.addVP(s,1,'sed de sangre","if(this.P[o].cas.length>=this.P[s].cas.length)this.addVP(s,1,'sed de sangre","PAC-EV-VP",'Battlelust con empate'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);k=orig.rfind(a);open(p,'w',encoding='utf8').write(orig[:k]+b+orig[k+len(a):])  # última aparición: la primera puede ser código muerto (orderArtillery de Europa)
    try:
        out=subprocess.run(['node',R+'audit26/oracle26.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
