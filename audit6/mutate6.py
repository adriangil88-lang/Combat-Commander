#!/usr/bin/env python3
"""Mutación del oráculo nº6. Uso: python3 audit6/mutate6.py [escenarios] [partidas]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else '1,2,3,4,51,12';n=sys.argv[2] if len(sys.argv)>2 else '3'
M=[
('game.js',"if(cd.tr==='t'&&!last)yield* this.timeAdvance(s,'¡Tiempo!');","if(cd.tr==='t')yield* this.timeAdvance(s,'¡Tiempo!');",'TRG','¡Tiempo! en la última carta avanza dos veces'),
('game.js',"this.inTrig++;try{yield* this.timeAdvanceBody(s,why);}finally{this.inTrig--;}}","yield* this.timeAdvanceBody(s,why);}",'TRG','las tiradas del avance del Tiempo no ignoran disparadores'),
('game.js',"if(a==='yes'){if(this.audit)this.audit('initre',{from:h,s,card:c,last});this.init=OTHER[h];","if(a==='yes'){if(this.audit)this.audit('initre',{from:h,s,card:c,last});this.init=h;",'INIT','la re-tirada no cede la Iniciativa'),
('game.js',"const R=(this.sc.ssr.caves&&s==='A')?2:1;","const R=(this.sc.ssr.caves&&s==='A')?2:2;",'SNP','francotirador con alcance 2'),
('game.js',"if(r.sum<this.time){this.endByVP('Muerte súbita');}","if(r.sum<=this.time){this.endByVP('Muerte súbita');}",'END-SD','Muerte Súbita con tirada igual al Tiempo'),
('game.js',"if(cd.tr==='t'&&!last)yield* this.timeAdvance(s,'¡Tiempo!');","if(cd.tr==='t'&&!last&&false)yield* this.timeAdvance(s,'¡Tiempo!');",'TRG','¡Tiempo! no avanza el tiempo'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(f,a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit6/oracle6.js',scen,n,'1'],capture_output=True,text=True,timeout=1500).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)
