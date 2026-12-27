#!/usr/bin/env python3
"""Prueba de mutación: rompe una regla a propósito en src/ y comprueba que el oráculo la detecta. Uso: python3 audit2/mutate.py [escenario] [partidas]"""
import subprocess,shutil,sys,json,os,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else '5,12,3,16,20,8';n=sys.argv[2] if len(sys.argv)>2 else '3'
M=[
('flow.js',"else if(d===tot)this.suppress(v);}","else if(false)this.suppress(v);}",'DEF-SUP','empate no suprime'),
('flow.js',"let c=TER[ht.t].mv;","let c=TER[ht.t].mv-(ht.t==='Woods'?1:0);",'MOV-COST','Woods cuesta 1'),
('game.js',"if(c.kind==='squad')return 2;","if(c.kind==='squad')return 3;",'VP-ELIM','pelotón vale 3 PV'),
('flow.js',"let airb=art&&this.B.h[T].t==='Woods'?2:0;","let airb=0;",'ATK-AIR0','sin airburst'),
('game.js',"else losers=['A','L'];}","else losers=['L'];}",'MEL-RES','empate de melé'),
('game.js',"const road=(t.road&&!this.sc.ssr.noRoadCover)?1:0;","const road=0;",'DEF-ML','la carretera no resta cobertura'),
('game.js',"this.addVP(x,1,'defensor, avance del tiempo')","this.addVP(x,2,'defensor, avance del tiempo')",'TIME-VP','defensor gana 2'),
('flow.js',"if(d<tot||(d===tot&&moving))yield* this.breakUnit(v);","if(d<tot)yield* this.breakUnit(v);",'DEF-BRK','empate en movimiento no rompe'),
('flow.js',"if(B.lv(to)>B.lv(from))c+=1;","",'MOV-COST','subir no cuesta +1'),
]
res=[]
for f,a,b,exp,desc in M:
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit2/oracle2.js',scen,n,'1'],capture_output=True,text=True,timeout=900).stdout
        d=json.loads(out);ks=list(d['viol'].keys());res.append((desc,exp,'DETECTADA' if exp in ks else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)
