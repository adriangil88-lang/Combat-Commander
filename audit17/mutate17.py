#!/usr/bin/env python3
"""Mutación del oráculo nº15 (Pacific). Uso: python3 audit17/mutate15.py [escenarios] [partidas] [índices]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w',encoding='utf8').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else 'C,G';n=sys.argv[2] if len(sys.argv)>2 else '1'
F='CombatCommanderPacifico.html'
M=[
("for(const u of us)u.sup=false;\n  for(const u of us)if(u.broken)","for(const u of us)u.sup=u.sup;\n  for(const u of us)if(u.broken)",'PAC-CHARGE','Carga no quita supresión'),
("for(const u of us)if(u.broken){u.broken=false;}","",'PAC-CHARGE','Carga no reagrupa'),
("for(const u of us)u.act=true;\n  this.chargeOp=true;","this.chargeOp=true;",'PAC-CHARGE','Carga no activa'),
("if(o==='charge')return (P.posture==='banzai'&&","if(o==='charge')return (",'PAC-CHARGE-LEGAL','Carga sin postura Banzai'),
("*orderCharge(s){const us=this.onMap(s).filter(u=>!u.act);","*orderCharge(s){const us=this.onMap(s);",'PAC-CHARGE','Carga reactiva unidades ya activadas'),
("card:this.chargeOp?undefined:fc[0]","card:fc[0]",'PAC-CHARGE-OPFIRE','Op Fire de Carga ofrece gastar carta'),
("ok=this.pac&&ps.length>=2;extra","ok=this.pac&&ps.length>=1;extra",'PAC-ENFILADE','Enfilada con una pieza'),
("extra={n:ps.length-1}","extra={n:ps.length}",'PAC-ENFILADE','Enfilada +1 de más'),
("if(this.pac&&r.w===r.c){/* A40","if(this.pac){/* A40",'PAC-EXPLO','Carga explosiva sin dobles'),
("bon2+=2;this.L(`${SIDENAME[s]} juega Bayonetas","bon2+=1;this.L(`${SIDENAME[s]} juega Bayonetas",'PAC-BAYONET','Bayonetas +1'),
("this.hm[h].fort='trench';this.L(`${SIDENAME[o]} juega Trinchera oculta","this.hm[h].fort='foxholes';this.L(`${SIDENAME[o]} juega Trinchera oculta",'PAC-HIDDEN','Trinchera oculta pone pozos'),
("if(hc.length&&this.isCrestHex(h))","if(hc.length)",'PAC-HIDDEN','Cueva oculta sin cresta'),
("if(k==='m'){this.hm[h].fort='mines';this.L(`${SIDENAME[o]} juega Trampa de pinchos","if(k==='m'){this.hm[h].fort='wire';this.L(`${SIDENAME[o]} juega Trampa de pinchos",'PAC-PANJI','Panji minas pone alambrada'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);k=orig.rfind(a);open(p,'w',encoding='utf8').write(orig[:k]+b+orig[k+len(a):])  # última aparición: la primera puede ser código muerto (orderArtillery de Europa)
    try:
        out=subprocess.run(['node',R+'audit17/oracle17.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
