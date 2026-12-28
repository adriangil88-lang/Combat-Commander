#!/usr/bin/env python3
"""Mutación del oráculo nº12 (Pacific). Uso: python3 audit12/mutate12.py [escenarios] [partidas] [índices]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w',encoding='utf8').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else 'C,E,G';n=sys.argv[2] if len(sys.argv)>2 else '1'
F='CombatCommanderPacifico.html'
M=[
("if(dl>0&&!this.isWater(to))c+=dl;}/* T89.1 cuesta arriba: +1 PM por nivel */","if(dl>0&&!this.isWater(to))c+=dl+1;}/* T89.1 cuesta arriba: +1 PM por nivel */",'PAC-MOVE','Cuesta arriba +1 de más'),
("if(dl>0&&!this.isWater(to))c+=dl;}/* T89.1 cuesta arriba: +1 PM por nivel */","if(dl>0&&!this.isWater(to))c+=1;}/* T89.1 cuesta arriba: +1 PM por nivel */",'PAC-MOVE','Cuesta arriba +1 fijo (2 niveles = 1)'),
("u.slot=Math.min(12,this.time+1);this.L(`${esName(u.k)} (Banzai)","u.slot=Math.min(12,this.time+2);this.L(`${esName(u.k)} (Banzai)",'PAC-BANZAI-ELIM','Banzai: casilla +2'),
("const bz=!!(this.pac&&this.P[s].posture==='banzai'&&this.P[s].nat==='J'&&","const bz=!!(this.pac&&this.P[s].posture==='banzai'&&this.P[s].nat==='J'&&false&&",'PAC-BANZAI-ELIM','Banzai ignorado'),
("get STK(){return this.sc.ssr.stal?99:(this.pac&&!this.inSetup?99:7);}","get STK(){return this.sc.ssr.stal?99:7;}",'PAC-STACK-ENF','Apilamiento de Europa (eliminación forzosa)'),
("if(fgp>7)best-=fgp-7;}","if(fgp>8)best-=fgp-8;}",'PAC-STACK-COVER','Penalización de apilamiento desde 9 figuras'),
("if(fgp>7)best-=fgp-7;}","if(fgp>7)best-=1;}",'PAC-STACK-COVER','Penalización fija −1'),
("this.addVP(x,1,'defensor, avance del tiempo')","this.addVP(x,0,'defensor, avance del tiempo')",'PAC-DEFVP','Defensor sin +1 por avance'),
("if(c.kind==='squad')return 2;if(c.kind==='team')return 1;return 1+c.cmd;}","if(c.kind==='squad')return 3;if(c.kind==='team')return 1;return 1+c.cmd;}",'PAC-VP','Escuadra vale 3 PV'),
("if(c.kind==='squad')return 2;if(c.kind==='team')return 1;return 1+c.cmd;}","if(c.kind==='squad')return 2;if(c.kind==='team')return 1;return 1;}",'PAC-VP','Líder siempre 1 PV'),
("if((this.irr||this.sc.ssr.stal)&&!this.meleeNow)return;for(;;){","for(;;){",'PAC-MELEE','Melé inmediata (no solo al inicio del turno aliado)'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w',encoding='utf8').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit12/oracle12.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
