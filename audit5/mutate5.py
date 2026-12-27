#!/usr/bin/env python3
"""Mutación del oráculo nº5. Uso: python3 audit5/mutate5.py [escenarios] [partidas]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else '1,2,3,4,16,20';n=sys.argv[2] if len(sys.argv)>2 else '3'
M=[
('flow.js',"fp=fps[0]+(fps.length-1);","fp=fps[0]+fps.length;",'ATK5','grupo suma una pieza de más (X+Y)','o5'),
('flow.js',"if(!ord)fp-=hind;","if(false)fp-=hind;",'ATK5','sin reducción por estorbo','o5'),
('flow.js',"if(sts.some(t=>t.lv>tl))hh++;","if(sts.some(t=>t.lv>tl))hh+=2;",'ATK5','ventaja de altura +2','o5'),
('game.js',"if(u.hex&&this.hm[u.hex].fort==='wire'){fp--;","if(u.hex&&this.hm[u.hex].fort==='wire'){",'ATK5','alambrada no resta PF','o5'),
('game.js',"if(lx>hi||(lx===hi&&la!==lb)){block=true;break;}","if(lx>hi){block=true;break;}",'CREST','colina a misma altura no bloquea','crest'),
('game.js',"if(lx>hi||(lx===hi&&la!==lb)){block=true;break;}","if(lx>hi+1||(lx===hi&&la!==lb)){block=true;break;}",'CREST','colina más alta por un nivel no bloquea','crest'),
]
res=[]
for f,a,b,exp,desc,kind in M:
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        cmd=['node',R+('audit5/oracle5.js' if kind=='o5' else 'audit5/crest_oracle.js'),scen,n,'1'] if kind=='o5' else ['node',R+'audit5/crest_oracle.js','10,18,38,46,60,72']
        out=subprocess.run(cmd,capture_output=True,text=True,timeout=1200).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)
