#!/usr/bin/env python3
"""Mutación del oráculo nº12 (Pacific). Uso: python3 audit12/mutate12.py [escenarios] [partidas] [índices]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w',encoding='utf8').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else 'C,G';n=sys.argv[2] if len(sys.argv)>2 else '1'
F='CombatCommanderPacifico.html'
M=[
("P.deck.pop();if(a==='hand')P.hand.push(c);else P.disc.push(c);","P.deck.pop();if(a==='hand')P.hand.push(c);else P.hand.push(c);",'PAC-RECON','Descartar mete la carta en la mano'),
("P.deck.pop();if(a==='hand')P.hand.push(c);else P.disc.push(c);","P.deck.pop();P.disc.push(c);",'PAC-RECON','Coger a la mano la descarta'),
("L.act=true;this.L(`${esName(L.k)} se activa para Reconocer.`","this.L(`${esName(L.k)} se activa para Reconocer.`",'PAC-RECON','Reconocer no activa al líder'),
("this.sights.splice(this.sights.indexOf(h),1);","",'PAC-INFIL','Revelar no retira avistamiento'),
("this.addVP(OTHER[s],o[2],'infiltración');","",'PAC-INFIL','Ocultar sin coste en PV'),
("if(u.wpn)this.wpns[u.wpn].loc='unit';}\n  this.L(`Infiltración","if(u.wpn)this.wpns[u.wpn].loc='cas';}\n  this.L(`Infiltración",'PAC-INFIL','El arma no acompaña'),
("a[0]==='s'){u.sup=false;this.L(`Se retira la supresión de ${this.uname(u)}.`,'good');}else{u.broken=false;this.L(`${this.uname(u)} se reagrupa.`,'good');}\n   pts--;","a[0]==='s'){u.sup=false;u.broken=false;this.L(`Se retira la supresión de ${this.uname(u)}.`,'good');}else{u.broken=false;u.sup=false;this.L(`${this.uname(u)} se reagrupa.`,'good');}\n   pts--;",'PAC-REVIVE','Un punto hace dos efectos'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w',encoding='utf8').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit14/oracle14.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
