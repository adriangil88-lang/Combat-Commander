#!/usr/bin/env python3
"""Mutación del oráculo nº15 (Pacific). Uso: python3 audit16/mutate15.py [escenarios] [partidas] [índices]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w',encoding='utf8').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else 'C,G';n=sys.argv[2] if len(sys.argv)>2 else '1'
F='CombatCommanderPacifico.html'
M=[
("if(k==='smoke'){this.smokePool.push(this.hm[x].smoke);delete this.hm[x].smoke;","if(k==='smoke'){this.smokePool.push(this.hm[x].smoke);",'PAC-DISPERSE','Dispersar no retira el humo'),
("this.stars.splice(+x,1)[0]","this.stars.splice(+x,2)[0]",'PAC-DISPERSE','Dispersar retira dos bengalas'),
("else if(cd.tr==='d'){this.inTrig++;","else if(false){this.inTrig++;",'PAC-DISPERSE','Dispersar no se aplica'),
("if(this.pac&&this.inTrig){(this.pendSight=","if(false&&this.pac&&this.inTrig){(this.pendSight=",'PAC-SIGHT','Avistamiento se mueve dentro del disparador'),
("let srcs=[...new Set(this.sights.filter(q=>q!==h))];","let srcs=[...new Set(this.sights)];",'PAC-SIGHT','Avistamiento no exige uno distinto'),
("if(nh>hind){if(!ord)fp+=hind-nh;hind=nh;}","if(nh>hind+1){if(!ord)fp+=hind-nh;hind=nh;}",'PAC-NIGHT-HIND','Estorbo nocturno con un punto menos'),
("lit(h){return !!(this.stars&&this.stars.some(x=>hexDist(x,h)<=2));}","lit(h){return !!(this.stars&&this.stars.some(x=>hexDist(x,h)<=1));}",'PAC-NIGHT-HIND','Bengala ilumina solo a 1'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);k=orig.rfind(a);open(p,'w',encoding='utf8').write(orig[:k]+b+orig[k+len(a):])  # última aparición: la primera puede ser código muerto (orderArtillery de Europa)
    try:
        out=subprocess.run(['env','NIGHT=1','node',R+'audit16/oracle16.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
