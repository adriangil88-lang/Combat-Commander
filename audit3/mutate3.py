#!/usr/bin/env python3
"""Mutación del oráculo nº3. Uso: python3 audit3/mutate3.py [escenarios] [partidas]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else '5,12,3,16,20,8,51,31';n=sys.argv[2] if len(sys.argv)>2 else '3'
M=[
('flow.js',"rr.prod-(l.hind||0)-am>rng;if(this.audit)","rr.prod-(l.hind||0)-am>=rng;if(this.audit)",'TGT-HIT','artillería acierta con producto = alcance'),
('flow.js',"vul={8:12,9:11,10:10,11:9,12:8,13:7}[fp]","vul={8:12,9:11,10:10,11:9,12:8,13:7}[fp]+1",'IMP-VUL','vulnerabilidad +1'),
('flow.js',"for(;;){if(ctx.noOp||fired)return;","for(;;){if(ctx.noOp)return;",'OPF-MAX','varios ataques de oportunidad por PM'),
('flow.js',"  while(P.hand.length<P.hs)yield* this.drawCard(s);\n  if(this.audit)","  while(P.hand.length<P.hs-1)yield* this.drawCard(s);\n  if(this.audit)",'HAND','mano no se rellena del todo'),
('flow.js',"this.inRadius(L,o)&&subOk(o)","this.inRadius(L,o)&&subOk(o)||(this.inRadius(L,o)===false&&o.side===L.side&&!this.isLeader(o)&&this.hexDist&&0)",'NOP','(control: no debe cambiar nada)'),
('game.js',"drawCard(s){const P=this.P[s];if(!P.deck.length){this.reshuffle(s);}","drawCard(s){const P=this.P[s];if(!P.deck.length){this.reshuffle(s);}if(P.deck.length&&P.deck[P.deck.length-1]&&this.rc%97===96)P.hand.push(P.deck[P.deck.length-1]);",'CARD-DUP','carta duplicada'),
]
res=[]
for f,a,b,exp,desc in M:
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit3/oracle3.js',scen,n,'1'],capture_output=True,text=True,timeout=900).stdout
        d=json.loads(out);ks=list(d['viol'].keys());res.append((desc,exp,'DETECTADA' if exp in ks else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)
